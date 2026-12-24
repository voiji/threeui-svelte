# Stage 5 results

Stage 5 compares the finished site with React, prepares the npm release, and deletes the React code and the test pages. This file records the results on branch `port/stage-5`. The plan is `docs/superpowers/plans/2026-12-24-stage-5-parity-release-cleanup.md`. The owner approved its 10 decisions on 2026-12-24. Nothing is pushed or published. If someone rewrites the commits, the hashes below will change.

## What was built

| Task | Commits | Content |
| --- | --- | --- |
| 1 | 840af9c, 6627433, 68cf288 | The parity tool opens the site pages. It has 184 pairs, and 5 of them test an interaction. |
| 2 | 3ad4692, 8e2b94a | The full comparison and the fixes for two faults. |
| 3 | e55dc4f | A test for the words "exact" and "byte-for-byte". Three entries lost these words, because nothing proves them. |
| 4 | e212931, 41e2144 | The install smoke test, the release workflow and the README. |
| 5 | 0ee1413 | `legacy/`, `src/routes/dev/` and `assets/` are deleted: 114 files. |
| 6 | The commit of this file | This file, revision 5 of the spec, and two README sentences. |

## Checks

`npm test` and `npm run check` ran on the content of the commit "Fix the findings of the final stage 5 review". The other checks ran on the content of commit 0ee1413. After it, only documents, the parity tool and the release workflow changed.

| Check | Result |
| --- | --- |
| `npm test` | 163 files and 1903 tests pass. |
| `npm run check` | 0 errors and 0 warnings in 1421 files. |
| Build with `BASE_PATH=/threeui-svelte` and `SITE_ORIGIN=https://example.test` | `publint` ends with `All good!`. |
| `npm run test:build` on that build | 11 of 11 tests pass. |
| `npm run smoke` | The package installs in a new SvelteKit app and builds, with and without the `/three` components. |
| `npm run parity` on 6 pairs | 6 match. |

**The release workflow has never run.** On this machine, its syntax was checked, and the commands of its first job ran in a new clone. The upload, the download and the publish were not tested.

## Comparison of the components

| Run | Commit | Result |
| --- | --- | --- |
| All 184 pairs | 68cf288, before the two CSS fixes | 173 match, 2 review, 3 known, 6 fail |
| The 16 pairs whose components changed | After the CSS fixes of Task 2 | 16 match |
| `condensation`, `spark-badge`, `crt`, `gallery`, `bookshelf`, `brand-orbs-css` | 0ee1413 | 6 match |

The full run was not repeated after the fixes. All 5 interaction pairs match. Two of the 173 matches came only on the second try: `fluid-field` and `performance-gauges`.

The tool ran in Chromium on the graphics chip of a Mac. No check ran in Safari or Firefox.

### Pairs that are not `match`

The numbers are the last result of each pair in the full run. Random calls are React / Svelte.

| Pair | Result | Cause | How sure |
| --- | --- | --- | --- |
| `expanse-field` | fail, 0.00%, calls 283 / 277 | The number of random calls varies. | Traced to the Tailwind page script. |
| `induction-button` | fail, 0.00%, calls 85 / 79 | The same. Alone, it matches. | Traced to the Tailwind page script. |
| `performance-gauges-boost` | fail, 0.00%, calls 307 / 313. The first try had 0.76%. | The same. Also, CSS transitions run in real time, so the needle is at another point. | The calls are traced. The movement was judged from the images. |
| `performance-gauges-speedometer` | review, 2.81% | CSS transitions in real time. Alone, it failed twice: first with 3.65%, then with 0.00% and calls 307 / 319. | Judged from the images. Its calls were not traced. |
| `koi-studies` | fail, 71.49% | CSS animations and timers run in real time, so the images show two moments of the same entrance. | Probable. The HTML page is the same file in both apps. In 4 later runs, one pair at a time, it ended as `match`, twice only on the second try. In the first of these runs, the card pictures were missing in both apps, so only the other three count. |
| `sketchbook` | fail, 0.00% | The browser blocks a font, in React too. | Sure: the error is in the report for both apps. |
| `sylva-living-world` | fail, 0.00% | The same. | Sure, as above. |
| `orbital-sphere` | review, 5.58% | Scattered single pixels. | Accepted in earlier stages. The cause was not examined again. |
| `wireframe-forms` | known, 20.50% | React runs with speed 1 and opacity 1. Svelte has the catalog values, 3 and 0.35. | Measured in both apps. It is no fault of the port. |
| `wireframe-forms-cylinders` | known, 33.78% | The same. In later runs, its random calls were sometimes 175 / 169 in place of 169 / 169, and then the result is fail. The version of the tool before the last change gives this too. | The difference is measured. The calls were not traced. |
| `wireframe-forms-sphere` | known, 34.08% | The same. | Measured. |

