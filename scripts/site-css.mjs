// Builds site-assets/tailwind.css from the classes used in docs/ and playground/.
// With --check, fails when the committed file differs from a fresh build.
// Run from the repository root.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

// The pages were written against this version; keep it exact so the output is reproducible.
const tailwind = "tailwindcss@3.4.17";

// Without --output, Tailwind prints the stylesheet to stdout. --silent keeps pnpm's own output out of it.
const build = spawnSync(
    "pnpm",
    [
        "--silent",
        "dlx",
        tailwind,
        "--config",
        "site-assets/tailwind.config.cjs",
        "--input",
        "site-assets/tailwind.input.css",
        "--minify",
    ],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], shell: process.platform === "win32" },
);

if (build.status !== 0 || !build.stdout.includes("tailwindcss v")) {
    process.stderr.write("Tailwind did not produce a stylesheet.\n");
    process.exitCode = 1;
} else if (!process.argv.includes("--check")) {
    writeFileSync("site-assets/tailwind.css", build.stdout);
    process.stdout.write("Wrote site-assets/tailwind.css.\n");
} else if (build.stdout === readFileSync("site-assets/tailwind.css", "utf8")) {
    process.stdout.write("site-assets/tailwind.css is up to date.\n");
} else {
    process.stderr.write("site-assets/tailwind.css is out of date. Run `pnpm site:css` and commit the result.\n");
    process.exitCode = 1;
}
