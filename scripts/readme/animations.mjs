// The animations of the README. Each one is a real call to arrayMixer, drawn step by step.
import { CHIP_HEIGHT, CHIP_WIDTH, MARGIN, WIDTH, chip, code, frame, place, slot, text, timeline, xml } from "./draw.mjs";
import { colorOf, mix, numbered, source, stepsOf } from "./scenes.mjs";

/**
 * @typedef {import("./scenes.mjs").Mixed} Mixed
 * @typedef {{ svg: string, shows: Mixed[] }} Animation The drawing and the calls it was drawn from.
 */

const LANES = 168; // Where items start, to the right of the column of labels.
const STEP = CHIP_WIDTH + 8;
const ROUND_GAP = 14;

/** The labels of a result, in order, as a sentence. */
const listed = (mixed) => mixed.result.map((item) => item.label).join(", ");

/**
 * Marks a drawing as one item of the result, so the result can be read back from the file.
 *
 * @param {number} step The position of the item in the result. Document order is not
 * enough: the order of drawing also decides what is drawn over what.
 * @param {string} label
 * @param {string} content
 * @returns {string}
 */
const resultItem = (step, label, content) => `<g data-step="${step}" data-item="${xml(label)}">${content}</g>`;

/** The x of the item at a position of a row where rounds are set slightly apart. */
const inRow = (position, round) => LANES + position * STEP + round * ROUND_GAP;

/** A caption centered under the items of each round of a row. */
const roundCaptions = (steps, y) =>
    [...new Set(steps.map((step) => step.round))].map((round) => {
        const first = steps.findIndex((step) => step.round === round);
        const size = steps.filter((step) => step.round === round).length;

        return text(inRow(first, round) + (size * STEP - 8) / 2, y, `round ${round + 1}`, "small muted", "middle");
    });

/**
 * How a call is put together: items leave their arrays and line up in the result,
 * `count` at a time.
 *
 * @returns {Animation}
 */
export function mixing() {
    const mixed = mix([
        [2, source("photos", numbered("p", 6))],
        [1, source("ads", numbered("a", 3))],
    ]);
    const steps = stepsOf(mixed);
    const start = (index) => 1 + index * 0.55 + steps[index].round * 0.3;
    const time = timeline(start(steps.length - 1) + 3.6);
    const laneY = (lane) => 62 + lane * 42;
    const resultY = 176;

    const home = (item) => {
        const lane = colorOf(mixed, item);

        return { x: LANES + mixed.sources[lane].items.indexOf(item) * STEP, y: laneY(lane) };
    };

    const lanes = mixed.entries.map(
        ([count, from], lane) =>
            text(MARGIN, laneY(lane) + CHIP_HEIGHT / 2, `[${count}, ${from.name}]`, "mono label muted") +
            from.items.map((item) => place(home(item).x, laneY(lane), slot(CHIP_WIDTH, CHIP_HEIGHT, item.label))).join(""),
    );

    const places = steps.map((step, index) => place(inRow(index, step.round), resultY, slot(CHIP_WIDTH, CHIP_HEIGHT)));

    const travelers = steps.map((step, index) => {
        const from = home(step.item);
        const x = inRow(index, step.round);

        return place(
            x,
            resultY,
            resultItem(index, step.item.label, chip(step.item.label, colorOf(mixed, step.item))),
            time.fly(start(index), `translate(${from.x - x}px,${from.y - resultY}px)`, 0.45),
        );
    });

    return {
        shows: [mixed],
        svg: frame({
            height: 244,
            title: "arrayMixer([2, photos], [1, ads])",
            description: `Two photos, then one ad, until both arrays are used up: ${listed(mixed)}.`,
            rules: time.rules,
            parts: [
                code("arrayMixer([2, photos], [1, ads])"),
                ...lanes,
                `<line x1="${MARGIN}" y1="152" x2="${WIDTH - MARGIN}" y2="152" class="rule"/>`,
                text(MARGIN, resultY + CHIP_HEIGHT / 2, "result", "mono label muted"),
                ...places,
                ...roundCaptions(steps, 224),
                // Last to first: an item on its way is drawn over the ones still waiting.
                ...travelers.reverse(),
            ],
        }),
    };
}

