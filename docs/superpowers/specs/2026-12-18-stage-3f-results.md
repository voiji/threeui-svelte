# Stage 3f results

Stage 3f ports 2 large Three.js scenes, the bookshelf and the temple night. This file records the final checks on branch `port/stage-3f`. The full parity run used the code of commit 7ff481a. This file is the only change after that commit. Task 4 adds tests and this file. It removes the `three165` development alias and deletes 3 unused add-ons. It changes no component and no scene. If the controller rewrites the commit trailers, these hashes will change.

## Summary

The full parity set has 136 pairs. That is 134 pairs from stages 2 to 3e, plus 2 new pairs of this plan: `bookshelf` and `temple-night`.

Execution:

- Task 1 is commit f687d1c, Task 2 is 9aaa1b1, and Task 3 is 4a77816.
- A controller ruling split Task 4 in two. Steps 1 to 11 are commit e1014f4. Steps 12 to 14 are the commit that adds this file. Another project's dev server held port 5173.
- The owner first let the controller stop that server. A new one started within seconds. The owner then chose an environment override of the parity ports. That is commit 7ff481a.
- This run used the ports 6173 and 6174, through `PARITY_PORT` and `PARITY_REFERENCE_PORT`. Neither port was busy, so the fallback ports 6273 and 6274 stayed unused.
- The final review fix is commit 0928f2c. It adds `untrack` to the bookshelf attachment and aligns the comment labels.

The load average before the full run read "7.16 5.16 6.13". Other work ran on the same machine. The load rose to 41 during batch 2 and the reruns, and it fell to 8.39 after batch 5.

The run took 5 batches and 2 single pairs. A first attempt at the 5 batches ran in 2 to 3 seconds each. The shell passed each line of names as one word, so no pair was selected. I discarded those empty logs and ran the 5 batches again.

| Batch | Pairs | Time |
| --- | --- | --- |
| 1 | 30 | 645 s |
| 2 | 30 | 725 s |
| 3 | 30 | 1987 s |
| 4 | 30 | 384 s |
| 5 | 14 | 142 s |

No batch printed an error that says the browser closed. So no batch ran again as a whole. After the batches I ran 12 pairs again, alone. That is 12 pairs that failed or gave `review`. I ran 8 of them a second time, and `woven-cloth-washi` a third time. The reruns are listed in the sections below.

The single pairs took 207 seconds for `bookshelf` and 160 seconds for `temple-night`. These times include the start of the servers and the browser.

After the reruns these are the verdicts:

| Verdict | All 136 pairs | 2 pairs of this plan |
| --- | --- | --- |
| match | 128 | 2 |
| known | 1 | 0 |
| review | 1 | 0 |
| fail | 1 | 0 |
| unverified (timeout) | 5 | 0 |

In the 5 batches alone, the counts were 121 match, 1 known, 1 review and 11 fail among the 134 older pairs. Of the 11 fails, 9 were timeouts and 2 were seed guard failures. The reruns turned 5 of them into `match`.