**The random calls.** The trace covered three pairs: `expanse-field`, `induction-button` and `performance-gauges-boost`. In them, only the calls of the script from cdn.tailwindcss.com varied between loads, in steps of 6. One React load of the gauge was not finished, so it had no calls. The trace was not saved. `fluid-field` was not traced. In the table, Svelte has fewer calls in the first two pairs and more in the gauges. Why one app has fewer calls than the other was not found.

### Two faults found and fixed

Both had the result `match`, because the changed area is smaller than the tolerance. A comparison of the raw pixels showed them.

- The glass dock and the modern dock had no backdrop blur.
- The border gradient of the two Aster glass buttons filled the whole button.

The CSS minifier of the build drops a standard property when its `-webkit-` form comes after it. Now the `-webkit-` line comes first, and `src/lib/prefixedCss.test.ts` checks the order. After the fix, the largest channel difference is 0 for the docks and 2 for the buttons.

### What a `match` does not show

A `match` can hide a small change of the whole image. The tool ignores a pixel that differs only a little, and it accepts a small share of different pixels. Bookshelf has 0.00%, but its floor is about 10 of 255 levels lighter than in React.

The `spark-badge` pair compares nearly the same file. The React copy has the same one-line fix in `spark-badge.html` as the port. Without that line, the React page stops with an error.

In the full run, 142 pairs had the same pixels in both apps. Of the other matches, 13 were checked by eye. The rest were judged only by their numbers.

## Comparison of the pages

`npm run parity:pages` took 32 page states in both apps, with 0 errors on the Svelte side. All 32 pairs were compared by eye. The pictures are from before the two CSS fixes.

The differences are those that the stage 4b and 4c results accept, and three more:

- Kage and Bookshelf are at a later moment of their entrance in Svelte. Later pictures show the same layout.
- The sharpness of the tile images on the browse pages changes from load to load, in both apps.
- Bookshelf has another brightness, see below.

Limits: the pictures show only the top of each page. The tool answers the GitHub request itself, so both apps show 0 stars.

## Decision for the owner: the light of Bookshelf

The Svelte scene has a lighter floor and a slightly darker wall than React. On the left side of the floor, the mean red value is 58 in React and 68 in Svelte.

The cause is the version of Three.js. With r165, r172, r176, r179 and r180, the port gives the React values. From r181 on, the floor is lighter. Which change in r181 does this was not looked up. The package accepts Three.js 0.172 and later, so the look also depends on the version of the user.

The choices:

1. Accept the difference and document it.
2. Tune the scene for r181 and later. Then it looks different on the older versions that the package accepts.

**Decision (2026-12-24): choice 1.** The lighter floor stays as it is.

## After stage 5: the speed of Bookshelf

Bookshelf took about 58 ms for each frame on the graphics chip of a Mac, at 2204 x 1240 pixels. The five rectangular area lights caused about 45 ms of it. The owner approved two changes:

- The scene stops drawing while it is scrolled out of view.
- The scene keeps only the main area light. The back-cover light turns on gradually while a book opens. The lights `foil-rake`, `spine-rake` and `page-edge-rake` are gone.

So Bookshelf differs from React on purpose: the highlights on edges and foil are slightly weaker. The scene draws one more frame while it loads, so that the first book opens without a wait for new shaders.

## Steps that only the owner can do

1. Push `main` and the tag `react-reference`. The tag is needed to compare with React from a new clone.
2. Make the repository public.
3. Publish `0.1.0-beta.0` by hand. The README has the commands.
4. On npmjs.com, connect `release.yml` as the trusted publisher.
5. On GitHub, create the environment `npm`.
6. Release `0.1.0` with the workflow. This is its first run, so a mistake in steps 4 and 5 shows only then.
7. Choose a host for the site and set `SITE_ORIGIN` in its build. Publish the package before the site goes public, because the site shows its install command.

## Open items

The open items in `docs/superpowers/specs/2026-12-23-stage-4c-results.md` still hold, except these two:

- The words "Exact" and "byte-for-byte" now have a test.
- `legacy/src/components/ShaderDocumentation.tsx` is deleted.

Stage 5 adds these items:

- No interaction pair covers a DOM and CSS component. The buttons are too small in the image, so a pair could not fail.
- `prefixedCss.test.ts` does not see a longhand property before a prefixed shorthand. No source file has this case now.
- `scripts/generate-react-originals.mjs` finds the React files by content, not by path.
- The smoke test does not test the lowest versions of Svelte, Three.js and Threlte that the package accepts.
- The workflows name their actions by major version, not by commit.
- `release.yml` does not build the site.
