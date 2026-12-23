# Changelog

## v2.0.0

Released on 2026-12-23.

### Breaking Changes

- **BREAKING CHANGE**: return every item exactly once when no limit is set (#38) ([c33648b](https://github.com/teles/array-mixer/commit/c33648bd8861ba8e669f14dedf76c599df187d61))
- **BREAKING CHANGE**: reject unknown and non-plain options (#35) ([9bfa263](https://github.com/teles/array-mixer/commit/9bfa2639c81e8722933c4d023a57ee0e10929ec5))

### Features

- add a random option for reproducible shuffles (#37) ([b6b2d7f](https://github.com/teles/array-mixer/commit/b6b2d7ffd808fa4400ebaad3c0c5add9ec9564a5))
- **types**: infer a union item type for sources of different types (#36) ([bf2a393](https://github.com/teles/array-mixer/commit/bf2a3934703dc290a0e28b701ea1f2b8881c78c2))

### Bug Fixes

- end the result at an empty source when fill is "stop" (#39) ([34dda00](https://github.com/teles/array-mixer/commit/34dda00ff7e7316f21ff8637a747f60b62edbe3b))
- **types**: ship CommonJS type declarations (#34) ([2425660](https://github.com/teles/array-mixer/commit/2425660eb9c072862fd7b5e30dff4a5800db6de0))

### Other Changes

- Merge pull request #42 from teles/feat/v2 ([8c10ceb](https://github.com/teles/array-mixer/commit/8c10ceb73ab855b5d0ebc0d38e5e956b7b32bd3b))
- chore(scripts): use fixed paths in the build scripts (#43) ([57158a7](https://github.com/teles/array-mixer/commit/57158a705cb0b52c1732d8e8632002e2606767f3))
- chore: pin third-party code in the site and the workflows (#41) ([86d451a](https://github.com/teles/array-mixer/commit/86d451afb0f143a1780ee284d84099b5cf11ef0e))
- chore(package): stop shipping the website in the npm package (#40) ([ecf3479](https://github.com/teles/array-mixer/commit/ecf3479dcbdb2483cef99c08bb27b91c3f5500c2))
- chore(deps): slim down and upgrade the development toolchain (#33) ([b5ac98e](https://github.com/teles/array-mixer/commit/b5ac98ec4ec9aee414f73afcfa2eb4e01a9c269e))
- chore: remove v0 leftovers (#32) ([3106612](https://github.com/teles/array-mixer/commit/31066126d380d7ae6c6199786718f19f84e30610))
- Merge pull request #21 from teles/ci/zero-release-v1.3.0 ([376e066](https://github.com/teles/array-mixer/commit/376e0668fa687e4b73a60641027af708641736bf))
- ci(release): update zero-release to v1.3.0 ([16897fa](https://github.com/teles/array-mixer/commit/16897fa342caecbb64cb764465e920f8ba359aa9))

[Compare changes](https://github.com/teles/array-mixer/compare/v1.0.0...v2.0.0)

## v1.0.0

Released on 2026-05-03.

### Breaking Changes

- **BREAKING CHANGE**: release ArrayMixer v1 with TypeScript API ([
5a08b2](https://github.com/teles/array-mixer/commit/
5a08b2fc9d1809761ff4113c2e3d2387a1d40ed0))

### Features

- add documentation and playground pages ([
f53348](https://github.com/teles/array-mixer/commit/
f53348553b74e53b877a83d349a9393717f7e4e1))
- add interactive ArrayMixer playground ([
bad7a7](https://github.com/teles/array-mixer/commit/
bad7a7092e99f3a8f58c0d49a4880f1647d33086))

### Other Changes

- Merge pull request #16 from teles/feat/array-mixer-v1 ([0659296](https://github.com/teles/array-mixer/commit/06592964f20272a3e157281aea6860836cbe60bb))
- style: remove important from cloak rule ([
3d1099](https://github.com/teles/array-mixer/commit/
3d1099deb1bfc99c2de7b6f8f3d87f13dce2404f))
- ci: add zero-release publishing workflow ([
c18026](https://github.com/teles/array-mixer/commit/
c180268d7a645d2547d838523eb0bb73f43e16c9))
- Merge pull request #14 from teles/feat/array-mixer-v1 ([
262055](https://github.com/teles/array-mixer/commit/
262055e693c7b5c4f55a8f4ab5c1581670b8cade))
- chore: merge main into v1 branch ([
9ba2d0](https://github.com/teles/array-mixer/commit/
9ba2d029d3f244febeb31072f944589debe4e618))
- chore: switch package management to pnpm ([
3d729e](https://github.com/teles/array-mixer/commit/
3d729e01299153660956e740972ce34cc6fd3344))
- chore: harden v1 release pipeline ([
376780](https://github.com/teles/array-mixer/commit/
376780a5b4d68253b85809e770cf35688b6552d4))
- Delete .github/workflows/static.yml ([
70359c](https://github.com/teles/array-mixer/commit/
70359c3dcc8455237bf75ee3e6551daa6a45e6d1))
- Create static.yml ([
4a72b2](https://github.com/teles/array-mixer/commit/
4a72b295f451cb4ef06ee8ce9acf5a7ec91ada7a))
- Merge pull request #11 from teles/dependabot/npm_and_yarn/multi-279f29f488 ([
9c74c4](https://github.com/teles/array-mixer/commit/
9c74c461f36fd721ce3b4cfd8188cfddc5abeb26))
- Bump minimist and nyc ([
7de488](https://github.com/teles/array-mixer/commit/
7de4880f9c41a3b3acace7fd82641de4af039d17))
- Merge pull request #10 from teles/readme_fixes ([
d3a58f](https://github.com/teles/array-mixer/commit/
d3a58f6bc70d6a450c5c43ca72c21281c28bdeed))
- Close #9 ([
7d4e01](https://github.com/teles/array-mixer/commit/
7d4e014e07d3aca3cc469e2ca2475b0a18cfe14d))
- chore: Update image alignment and sizes in README.md ([
0609f7](https://github.com/teles/array-mixer/commit/
0609f7dca27753e17a76c43b0eaff1c1548debe1))
- chore: Update image alignment and sizes in README.md ([
089229](https://github.com/teles/array-mixer/commit/
08922937687de23a5782c9f217274cf7eabba017))
- chore: Update image alignment and sizes in README.md ([
06531e](https://github.com/teles/array-mixer/commit/
06531e29c0111f20b9a7758d75ebe0054f128e98))
- chore: Update image alignment and sizes in README.md ([
9f0ed0](https://github.com/teles/array-mixer/commit/
9f0ed07a0cde2505b5aa1f92b6b2d09902331cea))
- chore: Update SVG height ([
441acd](https://github.com/teles/array-mixer/commit/
441acdd5b3bb44885821dde80f08bf663414c081))
- chore: Add SVG images for aliases and sequence ([
a9cd0f](https://github.com/teles/array-mixer/commit/
a9cd0fb34c7aad5a17bd8329ce4a1c2b534f7c53))
- chore: Update logo image source in README.md ([
30d1a1](https://github.com/teles/array-mixer/commit/
30d1a13e41e1edfb6525fb1746c8eb82496c5fd7))
- chore: Update logo image source in README.md ([
1f830d](https://github.com/teles/array-mixer/commit/
1f830df9a45c67aa6fc4fd69bec051c34d1e1580))
- chore: Update image alignment in README.md ([
e55980](https://github.com/teles/array-mixer/commit/
e55980d36879ecf289a14676e738e984479209cf))
- chore: Update image sizes and alignment in README.md ([
8fb7cb](https://github.com/teles/array-mixer/commit/
8fb7cbd8884b227f6c55028dec64cae6f2f0a240))
- chore: Update image alignment in README.md ([
756cc2](https://github.com/teles/array-mixer/commit/
756cc244dd144deb1501bb60578aabbe1ceadd3b))
- chore: Update image alignment in README.md ([
afc393](https://github.com/teles/array-mixer/commit/
afc393b8a0427a2544551ed7c8a19a559ec63fda))
- chore: Update image sources in README.md ([
31be95](https://github.com/teles/array-mixer/commit/
31be956e152924d0351e1072d556d62395a9b550))
- chore: Update image sizes in README.md ([
5b120e](https://github.com/teles/array-mixer/commit/
5b120e2919d07f358c68aa7aa287965e7ef47aa2))
- chore: Add script to generate images for README.md ([
5071a2](https://github.com/teles/array-mixer/commit/
5071a23afb27b320b3b184a2ea34fa3397ee9532))
- Merge pull request #8 from teles/dependabot/npm_and_yarn/eslint-6.8.0 ([
174261](https://github.com/teles/array-mixer/commit/
174261fa0b78843bebe85d295617945713b88ae3))
- Bump eslint from 4.6.1 to 6.8.0 ([
3ffa79](https://github.com/teles/array-mixer/commit/
3ffa79aca617a8f90ab7c41fd22fdbee29cad631))
- Fix placeholders on README.md ([
dca757](https://github.com/teles/array-mixer/commit/
dca75735e509ef57e0018da9ccc3b8c27983f67d))
- Update _config.yml ([
0d21d4](https://github.com/teles/array-mixer/commit/
0d21d49510cd6a431afbc6e06dcd01538f58e319))
- Create _config.yml ([
2b3908](https://github.com/teles/array-mixer/commit/
2b3908ae7833ef05bcc620a146115dca7e22f463))
- Removes  unnecessary back to top links ([
1fc93f](https://github.com/teles/array-mixer/commit/
1fc93faaffa6e56e0ff0cb92d5ea62ee2d48de72))
- Update README.md ([
83aacd](https://github.com/teles/array-mixer/commit/
83aacd9f051dace9e19c82a56b00b28b9d6750ae))
- Update CONTRIBUTING.md ([
860a7d](https://github.com/teles/array-mixer/commit/
860a7ddb58b47fb7e6ee9c814a1808fcf3647099))
- no-issue - includes links on README ([
3be361](https://github.com/teles/array-mixer/commit/
3be3616cea7557682b780435351d5f2478a00f12))
- no-issue - includes CONTRIBUTING.md relevant content ([
4d03a5](https://github.com/teles/array-mixer/commit/
4d03a54306d6c5c8794a6c840c5a4e28f639a6be))
- Update README.md ([
2a4813](https://github.com/teles/array-mixer/commit/
2a4813299eeb2e3333b53d7712d886236ddd5565))
- Delete _config.yml ([
16d155](https://github.com/teles/array-mixer/commit/
16d155864fc1ca8fa8e885f50bde6ab6f7666ce5))
- Set theme jekyll-theme-architect ([
494341](https://github.com/teles/array-mixer/commit/
494341578272abc84f760ecd76a5c7ee5cb28e71))
- Create CODE_OF_CONDUCT.md ([
966df6](https://github.com/teles/array-mixer/commit/
966df6521456b3a09ce24f8737acf49941987c3a))
- Create CONTRIBUTING.md ([
ce8a19](https://github.com/teles/array-mixer/commit/
ce8a19fc8bc35365119ddfd37361379f52519b53))
- Update README.md ([
b8a776](https://github.com/teles/array-mixer/commit/
b8a776c6cc02edc8b014b94826c9a1cd6a4bf4d2))
- Merge pull request #7 from gitter-badger/gitter-badge ([
caec13](https://github.com/teles/array-mixer/commit/
caec138b70f6967b52916694ba1562c1c3ea35ab))
- Update README.md ([
c14e01](https://github.com/teles/array-mixer/commit/
c14e01bc33f2b767d21722d3ef713aa657b90c0a))
- Add Gitter badge ([
e73415](https://github.com/teles/array-mixer/commit/
e734159affae166cb3037a780309025ba6c8ec1f))
- Update README.md ([
ad26d9](https://github.com/teles/array-mixer/commit/
ad26d971ab368c3948b0133466b4188cc7c4fd3f))
- Create LICENSE ([
c18e0b](https://github.com/teles/array-mixer/commit/
c18e0b879d2243bcdd22cef3512f82f32efcb5b9))
- Update README.md ([
49d2ee](https://github.com/teles/array-mixer/commit/
49d2eeb47c7b39300d9a00db1a53312a4d624c7f))
- Update README.md ([
8f064b](https://github.com/teles/array-mixer/commit/
8f064bb93a36561f6f256e779d7e6802ec3a2946))
- Update README.md ([
220a7f](https://github.com/teles/array-mixer/commit/
220a7f64a8741be61b9df19ef940282460d29ff0))
- Update README.md ([
122088](https://github.com/teles/array-mixer/commit/
122088fda5a262d63a69ed8a4b8d7531b4082981))
- Update README.md ([
0da4dd](https://github.com/teles/array-mixer/commit/
0da4dd19641ec63085f39dc76a97020c51d2f63b))
- Update README.md ([
1b6e6e](https://github.com/teles/array-mixer/commit/
1b6e6e7e747691b93ddb587fef4d8545f3d086b2))
- Update README.md ([
a10533](https://github.com/teles/array-mixer/commit/
a105332ae0dd4635a8092aa41bfae43ce33e72d5))
- Update README.md ([
620a67](https://github.com/teles/array-mixer/commit/
620a67d1c87c645ad6e55aa1f63dbd0ac584caa1))
- Update README.md ([
b99e7f](https://github.com/teles/array-mixer/commit/
b99e7f826232a1c5b85d1374bb77451cf4e4e99a))
- Update README.md ([
bfd851](https://github.com/teles/array-mixer/commit/
bfd85184ff051bdb7ae189a3cb55cab8af02f37d))
- no-issue - updates README ([
6af1c6](https://github.com/teles/array-mixer/commit/
6af1c6f6ec1805bf59a41b88061b4a44b30cc4ac))
- no-issue - fix some eslint issues ([
d9f645](https://github.com/teles/array-mixer/commit/
d9f645f90a3c2cc7212215a63f282bdb8d1cf8cd))
- Update README.md ([
c67d68](https://github.com/teles/array-mixer/commit/
c67d6804b9801fdffb93021f82ed4af3c9bee8d9))
- Merge pull request #6 from codacy-badger/codacy-badge ([
8eec08](https://github.com/teles/array-mixer/commit/
8eec08e5a41bb70266d3f67324ef5b6b45b1e4c0))
- Add Codacy badge ([
e87b5e](https://github.com/teles/array-mixer/commit/
e87b5ed3460e02097a8973f5a3c7275c14063de4))
- no-issue - generates lcov report ([
4028fb](https://github.com/teles/array-mixer/commit/
4028fb1d3d842fac4ec01c6f42cb3027b05e289a))
- no-issue - updates npm package ([
0b3c5d](https://github.com/teles/array-mixer/commit/
0b3c5de0011d1fe512d29ab444bc99ea2877ae7b))
- no-issue - updates npm package ([
ce8c51](https://github.com/teles/array-mixer/commit/
ce8c51ef0c34b71853ab514e249ea1708aa7db36))
- no-issue - updates npm package ([
275e7e](https://github.com/teles/array-mixer/commit/
275e7e92babdb9bb7c72c81356ae776ef675f240))
- no-issue - updates npm package ([
24bb09](https://github.com/teles/array-mixer/commit/
24bb09756040bd22c8c4006162ff896318157660))
- no-issue - fix minify behavior ([
a5d8c2](https://github.com/teles/array-mixer/commit/
a5d8c29ec4f7f78a1a1fb2083432473d821c468f))
- no-issue -changes the way npm package is published ([
0a2c76](https://github.com/teles/array-mixer/commit/
0a2c76b792229809179c4e5e62a2a630ba069db7))
- no-issue -changes the way npm package is published ([
00f3a6](https://github.com/teles/array-mixer/commit/
00f3a696fe6653aec42c6151de8ff597221d9170))
- no-issue ([
79df34](https://github.com/teles/array-mixer/commit/
79df3430e4978aba4515a652e6bf7e4b8a7d2857))
- no-issue ([
3eddf4](https://github.com/teles/array-mixer/commit/
3eddf45036bb74ad118edcda3413c4ba1356aaaa))
- Update README.md ([
2f9ccb](https://github.com/teles/array-mixer/commit/
2f9ccbfe5bd74438aa40fa0a922700c30974a882))
- Update README.md ([
32f046](https://github.com/teles/array-mixer/commit/
32f046f8f0347b02329e95b3d4d5446cf384893f))
- Update README.md ([
8607d5](https://github.com/teles/array-mixer/commit/
8607d59552503a07e0e3a81e3a84f56634a51834))
- Update README.md ([
e410ed](https://github.com/teles/array-mixer/commit/
e410ed205eb18efaecebf92f91b5d9996004bfb8))
- Update README.md ([
6b00dc](https://github.com/teles/array-mixer/commit/
6b00dc3ceb0d8e7ae57424f418d57161cc97ff7b))
- Update README.md ([
cfce1b](https://github.com/teles/array-mixer/commit/
cfce1b1552421ddb0ae4edbd6b8925224dabf5e6))
- no-issue - fix some mistakes on readme ([
8a4d82](https://github.com/teles/array-mixer/commit/
8a4d821a7b6e85bbb903527849c7c31fa9f16de6))
- no-issue - updates npm package ([
c95397](https://github.com/teles/array-mixer/commit/
c953976798fc60a0b25fe9b4c80622ce443cd4e8))
- Update README.md ([
6b50b6](https://github.com/teles/array-mixer/commit/
6b50b60692c485ce5eeec29900f0c810d505f902))
- Update README.md ([
581cae](https://github.com/teles/array-mixer/commit/
581cae625a9606d81fbdc21ccad7e7ad9825d336))
- Update README.md ([
a6c6ea](https://github.com/teles/array-mixer/commit/
a6c6eadd04dd1664ce7572b30d4b3fdca455e6c8))
- Update README.md ([
375238](https://github.com/teles/array-mixer/commit/
375238046f1f1bec379b11b6dca1a7be21e97786))
- Update README.md ([
d0f89b](https://github.com/teles/array-mixer/commit/
d0f89b046b0e5e7d7a57886cd2433330aa4b2ff5))
- Update README.md ([
e7ae0e](https://github.com/teles/array-mixer/commit/
e7ae0e326284ee5c5a075d930b6f8ccd713ceec3))
- Update README.md ([
bfbbbd](https://github.com/teles/array-mixer/commit/
bfbbbdce0f15df5a42fc08fb208fac0c30a8b1f4))
- no-issue - fix some stuff on README ([
65212a](https://github.com/teles/array-mixer/commit/
65212a59d6c7c70e11cf97a478468390b1b77d7f))
- Set theme jekyll-theme-cayman ([
9c3af3](https://github.com/teles/array-mixer/commit/
9c3af3c357dac3db32639b4fbe2f1d30502d68fc))
- no-issue - fix some stuff on README ([
4ffb63](https://github.com/teles/array-mixer/commit/
4ffb6353c343ac8b6d9a325a650255497660d881))
- no-issue - fix README TOC links ([
6e2a61](https://github.com/teles/array-mixer/commit/
6e2a619f7c49c4b052350addf8379a10ba3ede9c))
- no-issue - adds Table of contents to README ([
8dd2a8](https://github.com/teles/array-mixer/commit/
8dd2a8e1b674a7a8f50894e473d431b1ef7752bd))
- no-issue - translates README to english and make README better ([
1cbb2c](https://github.com/teles/array-mixer/commit/
1cbb2cebb4f217279de86513b41d9653b0369532))
- no-issue - uses Object.keys instead of Object.values ([
b616e9](https://github.com/teles/array-mixer/commit/
b616e93f53c91f43a952b21cc08b029becbc5a7a))
- no-issue - adds babel env preset instead of 2015 and 2017 presets ([
7c1a25](https://github.com/teles/array-mixer/commit/
7c1a2529f0ec9c951ec741a13e23ebff488ae511))
- Update README.md ([
b80fad](https://github.com/teles/array-mixer/commit/
b80fadf758f0d00b6f956a0fd48b746210d73445))
- Set theme jekyll-theme-minimal ([
7a72ec](https://github.com/teles/array-mixer/commit/
7a72eccf559fa41d766d88d3e93f416623f7c8bd))

[Compare changes](https://github.com/teles/array-mixer/compare/v0.5.1...v1.0.0)
