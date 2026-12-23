// Logic of the playground page that does not touch the DOM, so it can be unit tested.

/**
 * Takes up to `count` consecutive items of one source, starting at a position of the result.
 */
function takeItems(result, start, { source, count }, sourceOf) {
    const candidates = result.slice(start, start + count);
    const end = candidates.findIndex((item) => sourceOf(item) !== source);

    return end === -1 ? candidates : candidates.slice(0, end);
}

/** One pass over the pattern, starting at a position of the result: one part per entry. */
function takeRound(pattern, result, start, sourceOf) {
    let position = start;

    return pattern.map((slot, entry) => {
        const items = takeItems(result, position, slot, sourceOf);

        position += items.length;

        return { entry, items };
    });
}

const roundLength = (round) => round.reduce((sum, part) => sum + part.items.length, 0);

/**
 * Splits a mixed result back into the rounds that produced it.
 *
 * In each round, every entry of the pattern takes up to `count` consecutive
 * items of its own source. An entry whose source has run out takes none.
 *
 * @template Item
 * @param {Array<{ source: unknown, count: number }>} pattern The entries, in call order.
 * @param {Item[]} result What arrayMixer returned for that pattern.
 * @param {(item: Item) => unknown} sourceOf Tells which source an item came from.
 * @returns {Array<Array<{ entry: number, items: Item[] }>>} One array per round, with one part per entry.
 */
export function splitRounds(pattern, result, sourceOf) {
    const rounds = [];
    let position = 0;
    let round = takeRound(pattern, result, position, sourceOf);

    // A round that places nothing is the end of the result, or an item that no entry accepts.
    while (roundLength(round) > 0) {
        rounds.push(round);
        position += roundLength(round);
        round = takeRound(pattern, result, position, sourceOf);
    }

    return rounds;
}

/** Pairs each item with whether an earlier position of the result already had it. */
function markRepeats(rounds) {
    const emitted = new Set();
    const mark = (item) => {
        const repeated = emitted.has(item);

        emitted.add(item);

        return { item, repeated };
    };

    return rounds.map((round) => round.map((part) => ({ ...part, items: part.items.map(mark) })));
}

/**
 * Marks where each source ran out: the first part that could not fill its
 * slot when the source had nothing left.
 */
function markRanOut(rounds, pattern, sizes) {
    const taken = new Map(pattern.map(({ source }) => [source, 0]));
    const out = new Set();
    const mark = (part) => {
        const { source, count } = pattern[part.entry];

        taken.set(source, taken.get(source) + part.items.length);

        const ranOut = part.items.length < count && taken.get(source) >= sizes.get(source) && !out.has(source);

        if (ranOut) {
            out.add(source);
        }

        return { ...part, ranOut };
    };

    return rounds.map((round) => round.map(mark));
}

/** A source that cycles never runs out. */
const markNeverOut = (rounds) => rounds.map((round) => round.map((part) => ({ ...part, ranOut: false })));

/** The result stopped at the first slot left unfilled, or at the start of a new round. */
function stoppedAt(rounds, pattern) {
    const last = rounds.at(-1) ?? [];
    const unfilled = last.find((part) => part.items.length < pattern[part.entry].count);
    const { source } = pattern[unfilled ? unfilled.entry : 0] ?? {};

    return { reason: "stopped", source };
}

/** "skip" goes on until every source is empty; only "stop" ends because of one of them. */
const endedEarly = (rounds, pattern, fill) => (fill === "stop" ? stoppedAt(rounds, pattern) : { reason: "exhausted" });

function endedOnTarget(everyItemOnce, limited) {
    if (everyItemOnce) {
        return { reason: "complete" };
    }

    return { reason: limited ? "limit" : "default-length" };
}

function endingOf(rounds, { pattern, result, sizes, fill, limit }) {
    const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
    const limited = typeof limit === "number";
    const repeats = rounds.some((round) => round.some((part) => part.items.some(({ repeated }) => repeated)));

    if (result.length < (limited ? limit : total)) {
        return endedEarly(rounds, pattern, fill);
    }

    return endedOnTarget(!repeats && result.length === total, limited);
}

