import { describe, expect, test } from "vitest";
import { arrayMixer } from "../src/array-mixer";
import { splitRounds } from "./logic.js";

const tag = (source, values) => values.map((value) => ({ source, value }));
const sourceOf = (item) => item.source;
const values = (rounds) => rounds.map((round) => round.map((part) => part.items.map((item) => item.value)));

describe("splitRounds", () => {
    const photos = tag("photos", ["p1", "p2", "p3", "p4", "p5", "p6"]);
    const ads = tag("ads", ["a1", "a2", "a3"]);
    const pattern = [{ source: "photos", count: 2 }, { source: "ads", count: 1 }];

    test("groups a result into one array per pass over the pattern", () => {
        const result = arrayMixer([2, photos], [1, ads]);

        expect(values(splitRounds(pattern, result, sourceOf))).toEqual([
            [["p1", "p2"], ["a1"]],
            [["p3", "p4"], ["a2"]],
            [["p5", "p6"], ["a3"]],
        ]);
    });

    test("keeps an empty part for an entry whose source has run out", () => {
        const result = arrayMixer([2, photos], [1, ads.slice(0, 1)]);

        expect(values(splitRounds(pattern, result, sourceOf))).toEqual([
            [["p1", "p2"], ["a1"]],
            [["p3", "p4"], []],
            [["p5", "p6"], []],
        ]);
    });

    test("starts a new round when the first source is the one that ran out", () => {
        const result = arrayMixer([2, photos.slice(0, 3)], [1, ads]);

        expect(values(splitRounds(pattern, result, sourceOf))).toEqual([
            [["p1", "p2"], ["a1"]],
            [["p3"], ["a2"]],
            [[], ["a3"]],
        ]);
    });

    test("follows a source that cycles to reach a limit", () => {
        const result = arrayMixer([2, photos.slice(0, 3)], [1, ads.slice(0, 1)], { limit: 8 });

        expect(values(splitRounds(pattern, result, sourceOf))).toEqual([
            [["p1", "p2"], ["a1"]],
            [["p3", "p1"], ["a1"]],
            [["p2", "p3"], []],
        ]);
    });

    test("tells apart two entries that read from the same array", () => {
        const related = tag("related", ["r1", "r2", "r3", "r4", "r5", "r6", "r7"]);
        const sponsored = tag("sponsored", ["s1", "s2"]);
        const shared = [
            { source: "related", count: 2 },
            { source: "sponsored", count: 1 },
            { source: "related", count: 1 },
        ];
        const result = arrayMixer([2, related], [1, sponsored], [1, related]);

        expect(values(splitRounds(shared, result, sourceOf))).toEqual([
            [["r1", "r2"], ["s1"], ["r3"]],
            [["r4", "r5"], ["s2"], ["r6"]],
            [["r7"], [], []],
        ]);
    });

    test("numbers each part with the position of its entry", () => {
        const [round] = splitRounds(pattern, arrayMixer([2, photos], [1, ads]), sourceOf);

        expect(round.map((part) => part.entry)).toEqual([0, 1]);
    });

    test("returns no rounds for an empty result", () => {
        expect(splitRounds(pattern, [], sourceOf)).toEqual([]);
    });

    test("stops at an item that no entry of the pattern accepts", () => {
        const result = [...photos.slice(0, 2), ...tag("videos", ["v1"]), ...ads];

        expect(values(splitRounds(pattern, result, sourceOf))).toEqual([[["p1", "p2"], []]]);
    });

    test("loses no item and keeps the order, for any pattern, size and fill strategy", () => {
        const fills = ["repeat", "skip", "stop"];

        for (let sizeA = 1; sizeA <= 5; sizeA++) {
            for (let sizeB = 1; sizeB <= 5; sizeB++) {
                for (let countA = 1; countA <= 3; countA++) {
                    for (let countB = 1; countB <= 3; countB++) {
                        for (const fill of fills) {
                            const a = tag("a", Array.from({ length: sizeA }, (_, index) => `a${index}`));
                            const b = tag("b", Array.from({ length: sizeB }, (_, index) => `b${index}`));
                            const entries = [{ source: "a", count: countA }, { source: "b", count: countB }];
                            const result = arrayMixer([countA, a], [countB, b], { fill, limit: 12 });
                            const rounds = splitRounds(entries, result, sourceOf);

                            expect(rounds.flatMap((round) => round.flatMap((part) => part.items))).toEqual(result);

                            for (const round of rounds) {
                                round.forEach((part, index) => {
                                    const { source, count } = entries.at(index);

                                    expect(part.items.length).toBeLessThanOrEqual(count);
                                    expect(part.items.every((item) => item.source === source)).toBe(true);
                                });
                            }

                            // Sources that cycle never run out, so every round but the last is complete.
                            if (fill === "repeat") {
                                for (const round of rounds.slice(0, -1)) {
                                    expect(round.map((part) => part.items.length)).toEqual([countA, countB]);
                                }
                            }
                        }
                    }
                }
            }
        }
    });
});