// What each strategy does when photos run out, in the words of the caption under its row.
const STRATEGIES = [
    ["repeat", "photos start over once they run out"],
    ["skip", "photos leave the rotation and ads carry on"],
    ["stop", "the result ends where a photo is needed and none is left"],
];

/** The cells of a row: the items of the result and, where a source ran out, a marker. */
const cellsOf = (mixed) =>
    mixed.rounds.flatMap((round, roundIndex) =>
        round.flatMap((part) => [
            ...part.items.map(({ item, repeated }) => ({ item, repeated, round: roundIndex })),
            ...(part.ranOut ? [{ round: roundIndex }] : []),
        ]),
    );

/** A cell of a row: an item, or the marker of a source that ran out. */
const drawCell = (mixed, cell, step) =>
    cell.item
        ? resultItem(step, cell.item.label, chip(cell.item.label, colorOf(mixed, cell.item), cell.repeated))
        : slot(CHIP_WIDTH, CHIP_HEIGHT, "ran out");

/**
 * The three `fill` strategies on the same call, one row each.
 *
 * @returns {Animation}
 */
export function filling() {
    const photos = source("photos", numbered("p", 3));
    const ads = source("ads", numbered("a", 3));
    const pace = 0.26;

    const rows = STRATEGIES.map(([fill, note]) => {
        const mixed = mix(
            [
                [2, photos],
                [1, ads],
            ],
            { limit: 9, fill },
        );

        return { fill, note, mixed, cells: cellsOf(mixed) };
    });

    // Rows play one after the other.
    const begins = rows.map((_, index) => 0.8 + index * 0.9 + rows.slice(0, index).reduce((sum, row) => sum + row.cells.length, 0) * pace);
    const last = rows.length - 1;
    const time = timeline(begins[last] + rows[last].cells.length * pace + 4.2);

    const legend = rows[0].mixed.sources.map((from, index) => {
        const x = MARGIN + index * 290;
        const items = x + 16 + from.name.length * 8;

        return (
            text(x, 60 + CHIP_HEIGHT / 2, from.name, "mono label muted") +
            from.items.map((item, position) => place(items + position * STEP, 60, chip(item.label, index))).join("")
        );
    });

    const drawRow = (row, index) => {
        const y = 122 + index * 64;
        const done = begins[index] + row.cells.length * pace;

        return [
            text(MARGIN, y + 8, `fill: "${row.fill}"`, "mono label b"),
            place(MARGIN, y + 25, text(0, 0, `${row.mixed.result.length} items`, "small muted"), time.enter(done, "none")),
            ...row.cells.map((cell, position) =>
                place(inRow(position, cell.round), y, drawCell(row.mixed, cell, index * 100 + position), time.enter(begins[index] + position * pace)),
            ),
            place(LANES, y + 43, text(0, 0, row.note, "small muted"), time.enter(done, "none")),
        ].join("");
    };

    return {
        shows: rows.map((row) => row.mixed),
        svg: frame({
            height: 316,
            title: "The fill option: repeat, skip and stop",
            description: rows.map((row) => `With fill "${row.fill}", ${row.note}: ${listed(row.mixed)}.`).join(" "),
            rules: time.rules,
            parts: [
                code("arrayMixer([2, photos], [1, ads], { limit: 9, fill })"),
                ...legend,
                `<line x1="${MARGIN}" y1="106" x2="${WIDTH - MARGIN}" y2="106" class="rule"/>`,
                ...rows.map(drawRow),
            ],
        }),
    };
}

const TILE = 76;

/** A thumbnail of a photo, with its number. */
const photoTile = (number) =>
    `<rect width="${TILE}" height="${TILE}" rx="8" class="c0"/><circle cx="56" cy="22" r="7" class="glyph"/>` +
    `<path d="M8 66 28 38l14 16 10-10 16 22z" class="glyph"/>${text(10, 14, number, "small b on0")}`;

/** The tile of an ad. */
const adTile = () => `<rect width="${TILE}" height="${TILE}" rx="8" class="c2"/>${text(TILE / 2, TILE / 2, "Ad", "big b on2", "middle")}`;

