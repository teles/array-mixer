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
        arrayMixer([5, original], { shuffle: true });
        expect(original).toEqual(snapshot);
    });

    test("shuffle reorders inputs deterministically when Math.random is mocked", () => {
        const spy = vi.spyOn(Math, "random").mockReturnValue(0);
        try {
            const mixed = arrayMixer([3, [1, 2, 3]], { shuffle: true });
            expect(mixed).toHaveLength(3);
            expect(mixed.sort()).toEqual([1, 2, 3]);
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
            'arrayMixer received an unknown option "limt"; valid options are "limit", "shuffle", and "fill".',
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
