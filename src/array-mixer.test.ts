import { describe, expect, expectTypeOf, test, vi } from "vitest";
import { arrayMixer, type MixerOptions } from "./array-mixer";

const colors = ["Amber", "Blue", "Cyan", "Dim Gray", "Emerald"];

const musicians = [
    "Al Green", "Bruno Mars", "Caetano Veloso", "Deep Purple", "Ed Sheeran",
    "Franz Ferdinand", "George Michael", "Heaven And Hell", "INXS", "Jorge Ben Jor",
    "Kings of Leon", "Led Zeppelin", "Marvin Gaye", "Norah Jones", "Ozzy Osbourne",
    "Pink Floyd", "Queen", "Rage Against The Machine", "Simply Red", "Tom Jones",
    "U2", "Van Halen", "Wham!", "XX, The", "Yes", "ZZ Top",
];

const animals = ["Alligator", "Bear", "Cat", "Dog", "Elephant"];

describe("arrayMixer (core)", () => {
    test("returns the original list when there's only one entry", () => {
        const mixed = arrayMixer([colors.length, colors]);
        expect(mixed).toEqual(colors);
    });

    test("interleaves two same-size arrays alternately", () => {
        const twoByTwo = arrayMixer([2, colors], [2, animals]);
        const threeByThree = arrayMixer([3, colors], [3, animals]);
        expect(twoByTwo[1]).toBe(colors[1]);
        expect(twoByTwo[3]).toBe(animals[1]);
        expect(threeByThree[0]).toBe(colors[0]);
        expect(threeByThree[3]).toBe(animals[0]);
    });

    test("interleaves two same-size arrays disproportionately", () => {
        const mixed = arrayMixer([5, colors], [2, animals]);
        expect(mixed[4]).toBe(colors[4]);
        expect(mixed[5]).toBe(animals[0]);
        expect(mixed[6]).toBe(animals[1]);
    });

    test("interleaves two different-size arrays alternately", () => {
        const mixed = arrayMixer([3, colors], [3, musicians]);
        expect(mixed[2]).toBe(colors[2]);
        expect(mixed[3]).toBe(musicians[0]);
    });

    test("interleaves two different-size arrays disproportionately", () => {
        const mixed = arrayMixer([2, colors], [21, musicians]);
        expect(mixed[1]).toBe(colors[1]);
        expect(mixed[3]).toBe(musicians[1]);
        expect(mixed[22]).toBe(musicians[20]);
    });

    test("supports repeating the same source on multiple entries", () => {
        const mixed = arrayMixer([2, musicians], [2, colors], [7, musicians]);
        expect(mixed[1]).toBe(musicians[1]);
        expect(mixed[2]).toBe(colors[0]);
        expect(mixed[4]).toBe(musicians[2]);
    });

    test("supports repeating the same source more than twice", () => {
        const mixed = arrayMixer([2, musicians], [2, colors], [3, musicians], [1, colors]);
        expect(mixed[1]).toBe(musicians[1]);
        expect(mixed[2]).toBe(colors[0]);
        expect(mixed[4]).toBe(musicians[2]);
        expect(mixed[7]).toBe(colors[2]);
    });

    test("count of 1 works the same as the old omitted-counter syntax", () => {
        const mixed = arrayMixer([1, colors], [1, musicians]);
        expect(mixed[0]).toBe(colors[0]);
        expect(mixed[1]).toBe(musicians[0]);
    });

    test("default result length equals the sum of input array lengths", () => {
        const mixed = arrayMixer([2, colors], [4, musicians]);
        expect(mixed.length).toBe(colors.length + musicians.length);
    });

    test("combines sibling chunks of the same source", () => {
        const mixed = arrayMixer([2, colors], [1, colors], [4, musicians]);
        expect(mixed[2]).toBe(colors[2]);
        expect(mixed[3]).toBe(musicians[0]);
    });
});