/**
 * A photo grid with an ad after every seven photos.
 *
 * @returns {Animation}
 */
export function feed() {
    const photos = source("photos", numbered("photo ", 14));
    const mixed = mix([
        [7, photos],
        [1, source("ads", numbered("ad ", 2))],
    ]);
    const tiles = mixed.rounds.flatMap((round, row) => round.flatMap((part) => part.items).map(({ item }, column) => ({ item, row, column })));
    const time = timeline(0.6 + tiles.length * 0.2 + 3.6);
    const left = (WIDTH - (8 * TILE + 7 * 10)) / 2;
    const face = (item) => (item.source === "photos" ? photoTile(photos.items.indexOf(item) + 1) : adTile());

    return {
        shows: [mixed],
        svg: frame({
            height: 262,
            title: "arrayMixer([7, photos], [1, ads])",
            description: `A grid of photos with an ad after every seven: ${listed(mixed)}.`,
            rules: time.rules,
            parts: [
                code("arrayMixer([7, photos], [1, ads])"),
                ...tiles.map((tile, index) =>
                    place(
                        left + tile.column * (TILE + 10),
                        60 + tile.row * (TILE + 10),
                        resultItem(index, tile.item.label, face(tile.item)),
                        time.enter(0.6 + index * 0.2),
                    ),
                ),
                text(left, 240, `7 photos, then 1 ad, and again: ${photos.items.length} photos and 2 ads fill ${mixed.result.length} tiles.`, "small muted"),
            ],
        }),
    };
}

const LIST = 250; // Where the rows of the list start.
const ROW_HEIGHT = 26;
const ROW_STEP = ROW_HEIGHT + 6;

/** The tag on a row that is not regular content. */
const tag = (color) =>
    color === 0 ? "" : `<rect x="398" y="5" width="76" height="16" rx="8" class="c${color}"/>${text(436, ROW_HEIGHT / 2, "Sponsored", `tiny b on${color}`, "middle")}`;

/** A row of a list of links. */
const linkRow = (label, color) =>
    `<rect width="486" height="${ROW_HEIGHT}" rx="6" class="soft"/><rect width="4" height="${ROW_HEIGHT}" rx="2" class="c${color}"/>` +
    `${text(16, ROW_HEIGHT / 2, label)}${tag(color)}`;

/**
 * A list of eight links where positions 5 and 6 are sponsored. The same array is
 * used by two tuples.
 *
 * @returns {Animation}
 */
export function slots() {
    const related = source("related", numbered("Related link ", 6));
    const mixed = mix([
        [4, related],
        [2, source("sponsored", numbered("Sponsored link ", 2))],
        [2, related],
    ]);
    const steps = stepsOf(mixed);
    const rowY = (index) => 62 + index * ROW_STEP;
    const start = (index) => 0.6 + index * 0.35;
    const time = timeline(start(steps.length - 1) + 4);

    // Each tuple is named next to the rows it fills.
    const tuples = mixed.entries.map(([count, from], entry) => {
        const first = steps.findIndex((step) => step.entry === entry);
        const size = steps.filter((step) => step.entry === entry).length;
        const top = rowY(first);
        const bottom = rowY(first + size - 1) + ROW_HEIGHT;
        const color = colorOf(mixed, from.items[0]);

        return place(
            0,
            0,
            text(196, (top + bottom) / 2, `[${count}, ${from.name}]`, "mono label", "end") +
                `<line x1="210" y1="${top + 3}" x2="210" y2="${bottom - 3}" class="s${color}" stroke-width="3" stroke-linecap="round"/>`,
            time.enter(start(first), "none"),
        );
    });

    const rows = steps.map(
        (step, index) =>
            text(238, rowY(index) + ROW_HEIGHT / 2, index + 1, "mono small muted", "end") +
            place(
                LIST,
                rowY(index),
                resultItem(index, step.item.label, linkRow(step.item.label, colorOf(mixed, step.item))),
                time.enter(start(index), "translateX(-10px)"),
            ),
    );

    return {
        shows: [mixed],
        svg: frame({
            height: 332,
            title: "arrayMixer([4, related], [2, sponsored], [2, related])",
            description: `A list of eight links with sponsored links in positions 5 and 6: ${listed(mixed)}.`,
            rules: time.rules,
            parts: [code("arrayMixer([4, related], [2, sponsored], [2, related])"), ...tuples, ...rows],
        }),
    };
}

