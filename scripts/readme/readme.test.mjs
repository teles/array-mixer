import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { arrayMixer } from "../../src/array-mixer.ts";
import { animations } from "./animations.mjs";

const readme = readFileSync("README.md", "utf8");
const drawn = animations();
const names = Object.keys(drawn);

const committed = new Map([
    ["mixing.svg", readFileSync(".readme/images/mixing.svg", "utf8")],
    ["fill.svg", readFileSync(".readme/images/fill.svg", "utf8")],
    ["feed.svg", readFileSync(".readme/images/feed.svg", "utf8")],
    ["slots.svg", readFileSync(".readme/images/slots.svg", "utf8")],
    ["gallery.svg", readFileSync(".readme/images/gallery.svg", "utf8")],
]);

/** Labels such as p1, p2, p3. */
const labels = (prefix, total, first = 1) => Array.from({ length: total }, (_, index) => `${prefix}${index + first}`);

/** The items a file draws, in the order of the result. */
const itemsIn = (svg) =>
    [...svg.matchAll(/data-step="(\d+)" data-item="([^"]+)"/g)].sort(([, left], [, right]) => left - right).map(([, , label]) => label);

/** The anchor GitHub gives a heading. */
const anchorOf = (heading) =>
    heading
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s/g, "-");

describe("the animations of the README", () => {
    const photos = labels("p", 3);
    const ads = labels("a", 3);
    const related = labels("Related link ", 6);

    // What the library returns for the call each file shows, worked out here with plain arrays.
    const expected = new Map([
        ["mixing.svg", arrayMixer([2, labels("p", 6)], [1, ads])],
        [
            "fill.svg",
            ["repeat", "skip", "stop"].flatMap((fill) => arrayMixer([2, photos], [1, ads], { limit: 9, fill })),
        ],
        ["feed.svg", arrayMixer([7, labels("photo ", 14)], [1, labels("ad ", 2)])],
        ["slots.svg", arrayMixer([4, related], [2, labels("Sponsored link ", 2)], [2, related])],
        ["gallery.svg", arrayMixer([2, labels("M", 5, 0)], [3, labels("S", 9, 0)], [1, labels("L", 3, 0)])],
    ]);

    test.each(names)("%s draws the items arrayMixer returns, in order", (name) => {
        expect(itemsIn(drawn[name].svg)).toEqual(expected.get(name));
    });

    test.each(names)("%s is committed as the script writes it", (name) => {
        expect(committed.get(name)).toBe(drawn[name].svg);
    });

    test.each(names)("%s rests on its last frame for readers who ask for less motion", (name) => {
        expect(drawn[name].svg).toContain("@media (prefers-reduced-motion:reduce){*{animation:none!important}}");
    });

    test.each(names)("%s has a title and a description", (name) => {
        expect(drawn[name].svg).toMatch(/<title id="t">[^<]+<\/title><desc id="d">[^<]+<\/desc>/);
    });

    test("the three fill strategies give results of different lengths", () => {
        expect(drawn["fill.svg"].shows.map((mixed) => mixed.result.length)).toEqual([9, 6, 4]);
    });
});

describe("the README", () => {
    // The text alternative of each animation the README shows, by file name.
    const shown = new Map(
        [...readme.matchAll(/<img src="\.\/\.readme\/images\/([\w.]+)" width="760" alt="([^"]*)">/g)].map(([, name, alt]) => [name, alt]),
    );

    test.each(names)("shows %s with a text alternative", (name) => {
        expect(String(shown.get(name)).length).toBeGreaterThan(40);
    });

    test.each([
        "arrayMixer([2, photos], [1, ads]);",
        "arrayMixer([7, photos], [1, ads]);",
        "arrayMixer([4, related], [2, sponsored], [2, related]);",
        "arrayMixer([2, medium], [3, small], [1, large]);",
    ])("has the animated call %s as code", (call) => {
        expect(readme).toContain(call);
    });

    test("states the result of the quick start as the library gives it", () => {
        const result = arrayMixer([2, ["p1", "p2", "p3", "p4", "p5", "p6"]], [1, ["a1", "a2", "a3"]]);

        expect(readme).toContain(`// => ${JSON.stringify(result).replaceAll(",", ", ")}`);
    });

    test("states the results of the fill animation in its text alternative", () => {
        const [repeat, skip, stop] = ["repeat", "skip", "stop"].map((fill) =>
            arrayMixer([2, ["p1", "p2", "p3"]], [1, ["a1", "a2", "a3"]], { limit: 9, fill }).join(", "),
        );

        expect(readme).toContain(`repeat gives 9 items: ${repeat}. skip gives 6 items: ${skip}. stop gives 4 items: ${stop}.`);
    });

    test("links its table of contents to headings that exist", () => {
        const headings = new Set([...readme.matchAll(/^#{2,3} (.+)$/gm)].map(([, heading]) => anchorOf(heading)));
        const links = [...readme.matchAll(/\]\(#([^)]+)\)/g)].map(([, anchor]) => anchor);

        expect(links.length).toBeGreaterThan(5);
        expect(links.filter((anchor) => !headings.has(anchor))).toEqual([]);
    });

    test("points only to images that are in the repository", () => {
        const images = [...readme.matchAll(/src="\.\/\.readme\/images\/([\w.]+)"/g)].map(([, name]) => name);

        expect(images.sort()).toEqual(["feed.svg", "fill.svg", "gallery.svg", "logo.png", "mixing.svg", "slots.svg"]);
    });
});