describe("arrayMixer (default fill)", () => {
    const photos = ["p0", "p1", "p2"];
    const ads = ["ad0", "ad1"];

    test("without limit, emits every item exactly once when the ratios do not match", () => {
        expect(arrayMixer([7, photos], [1, ads])).toEqual(["p0", "p1", "p2", "ad0", "ad1"]);
        expect(arrayMixer([1, ["a", "b", "c", "d", "e", "f"]], [1, ["X"]])).toEqual(
            ["a", "X", "b", "c", "d", "e", "f"],
        );
    });

    test("without limit, the result is a permutation of the inputs for any counts and sizes", () => {
        const range = (prefix: string, length: number) =>
            Array.from({ length }, (_, index) => `${prefix}${index}`);

        for (let sizeA = 1; sizeA <= 6; sizeA++) {
            for (let sizeB = 1; sizeB <= 6; sizeB++) {
                for (let countA = 1; countA <= 4; countA++) {
                    for (let countB = 1; countB <= 4; countB++) {
                        const a = range("a", sizeA);
                        const b = range("b", sizeB);
                        const mixed = arrayMixer([countA, a], [countB, b]);
                        expect([...mixed].sort()).toEqual([...a, ...b].sort());
                    }
                }
            }
        }
    });

    test("with limit, sources cycle to reach the requested length", () => {
        expect(arrayMixer([7, photos], [1, ads], { limit: 8 })).toEqual(
            ["p0", "p1", "p2", "p0", "p1", "p2", "p0", "ad0"],
        );
    });

    test("an explicit fill always wins over the default", () => {
        expect(arrayMixer([7, photos], [1, ads], { fill: "repeat" })).toEqual(
            ["p0", "p1", "p2", "p0", "p1"],
        );
        expect(arrayMixer([1, [1, 2]], [1, [9]], { fill: "skip", limit: 6 })).toEqual([1, 9, 2]);
        expect(arrayMixer([2, photos], [1, ads], { fill: "stop" })).toEqual(
            ["p0", "p1", "ad0", "p2"],
        );
    });
});

describe("arrayMixer (empty sources)", () => {
    const cases: Array<[string, Array<[number, number[]]>]> = [
        ["first", [[1, []], [1, [1, 2, 3]]]],
        ["last", [[1, [1, 2, 3]], [1, []]]],
        ["in the middle", [[1, [1, 2]], [1, []], [1, [8, 9]]]],
    ];

    test.each([
        ["first", []],
        ["last", [1]],
        ["in the middle", [1]],
    ])("fill='stop' ends the result when it reaches an empty source placed %s", (position, expected) => {
        const [, entries] = cases.find(([name]) => name === position)!;
        expect(arrayMixer(...entries, { fill: "stop", limit: 6 })).toEqual(expected);
        expect(arrayMixer(...entries, { fill: "stop" })).toEqual(expected);
    });

    test.each([
        ["first", [1, 2, 3]],
        ["last", [1, 2, 3]],
        ["in the middle", [1, 8, 2, 9]],
    ])("fill='skip' leaves out an empty source placed %s", (position, expected) => {
        const [, entries] = cases.find(([name]) => name === position)!;
        expect(arrayMixer(...entries, { fill: "skip", limit: 6 })).toEqual(expected);
        expect(arrayMixer(...entries)).toEqual(expected);
    });

    test.each([
        ["first", [1, 2, 3, 1, 2, 3]],
        ["last", [1, 2, 3, 1, 2, 3]],
        ["in the middle", [1, 8, 2, 9, 1, 8]],
    ])("fill='repeat' leaves out an empty source placed %s and cycles the others", (position, expected) => {
        const [, entries] = cases.find(([name]) => name === position)!;
        expect(arrayMixer(...entries, { limit: 6 })).toEqual(expected);
    });

    test("returns an empty array when every source is empty", () => {
        expect(arrayMixer([1, []], [2, []], { limit: 5 })).toEqual([]);
        expect(arrayMixer([1, []], { fill: "stop" })).toEqual([]);
    });
});

