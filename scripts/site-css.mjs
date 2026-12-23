// Builds site-assets/tailwind.css from the classes used in docs/ and playground/.
// With --check, builds to a temporary file and fails when the committed file differs.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The pages were written against this version; keep it exact so the output is reproducible.
const tailwind = "tailwindcss@3.4.17";

const root = fileURLToPath(new URL("../", import.meta.url));
const committed = join(root, "site-assets/tailwind.css");
const check = process.argv.includes("--check");
const temporary = check ? mkdtempSync(join(tmpdir(), "site-css-")) : undefined;
const output = temporary ? join(temporary, "tailwind.css") : committed;

const { status } = spawnSync(
    "pnpm",
    [
        "dlx",
        tailwind,
        "--config",
        "site-assets/tailwind.config.cjs",
        "--input",
        "site-assets/tailwind.input.css",
        "--output",
        output,
        "--minify",
    ],
    { cwd: root, stdio: "inherit", shell: process.platform === "win32" },
);

if (status !== 0) {
    process.exitCode = status ?? 1;
} else if (temporary) {
    const upToDate = readFileSync(output).equals(readFileSync(committed));

    console.log(
        upToDate
            ? "site-assets/tailwind.css is up to date."
            : "site-assets/tailwind.css is out of date. Run `pnpm site:css` and commit the result.",
    );
    process.exitCode = upToDate ? 0 : 1;
}

if (temporary) rmSync(temporary, { recursive: true, force: true });