/**
 * Describes a mixed result round by round: which items had already been
 * emitted, the round in which each source ran out, and why the result ended.
 *
 * @template Item
 * @param {object} mix
 * @param {Array<{ source: unknown, count: number }>} mix.pattern The entries, in call order.
 * @param {Item[]} mix.result What arrayMixer returned for that pattern.
 * @param {(item: Item) => unknown} mix.sourceOf Tells which source an item came from.
 * @param {Map<unknown, number>} mix.sizes How many items each source has.
 * @param {"repeat" | "skip" | "stop"} mix.fill The strategy in effect.
 * @param {number} [mix.limit] The limit, when the call has one.
 * @returns {{
 *   rounds: Array<Array<{ entry: number, items: Array<{ item: Item, repeated: boolean }>, ranOut: boolean }>>,
 *   ending: { reason: "complete" | "limit" | "default-length" | "stopped" | "exhausted", source?: unknown },
 * }}
 */
export function describeRounds(mix) {
    const { pattern, result, sourceOf, sizes, fill } = mix;
    const repeats = markRepeats(splitRounds(pattern, result, sourceOf));
    const rounds = fill === "repeat" ? markNeverOut(repeats) : markRanOut(repeats, pattern, sizes);

    return { rounds, ending: endingOf(rounds, mix) };
}

/** The largest seed the generator tells apart: it keeps 32 bits of state. */
export const MAX_SEED = 0xFFFFFFFF;

/**
 * A small seeded generator (mulberry32), to pass as the `random` option:
 * the same seed always gives the same sequence, and so the same shuffle.
 *
 * @param {number} seed An integer from 0 to MAX_SEED.
 * @returns {() => number} A function that returns numbers in [0, 1).
 */
