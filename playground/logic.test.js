import { describe, expect, test } from "vitest";
import { arrayMixer } from "../src/array-mixer";
import { MAX_SEED, describeRounds, seededRandom, seededRandomCode, splitRounds } from "./logic.js";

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

describe("describeRounds", () => {
    const describeMix = (entries, options = {}) => {
        const arrays = new Map();

        for (const [, source, size] of entries) {
            if (!arrays.has(source)) {
                arrays.set(source, tag(source, Array.from({ length: size }, (_, index) => `${source}${index + 1}`)));
            }
        }

        const result = arrayMixer(...entries.map(([count, source]) => [count, arrays.get(source)]), options);

        return describeRounds({
            pattern: entries.map(([count, source]) => ({ source, count })),
            result,
            sourceOf,
            sizes: new Map([...arrays].map(([source, items]) => [source, items.length])),
            // What the library does when the call has no fill.
            fill: options.fill ?? (options.limit === undefined ? "skip" : "repeat"),
            limit: options.limit,
        });
    };

    const marks = ({ rounds }) => rounds.map((round) => round
        .map((part) => part.items.map(({ item, repeated }) => `${item.value}${repeated ? "*" : ""}`).join(" ") + (part.ranOut ? " (out)" : ""))
        .join(" | "));

    test("reports a result where every item was emitted once", () => {
        const mix = describeMix([[2, "p", 6], [1, "a", 3]]);

        expect(marks(mix)).toEqual(["p1 p2 | a1", "p3 p4 | a2", "p5 p6 | a3"]);
        expect(mix.ending).toEqual({ reason: "complete" });
    });

    test("marks the items that come back when a source cycles", () => {
        const mix = describeMix([[2, "p", 3], [1, "a", 1]], { limit: 8 });

        expect(marks(mix)).toEqual(["p1 p2 | a1", "p3 p1* | a1*", "p2* p3* | "]);
        expect(mix.ending).toEqual({ reason: "limit" });
    });

    test("does not mark equal values that are different items", () => {
        const twins = [{ source: "t", value: "same" }, { source: "t", value: "same" }];
        const mix = describeRounds({
            pattern: [{ source: "t", count: 1 }],
            result: arrayMixer([1, twins]),
            sourceOf,
            sizes: new Map([["t", 2]]),
            fill: "skip",
        });

        expect(marks(mix)).toEqual(["same", "same"]);
    });

    test("marks the round in which a skipped source could not fill its slot", () => {
        const mix = describeMix([[3, "u", 5], [1, "n", 6], [1, "b", 3]], { limit: 16, fill: "skip" });

        expect(marks(mix)).toEqual([
            "u1 u2 u3 | n1 | b1",
            "u4 u5 (out) | n2 | b2",
            " | n3 | b3",
            " | n4 |  (out)",
            " | n5 | ",
            " | n6 | ",
        ]);
        expect(mix.ending).toEqual({ reason: "exhausted" });
    });

    test("names the source that stopped the result", () => {
        const mix = describeMix([[2, "a", 4], [1, "b", 1]], { limit: 100, fill: "stop" });

        expect(marks(mix)).toEqual(["a1 a2 | b1", "a3 a4 |  (out)"]);
        expect(mix.ending).toEqual({ reason: "stopped", source: "b" });
    });

    test("names the first source when the stop happens at the start of a round", () => {
        const mix = describeMix([[1, "a", 1], [2, "b", 2], [1, "c", 3]], { limit: 9, fill: "stop" });

        expect(marks(mix)).toEqual(["a1 | b1 b2 | c1"]);
        expect(mix.ending).toEqual({ reason: "stopped", source: "a" });
    });

    test("reports an empty result that stopped without a pattern", () => {
        const mix = describeRounds({ pattern: [], result: [], sourceOf, sizes: new Map([["a", 1]]), fill: "stop" });

        expect(mix).toEqual({ rounds: [], ending: { reason: "stopped", source: undefined } });
    });

    test("reports a stop that happens when everything was emitted as complete", () => {
        const mix = describeMix([[1, "a", 2], [1, "b", 2]], { fill: "stop" });

        expect(mix.ending).toEqual({ reason: "complete" });
    });

    test("does not call a part cut by the limit a source that ran out", () => {
        const mix = describeMix([[2, "p", 6], [1, "a", 3]], { limit: 4, fill: "skip" });

        expect(marks(mix)).toEqual(["p1 p2 | a1", "p3 | "]);
        expect(mix.ending).toEqual({ reason: "limit" });
    });

    test("reports the default length when sources cycle without a limit", () => {
        const mix = describeMix([[2, "p", 2], [1, "a", 4]], { fill: "repeat" });

        expect(marks(mix)).toEqual(["p1 p2 | a1", "p1* p2* | a2"]);
        expect(mix.ending).toEqual({ reason: "default-length" });
    });

    test("marks a source read by two entries once, where it first comes up short", () => {
        const mix = describeMix([[2, "r", 5], [1, "s", 4], [2, "r", 5]]);

        expect(marks(mix)).toEqual(["r1 r2 | s1 | r3 r4", "r5 (out) | s2 | ", " | s3 | ", " | s4 | "]);
        expect(mix.ending).toEqual({ reason: "complete" });
    });

    test("agrees with the library for any pattern, size, limit and fill strategy", () => {
        for (let sizeA = 1; sizeA <= 4; sizeA++) {
            for (let sizeB = 1; sizeB <= 4; sizeB++) {
                for (let countA = 1; countA <= 3; countA++) {
                    for (const fill of ["repeat", "skip", "stop"]) {
                        for (const limit of [undefined, 1, 5, 12]) {
                            const mix = describeMix([[countA, "a", sizeA], [2, "b", sizeB]], { fill, ...(limit === undefined ? {} : { limit }) });
                            const items = mix.rounds.flatMap((round) => round.flatMap((part) => part.items));
                            const length = items.length;
                            const total = sizeA + sizeB;
                            const distinct = new Set(items.map(({ item }) => item)).size;

                            // Every item beyond the first appearance of each one is marked, and only those.
                            expect(items.filter(({ repeated }) => repeated).length).toBe(length - distinct);

                            const expected = {
                                complete: length === total && distinct === total,
                                limit: length === limit,
                                "default-length": limit === undefined && length === total && distinct < total,
                                stopped: fill === "stop" && length < (limit ?? total),
                                exhausted: fill === "skip" && length < limit && length === total,
                            };

                            expect(expected[mix.ending.reason]).toBe(true);

                            // Only sources that cannot cycle run out, and each one at most once.
                            const out = mix.rounds.flatMap((round) => round.filter((part) => part.ranOut).map((part) => part.entry));

                            expect(new Set(out).size).toBe(out.length);
                            expect(fill === "repeat" ? out.length : 0).toBe(0);

                            if (mix.ending.reason === "stopped") {
                                expect(["a", "b"]).toContain(mix.ending.source);
                            }
                        }
                    }
                }
            }
        }
    });
});