The pair `sketchbook` stays `fail` because of the font guard. The 5 unverified pairs timed out again in both reruns: `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. I record them as unverified (timeout), not as a pass.

The copies of every report folder and log are in `../parity-3f/`, outside the repository. They are `batch-1` to `batch-5`, `bookshelf`, `temple-night` and the `rerun-<pair>-<n>` folders. The folder `tests/parity/report` holds only the last run.

## Task 1 control pairs

Task 1 left two steps for this run. Step 7 ran `orbital-sphere` on the new tool. Step 8 ran 4 temporary control pairs, then removed them.

- Step 7: `npm run build` ended with `All good!` from `publint`. The parity line read `review orbital-sphere foreground 5.52% (frame 0.38%)`. The exit code was 0. The random calls were 197 / 333. These are the numbers of the stage 3e results.
- `control-wait-root` gave `review ... 5.52% (frame 0.38%)`. So the join `.threeui-background.orbital-sphere.threeui-background` matched the root itself.
- `control-wait-inside` gave `review ... 5.52% (frame 0.38%)`. So the part `" canvas"` with a leading space matched the canvas inside the root.
- `control-wait-never` gave `fail ... capture error: locator.waitFor: Timeout 5000ms exceeded.` and the exit code was 1. So the `timeout` of the pair reaches a `waitFor` call that has no explicit timeout.
- `control-bad-timeout` with `timeout` 0 stopped the run before any server started, with `Error: control-bad-timeout: "timeout" must be a positive number of milliseconds`.
- The removal script printed `removed 4 control pairs, 136 pairs left`. The brief said 134, because the file already holds the 2 new pairs. `git diff --stat tests/parity/pairs.json` printed nothing.

## Other checks

Steps 1 to 11 ran at e1014f4 and 0928f2c. The numbers below come from the task reports and from the commands that I ran again at 7ff481a.

- Step 1: the branch is `port/stage-3f`. Five commits came after 23e92d1 at that time. Both export counts printed 10. The pair count printed 136, and the two pairs with a `timeout` have the values of the brief.
- Step 2: the first grep printed nothing. The second printed the 3 alias imports of the vendored add-ons. The third printed nothing. The fourth printed the two mentions in `legacy/vite.config.js:8` and `legacy/vite.lib.config.js:6` after the deletion. The fifth printed the two lazy imports in `legacy/src/data/shaders.tsx` at lines 61 and 64.
- Step 3: `git rm` removed `OrbitControls.js`, `RoundedBoxGeometry.js` and `RectAreaLightUniformsLib.js`. The folder `legacy/src/shaders/bookshelf/three165` is gone. Only `BookshelfScene.tsx` is left in `legacy/src/shaders/bookshelf`.
- Step 4: `npm uninstall three165` exited with code 0. Both `grep` counts printed 0. The diff removed 1 line in `package.json` and 9 lines in `package-lock.json`.
- Steps 5 to 7: the server test has 33 tests and `three.test.ts` has 7 tests. All passed. The control with a leaked `LEAK` constant turned `exports exactly those 10 components as values` red, with `1 failed | 6 passed (7)`. The script then removed the line, and `cmp` showed the file restored.
- The root test of plan 3e asserted that no component renders a `<canvas>`. Task 2 changed it to allow a list of plain canvases, named `SERVER_CANVAS`. Both new wrappers are in that list.
- `npm test`: 93 files and 1385 tests passed. The count before this task was 93 files and 1382 tests. This task adds 3 tests: 2 for the bookshelf and 1 for the temple night.
- `npm run check`: 0 errors and 0 warnings.
- `npm run build`: it succeeded. `publint` printed "All good!". I ran the build again before the parity run, and it printed "All good!" again.
- `ls build/dev/three | wc -l` printed 14. The count of keys in `src/routes/dev/three/effects.ts` printed 14. The count of `/dev/three/` links in `build/index.html` printed 14. The three counts are equal. `bookshelf.html` and `temple-night.html` exist.
- `grep -rl 'file:///' build dist | wc -l` printed 0. `grep -rl "three165" dist build | wc -l` printed 0.
- `ls` of `dist/scenes/bookshelf` printed `RoomEnvironment.d.ts`, `RoomEnvironment.js`, `bookshelfRenderer.d.ts` and `bookshelfRenderer.js`. The folder `dist/scenes/temple-night` has `templeNightRenderer.d.ts` and `templeNightRenderer.js`. The folder `dist/scenes` has `r128PointLightFalloff.d.ts` and `r128PointLightFalloff.js`.
- `dist/three.d.ts` has the export lines of `BookshelfScene` and `TempleNightScene`, and the type exports `BookshelfSceneProps`, `TempleNightSceneProps` and `TempleNightVariant`.
- `du -sh dist/scenes` printed 2.7M, and `find dist/scenes -type f | wc -l` printed 149. Plan 3e ended at 1.8M and 139 files.
- The root entry check on the built package printed these two lines:
  - `dist/index.js: 247 files, three or threlte imports: 0 ()`
  - `dist/three.js: 144 files, three or threlte imports: 5 (three, three/addons/controls/OrbitControls.js, three/addons/geometries/RoundedBoxGeometry.js, three/addons/lights/RectAreaLightUniformsLib.js, @threlte/core)`

## Pairs of this plan

Foreground is the difference from the single run. Random calls are reference / port from the same run.

| Pair | Verdict | Foreground | Frame | Random calls | Note |
| --- | --- | --- | --- | --- | --- |
| bookshelf | match | 0.00% | 0.00% | 4868 / 4792 | The tool printed "random calls differ (4868 / 4792), guard off for this pair". |
| temple-night | match | 0.20% | 0.17% | 10092 / 10108 | The tool does not check the order of a constant random value. |

Both pairs match, so I did not read their images. The measurement of Task 2 gave 0.00% with the vendored `RoomEnvironment.js`. The measurement of Task 3 gave 0.20% with the three drift fixes. This run gave the same numbers.

- `bookshelf` is seeded with `randomGuard: false`. The module makes no `Math.random` call, so the counts differ only because of three.js object ids.
- `temple-night` uses the constant value 0.37. r187 makes 16 more random calls during the build, and a seeded pair fails the guard. The constant value keeps every random choice the same on both sides.
- Neither component has a CSS animation or a CSS transition. A search for `animation` and `transition` in `BookshelfScene.svelte` and `TempleNightScene.svelte` found no line. The frame clock does not control CSS, so a later failure of these pairs is not a timing problem.

## Wait fields

| Pair | `timeout` | `waitFor` | Run time |
| --- | --- | --- | --- |
| bookshelf | 600000 | `[data-state="ready"]` | 207 s |
| temple-night | 600000 | none | 160 s |

The bookshelf sets `data-state="ready"` after its awaits and its first synchronous draw, without a frame. So the pair can wait for it before the tool steps frames. The temple night sets `ready` in its first frame callback. The frame clock holds that callback until the step, so a `waitFor` there never sees the state. For this reason the `temple-night` pair has no `waitFor`.

The Task 1 control pairs above show that both fields reach Playwright.

## Scene decisions

This section uses the 13 decision numbers of the approved plan.

- Decision 1, the host: each scene keeps its own renderer, camera, size, pixel ratio and frame loop on a plain `<canvas>`, without Threlte. This deviates from the spec section "Threlte scenes". The owner chose it on 2026-12-18. Both pairs match, so the image is the same as in React.
- Decision 2, the renderer edits: `git diff -M --stat` against 23e92d1 shows `bookshelfRenderer.js` with 16 changed lines and `RoomEnvironment.js` with 4. It shows `templeNightRenderer.js` with 91 changed lines. Both renderers moved with `git mv`, so git keeps their history.
- Decision 3, the bookshelf version: the bookshelf keeps the vendored r165 `RoomEnvironment.js`. With it, the pair gives 0.00%. The measurement of Task 2 gave 0.45% with the r187 add-on in three runs. The other 3 add-ons come from `three/addons`.
- Decision 4, the temple night version: the renderer uses 34 `legacyColor` sites, 11 `legacyLightIntensity` sites and 11 falloff sites. The falloff helper keeps a hook that a material already has. So the maple leaves keep their wind motion through a chained `onBeforeCompile` hook. Version drift alone gave 15.87% in the measurement. With the helpers the pair gives 0.20%. The test file is `src/lib/scenes/r128PointLightFalloff.test.ts`. The four warp field pairs still match at 0.00%, so the move of the helper changed nothing there.
- Decision 5, the shadow type: both scenes ask for `PCFShadowMap`. This is verified on three.js r187 only. The package peer range allows three 0.172 and later. On a version that still has `PCFSoftShadowMap`, the `PCFShadowMap` edit gives harder shadow edges than React. No pair or test covers that case.
- Decision 6, the declaration files: `bookshelfRenderer.d.ts` and `templeNightRenderer.d.ts` ship in `dist/scenes`, as the `ls` output above shows. `npm run check` reports 0 errors.

## Controller rulings

These rulings come from the ledger `.superpowers/sdd/2026-12-18-stage-3f-large-scenes/progress.md`.

- Tasks 1 to 4 ran one after the other in the main checkout, and each implementer ran its own pair. If the ruling is wrong, only the wall-clock time suffers.
- Implementers skipped the parity steps while another project held port 5173. A parity batch ran later. If the ruling is wrong, a defect of a pair shows only at the batch. Here the batch found no defect in the 2 new pairs.
- Task 4 split into Steps 1 to 11 (e1014f4) and Steps 12 to 14. If the ruling is wrong, the cost is one extra commit.
- Parity ports: the owner chose the override of commit 7ff481a. If the ruling is wrong, a pair run on another port gives a different result. `orbital-sphere` gave the same 5.52% on 6173 and 6174 as on 5173 and 5174.
- Final review fix 0928f2c: the review asked for the same `untrack` guard in the bookshelf attachment. The controller wrapped the attachment body in `untrack`, as the temple night does, so the attachment never runs again. If the ruling is wrong, the attachment can run again on a state change.
- The review also found that `PCFShadowMap` changes the shadow edges on peer versions that still have the soft type. The controller ruled that this goes into this file. See decision 5 above.

## Regressions

I compared the 134 older pairs with the stage 3e results (124 match, 1 known, 2 review, 2 fail, 5 unverified). The older pairs now give 126 match, 1 known, 1 review, 1 fail and 5 unverified. Pairs whose verdict changed:

| Pair | Stage 3e | This run | Reading |
| --- | --- | --- | --- |
| engraved-certificate | review 2.62% | match 0.82% in batch 1 | A known flaky pair. The stage 3a results name a real 4200 ms timer as the cause. |
| matrix-field | fail, seed guard 103 / 97 | fail in batch 4 with the seed guard, then match 0.00% alone | A known flaky pair. The reference side makes a different number of calls from run to run. |

No pair got worse. These pairs failed in a batch and matched in a rerun alone:

- `connectivity-graph`: the seed guard failed in batch 1 with 0.01% pixels. It matched at 0.00% alone.
- `woven-cloth-washi`: a screenshot timeout in batch 2 and in two reruns, at loads 28 to 41. It matched at 0.00% in a third run at load 14.
- `kage-landing-page`: a `page.goto` timeout in batch 3. It matched at 0.01% alone.
- `elements`: a `page.goto` timeout in batch 3. It matched at 0.00% alone.

The pair `orbital-sphere` gave `review` at 5.52% (frame 0.38%) in the batch and in 2 reruns, as in stage 3e. The pair `wireframe-forms` is `known` at 20.33%, as before.

The older pairs `uplink-loader`, `koi-studies` and `bestsellers-book-showcase` still match, at 0.34%, 0.54% and 0.84%. In stage 3e they gave 0.57%, 0.22% and 1.73%. The pairs `rectangle-buttons-aster-glass-access` and `rectangle-buttons-aster-glass-arrow` give 0.49% and 0.59%, the same as in stage 3e.

Pairs with an unchanged verdict:

- `sketchbook` fails on the font guard on both sides. The reference and the port both print a CORS error for `newsreader.woff2`. The pixels differ by 0.00% in both reruns. This is the same cause as in stage 3e.
- The five unverified pairs timed out in the batch and in both reruns, at a load between 14 and 38: `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. In the batch, `landscape`, `kage-landing-page`, `sketchbook` and `elements` timed out on `page.goto`.

