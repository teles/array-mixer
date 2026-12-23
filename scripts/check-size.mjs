// Fails when a bundle grows past its gzip budget. Run from the repository root after `pnpm build`.
// The README quotes "about 1.3 kB gzipped": update both when the budget changes.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const budget = 1400;
const bundles = {
    "array-mixer.es.js": readFileSync("release/array-mixer.es.js"),
    "array-mixer.cjs": readFileSync("release/array-mixer.cjs"),
    "array-mixer.umd.js": readFileSync("release/array-mixer.umd.js"),
};

let failed = false;

for (const [name, content] of Object.entries(bundles)) {
    const size = gzipSync(content, { level: 9 }).length;
    const ok = size <= budget;

    failed ||= !ok;
    process.stdout.write(`${ok ? "ok  " : "FAIL"} ${name.padEnd(20)} ${size} B gzipped (budget ${budget} B)\n`);
}

process.exitCode = failed ? 1 : 0;