// Where the photos of one round go in a block of the gallery, by tuple: two medium
// on top, three small under them, one large on the right.
const SHAPES = [
    [
        { x: 0, y: 0, width: 60, height: 46 },
        { x: 66, y: 0, width: 60, height: 46 },
    ],
    [
        { x: 0, y: 52, width: 38, height: 44 },
        { x: 44, y: 52, width: 38, height: 44 },
        { x: 88, y: 52, width: 38, height: 44 },
    ],
    [{ x: 134, y: 0, width: 92, height: 96 }],
];
const BLOCK_STEP = 243;

/** A photo of the gallery. */
const photo = (shape, label, color) =>
    `<rect width="${shape.width}" height="${shape.height}" rx="8" class="c${color}"/>${text(shape.width / 2, shape.height / 2, label, `b on${color}`, "middle")}`;

/** The names of the sources that ran out in a round. */
const ranOutIn = (mixed, round) => round.filter((part) => part.ranOut).map((part) => mixed.entries[part.entry][1].name);

/** The caption of a block: its round and, when it happened there, which source ran out. */
const blockCaption = (mixed, round, index) => {
    const names = ranOutIn(mixed, round);

    return `round ${index + 1}${names.length > 0 ? `: ${names.join(", ")} ran out` : ""}`;
};

/**
 * A photo gallery in blocks of two medium, three small and one large photo.
 *
 * @returns {Animation}
 */
export function gallery() {
    const mixed = mix([
        // Uppercase: a lowercase "l0" reads as "I0" or "10".
        [2, source("medium", numbered("M", 5, 0))],
        [3, source("small", numbered("S", 9, 0))],
        [1, source("large", numbered("L", 3, 0))],
    ]);
    const steps = stepsOf(mixed);
    const start = (index) => 0.6 + index * 0.25 + steps[index].round * 0.4;
    const time = timeline(start(steps.length - 1) + 3.8);
    const blockX = (round) => MARGIN + round * BLOCK_STEP;
    const top = 62;

    // The places of a round that stay empty because a source has nothing left.
    const empty = mixed.rounds.flatMap((round, roundIndex) =>
        round.flatMap((part) =>
            SHAPES[part.entry]
                .slice(part.items.length)
                .map((shape) => place(blockX(roundIndex) + shape.x, top + shape.y, slot(shape.width, shape.height, "none left"))),
        ),
    );

    const photos = mixed.rounds.flatMap((round, roundIndex) =>
        round.flatMap((part) => part.items.map(({ item }, position) => ({ item, shape: SHAPES[part.entry][position], x: blockX(roundIndex) }))),
    );

    return {
        shows: [mixed],
        svg: frame({
            height: 198,
            title: "arrayMixer([2, medium], [3, small], [1, large])",
            description: `A gallery in blocks of two medium, three small and one large photo: ${listed(mixed)}.`,
            rules: time.rules,
            parts: [
                code("arrayMixer([2, medium], [3, small], [1, large])"),
                ...empty,
                ...photos.map(({ item, shape, x }, index) =>
                    place(
                        x + shape.x,
                        top + shape.y,
                        resultItem(index, item.label, photo(shape, item.label, colorOf(mixed, item))),
                        time.enter(start(index)),
                    ),
                ),
                ...mixed.rounds.map((round, index) => text(blockX(index) + 113, 176, blockCaption(mixed, round, index), "small muted", "middle")),
            ],
        }),
    };
}

/**
 * Every animation of the README, by the name of its file in `.readme/images/`.
 *
 * @returns {Record<string, Animation>}
 */
export const animations = () => ({
    "mixing.svg": mixing(),
    "fill.svg": filling(),
    "feed.svg": feed(),
    "slots.svg": slots(),
    "gallery.svg": gallery(),
});
