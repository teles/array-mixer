// Assembles the GitHub Pages site in _site/. Run after `pnpm build`.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = join(root, "_site");

// Source path in the repository -> path in the site. Nothing else is published.
const files = {
    "docs/index.html": "docs/index.html",
    "playground/index.html": "playground/index.html",
    "site-assets/site.css": "site-assets/site.css",
    "site-assets/tailwind.css": "site-assets/tailwind.css",
    ".readme/images/logo.png": "site-assets/logo.png",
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

rmSync(out, { recursive: true, force: true });

for (const [source, target] of Object.entries(files)) {
    if (!existsSync(join(root, source))) {
        throw new Error(`${source} is missing. Run \`pnpm build\` before \`pnpm site:build\`.`);
    }

    mkdirSync(dirname(join(out, target)), { recursive: true });
    cpSync(join(root, source), join(out, target));
}

writeFileSync(join(out, "index.html"), home);

// Every local file a page loads must be part of the site.
const pages = ["index.html", "docs/index.html", "playground/index.html"];
const broken = [];

for (const page of pages) {
    const html = readFileSync(join(out, page), "utf8").replace(/`[^`]*`/gs, "");

    for (const [, reference] of html.matchAll(/\s(?:src|href)="([^"#:]+)"/g)) {
        const target = resolve(out, dirname(page), reference);
        const file = reference.endsWith("/") ? join(target, "index.html") : target;

        if (!file.startsWith(out) || !existsSync(file)) broken.push(`${page} -> ${reference}`);
    }
}

if (broken.length > 0) {
    throw new Error(`The site has broken local references:\n  ${broken.join("\n  ")}`);
}

console.log(`Site ready in _site/ (${Object.keys(files).length + 1} files, local references checked).`);