## Decisions

The numbers below are the 13 numbers of the approved plan. Parity shows the final image only. It does not move the pointer, drag, open the detail view or turn a page.

1. Host: both pairs match, and neither scene imports `@threlte/core`. `dist/components/BookshelfScene.svelte` reaches 4 files and imports `three` and 3 add-ons.
2. Renderer edits: see decision 2 above. The anchored scripts checked every count before they wrote.
3. Bookshelf version: the pair gives 0.00%.
4. Temple night helpers: the pair gives 0.20%. The test is `r128PointLightFalloff.test.ts`.
5. Shadow type: no pair covers it. See the note on peer versions above.
6. Declaration files: Step 10 printed both `.d.ts` files in `dist`.
7. React behaviors that the port keeps: see the next section.
8. The two `svelte-ignore` comments: `npm run check` reports 0 warnings.
9. Global listeners in the attachment: `TempleNightScene.svelte.test.ts` checks that `blur` and `visibilitychange` are added and removed with the same functions.
10. Canvas in the server markup: the server groups of Task 4 check the canvas class and the `aria-label`. The test `renders the 30 elements that the renderer looks up by id` covers the 30 ids.
11. Parity options: the control pairs above, and the 10 tests in `tests/parity/options.test.mjs`.
12. Pairs: both new pairs match. No pair reaches the pointer, drag, detail view or page turn of the bookshelf, or the pointer wisps of the temple night.
13. The alias: Step 2 printed no import of `three165` outside `legacy/`. `npm uninstall three165` removed it. `grep -c "three165" package.json` printed 0. The root entry check shows `dist/index.js` with 0 imports of three, and `dist/three.js` with 5 names. The test `exports exactly those 10 components as values` covers the exports.

