/**
 * A single mix entry: a tuple of `[count, items]`.
 *
 * `count` is how many items of this group to emit per round.
 * `items` is the source array.
 */
export type MixEntry<T> = readonly [count: number, items: readonly T[]];

/**
 * The item type produced by a list of entries: the union of the item types
 * of every source.
 */
export type MixedItem<Entries extends readonly MixEntry<unknown>[]> = Entries[number][1][number];

/**
 * Behavior when a source array runs out of fresh items before the result is full.
 *
 * - `"repeat"`: keep cycling from the start of the array. Default when `limit` is set.
 * - `"skip"`: stop emitting from that group; continue with the others. Default otherwise.
 * - `"stop"`: end the result immediately.
 *
 * An empty source counts as run out from the start: `"stop"` ends the result
 * when it is reached, `"repeat"` and `"skip"` leave it out.
 */
export type FillStrategy = "repeat" | "skip" | "stop";

export interface MixerOptions {
    /** Force the result length. Defaults to the sum of all input array lengths. */
    limit?: number;
    /** Shuffle each input array (Fisher-Yates) before mixing. Original arrays are not mutated. */
    shuffle?: boolean;
    /**
     * What to do when an entry's source array is exhausted. Defaults to
     * `"repeat"` when `limit` is set, and to `"skip"` otherwise, so that a call
     * without `limit` returns every item exactly once.
     */
    fill?: FillStrategy;
    /**
     * Random number generator used by `shuffle`. It must return a number in
     * `[0, 1)`, like `Math.random`, which is the default. Pass a seeded
     * generator to get the same order on every call.
     */
    random?: () => number;
}

type AnyMixArgs<T> = Array<MixEntry<T> | MixerOptions | undefined>;

const fillStrategies = new Set<FillStrategy>(["repeat", "skip", "stop"]);

const optionNames: readonly string[] = ["limit", "shuffle", "fill", "random"];

// Any non-array object in the last position is meant as the options argument.
const isOptionsCandidate = (value: unknown): value is object =>
    typeof value === "object" && value !== null && !Array.isArray(value);

// True for object literals and null-prototype objects, including ones created
// in another realm; false for Map, Set, Date, class instances and the like.
const isPlainObject = (value: object): boolean => {
    const prototype = Object.getPrototypeOf(value);
    return prototype === null || Object.getPrototypeOf(prototype) === null;
};

const formatValue = (value: unknown): string => {
    if (typeof value === "string") return `"${value}"`;
    if (typeof value === "number" && Number.isNaN(value)) return "NaN";
    return String(value);
};

const validateOptions = (value: object): MixerOptions => {
    if (!isPlainObject(value)) {
        throw new TypeError(
            `arrayMixer options must be a plain object; received an instance of ${value.constructor?.name ?? "Object"}.`,
        );
    }

    for (const name of Object.keys(value)) {
        if (!optionNames.includes(name)) {
            throw new TypeError(
                `arrayMixer received an unknown option "${name}"; valid options are "limit", "shuffle", "fill", and "random".`,
            );
        }
    }

    const options: MixerOptions = value;

    if (
        options.limit !== undefined &&
        (!Number.isInteger(options.limit) || options.limit < 0)
    ) {
        throw new RangeError(
            `arrayMixer option "limit" must be a non-negative integer; received ${formatValue(options.limit)}.`,
        );
    }

    if (options.fill !== undefined && !fillStrategies.has(options.fill)) {
        throw new TypeError(
            `arrayMixer option "fill" must be one of "repeat", "skip", or "stop"; received ${formatValue(options.fill)}.`,
        );
    }

    if (options.shuffle !== undefined && typeof options.shuffle !== "boolean") {
        throw new TypeError(
            `arrayMixer option "shuffle" must be a boolean; received ${formatValue(options.shuffle)}.`,
        );
    }

    if (options.random !== undefined && typeof options.random !== "function") {
        throw new TypeError(
            `arrayMixer option "random" must be a function; received ${formatValue(options.random)}.`,
        );
    }

    return options;
};

const validateEntries = <T>(entries: unknown[]): MixEntry<T>[] =>
    entries.map((entry, index) => {
        if (!Array.isArray(entry) || entry.length !== 2) {
            throw new TypeError(
                `arrayMixer entry at index ${index} must be a [count, items] tuple.`,
            );
        }

        const [count, items] = entry;

        if (!Number.isInteger(count) || count <= 0) {
            throw new RangeError(
                `arrayMixer entry at index ${index} must use a positive integer count; received ${formatValue(count)}.`,
            );
        }

        if (!Array.isArray(items)) {
            throw new TypeError(
                `arrayMixer entry at index ${index} must provide an array of items as its second value.`,
            );
        }

        return entry as unknown as MixEntry<T>;
    });