describe("arrayMixer (options)", () => {
    test("limit forces a fixed result length", () => {
        const mixed = arrayMixer([2, colors], [1, animals], { limit: 6 });
        expect(mixed).toHaveLength(6);
    });

    test("limit larger than total cycles via fill='repeat' (default)", () => {
        const mixed = arrayMixer([1, [1, 2]], [1, [9]], { limit: 6 });
        expect(mixed).toEqual([1, 9, 2, 9, 1, 9]);
    });

    test("fill='stop' ends the result when an array runs out", () => {
        const mixed = arrayMixer(
            [2, [1, 2, 3, 4]],
            [1, [9]],
            { limit: 100, fill: "stop" },
        );
        expect(mixed).toEqual([1, 2, 9, 3, 4]);
    });

    test("fill='skip' drops exhausted entries but keeps the others going", () => {
        const mixed = arrayMixer(
            [1, ["a", "b"]],
            [1, ["x", "y", "z", "w"]],
            { fill: "skip", limit: 10 },
        );
        expect(mixed).toEqual(["a", "x", "b", "y", "z", "w"]);
    });

    test("shuffle does not mutate the original array", () => {
        const original = [1, 2, 3, 4, 5];
        const snapshot = [...original];
        const mixed = arrayMixer([5, original], { shuffle: true, random: () => 0 });
        expect(mixed).not.toEqual(snapshot);
        expect(original).toEqual(snapshot);
    });

    test("shuffle uses Math.random by default", () => {
        const spy = vi.spyOn(Math, "random").mockReturnValue(0);
        try {
            expect(arrayMixer([3, [1, 2, 3]], { shuffle: true })).toEqual([2, 3, 1]);
            expect(spy).toHaveBeenCalledTimes(2);
        } finally {
            spy.mockRestore();
        }
    });

    test("preserves element type via generics", () => {
        const mixed = arrayMixer([1, ["a", "b"]], [1, ["c", "d"]]);
        const sample: string = mixed[0];
        expect(typeof sample).toBe("string");
    });

    test("returns an empty array when called with no entries", () => {
        expect(arrayMixer()).toEqual([]);
        expect(arrayMixer({ limit: 5 })).toEqual([]);
    });
});

describe("arrayMixer (runtime validation)", () => {
    test("rejects non-positive counts", () => {
        expect(() => arrayMixer([0, colors])).toThrow(
            "arrayMixer entry at index 0 must use a positive integer count; received 0.",
        );
        expect(() => arrayMixer([-2, colors])).toThrow(
            "arrayMixer entry at index 0 must use a positive integer count; received -2.",
        );
    });

    test("rejects fractional counts and limits", () => {
        expect(() => arrayMixer([1.5, colors])).toThrow(
            "arrayMixer entry at index 0 must use a positive integer count; received 1.5.",
        );
        expect(() => arrayMixer([1, colors], { limit: 2.5 })).toThrow(
            'arrayMixer option "limit" must be a non-negative integer; received 2.5.',
        );
    });

    test("rejects invalid fill and shuffle options", () => {
        expect(() => arrayMixer([1, colors], { fill: "loop" as never })).toThrow(
            'arrayMixer option "fill" must be one of "repeat", "skip", or "stop"; received "loop".',
        );
        expect(() => arrayMixer([1, colors], { shuffle: "yes" as never })).toThrow(
            'arrayMixer option "shuffle" must be a boolean; received "yes".',
        );
    });

    test("rejects malformed runtime entries", () => {
        expect(() => arrayMixer(["bad", colors] as never)).toThrow(
            'arrayMixer entry at index 0 must use a positive integer count; received "bad".',
        );
        expect(() => arrayMixer([1, "not-array"] as never)).toThrow(
            "arrayMixer entry at index 0 must provide an array of items as its second value.",
        );
    });
});

