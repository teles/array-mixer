<h1 align="center">
  <br>
   <img src="./.readme/images/logo.png" alt="Logo ArrayMixer" title="Logo ArrayMixer by  cliparteles ( https://openclipart.org/user-detail/cliparteles )" />
  <br>
</h1>

# Contributing to ArrayMixer

So nice you wanna contribute to this repository. Thank you.
You may contribute in several ways like:

* Creating new features
* Fixing bugs
* Improving documentation and examples
* Translating any document here to your language

## Table of contents

* [Contributing to ArrayMixer](#contributing-to-arraymixer)
  * [Developing ArrayMixer](#developing-arraymixer)
  * [Running tests](#running-tests)
  * [Reporting a bug](#reporting-a-bug)
  * [Request a feature](#request-a-feature)
  * [Commit message](#commit-message)
  * [Code style](#code-style)
  * [Releasing](#releasing)

## Developing ArrayMixer

There is only one main source file in the project. It is [src/array-mixer.ts](src/array-mixer.ts).
Its unit tests live in [src/array-mixer.test.ts](src/array-mixer.test.ts).

You need Node.js 22 or later and [pnpm](https://pnpm.io). Install the dependencies with:

```bash
pnpm install
```

| Command | What it does |
|---------|--------------|
| `pnpm typecheck` | Type-checks the project with TypeScript |
| `pnpm test` | Runs the unit tests once |
| `pnpm test:watch` | Runs the unit tests in watch mode |
| `pnpm coverage` | Runs the unit tests and prints a coverage report |
| `pnpm build` | Builds the ESM, CommonJS and UMD bundles and the type declarations |
| `pnpm check:size` | Checks that the built bundles stay within their gzip budget |
| `pnpm check:exports` | Checks that the built package resolves correctly for ESM and CommonJS consumers |
| `pnpm readme` | Regenerates the animations of the README in `.readme/images/` (needs Node.js 22.18 or later) |

The `release` folder is created by `pnpm build`. It is not committed and is only available in the [npm package](https://www.npmjs.com/package/array-mixer).

### Docs and playground

The pages in `docs/` and `playground/` are published to GitHub Pages by the `Pages` workflow on every push to `main`.

| Command | What it does |
|---------|--------------|
| `pnpm site:build` | Assembles the site in `_site/`, checks its local references and adds a content fingerprint to the address of each file the pages load (run `pnpm build` first) |
| `pnpm site:preview` | Serves `_site/` locally |
| `pnpm site:css` | Regenerates `site-assets/tailwind.css` from the classes used in the pages |
| `pnpm site:css:check` | Fails when `site-assets/tailwind.css` is out of date |

The logic of the playground that does not touch the page lives in `playground/logic.js` and is covered by `playground/logic.test.js`, which runs with the other unit tests.

The animations in the README are drawn by `scripts/readme/` from what `arrayMixer` returns. A unit test fails when the files in `.readme/images/` differ from what `pnpm readme` writes, or when an animation shows a call the README does not. The single-letter tiles in that folder (`p0.svg`, `a0.svg` and so on) are no longer used here: they stay because the README published with 2.0.0 still points to them.

The "Open this example in the playground" links in the README carry the setup of each example. A unit test reads them back, so when an example changes, open it in the playground, press "Copy link" and paste the new address.

`site-assets/tailwind.css` is generated and committed. Run `pnpm site:css` after adding or removing Tailwind classes in a page.

## Running tests

Run unit tests using this command:

```bash
pnpm test
```

Every pull request runs the type check, the tests and the build on GitHub Actions.

## Reporting a bug

Use the [GitHub issue tracker](https://github.com/teles/array-mixer/issues) to report any bug you find.
Bugs description should include:

* How to reproduce the bug;
* Easy to understand title;

Would be nice to have some code showing how to reproduce the code, you may use [gist](https://gist.github.com) or [Codepen](https://codepen.io) for uploading your example code.

## Request a feature

Use the [GitHub issue tracker](https://github.com/teles/array-mixer/issues) to request a new feature.
Keep in mind `ArrayMixer` intends to be a dependency-free library that works with any framework.
Feel free to port it to your favorite framework, such as Angular or VueJs in a new repository.

## Commit message

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), because the next version number is computed from them:

| Commit | Release |
|--------|---------|
| `fix: ...` | patch |
| `feat: ...` | minor |
| `feat!: ...` or a `BREAKING CHANGE:` footer | major |
| `chore: ...`, `docs: ...`, `test: ...` | none |

Use an imperative easy to understand sentence and include the GitHub issue number when there is one.

## Code style

The source is TypeScript in strict mode, and `pnpm typecheck` must pass.
Use four spaces for indentation, double quotes and semicolons, like the existing code.

## Releasing

Releases are automated. When a pull request is merged into `main`, the Release workflow computes the next version from the commit messages, updates `CHANGELOG.md`, creates the tag and publishes the package to npm.
Do not change the version in `package.json` by hand.

Thank you for reading this.


Give this repo a star and/or share it with your friends.