describe("seededRandom", () => {
    const draw = (random, times) => Array.from({ length: times }, () => random());

    test("gives the same sequence for the same seed", () => {
        expect(draw(seededRandom(42), 50)).toEqual(draw(seededRandom(42), 50));
    });

    test("gives different sequences for different seeds", () => {
        expect(draw(seededRandom(1), 5)).not.toEqual(draw(seededRandom(2), 5));
    });

    // A link or a code sample with a seed must keep giving the same order.
    test("keeps the sequence of each seed stable", () => {
        expect(draw(seededRandom(0), 3)).toEqual([0.26642920868471265, 0.0003297457005828619, 0.2232720274478197]);
        expect(draw(seededRandom(1), 3)).toEqual([0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
        expect(draw(seededRandom(MAX_SEED), 3)).toEqual([0.8964226141106337, 0.189478256739676, 0.7156526781618595]);
    });

    test("stays in the range the random option requires", () => {
        const random = seededRandom(7);

        for (const value of draw(random, 10000)) {
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThan(1);
        }
    });

    test("shuffles the same way every time when passed to the library", () => {
        const items = Array.from({ length: 20 }, (_, index) => index);
        const shuffled = () => arrayMixer([1, items], { shuffle: true, random: seededRandom(3) });

        expect(shuffled()).toEqual(shuffled());
        expect(shuffled()).not.toEqual(items);
        expect([...shuffled()].sort((a, b) => a - b)).toEqual(items);
    });
});

describe("seededRandomCode", () => {
    // Runs the code the way a reader would, and hands back the generator it declares.
    const declared = (code) => new Function(`${code}\nreturn random;`)();

    test("declares the same generator the page uses", () => {
        for (const seed of [0, 1, 42, 123456, MAX_SEED]) {
            const fromCode = declared(seededRandomCode(seed));
            const fromPage = seededRandom(seed);

            for (let index = 0; index < 200; index++) {
                expect(fromCode()).toBe(fromPage());
            }
        }
    });

    test("writes the seed into the code", () => {
        expect(seededRandomCode(123456)).toContain("let seed = 123456;");
    });

    test("has no type annotations, so it runs as JavaScript too", () => {
        expect(seededRandomCode(1)).not.toMatch(/: (number|\(\))/);
    });
});
