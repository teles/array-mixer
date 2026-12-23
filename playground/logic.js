// Logic of the playground page that does not touch the DOM, so it can be unit tested.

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

    while (position < result.length) {
        const start = position;
        const round = pattern.map(({ source, count }, entry) => {
            const items = [];

            while (items.length < count && position < result.length && sourceOf(result[position]) === source) {
                items.push(result[position]);
                position++;
            }

            return { entry, items };
        });

        // An item that no entry accepts cannot be placed: stop instead of looping forever.
        if (position === start) {
            break;
        }

        rounds.push(round);
    }

    return rounds;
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
export function describeRounds({ pattern, result, sourceOf, sizes, fill, limit }) {
    const emitted = new Set();
    const taken = new Map();
    const ranOut = new Set();
    let repeats = 0;

    const rounds = splitRounds(pattern, result, sourceOf).map((round) => round.map((part) => {
        const { source, count } = pattern[part.entry];
        const items = part.items.map((item) => {
            const repeated = emitted.has(item);

            emitted.add(item);
            repeats += Number(repeated);

            return { item, repeated };
        });

        taken.set(source, (taken.get(source) ?? 0) + items.length);

        // A source that cycles never runs out. Any other source ran out in the
        // first round where it could not fill its slot and has nothing left.
        const exhausted = fill !== "repeat"
            && items.length < count
            && taken.get(source) >= sizes.get(source)
            && !ranOut.has(source);

        if (exhausted) {
            ranOut.add(source);
        }

        return { entry: part.entry, items, ranOut: exhausted };
    }));

    const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
    const target = limit ?? total;

    if (result.length < target) {
        // "skip" goes on until every source is empty; only "stop" ends because of one of them.
        if (fill !== "stop") {
            return { rounds, ending: { reason: "exhausted" } };
        }

        // The result stopped at the first slot left unfilled, or at the start of a new round.
        const unfilled = rounds.at(-1)?.find((part) => part.items.length < pattern[part.entry].count);

        return { rounds, ending: { reason: "stopped", source: pattern[unfilled?.entry ?? 0]?.source } };
    }

    if (repeats === 0 && result.length === total) {
        return { rounds, ending: { reason: "complete" } };
    }

    return { rounds, ending: { reason: limit === undefined ? "default-length" : "limit" } };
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
