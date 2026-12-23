<h1 align="center">
  <br>
   <img src="./.readme/images/logo.png" alt="Logo ArrayMixer" title="Logo ArrayMixer by  cliparteles ( https://openclipart.org/user-detail/cliparteles )" />
  <br>
</h1>
<p align="center">
<a href="https://www.npmjs.com/package/array-mixer"><img src="https://img.shields.io/npm/v/array-mixer.svg"></a>
<a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/types-TypeScript-3178c6.svg"></a>
</p>

<p align="center">
  <strong>ArrayMixer</strong> is a tiny TypeScript-friendly utility (about 1.3&nbsp;kB gzipped) for interleaving any number of arrays in a fully customizable order.<br>
  Powerful, dependency-free, and easy to use.
</p>

<p align="center">
  <img src="./.readme/images/mixing.svg" width="760" alt="Animation of arrayMixer([2, photos], [1, ads]): two photos, then one ad, three times. The result is p1, p2, a1, p3, p4, a2, p5, p6, a3.">
</p>

## Table of contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Playground and docs](#playground-and-docs)
- [Examples](#examples)
- [API](#api)
  - [`arrayMixer(...entries, options?)`](#arraymixerentries-options)
  - [`MixEntry<T>`](#mixentryt)
  - [`MixerOptions`](#mixeroptions)
- [TypeScript support](#typescript-support)
- [Upgrading](#upgrading)
  - [Upgrading from 1.x](#upgrading-from-1x)
  - [Upgrading from 0.x](#upgrading-from-0x)
- [Contributing](#contributing)
- [License](#license)

## Installation

```bash
npm install array-mixer
```

pnpm, yarn and bun work the same way.

```ts
import { arrayMixer } from "array-mixer";
```

CommonJS, ESM, and a UMD bundle are all shipped. For a `<script>` tag:

```html
<script src="https://unpkg.com/array-mixer/release/array-mixer.umd.js"></script>
<script>
  const mixed = ArrayMixer.arrayMixer([2, photos], [1, ads]);
</script>
```

## Quick start

Each argument is a tuple `[count, items]`: how many items to take from that array on every round.

```ts
import { arrayMixer } from "array-mixer";

const photos = ["p1", "p2", "p3", "p4", "p5", "p6"];
const ads = ["a1", "a2", "a3"];

arrayMixer([2, photos], [1, ads]);
// => ["p1", "p2", "a1", "p3", "p4", "a2", "p5", "p6", "a3"]
```

Two photos, then one ad, and again until every item is used. This is the call the animation at the top shows.

The arrays you pass in are not changed, and a call takes any number of tuples.

## Playground and docs

- [Playground](https://teles.dev.br/array-mixer/playground/): edit the arrays and the options, see the result round by round, and copy a link to your setup.
- [Docs](https://teles.dev.br/array-mixer/docs/): package manager commands, ESM, CommonJS, browser UMD, and TypeScript notes.

## Examples

Each example has a link that opens it in the playground with sample data, ready to tweak. The animations are drawn from the library's own output.

### 1) For every 7 photos display an ad

```ts
arrayMixer([7, photos], [1, ads]);
```

<p align="center">
  <img src="./.readme/images/feed.svg" width="760" alt="Animation of a photo grid filled by arrayMixer([7, photos], [1, ads]): each row has seven photos followed by one ad.">
</p>

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=photos&c1=7&i1=photo-01,photo-02,photo-03,photo-04,photo-05,photo-06,photo-07,photo-08,photo-09,photo-10,photo-11,photo-12,photo-13,photo-14&n2=ads&c2=1&i2=ad-01,ad-02)

### 2) For every 4 paragraphs include 2 images

```ts
arrayMixer([4, paragraphs], [2, images]);
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=paragraphs&c1=4&i1=paragraph-01,paragraph-02,paragraph-03,paragraph-04,paragraph-05,paragraph-06,paragraph-07,paragraph-08&n2=images&c2=2&i2=image-01,image-02,image-03,image-04)

### 3) In a group of 8 related links, reserve positions 5–6 for sponsored

```ts
arrayMixer([4, related], [2, sponsored], [2, related]);
```

The same array can be used by more than one tuple: the second `related` tuple continues where the first one stopped.

<p align="center">
  <img src="./.readme/images/slots.svg" width="760" alt="Animation of a list of eight links filled by arrayMixer([4, related], [2, sponsored], [2, related]): related links 1 to 4, sponsored links in positions 5 and 6, then related links 5 and 6.">
</p>

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=related&c1=4&i1=related-01,related-02,related-03,related-04,related-05,related-06&n2=sponsored&c2=2&i2=sponsored-01,sponsored-02&c3=2&u3=1)

### 4) Display a list of songs with hits sprinkled in

```ts
arrayMixer([10, songs], [2, hits]);
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=songs&c1=10&i1=song-01,song-02,song-03,song-04,song-05,song-06,song-07,song-08,song-09,song-10,song-11,song-12,song-13,song-14,song-15,song-16,song-17,song-18,song-19,song-20&n2=hits&c2=2&i2=hit-01,hit-02,hit-03,hit-04)

### 5) Cycle puppies, kittens, and penguins in sequence

```ts
const mixed = arrayMixer([1, puppies], [1, kittens], [1, penguins]);
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=puppies&c1=1&i1=%F0%9F%90%B6,%F0%9F%90%B6,%F0%9F%90%B6&n2=kittens&c2=1&i2=%F0%9F%90%B1,%F0%9F%90%B1,%F0%9F%90%B1&n3=penguins&c3=1&i3=%F0%9F%90%A7,%F0%9F%90%A7,%F0%9F%90%A7)

| `puppies`     | `kittens`     | `penguins`    | `mixed`                                  |
|---------------|---------------|---------------|------------------------------------------|
| [🐶, 🐶, 🐶] | [🐱, 🐱, 🐱] | [🐧, 🐧, 🐧] | [🐶, 🐱, 🐧, 🐶, 🐱, 🐧, 🐶, 🐱, 🐧] |

### 6) 1 large photo for every 2 medium followed by 3 small

```ts
arrayMixer([2, medium], [3, small], [1, large]);
```

<p align="center">
  <img src="./.readme/images/gallery.svg" width="760" alt="Animation of a photo gallery filled by arrayMixer([2, medium], [3, small], [1, large]): each block has two medium photos, three small ones and one large. The last block has one medium photo, because only five were given.">
</p>

With 5 medium, 9 small and 3 large photos, the last block has a single medium photo: without a `limit`, a source that runs out leaves the rotation and the others carry on.

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=medium&c1=2&i1=m0,m1,m2,m3,m4&n2=small&c2=3&i2=s0,s1,s2,s3,s4,s5,s6,s7,s8&n3=large&c3=1&i3=l0,l1,l2)

### 7) Cap an infinite feed with `limit`

```ts
arrayMixer([3, articles], [1, ads], { limit: 20 });
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=articles&c1=3&i1=article-01,article-02,article-03,article-04,article-05,article-06&n2=ads&c2=1&i2=ad-01,ad-02&limit=20)

The result is exactly 20 items long; arrays cycle as needed (`fill: "repeat"` is the default when `limit` is set).

### 8) Stop when any source runs out

```ts
arrayMixer(
  [2, [1, 2, 3, 4]],
  [1, [9]],
  { fill: "stop", limit: 100 },
);
// => [1, 2, 9, 3, 4]
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=first&c1=2&i1=1,2,3,4&n2=second&c2=1&i2=9&limit=100&fill=stop)

### 9) Drop exhausted groups, keep the rest going

This is the default when `limit` is not set. Together with a `limit`, ask for it explicitly:

```ts
arrayMixer(
  [1, ["a", "b"]],
  [1, ["x", "y", "z", "w"]],
  { fill: "skip", limit: 10 },
);
// => ["a", "x", "b", "y", "z", "w"]
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=first&c1=1&i1=a,b&n2=second&c2=1&i2=x,y,z,w&limit=10&fill=skip)

The result has 6 items instead of 10, because nothing is left to emit.

### 10) Shuffle each source before mixing

```ts
arrayMixer([2, ads], [5, articles], { shuffle: true });
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=ads&c1=2&i1=ad-01,ad-02,ad-03,ad-04&n2=articles&c2=5&i2=article-01,article-02,article-03,article-04,article-05,article-06,article-07,article-08,article-09,article-10&seed=1)

### 11) Shuffle in a reproducible order

`shuffle` uses `Math.random` unless you pass your own generator. A seeded one gives the same order on every call, which keeps server and client renders in sync and makes tests deterministic.

```ts
// mulberry32, a small seeded generator. Any function returning a number in [0, 1) works.
const seeded = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

arrayMixer([2, ads], [5, articles], { shuffle: true, random: seeded(42) });
```

[Open this example in the playground](https://teles.dev.br/array-mixer/playground/#n1=ads&c1=2&i1=ad-01,ad-02,ad-03,ad-04&n2=articles&c2=5&i2=article-01,article-02,article-03,article-04,article-05,article-06,article-07,article-08,article-09,article-10&seed=42)

## API

### `arrayMixer(...entries, options?)`

Reorder one or more arrays into a single array by interleaving chunks of each.

```ts
function arrayMixer<Entries extends readonly MixEntry<unknown>[]>(
  ...entries: Entries
): MixedItem<Entries>[];
function arrayMixer<Entries extends readonly MixEntry<unknown>[]>(
  ...args: [...Entries, MixerOptions | undefined]
): MixedItem<Entries>[];
```

`MixedItem<Entries>` is the union of the item types of every source. When all sources share one type `T`, the result is `T[]`.

The optional `options` object is detected automatically as the **last** argument when it is not a `MixEntry` tuple. Passing `undefined` is the same as leaving it out.

### `MixEntry<T>`

```ts
type MixEntry<T> = readonly [count: number, items: readonly T[]];
```

A tuple with two fields:

- `count` — how many items of this group to emit per round. Must be a positive integer.
- `items` — the source array.

### `MixerOptions`

```ts
interface MixerOptions {
  limit?: number;
  shuffle?: boolean;
  fill?: "repeat" | "skip" | "stop";
  random?: () => number;
}
```

| Option    | Default     | Description |
|-----------|-------------|-------------|
| `limit`   | sum of input lengths | Forces a fixed result length. Useful for infinite feeds. |
| `shuffle` | `false`     | Shuffles each input array (Fisher–Yates) before mixing. Inputs are not mutated. |
| `fill`    | `"repeat"` with `limit`, `"skip"` without | What to do when an entry's source runs out: `"repeat"` cycles from the start, `"skip"` removes that group from further rounds, `"stop"` ends the result. |
| `random`  | `Math.random` | Random number generator used by `shuffle`. Must return a number in `[0, 1)`. Pass a seeded generator to get the same order on every call. |

Without `limit`, the result contains every item of every source exactly once, even when the counts do not match the array sizes. With `limit`, sources cycle so the result reaches the requested length.

An empty source is left out by `"repeat"` and `"skip"`. With `"stop"`, the result ends as soon as an empty source is reached.

The three strategies on the same call, where `photos` and `ads` have 3 items each:

<p align="center">
  <img src="./.readme/images/fill.svg" width="760" alt="Animation of the three fill strategies for arrayMixer([2, photos], [1, ads], { limit: 9, fill }) with 3 photos and 3 ads. repeat gives 9 items: p1, p2, a1, p3, p1, a2, p2, p3, a3. skip gives 6 items: p1, p2, a1, p3, a2, a3. stop gives 4 items: p1, p2, a1, p3.">
</p>

Invalid runtime input throws clear errors:

- `count` must be a positive integer.
- `limit`, when provided, must be a non-negative integer.
- `fill`, when provided, must be `"repeat"`, `"skip"`, or `"stop"`.
- `random`, when provided, must be a function that returns a number in `[0, 1)`.
- `options` must be a plain object. A `Map`, a `Set`, a class instance or any other object throws.
- Unknown option names, such as a mistyped `limt`, throw instead of being ignored.

## TypeScript support

The result type is inferred from the inputs:

```ts
const mixed = arrayMixer([2, ["red", "blue"]], [1, ["cat", "dog"]]);
// mixed: string[]
```

Sources of different types produce a union, so a discriminated union can be narrowed as usual:

```ts
interface Photo { kind: "photo"; url: string }
interface Ad { kind: "ad"; sponsor: string }

const photos: Photo[] = [/* ... */];
const ads: Ad[] = [/* ... */];

const feed = arrayMixer([2, photos], [1, ads]);
// feed: (Photo | Ad)[]

for (const item of feed) {
  if (item.kind === "ad") console.log(item.sponsor);
}
```

An explicit item type still works: `arrayMixer<Photo | Ad>([2, photos], [1, ads])`.

## Upgrading

### Upgrading from 1.x

Version 2 changes two behaviors:

- **Calls without `limit` return every item exactly once.** In 1.x, `arrayMixer([7, photos], [1, ads])` cycled whichever source ran out first, so some items came back twice while others were left out. To keep that behavior, pass `{ fill: "repeat" }`. Calls that set `limit` are not affected.
- **Options are validated strictly.** An unknown option name, such as a mistyped `limt`, or an options argument that is not a plain object now throws a `TypeError` instead of being ignored.

### Upgrading from 0.x

The previous `ArrayMixer(aliases, sequence)` API based on a string mini-DSL (`["2C", "4M"]`) was replaced by a clean, type-safe tuple-based API:

```ts
// before (v0.x)
ArrayMixer({ P: photos, A: ads }, ["2P", "1A"]);

// after (v1.x)
arrayMixer([2, photos], [1, ads]);
```

Why the change:

- **No mini-DSL** — sequences are plain data, no string parsing.
- **No aliases** — the source array is right there in the entry.
- **Generic types** — the result type is inferred from the inputs.
- **Options object** — opt into `limit`, `shuffle`, and `fill` strategies.

## Contributing

You may contribute in many ways: new features, bug fixes, documentation improvements, or translations. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) — Jota Teles

## Special thanks

- [Willian Ribeiro](https://github.com/willianribeiro)
- [João Paulo](https://github.com/jpusp)