describe("arrayMixer (options argument)", () => {
    const pickOptions = (useOptions: boolean): MixerOptions | undefined =>
        useOptions ? { limit: 2 } : undefined;

    test("treats a trailing undefined as no options", () => {
        expect(arrayMixer([1, colors], pickOptions(false))).toEqual(colors);
        expect(arrayMixer([1, colors], pickOptions(true))).toEqual(colors.slice(0, 2));
        expect(arrayMixer(undefined)).toEqual([]);
    });

    test("accepts an options object without a prototype", () => {
        const options: MixerOptions = Object.assign(Object.create(null), { limit: 2 });
        expect(arrayMixer([1, colors], options)).toEqual(colors.slice(0, 2));
    });

    test("rejects unknown option names instead of ignoring them", () => {
        expect(() => arrayMixer([1, colors], { limt: 2 } as never)).toThrow(
            'arrayMixer received an unknown option "limt"; valid options are "limit", "shuffle", "fill", and "random".',
        );
        expect(() => arrayMixer([1, colors], { Limit: 2 } as never)).toThrow(
            'arrayMixer received an unknown option "Limit"',
        );
        expect(() => arrayMixer([1, colors], { limit: 2, seed: 1 } as never)).toThrow(
            'arrayMixer received an unknown option "seed"',
        );
        expect(() => arrayMixer([1, colors], { limt: 2 } as never)).toThrow(TypeError);
    });

    test.each([
        ["Set", new Set([1])],
        ["Map", new Map()],
        ["Date", new Date(0)],
        ["RegExp", /x/],
        ["Promise", Promise.resolve()],
    ])("rejects a trailing %s instead of treating it as options", (name, value) => {
        expect(() => arrayMixer([1, colors], value as never)).toThrow(
            `arrayMixer options must be a plain object; received an instance of ${name}.`,
        );
    });

    test("rejects class instances and objects that inherit their options", () => {
        class Config {
            limit = 2;
        }

        expect(() => arrayMixer([1, colors], new Config() as never)).toThrow(
            "arrayMixer options must be a plain object; received an instance of Config.",
        );
        expect(() => arrayMixer([1, colors], Object.create({ limit: 1 }) as never)).toThrow(TypeError);
    });

    test("describes a non-plain object that has no constructor", () => {
        const orphan = Object.create(Object.create(Object.create(null)));

        expect(() => arrayMixer([1, colors], orphan as never)).toThrow(
            "arrayMixer options must be a plain object; received an instance of Object.",
        );
    });

    test("only reads options from the last position", () => {
        expect(() => arrayMixer({ limit: 1 } as never, [1, colors])).toThrow(
            "arrayMixer entry at index 0 must be a [count, items] tuple.",
        );
        expect(() => arrayMixer([1, colors], { limit: 1 } as never, { limit: 2 })).toThrow(
            "arrayMixer entry at index 1 must be a [count, items] tuple.",
        );
        expect(() => arrayMixer([1, colors], null as never)).toThrow(
            "arrayMixer entry at index 1 must be a [count, items] tuple.",
        );
    });
});

