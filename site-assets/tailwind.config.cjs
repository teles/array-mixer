// Tailwind build for the docs and playground pages. Regenerate the stylesheet with `pnpm site:css`.
module.exports = {
    content: {
        relative: true,
        files: ["../docs/index.html", "../playground/index.html"],
    },
    darkMode: "class",
    theme: {
        extend: {
            fontFamily: {
                sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
                display: ["Space Grotesk", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
                mono: ["JetBrains Mono", "SFMono-Regular", "Consolas", "monospace"],
            },
            boxShadow: {
                block: "0 3px 0 rgba(15, 23, 42, 0.14)",
                blockStrong: "0 5px 0 rgba(15, 23, 42, 0.18)",
            },
        },
    },
};
