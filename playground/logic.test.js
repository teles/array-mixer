import { describe, expect, test } from "vitest";
import { arrayMixer } from "../src/array-mixer";
import { MAX_SEED, describeRounds, seededRandom, seededRandomCode, splitRounds } from "./logic.js";

const tag = (source, values) => values.map((value) => ({ source, value }));
const sourceOf = (item) => item.source;
const numbered = (name, length) => Array.from({ length }, (_, index) => `${name}${index + 1}`);

/** Every combination of one value from each list. */
const combinations = (...lists) => lists.reduce(
    (rows, list) => rows.flatMap((row) => list.map((value) => [...row, value])),
    [[]],
);

describe("splitRounds", () => {
    const photos = tag("photos", numbered("p", 6));
    const ads = tag("ads", numbered("a", 3));
    const pattern = [{ source: "photos", count: 2 }, { source: "ads", count: 1 }];
    const values = (rounds) => rounds.map((round) => round.map((part) => part.items.map((item) => item.value)));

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
        const related = tag("related", numbered("r", 7));
        const sponsored = tag("sponsored", numbered("s", 2));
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

    const expectPartFits = (part, { source, count }) => {
        expect(part.items.length).toBeLessThanOrEqual(count);
        expect(part.items.every((item) => item.source === source)).toBe(true);
    };

    const expectFaithfulRounds = (rounds, entries, result, fill) => {
        expect(rounds.flatMap((round) => round.flatMap((part) => part.items))).toEqual(result);
        rounds.forEach((round) => round.forEach((part) => expectPartFits(part, entries[part.entry])));

        // Sources that cycle never run out, so every round but the last is complete.
        const complete = rounds.slice(0, fill === "repeat" ? -1 : 0);

        complete.forEach((round) => {
            expect(round.map((part) => part.items.length)).toEqual(entries.map((entry) => entry.count));
        });
    };

    test("loses no item and keeps the order, for any pattern, size and fill strategy", () => {
        const sizes = [1, 2, 3, 4, 5];
        const counts = [1, 2, 3];
        const setups = combinations(sizes, sizes, counts, counts, ["repeat", "skip", "stop"]);

        expect(setups).toHaveLength(675);

        for (const [sizeA, sizeB, countA, countB, fill] of setups) {
            const entries = [{ source: "a", count: countA }, { source: "b", count: countB }];
            const result = arrayMixer(
                [countA, tag("a", numbered("a", sizeA))],
                [countB, tag("b", numbered("b", sizeB))],
                { fill, limit: 12 },
            );

            expectFaithfulRounds(splitRounds(entries, result, sourceOf), entries, result, fill);
        }
    });
});

describe("describeRounds", () => {
    /** What the library does when the call has no fill. */
    const defaultFill = (options) => ("limit" in options ? "repeat" : "skip");

    /** Mixes tagged arrays, one per source name, and describes the result. */
    const describeMix = (entries, options) => {
        const arrays = new Map(entries.map(([, source, size]) => [source, tag(source, numbered(source, size))]));
        const result = arrayMixer(...entries.map(([count, source]) => [count, arrays.get(source)]), options);

        return describeRounds({
            pattern: entries.map(([count, source]) => ({ source, count })),
            result,
            sourceOf,
            sizes: new Map([...arrays].map(([source, items]) => [source, items.length])),
            fill: options.fill ?? defaultFill(options),
            limit: options.limit,
        });
    };

    const mark = ({ item, repeated }) => `${item.value}${repeated ? "*" : ""}`;
    const partMarks = (part) => `${part.items.map(mark).join(" ")}${part.ranOut ? " (out)" : ""}`;
    const marks = ({ rounds }) => rounds.map((round) => round.map(partMarks).join(" | "));

    test("reports a result where every item was emitted once", () => {
        const mix = describeMix([[2, "p", 6], [1, "a", 3]], {});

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

        expect(mix.rounds).toEqual([]);
        expect(mix.ending.reason).toBe("stopped");
        expect("source" in mix.ending && typeof mix.ending.source).toBe("undefined");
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
        const mix = describeMix([[2, "r", 5], [1, "s", 4], [2, "r", 5]], {});

        expect(marks(mix)).toEqual(["r1 r2 | s1 | r3 r4", "r5 (out) | s2 | ", " | s3 | ", " | s4 | "]);
        expect(mix.ending).toEqual({ reason: "complete" });
    });

    /** For each reason an ending can give, whether it is true of the result. */
    const reasonHolds = {
        complete: ({ length, distinct, total }) => length === total && distinct === total,
        limit: ({ length, limit }) => length === limit,
        "default-length": ({ length, distinct, total, limit }) => typeof limit !== "number" && length === total && distinct < total,
        stopped: ({ length, fill, target }) => fill === "stop" && length < target,
        exhausted: ({ length, fill, limit, total }) => fill === "skip" && length < limit && length === total,
    };

    const expectSourcesMakeSense = ({ rounds, ending }, fill) => {
        const out = rounds.flatMap((round) => round.filter((part) => part.ranOut).map((part) => part.entry));

        // Each source runs out at most once, and a source that cycles never does.
        expect(new Set(out).size).toBe(out.length);
        expect(fill === "repeat" && out.length > 0).toBe(false);
        expect(ending.reason !== "stopped" || ["a", "b"].includes(ending.source)).toBe(true);
    };

    const expectConsistent = (mix, { total, fill, limit }) => {
        const items = mix.rounds.flatMap((round) => round.flatMap((part) => part.items));
        const distinct = new Set(items.map(({ item }) => item)).size;
        const facts = { length: items.length, distinct, total, fill, limit, target: limit ?? total };

        // Every item beyond the first appearance of each one is marked, and only those.
        expect(items.filter(({ repeated }) => repeated)).toHaveLength(items.length - distinct);
        expect(reasonHolds[mix.ending.reason](facts)).toBe(true);
        expectSourcesMakeSense(mix, fill);
    };

    test("agrees with the library for any pattern, size, limit and fill strategy", () => {
        const sizes = [1, 2, 3, 4];
        const limits = [{}, { limit: 1 }, { limit: 5 }, { limit: 12 }];
        const setups = combinations(sizes, sizes, [1, 2, 3], ["repeat", "skip", "stop"], limits);

        expect(setups).toHaveLength(576);

        for (const [sizeA, sizeB, countA, fill, limit] of setups) {
            const mix = describeMix([[countA, "a", sizeA], [2, "b", sizeB]], { fill, ...limit });

            expectConsistent(mix, { total: sizeA + sizeB, fill, ...limit });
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
        const values = draw(seededRandom(7), 10000);

        expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
        expect(Math.max(...values)).toBeLessThan(1);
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
    const draw = (random, times) => Array.from({ length: times }, () => random());

    test.each([0, 1, 42, 123456, MAX_SEED])("declares the same generator the page uses, for seed %i", (seed) => {
        expect(draw(declared(seededRandomCode(seed)), 200)).toEqual(draw(seededRandom(seed), 200));
    });

    test("writes the seed into the code", () => {
        expect(seededRandomCode(123456)).toContain("let seed = 123456;");
    });

    test("has no type annotations, so it runs as JavaScript too", () => {
        expect(seededRandomCode(1)).not.toMatch(/: (number|\(\))/);
    });
});
