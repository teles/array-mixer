// Assembles the GitHub Pages site in _site/. Run from the repository root after `pnpm build`.
import { createHash } from "node:crypto";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { posix } from "node:path";

// Path in the site -> source path in the repository. Nothing else is published.
const files = {
    "docs/index.html": "docs/index.html",
    "playground/index.html": "playground/index.html",
    "playground/logic.js": "playground/logic.js",
    "site-assets/site.css": "site-assets/site.css",
    "site-assets/tailwind.css": "site-assets/tailwind.css",
    "site-assets/logo.png": ".readme/images/logo.png",
    "release/array-mixer.umd.js": "release/array-mixer.umd.js",
};

const home = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>ArrayMixer</title>
  <meta http-equiv="refresh" content="0; url=docs/">
</head>
<body>
  <a href="docs/">ArrayMixer Docs</a>
</body>
</html>
`;

const pages = {
    "index.html": home,
    "docs/index.html": readFileSync("docs/index.html", "utf8"),
    "playground/index.html": readFileSync("playground/index.html", "utf8"),
};

/** The path in the site that a reference found in a page points to. */
const targetOf = (page, reference) => posix.join(posix.dirname(page), reference, reference.endsWith("/") ? "index.html" : "");

// Every local file a page loads must be part of the site.
const published = new Set(["index.html", ...Object.keys(files)]);
const broken = [];

for (const [page, html] of Object.entries(pages)) {
    // Code samples inside template literals are text, not references.
    const markup = html.replace(/`[^`]*`/gs, "");

    // Attributes that load a file, and imports in inline module scripts.
    for (const [, reference] of markup.matchAll(/\s(?:src|href|from)\s*=?\s*"([^"#:]+)"/g)) {
        if (!published.has(targetOf(page, reference))) {
            broken.push(`${page} -> ${reference}`);
        }
    }
}

if (broken.length > 0) {
    throw new Error(`The site has broken local references:\n  ${broken.join("\n  ")}`);
}

rmSync("_site", { recursive: true, force: true });

for (const [target, source] of Object.entries(files)) {
    try {
        cpSync(source, posix.join("_site", target));
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }

        throw new Error(`${source} is missing. Run \`pnpm build\` before \`pnpm site:build\`.`, { cause: error });
    }
}

// The pages refer to each file they load by an address that carries a fingerprint of
// its content (`tailwind.css?v=1a2b3c4d5e`). Browsers and the CDN keep stylesheets and
// scripts for hours and pages for minutes: without this, a returning visitor gets the
// new page with the files of the previous deploy.
const fingerprintOf = (content) => createHash("sha256").update(content).digest("hex").slice(0, 10);

const fingerprints = new Map([
    ["playground/logic.js", fingerprintOf(readFileSync("playground/logic.js"))],
    ["site-assets/site.css", fingerprintOf(readFileSync("site-assets/site.css"))],
    ["site-assets/tailwind.css", fingerprintOf(readFileSync("site-assets/tailwind.css"))],
    ["site-assets/logo.png", fingerprintOf(readFileSync(".readme/images/logo.png"))],
    ["release/array-mixer.umd.js", fingerprintOf(readFileSync("release/array-mixer.umd.js"))],
]);

// Every published file that is not a page must be in the list above.
const unmarked = Object.keys(files).filter((target) => !(target in pages) && !fingerprints.has(target));

if (unmarked.length > 0) {
    throw new Error(`These files are published without a fingerprint, add them to the list in this script:\n  ${unmarked.join("\n  ")}`);
}

/** A reference as the published page writes it: with the fingerprint when it loads a file, unchanged when it links to a page. */
const withFingerprint = (page, reference) => {
    const fingerprint = fingerprints.get(targetOf(page, reference));

    return fingerprint ? `${reference}?v=${fingerprint}` : reference;
};

// The same references the check above follows. Template literals match first and are
// kept as they are, so code samples stay untouched.
const references = /`[^`]*`|(\s(?:src|href|from)\s*=?\s*")([^"#:]+)"/gs;

/** A page as it is published: each file it loads is referred to by its fingerprinted address. */
const publishedPage = (page, html) =>
    html.replace(references, (match, opening, reference) => (reference ? `${opening}${withFingerprint(page, reference)}"` : match));

writeFileSync("_site/index.html", publishedPage("index.html", home));
writeFileSync("_site/docs/index.html", publishedPage("docs/index.html", pages["docs/index.html"]));
writeFileSync("_site/playground/index.html", publishedPage("playground/index.html", pages["playground/index.html"]));

process.stdout.write(`Site ready in _site/ (${published.size} files, local references checked, ${fingerprints.size} fingerprinted).\n`);
