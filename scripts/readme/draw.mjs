// SVG building blocks shared by the README animations.

export const WIDTH = 760;
export const MARGIN = 24;
export const CHIP_WIDTH = 52;
export const CHIP_HEIGHT = 30;

// The card uses GitHub's own surface colors, so it sits in the README in both themes.
// Source colors are the playground's: each passes WCAG AA with its text.
const STYLE = [
    ":root{--card:#fff;--line:#d1d9e0;--ink:#1f2328;--muted:#59636e;--soft:#f6f8fa}",
    "@media (prefers-color-scheme:dark){:root{--card:#0d1117;--line:#3d444d;--ink:#f0f6fc;--muted:#9198a1;--soft:#151b23}}",
    "text{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif;font-size:12px;fill:var(--ink)}",
    ".mono{font-family:ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}",
    ".code{font-size:14px}.label{font-size:13px}.small{font-size:11px}.tiny{font-size:10px}.big{font-size:18px}",
    ".b{font-weight:700}.muted{fill:var(--muted)}",
    ".card{fill:var(--card);stroke:var(--line)}.soft{fill:var(--soft)}",
    ".rule{stroke:var(--line)}.slot{fill:none;stroke:var(--line);stroke-width:1.5;stroke-dasharray:4 3}",
    ".c0{fill:#0369a1}.c1{fill:#be123c}.c2{fill:#fbbf24}",
    ".s0{stroke:#0369a1}.s1{stroke:#be123c}.s2{stroke:#fbbf24}",
    ".on0,.on1{fill:#fff}.on2{fill:#0f172a}",
    ".glyph{fill:#fff;opacity:.3}.mark{fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}",
    ".mark.on0,.mark.on1{stroke:#fff}.mark.on2{stroke:#0f172a}",
    // Without motion, every element rests where the animation ends: the full result.
    "@media (prefers-reduced-motion:reduce){*{animation:none!important}}",
].join("");

/**
 * Escapes text for an SVG text node or attribute value.
 *
 * @param {unknown} text
 * @returns {string}
 */
export const xml = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The keyframes of one loop of an animation.
 *
 * Each method records a rule and returns the `style` value of the element it moves.
 * Elements are drawn where they end up, so a viewer without animations sees the
 * finished picture.
 *
 * @param {number} total Length of the loop, in seconds.
 */
export function timeline(total) {
    const rules = [];
    const at = (seconds) => `${((seconds / total) * 100).toFixed(2)}%`;
    const rest = `${at(total - 0.5)}{opacity:1;transform:none}100%{opacity:0;transform:none}`;

    const record = (frames) => {
        const name = `k${rules.length}`;

        rules.push(`@keyframes ${name}{${frames}${rest}}`);

        return `animation:${name} ${total.toFixed(2)}s linear infinite`;
    };

    return {
        rules,

        /** Hidden until `start`, then eases into place from `from`. */
        enter: (start, from = "translateY(6px)") =>
            record(`0%,${at(start)}{opacity:0;transform:${from};animation-timing-function:ease-out}${at(start + 0.3)}{opacity:1;transform:none}`),

        /** Shown at `from` until `start`, then travels to its place in `travel` seconds. */
        fly: (start, from, travel) =>
            record(
                `0%{opacity:0;transform:${from}}${at(0.3)},${at(start)}{opacity:1;transform:${from};animation-timing-function:cubic-bezier(.5,0,.2,1)}` +
                    `${at(start + travel)}{opacity:1;transform:none}`,
            ),
    };
}

/**
 * Places content at a position. With a `style`, the content is animated inside the
 * placement, so the animation's own transform does not replace the position.
 *
 * @param {number} x
 * @param {number} y
 * @param {string} content
 * @param {string} [style] The value a timeline method returned.
 * @returns {string}
 */
export const place = (x, y, content, style = "") => {
    const inner = style ? `<g style="${style}">${content}</g>` : content;

    return `<g transform="translate(${x} ${y})">${inner}</g>`;
};

/**
 * A line of text.
 *
 * @param {number} x
 * @param {number} y The vertical middle of the line.
 * @param {string} content
 * @param {string} [classes]
 * @param {"start" | "middle" | "end"} [anchor]
 * @returns {string}
 */
export const text = (x, y, content, classes = "", anchor = "start") =>
    `<text x="${x}" y="${y}" dy=".35em" text-anchor="${anchor}" class="${classes}">${xml(content)}</text>`;

/**
 * The call the animation shows, with the function name in bold.
 *
 * @param {string} call Source code that starts with the function name.
 * @returns {string}
 */
export const code = (call) => {
    const open = call.indexOf("(");

    return `<text x="${MARGIN}" y="38" dy=".35em" class="mono code"><tspan class="b">${xml(call.slice(0, open))}</tspan>${xml(call.slice(open))}</text>`;
};

/** A circular arrow, drawn in a 12 by 12 box: the mark of an item that came around again. */
const again = (color) =>
    `<path d="M10 6a4 4 0 1 1-1.5-3.1" class="mark on${color}"/><path d="M8.7 .6v2.5h-2.5" class="mark on${color}"/>`;

/**
 * An item of the result.
 *
 * @param {string} label
 * @param {number} color Index of the item's source.
 * @param {boolean} [repeated] Whether this is a second pass over the source.
 * @returns {string}
 */
export const chip = (label, color, repeated = false) => {
    const box = `<rect width="${CHIP_WIDTH}" height="${CHIP_HEIGHT}" rx="8" class="c${color}"/>`;

    return repeated
        ? `${box}${text(19, CHIP_HEIGHT / 2, label, `b on${color}`, "middle")}<g transform="translate(34 9)">${again(color)}</g>`
        : `${box}${text(CHIP_WIDTH / 2, CHIP_HEIGHT / 2, label, `b on${color}`, "middle")}`;
};

/**
 * An empty place for an item, with an optional note inside.
 *
 * @param {number} width
 * @param {number} height
 * @param {string} [note]
 * @returns {string}
 */
export const slot = (width, height, note = "") =>
    // Inset, so the dashed line stays hidden under an item of the same size.
    `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="7" class="slot"/>${note ? text(width / 2, height / 2, note, "tiny muted", "middle") : ""}`;

/**
 * The finished SVG document.
 *
 * @param {object} picture
 * @param {number} picture.height
 * @param {string} picture.title What the picture is, in one line.
 * @param {string} picture.description What it shows, for readers who cannot see it.
 * @param {string[]} picture.rules The keyframes a timeline recorded.
 * @param {string[]} picture.parts The drawing, back to front.
 * @returns {string}
 */
export const frame = ({ height, title, description, rules, parts }) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-labelledby="t d">` +
    `<title id="t">${xml(title)}</title><desc id="d">${xml(description)}</desc>` +
    `<style>${STYLE}${rules.join("")}</style>` +
    `<rect x=".5" y=".5" width="${WIDTH - 1}" height="${height - 1}" rx="10" class="card"/>` +
    `${parts.join("")}</svg>\n`;
