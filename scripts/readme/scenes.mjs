// Runs the calls the README animations show through the library, so the drawings
// can only show what arrayMixer really returns.
import { describeRounds } from "../../playground/logic.js";
import { arrayMixer } from "../../src/array-mixer.ts";

/**
 * @typedef {{ label: string, source: string }} Item An item of a source array.
 * @typedef {{ name: string, items: Item[] }} Source A named source array.
 * @typedef {{ item: Item, repeated: boolean, round: number, entry: number }} Step One item of the result, in order.
 * @typedef {{ entries: Array<[number, Source]>, sources: Source[], result: Item[], rounds: object[], ending: object }} Mixed
 */

/**
 * A source array whose items know their label and the array they belong to.
 *
 * @param {string} name The variable name the README uses for the array.
 * @param {string[]} labels One label per item.
 * @returns {Source}
 */
export const source = (name, labels) => ({ name, items: labels.map((label) => ({ label, source: name })) });

/**
 * Labels such as p1, p2, p3.
 *
 * @param {string} prefix
 * @param {number} total
 * @param {number} [first] The number of the first label.
 * @returns {string[]}
 */
export const numbered = (prefix, total, first = 1) => Array.from({ length: total }, (_, index) => `${prefix}${index + first}`);

/** The strategy the library uses when the call does not name one. */
const defaultFill = (options) => ("limit" in options ? "repeat" : "skip");

/**
 * Calls arrayMixer and describes its result round by round.
 *
 * @param {Array<[number, Source]>} entries The tuples of the call.
 * @param {{ limit?: number, fill?: "repeat" | "skip" | "stop" }} [options]
 * @returns {Mixed}
 */
export function mix(entries, options = {}) {
    const sources = [...new Set(entries.map(([, from]) => from))];
    const result = arrayMixer(...entries.map(([count, from]) => [count, from.items]), options);
    const { rounds, ending } = describeRounds({
        pattern: entries.map(([count, from]) => ({ source: from.name, count })),
        result,
        sourceOf: (item) => item.source,
        sizes: new Map(sources.map((from) => [from.name, from.items.length])),
        fill: options.fill ?? defaultFill(options),
        limit: options.limit,
    });

    return { entries, sources, result, rounds, ending };
}

/**
 * The result as a flat list of steps that remember their round and their tuple.
 *
 * @param {Mixed} mixed
 * @returns {Step[]}
 */
export const stepsOf = (mixed) =>
    mixed.rounds.flatMap((round, roundIndex) =>
        round.flatMap((part) => part.items.map(({ item, repeated }) => ({ item, repeated, round: roundIndex, entry: part.entry }))),
    );

/**
 * The position of an item's source among the sources of the call, which picks its color.
 *
 * @param {Mixed} mixed
 * @param {Item} item
 * @returns {number}
 */
export const colorOf = (mixed, item) => mixed.sources.findIndex((from) => from.name === item.source);