export function seededRandom(seed) {
    let state = seed;

    return () => {
        state = (state + 0x6D2B79F5) | 0;
        let value = Math.imul(state ^ (state >>> 15), state | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * The source of the same generator, for the code sample: it declares `random`.
 * It has no type annotations, so it is valid as JavaScript and as TypeScript.
 *
 * @param {number} seed An integer from 0 to MAX_SEED.
 * @returns {string} Code that declares `seed` and `random`.
 */
export function seededRandomCode(seed) {
    return [
        "// Seeded generator (mulberry32): the same seed always gives the same order.",
        `let seed = ${seed};`,
        "const random = () => {",
        "  seed = (seed + 0x6D2B79F5) | 0;",
        "  let value = Math.imul(seed ^ (seed >>> 15), seed | 1);",
        "  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);",
        "  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;",
        "};",
    ].join("\n");
}

/**
 * Splits a list of items written as text: one per line, or separated by commas.
 *
 * @param {string} text
 * @returns {string[]} The items, trimmed, without empty ones.
 */
export function splitItems(text) {
    return String(text)
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
}

/** The longest state read from a link, in characters. */
export const MAX_LINK_LENGTH = 2000;

const MAX_LINK_SOURCES = 12;
const MAX_LINK_COUNT = 100;
const MAX_LINK_LIMIT = 1000;
const LINK_FILLS = ["", "repeat", "skip", "stop"];
const LINK_OPTIONS = ["limit", "fill", "seed", "preset"];

function writeSource(params, source, number) {
    if ("sameAs" in source) {
        params.set(`c${number}`, String(source.count));
        params.set(`u${number}`, String(source.sameAs + 1));

        return;
    }

    params.set(`n${number}`, source.name);
    params.set(`c${number}`, String(source.count));
    params.set(`i${number}`, source.items.join(","));
}

const isSet = (value) => value !== null && value !== "";

/**
 * A playground setup, as it travels in a link.
 *
 * @typedef {object} LinkState
 * @property {Array<{ name: string, count: number, items: string[] } | { count: number, sameAs: number }>} sources
 *   The entries in call order. `sameAs` is the position of the entry whose array this one reuses.
 * @property {number | null} limit The limit, or null when the call has none.
 * @property {"" | "repeat" | "skip" | "stop"} fill The strategy, or "" to leave it to the library.
 * @property {number | null} seed The shuffle seed, or null when shuffle is off.
 * @property {string} preset The id of the preset the setup started from, or "".
 */

/**
 * Writes a playground setup as the text of a link.
 *
 * Sources are numbered from 1: `n1` is the name, `c1` the count and `i1` the
 * items, separated by commas. A source that reuses the array of another has
 * `u3=1` in place of a name and items. `limit`, `fill`, `seed` and `preset`
 * are present only when set.
 *
 * @param {LinkState} state
 * @returns {string} The text to put after the `#` of the page address.
 */
export function encodeState(state) {
    const params = new URLSearchParams();

    state.sources.forEach((source, index) => writeSource(params, source, index + 1));
    LINK_OPTIONS
        .filter((key) => isSet(state[key]))
        .forEach((key) => params.set(key, String(state[key])));

    // Commas are allowed in this part of an address, and keep the lists readable.
    return params.toString().replaceAll("%2C", ",");
}

const readText = (params, key) => params.get(key) ?? "";

/** Whether a text is the plain decimal form of an integer in a range: no sign, space or exponent. */
const isIntegerIn = (text, min, max) => /^\d{1,10}$/.test(text) && Number(text) >= min && Number(text) <= max;

function readReuse(params, number, total, count) {
    const owner = params.get(`u${number}`);
    const valid = isIntegerIn(owner, 1, total) && Number(owner) !== number;

    return valid ? { count, sameAs: Number(owner) - 1 } : null;
}

function readOwn(params, number, count) {
    const name = readText(params, `n${number}`);
    const items = splitItems(readText(params, `i${number}`));

    return items.length > 0 ? { name, count, items } : null;
}

function readSource(params, number, total) {
    const count = params.get(`c${number}`);

    if (!isIntegerIn(count, 1, MAX_LINK_COUNT)) {
        return null;
    }

    return params.has(`u${number}`)
        ? readReuse(params, number, total, Number(count))
        : readOwn(params, number, Number(count));
}

function countSources(params) {
    let total = 0;

    while (params.has(`c${total + 1}`)) {
        total++;
    }

    return total;
}

/** A source that reuses an array must point to one that has items of its own. */
const pointsToItems = (source, sources) => !("sameAs" in source) || "items" in sources[source.sameAs];

const isSourceCount = (total) => total > 0 && total <= MAX_LINK_SOURCES;

function readSources(params) {
    const total = countSources(params);

    if (!isSourceCount(total)) {
        return null;
    }

    const sources = Array.from({ length: total }, (_, index) => readSource(params, index + 1, total));
    const valid = sources.every(Boolean) && sources.every((source) => pointsToItems(source, sources));

    return valid ? sources : null;
}

/** An optional whole number: null when absent, NaN when present but not valid. */
function readNumber(params, key, max) {
    if (!params.has(key)) {
        return null;
    }

    return isIntegerIn(params.get(key), 0, max) ? Number(params.get(key)) : Number.NaN;
}

const areValidOptions = ({ limit, seed, fill, preset }) => ![limit, seed].some(Number.isNaN)
    && LINK_FILLS.includes(fill)
    && /^[a-z0-9-]{0,40}$/.test(preset);

function readOptions(params) {
    const options = {
        limit: readNumber(params, "limit", MAX_LINK_LIMIT),
        fill: readText(params, "fill"),
        seed: readNumber(params, "seed", MAX_SEED),
        preset: readText(params, "preset"),
    };

    return areValidOptions(options) ? options : null;
}

/**
 * Reads a setup written by encodeState. Text that came from an address is not
 * trusted: anything that is too long, incomplete or out of range gives null.
 *
 * @param {string} text The address of the page after the `#`.
 * @returns {LinkState | null}
 */
export function decodeState(text) {
    if (text.length > MAX_LINK_LENGTH) {
        return null;
    }

    const params = new URLSearchParams(text);
    const sources = readSources(params);
    const options = readOptions(params);

    return sources && options ? { sources, ...options } : null;
}

/** Where each key takes the selection in a list of tabs that wraps around. */
const TAB_MOVES = new Map([
    ["ArrowRight", (index, total) => (index + 1) % total],
    ["ArrowLeft", (index, total) => (index - 1 + total) % total],
    ["Home", () => 0],
    ["End", (index, total) => total - 1],
]);

/**
 * The tab to select after a key press in a tab list: the arrows move to the
 * next and the previous tab and wrap around, Home and End go to the ends.
 *
 * @param {string[]} ids The tabs, in order.
 * @param {string} current The selected tab.
 * @param {string} key The `key` of the keyboard event.
 * @returns {string} The tab to select, which is `current` for any other key.
 */
export function tabAfterKey(ids, current, key) {
    const move = TAB_MOVES.get(key);

    return move ? ids[move(ids.indexOf(current), ids.length)] : current;
}
