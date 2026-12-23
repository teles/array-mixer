// Assembles the GitHub Pages site in _site/. Run from the repository root after `pnpm build`.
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

// Every local file a page loads must be part of the site.
const published = new Set(["index.html", ...Object.keys(files)]);
const broken = [];

for (const [page, html] of Object.entries(pages)) {
    // Code samples inside template literals are text, not references.
    const markup = html.replace(/`[^`]*`/gs, "");

    // Attributes that load a file, and imports in inline module scripts.
    for (const [, reference] of markup.matchAll(/\s(?:src|href|from)\s*=?\s*"([^"#:]+)"/g)) {
        const target = posix.join(posix.dirname(page), reference, reference.endsWith("/") ? "index.html" : "");

        if (!published.has(target)) {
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

writeFileSync("_site/index.html", home);

process.stdout.write(`Site ready in _site/ (${published.size} files, local references checked).\n`);
