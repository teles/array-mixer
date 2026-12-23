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

## Table of contents

- [What's new in v1](#whats-new-in-v1)
- [Upgrading from 1.x](#upgrading-from-1x)
- [Documentation](#documentation)
- [Installation](#installation)
- [Playground](#playground)
- [Quick start](#quick-start)
- [API](#api)
  - [`arrayMixer(...entries, options?)`](#arraymixerentries-options)
  - [`MixEntry<T>`](#mixentryt)
  - [`MixerOptions`](#mixeroptions)
- [Examples](#examples)
- [TypeScript support](#typescript-support)
- [Contributing](#contributing)
- [License](#license)

## What's new in v1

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

## Upgrading from 1.x

Version 2 changes two behaviors:

- **Calls without `limit` return every item exactly once.** In 1.x, `arrayMixer([7, photos], [1, ads])` cycled whichever source ran out first, so some items came back twice while others were left out. To keep that behavior, pass `{ fill: "repeat" }`. Calls that set `limit` are not affected.
- **Options are validated strictly.** An unknown option name, such as a mistyped `limt`, or an options argument that is not a plain object now throws a `TypeError` instead of being ignored.

## Documentation

Open the official docs page at [ArrayMixer Docs](https://teles.dev.br/array-mixer/docs/) for package manager commands, ESM, CommonJS, browser UMD, and TypeScript notes.

## Installation

```bash
pnpm add array-mixer
```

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

## Playground

Try the tuple API in the [ArrayMixer Playground](https://teles.dev.br/array-mixer/playground/).

## Quick start

Given two arrays, `photos` (12 items) and `ads` (6 items):

```ts
photos.length === 12; // true
ads.length === 6;     // true
```

Interleave **2 photos** followed by **1 ad** until both arrays are consumed:

```ts
const mixed = arrayMixer([2, photos], [1, ads]);
```

`mixed` will contain:

<div>
  <img src="./.readme/images/p0.svg" align="left">
  <img src="./.readme/images/p1.svg" align="left">
  <img src="./.readme/images/a0.svg" align="left">
  <img src="./.readme/images/p2.svg" align="left">
  <img src="./.readme/images/p3.svg" align="left">
  <img src="./.readme/images/a1.svg" align="left">
  <img src="./.readme/images/p4.svg" align="left">
  <img src="./.readme/images/p5.svg" align="left">
  <img src="./.readme/images/a2.svg" align="left">
  <img src="./.readme/images/p6.svg" align="left">
  <img src="./.readme/images/p7.svg" align="left">
  <img src="./.readme/images/a3.svg" align="left">
  <img src="./.readme/images/p8.svg" align="left">
  <img src="./.readme/images/p9.svg" align="left">
  <img src="./.readme/images/a4.svg" align="left">
  <img src="./.readme/images/p10.svg" align="left">
  <img src="./.readme/images/p11.svg" align="left">
  <img src="./.readme/images/a5.svg" align="auto">
</div>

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

Invalid runtime input throws clear errors:

- `count` must be a positive integer.
- `limit`, when provided, must be a non-negative integer.
- `fill`, when provided, must be `"repeat"`, `"skip"`, or `"stop"`.
- `random`, when provided, must be a function that returns a number in `[0, 1)`.
- `options` must be a plain object. A `Map`, a `Set`, a class instance or any other object throws.
- Unknown option names, such as a mistyped `limt`, throw instead of being ignored.

## Examples

### 1) For every 7 photos display an ad

```ts
arrayMixer([7, photos], [1, ads]);
```

### 2) For every 4 paragraphs include 2 images

```ts
arrayMixer([4, paragraphs], [2, images]);
```

### 3) In a group of 8 related links, reserve positions 5–6 for sponsored

```ts
arrayMixer([4, related], [2, sponsored], [2, related]);
```

### 4) Display a list of songs with hits sprinkled in

```ts
arrayMixer([10, songs], [2, hits]);
```

### 5) Cycle puppies, kittens, and penguins in sequence

```ts
const mixed = arrayMixer([1, puppies], [1, kittens], [1, penguins]);
```

| `puppies`     | `kittens`     | `penguins`    | `mixed`                                  |
|---------------|---------------|---------------|------------------------------------------|
| [🐶, 🐶, 🐶] | [🐱, 🐱, 🐱] | [🐧, 🐧, 🐧] | [🐶, 🐱, 🐧, 🐶, 🐱, 🐧, 🐶, 🐱, 🐧] |

### 6) 1 large photo for every 2 medium followed by 3 small

```ts
arrayMixer([2, medium], [3, small], [1, large]);
```

<div>
  <img src="./.readme/images/m0.svg" align="left">
  <img src="./.readme/images/m1.svg" align="left">
  <img src="./.readme/images/s0.svg" align="left">
  <img src="./.readme/images/s1.svg" align="left">
  <img src="./.readme/images/s2.svg" align="left">
  <img src="./.readme/images/l0.svg" align="left">
  <img src="./.readme/images/m2.svg" align="left">
  <img src="./.readme/images/m3.svg" align="left">
  <img src="./.readme/images/s3.svg" align="left">
  <img src="./.readme/images/s4.svg" align="left">
  <img src="./.readme/images/s5.svg" align="left">
  <img src="./.readme/images/l1.svg" align="left">
  <img src="./.readme/images/m4.svg" align="left">
  <img src="./.readme/images/s6.svg" align="left">
  <img src="./.readme/images/s7.svg" align="left">
  <img src="./.readme/images/s8.svg" align="left">
  <img src="./.readme/images/l2.svg" align="auto">
</div>

### 7) Cap an infinite feed with `limit`

```ts
arrayMixer([3, articles], [1, ads], { limit: 20 });
```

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

The result has 6 items instead of 10, because nothing is left to emit.

### 10) Shuffle each source before mixing

```ts
arrayMixer([2, ads], [5, articles], { shuffle: true });
```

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

## Contributing

You may contribute in many ways: new features, bug fixes, documentation improvements, or translations. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) — Jota Teles

## Special thanks

- [Willian Ribeiro](https://github.com/willianribeiro)
- [João Paulo](https://github.com/jpusp)