describe("arrayMixer (types)", () => {
    type Photo = { kind: "photo"; url: string };
    type Ad = { kind: "ad"; sponsor: string };

    const photos: Photo[] = [
        { kind: "photo", url: "/1.jpg" },
        { kind: "photo", url: "/2.jpg" },
    ];
    const ads: Ad[] = [{ kind: "ad", sponsor: "ACME" }];

    test("infers the union of the item types of every source", () => {
        const feed = arrayMixer([2, photos], [1, ads]);
        expectTypeOf(feed).toEqualTypeOf<(Photo | Ad)[]>();
        expect(feed).toEqual([photos[0], photos[1], ads[0]]);

        const primitives = arrayMixer([1, ["a"]], [1, [1]], [1, [true]]);
        expectTypeOf(primitives).toEqualTypeOf<(string | number | boolean)[]>();
        expect(primitives).toEqual(["a", 1, true]);
    });

    test("keeps the union when options are passed", () => {
        const feed = arrayMixer([2, photos], [1, ads], { limit: 2 });
        expectTypeOf(feed).toEqualTypeOf<(Photo | Ad)[]>();
        expect(feed).toEqual(photos);

        const noOptions: MixerOptions | undefined = undefined;
        expectTypeOf(arrayMixer([2, photos], [1, ads], noOptions)).toEqualTypeOf<(Photo | Ad)[]>();
    });

    test("keeps a single item type when every source has the same type", () => {
        expectTypeOf(arrayMixer([1, colors], [2, animals])).toEqualTypeOf<string[]>();
        expectTypeOf(arrayMixer([1, colors], { shuffle: true })).toEqualTypeOf<string[]>();
    });

    test("still accepts an explicit item type", () => {
        const feed = arrayMixer<Photo | Ad>([2, photos], [1, ads]);
        expectTypeOf(feed).toEqualTypeOf<(Photo | Ad)[]>();
    });

    test("infers from entries that are built dynamically", () => {
        const entries: Array<[number, string[]] | [number, number[]]> = [[1, ["a"]], [1, [1]]];
        expectTypeOf(arrayMixer(...entries)).toEqualTypeOf<(string | number)[]>();
        expectTypeOf(arrayMixer(...entries, { limit: 1 })).toEqualTypeOf<(string | number)[]>();
    });

    test("rejects malformed calls at compile time", () => {
        expect(() => {
            // @ts-expect-error the count must be a number
            arrayMixer(["2", photos], [1, ads]);
        }).toThrow(RangeError);
        expect(() => {
            // @ts-expect-error the items must be an array
            arrayMixer([2, "photos"], [1, ads]);
        }).toThrow(TypeError);
        expect(() => {
            // @ts-expect-error option names are checked
            arrayMixer([2, photos], [1, ads], { limt: 3 });
        }).toThrow(TypeError);
    });
});

describe("arrayMixer (shuffle with a custom random generator)", () => {
    // mulberry32: a small seeded generator, enough for reproducible tests.
    const seeded = (seed: number) => () => {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    test("applies Fisher-Yates with the values the generator returns", () => {
        const shuffled = (random: () => number) =>
            arrayMixer([4, [1, 2, 3, 4]], { shuffle: true, random });

        expect(shuffled(() => 0)).toEqual([2, 3, 4, 1]);
        expect(shuffled(() => 0.5)).toEqual([1, 4, 2, 3]);
        expect(shuffled(() => 0.999)).toEqual([1, 2, 3, 4]);
    });

    test("draws one value per swap and shuffles each source only once", () => {
        const random = vi.fn(() => 0);
        const shared = [1, 2, 3];

        const mixed = arrayMixer([1, shared], [1, ["a", "b"]], [1, shared], { shuffle: true, random });

        expect(random).toHaveBeenCalledTimes(3);
        expect(mixed).toEqual([2, "b", 3, 1, "a"]);
    });

    test("is reproducible with a seeded generator", () => {
        const items = Array.from({ length: 50 }, (_, index) => index);
        const shuffled = (seed: number) =>
            arrayMixer([50, items], { shuffle: true, random: seeded(seed) });

        expect(shuffled(42)).toEqual(shuffled(42));
        expect(shuffled(7)).not.toEqual(shuffled(42));
        expect([...shuffled(42)].sort((a, b) => a - b)).toEqual(items);
    });

    test("ignores the generator when shuffle is off", () => {
        const random = vi.fn(() => 0);

        expect(arrayMixer([3, [1, 2, 3]], { random })).toEqual([1, 2, 3]);
        expect(random).not.toHaveBeenCalled();
    });

    test("rejects a generator that is not a function", () => {
        expect(() => arrayMixer([1, colors], { shuffle: true, random: 42 as never })).toThrow(
            'arrayMixer option "random" must be a function; received 42.',
        );
    });

    test.each([1, 1.5, -0.1, Number.NaN, "0.5"])(
        "rejects a generator that returns %s instead of a number in [0, 1)",
        (value) => {
            expect(() =>
                arrayMixer([3, [1, 2, 3]], { shuffle: true, random: () => value as number }),
            ).toThrow(RangeError);
        },
    );
});
