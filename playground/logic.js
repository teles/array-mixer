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