## Differences from React

These are the behaviors that the port keeps on purpose (decision 7), and other differences that the tasks accepted.

- The temple night reads the page keys `q`, `post`, `shadow`, `dpr`, `adapt` and `nogl`.
- The temple night canvas never resizes after mount, because `setSize(w, h, true)` pins its CSS size.
- The temple night has no `webglcontextlost` listener.
- The bookshelf finds `.detail-controls .microcopy` through `document`. Two bookshelves on one page share it.
- The bookshelf leaves its 7 marker buttons after dispose.
- The `is-ready` class: React replaced the classes that the module added on each render, and Svelte keeps them.
- Both wrappers render a plain `<canvas>` in the server markup, as the React wrappers did. The server tests cover it.
- The `PCFShadowMap` edit changes the shadow edges on a three.js version that still has `PCFSoftShadowMap`. See decision 5.
- Both scenes are checked against three.js r187 only. The peer range allows three 0.172 and later.

## Bundle

- `du -sh dist/scenes` printed 2.7M for 149 files. The count includes the compiled test files that the package step copies, so the size is an upper bound.
- The largest file in `src/lib/scenes` that is not a test is `bookshelfRenderer.js` at 863345 bytes. It is large because of its data URIs. The next files are `gallery-4.webp` (391108 bytes) and `gallery-3.webp` (275230 bytes). `templeNightRenderer.js` has 125518 bytes.
- The cost of each component. I followed every relative import in `dist` and added the file sizes, without minifying:
  - `dist/components/BookshelfScene.svelte` reaches 4 files and 872199 bytes.
  - `dist/components/TempleNightScene.svelte` reaches 6 files and 134266 bytes.
  - `dist/three.js` reaches 144 files and 3387246 bytes. In plan 3e it reached 137 files and 2384142 bytes.

