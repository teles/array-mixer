// Writes the animations of the README to .readme/images/. Run from the repository root
// with `pnpm readme` (Node.js 22.18 or later, which runs the TypeScript source directly).
// A unit test fails when the committed files differ from what this script writes.
import { writeFileSync } from "node:fs";
import { animations } from "./readme/animations.mjs";

const files = animations();

writeFileSync(".readme/images/mixing.svg", files["mixing.svg"].svg);
writeFileSync(".readme/images/fill.svg", files["fill.svg"].svg);
writeFileSync(".readme/images/feed.svg", files["feed.svg"].svg);
writeFileSync(".readme/images/slots.svg", files["slots.svg"].svg);
writeFileSync(".readme/images/gallery.svg", files["gallery.svg"].svg);

process.stdout.write(`Wrote ${Object.keys(files).length} animations to .readme/images/.\n`);