const shuffleArray = <T>(arr: T[], random: () => number): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
        const value = random();
        // A value outside [0, 1) would index past the array and lose items.
        if (typeof value !== "number" || !(value >= 0 && value < 1)) {
            throw new RangeError(
                `arrayMixer option "random" must return a number in [0, 1); received ${formatValue(value)}.`,
            );
        }
        const j = Math.floor(value * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

/**
 * Reorder one or more arrays into a single array by interleaving chunks of each.
 *
 * @example
 * ```ts
 * arrayMixer([2, photos], [1, ads]);
 * // => [photo0, photo1, ad0, photo2, photo3, ad1, ...]
 * ```
 *
 * @example With options:
 * ```ts
 * arrayMixer([2, photos], [1, ads], { limit: 10, shuffle: true });
 * ```
 *
 * @example Reproducible shuffle:
 * ```ts
 * arrayMixer([2, photos], [1, ads], { shuffle: true, random: seededRandom });
 * ```
 *
 * The options argument must be a plain object and may be `undefined`.
 * Unknown option names throw a `TypeError`.
 */
export function arrayMixer<T>(...args: MixEntry<T>[]): T[];
export function arrayMixer<T>(...args: [...MixEntry<T>[], MixerOptions | undefined]): T[];
export function arrayMixer<Entries extends readonly MixEntry<unknown>[]>(
    ...args: Entries
): MixedItem<Entries>[];
export function arrayMixer<Entries extends readonly MixEntry<unknown>[]>(
    ...args: [...Entries, MixerOptions | undefined]
): MixedItem<Entries>[];
export function arrayMixer<T>(...args: AnyMixArgs<T>): T[] {
    const last = args[args.length - 1];
    // A trailing `undefined` is an options argument that was not provided.
    const hasOptions = args.length > 0 && (last === undefined || isOptionsCandidate(last));
    const options: MixerOptions = isOptionsCandidate(last) ? validateOptions(last) : {};

    const entries = validateEntries<T>(hasOptions ? args.slice(0, -1) : args);

    if (entries.length === 0) return [];

    // Cycling a source only makes sense when the caller asked for a fixed
    // length. Without `limit`, every item is emitted exactly once.
    const fill: FillStrategy = options.fill ?? (options.limit === undefined ? "skip" : "repeat");

    // State is keyed by source array identity, so repeating the same array on
    // multiple entries continues consuming where the previous entry stopped.
    type SourceState = { items: T[]; consumed: number; skipped: boolean };
    const stateByOriginal = new Map<readonly T[], SourceState>();
    const states: SourceState[] = entries.map(([, original]) => {
        let state = stateByOriginal.get(original);
        if (!state) {
            const items = options.shuffle
                ? shuffleArray([...original], options.random ?? Math.random)
                : [...original];
            state = { items, consumed: 0, skipped: false };
            stateByOriginal.set(original, state);
        }
        return state;
    });
    const counts = entries.map(([count]) => count);

    const totalAvailable = Array.from(stateByOriginal.values())
        .reduce((sum, state) => sum + state.items.length, 0);
    const target = options.limit ?? totalAvailable;

    const result: T[] = [];

    while (result.length < target) {
        let progressed = false;

        for (let i = 0; i < states.length && result.length < target; i++) {
            const state = states[i];
            if (state.skipped) continue;
            const arr = state.items;
            const count = counts[i];
            if (arr.length === 0) {
                // An empty source has nothing to give from the start: "stop"
                // ends here, the other strategies leave it out.
                if (fill === "stop") return result;
                state.skipped = true;
                continue;
            }

            for (let j = 0; j < count && result.length < target; j++) {
                const used = state.consumed;
                if (used >= arr.length) {
                    if (fill === "repeat") {
                        result.push(arr[used % arr.length]);
                        state.consumed += 1;
                        progressed = true;
                    } else if (fill === "skip") {
                        state.skipped = true;
                        break;
                    } else {
                        return result;
                    }
                } else {
                    result.push(arr[used]);
                    state.consumed += 1;
                    progressed = true;
                }
            }
        }

        if (!progressed) break;
    }

    return result;
}