## Open items

- The five unverified pairs `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. If a parity run on a machine with a load average below 4 takes a screenshot for each, close these items.
- The orbital-sphere review at 5.52%. If a later stage changes the sphere scene, the blend shim or `ThreeCanvas`, reopen this item.
- The sketchbook font guard failure on both sides. If the font loads on both sides in a run alone, reopen the pair.
- The flaky pairs void-field, matrix-field, fluid-field, data-field, engraved-certificate, flow-field, woven-cloth-iridescent, defense-lines, logic-core and connectivity-graph. If a run with equal random-call counts still fails, debug the pair as a port bug.
- The `bestsellers-book-showcase` pair, with tolerance 0.02. It gave 0.84% in this run. If a run gives more than 2%, compare it on an idle machine.
- The aster-glass pairs at 0.49% and 0.59%. If a later run shows a larger difference, find the cause.
- The full parity run took about 65 minutes for the 5 batches on a loaded machine. If a later run needs to be faster, run it on a machine with a low load.
- Decision 9 cost of plan 3e: a collection adds all its variant code to the bundle of an app that uses one variant. If a consumer app finds a collection too large, load the variants lazily.
- Decision 13 limit of plan 3e: an app without Vite cannot use the packaged gallery. If stage 5 supports such apps, move the webp files to the `./assets/*` export.
- No pair reaches the pointer tilt of the toggles, the hover and focus states of the dock, or the off state of a toggle. No pair reaches the pointer, drag, detail view or page turn of the bookshelf. If the parity tool learns to move the pointer, add pairs for them.
- The shadow edges on a three.js version with `PCFSoftShadowMap`. If a consumer uses a version below the one that removed the soft type, check both scenes there.
- `legacy/vite.config.js` and `legacy/vite.lib.config.js` still name `three165`. If the port deletes `legacy/`, these lines go with it.
- The two React wrappers `BookshelfScene.tsx` and `TempleNightScene.tsx` stay in `legacy/`, because `legacy/src/data/shaders.tsx` imports them. If the port deletes `legacy/`, they go with it.
- The deferred minor items of the task reviews, in the `task-N-review.md` files of the ledger folder. If a later plan touches the named file, fix the item there.
- The `three165` item of plan 3e is closed. Step 4 removed the alias, and `grep -c "three165" package.json` printed 0.
