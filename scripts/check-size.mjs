// Fails when a bundle grows past its gzip budget. Run after `pnpm build`.
// The README quotes "about 1.3 kB gzipped": update both when the budget changes.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const budget = 1400;
const bundles = ["array-mixer.es.js", "array-mixer.cjs", "array-mixer.umd.js"];

let failed = false;

for (const name of bundles) {
    const file = new URL(`../release/${name}`, import.meta.url);
    const size = gzipSync(readFileSync(file), { level: 9 }).length;
    const ok = size <= budget;

    failed ||= !ok;
    console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(20)} ${size} B gzipped (budget ${budget} B)`);
}

process.exitCode = failed ? 1 : 0;
