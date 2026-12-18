# Stage 3e results

Stage 3e ports 7 public Three.js components and moves `OrbitalSphereBackground` into the `./three` entry. This file records the final checks on branch `port/stage-3e`. The full parity run used the code of commit 3ba4c87. At run time the Task 9 files of that commit were not yet committed. They are two test files, this file, and the alias change in `package.json` and `package-lock.json`. The later commits 0b680ef and the fix of the Task 9 review change only this file. Task 9 adds only tests and this file. It also removes the `three128` development alias. It changes no component and no scene. If the controller rewrites the commit trailers, these hashes will change.

## Summary

The full parity set has 134 pairs. That is 118 pairs from stages 2 to 3d, plus 16 new pairs of this plan. This plan also moved the older `orbital-sphere` pair to the new route. So 17 pairs belong to this plan.

The `uptime` output before the full run read "load averages: 46.33 32.77 25.56". Other work ran on the same machine. The load fell to 5.29 (1 minute) at the end of the run. The reruns ran at a load between 5.38 and 12.69.

The run took 5 batches of at most 30 pairs, one command for each batch. No batch printed an error that says the browser closed, so no batch ran again. Batch 1 ran from 13:32 to 13:56, and batch 5 ended at 14:52. Then I ran each pair that failed, timed out or gave `review` once more, alone. That is 16 reruns.

After the reruns these are the verdicts:

| Verdict | All 134 pairs | 17 pairs of this plan |
| --- | --- | --- |
| match | 124 | 16 |
| known | 1 | 0 |
| review | 2 | 1 |
| fail | 2 | 0 |
| unverified (timeout) | 5 | 0 |

In the 5 batches alone, the counts were 117 match, 1 known, 1 review and 15 fail. Of the 15 fails, 10 were timeouts and 5 were seed or blank-image failures. The reruns turned 7 of them into `match` and 1 into `review`.

All 16 new pairs matched in batch 4 or batch 5. The one `review` pair of this plan is `orbital-sphere`, at 5.52% in the batch run and 5.52% in the rerun.

Every pair of this plan gave the same foreground number as the parity run of the 17 pairs at 4cfe14b (`.superpowers/sdd/2026-12-18-stage-3e-threlte-scenes/parity-report.md`). So the fix 104b3c2 changed no pixel of any pair.

The copies of the batch reports and of each rerun report are in `.superpowers/sdd/2026-12-18-stage-3e-threlte-scenes/full-parity-report-files/`. The folder `tests/parity/report` holds only the last rerun (`matrix-field`).

## Other checks

All checks ran at 561851e plus the Task 9 files.

- Step 1: the branch is `port/stage-3e`. `git log --oneline b287380..HEAD | wc -l` printed 18. Both export counts printed 8. The pair count printed 134. The `git diff` of `tests/parity/pairs.json` listed the 16 new pair names.
- Step 2: `grep -rn "three128\|three165" src tests vite.config.ts` printed nothing. The `three128` grep of `legacy/src` printed the 4 expected files. The `three165` grep printed `bookshelf/bookshelfRenderer.js` and the 4 files in `bookshelf/three165/`. The bare `three` grep printed `gallery/Gallery.tsx` and `temple-night/templeNightRenderer.js`.
- Step 2: `npm uninstall three128` exited with code 0. Then `grep -c "three128" package.json` printed 0, and `grep -c "three165" package.json` printed 1. `git diff --stat` showed 1 removed line in `package.json` and 9 removed lines in `package-lock.json`.
- `npx vitest run --project ssr src/lib/components/three.ssr.test.ts`: 28 tests passed.
- `npx vitest run --project jsdom src/lib/three.test.ts`: 7 tests passed.
- The control: with `export const LEAK = 1;` added to `src/lib/three.ts`, the same command printed "1 failed | 6 passed (7)". The failed test was `exports exactly those 8 components as values`. `git checkout` restored the file.
- `npm test`: 90 files and 1331 tests passed. The count before this task was 89 files and 1301 tests. This task adds 1 file of 28 server tests and 2 export tests. The fixes of the final review add 1 test, so the branch ends at 90 files and 1332 tests.
- `npm run check`: 1256 files, 0 errors, 0 warnings. The compiler gives no `css_unused_selector` warning.
- `npm run build`: it succeeded. `publint` printed "All good!". Vite printed its usual advice about chunks larger than 500 kB.
- `ls build/dev/three | wc -l` printed 12. The grep count of keys in `src/routes/dev/three/effects.ts` printed 12. The count of `/dev/three/` links in `build/index.html` printed 12. The three counts are equal. So prerender built a page for every key, and the test index links to each one.
- `grep -c "dev/orbital-sphere" src/routes/+page.svelte` printed 0.
- `ls dist/scenes/gallery/assets` printed `gallery-1.webp` to `gallery-5.webp`.
- `grep -rl 'file:///' build dist | wc -l` printed 0.
- `du -sh dist/scenes` printed 1.8M, and `find dist/scenes -type f | wc -l` printed 139.
- The root entry check on the built package printed these two lines:
  - `dist/index.js: 247 files, three or threlte imports: 0 ()`
  - `dist/three.js: 137 files, three or threlte imports: 2 (three, @threlte/core)`

## Pairs of this plan

Foreground is the difference from the batch run. Random calls are reference / port from the same run. A pair with the constant random value 0.37 does not check the call order. The tool still counts the calls, and the counts differ because Three.js takes random values for object ids.

| Pair | Verdict | Foreground | Random calls | Random value | Note |
| --- | --- | --- | --- | --- | --- |
| orbital-sphere | review | 5.52% | 197 / 333 | 0.37 | Same as at 4cfe14b. See below. |
| dot-matrix | match | 0.00% | 48 / 68 | 0.37 | The scene uses no `Math.random`. The constant value hides the Three.js ids. |
| emerald-horizon | match | 0.00% | 48 / 68 | 0.37 | The same reason as `dot-matrix`. |
| structure-flow | match | 0.01% | 30048 / 30068 | seeded | The points need a spread of values, so the pair is seeded. `randomGuard` is off (decision 15). |
| warp-field | match | 0.00% | 2620 / 2636 | 0.37 | The constant value keeps every random choice the same on both sides. |
| warp-field-letters | match | 0.00% | 5412 / 5432 | 0.37 | The same reason as `warp-field`. |
| warp-field-keycaps | match | 0.00% | 5621 / 5645 | 0.37 | 153 frames. The same reason as `warp-field`. |
| warp-field-hyperspace | match | 0.00% | 7280 / 7312 | 0.37 | The same reason as `warp-field`. |
| gallery | match | 0.04% | 220 / 352 | 0.37 | The scene uses no `Math.random`. |
| skeuomorphic-toggle-modern | match | 0.00% | 0 / 0 | seeded | No Three.js, so the counts can agree. The component has CSS transitions. |
| skeuomorphic-toggle-shader | match | 0.00% | 0 / 0 | seeded | Raw WebGL, no Three.js. The component has one CSS transition. |
| skeuomorphic-toggle-glass | match | 3.66% | 292 / 216 | 0.37 | 2 frames, tolerance 0.05. The component has one CSS transition. |
| animated-top-dock | match | 0.00% | 0 / 0 | seeded | DOM only. The component has CSS transitions. |
| animated-top-dock-modern | match | 0.00% | 0 / 0 | seeded | DOM only. |
| animated-top-dock-retro | match | 0.00% | 0 / 0 | seeded | Raw WebGL, no Three.js. |
| animated-top-dock-glass | match | 0.10% | 348 / 368 | 0.37 | Three.js field, tolerance 0.05. |
| skeuomorphic-toggle | match | 0.00% | 145 / 145 | seeded | A Neuform frame. The helper run at 4cfe14b printed 0 / 0. I did not find the cause. |

These components have a CSS transition, and none has a CSS animation: `AnimatedTopDock` (9 `transition` rules), `ModernToggle` (4), `ShaderToggle` (1) and `GlassToggle` (1). The frame clock does not control CSS. If a later run fails one of these pairs, check timing first.

### orbital-sphere

| Run | Verdict | Foreground | Frame | Random calls |
| --- | --- | --- | --- | --- |
| Batch 1 | review | 5.52% | 0.38% | 197 / 333 |
| Rerun alone | review | 5.52% | 0.38% | 197 / 333 |

The parity report at 4cfe14b describes the three images. The diff shows scattered single pixels over the dotted sphere. A person cannot see a difference side by side. The pair has tolerance 0.05, so 5.52% is just above it. The component has no CSS animation or transition.

## Scene decisions

This section uses the 17 decision numbers of the approved plan. It covers decision 3, decisions 5, 7 and 8, and the frame and time notes of the tasks.

### Decision 3: scene style

Three scene modules stay imperative and run inside the Threlte canvas:

- `src/lib/scenes/warp-field/warpFieldRenderer.ts` (23060 bytes).
- `src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts` (24471 bytes).
- `src/lib/scenes/animated-top-dock/glassParticleField.ts` (11784 bytes).

These scenes became declarative Threlte trees: the dot matrix, the emerald horizon, the structure flow and the gallery. The orbital sphere was declarative from stage 2. The shader toggle and the retro field of the dock use `renderLoop` from plan 3c, not Threlte (decision 4).

### Decisions 5, 7 and 8: color, lights and blending

| Scene | Color space | `legacyLightIntensity` | `R128_ADDITIVE_BLENDING` |
| --- | --- | --- | --- |
| Orbital sphere | linear (default) | no lights | 3 materials |
| Dot matrix | linear (default) | no lights | no |
| Emerald horizon | linear (default) | no lights | no |
| Structure flow | linear (default) | no lights | no, plain additive |
| Warp field | linear (default) | ambient, key, rim and the point light `flash` | 4 materials |
| Gallery | sRGB, with sRGB textures | no lights | no |
| Glass toggle | sRGB with ACES filmic tone mapping | ambient and key | no |
| Glass field of the dock | linear (default) | no lights | no |

The warp field's point light also gets the r128 falloff through `onBeforeCompile` (decision 7). The test file is `src/lib/scenes/warp-field/r128PointLightFalloff.test.ts`.

For the structure flow, the plan's dry run gave 0.01% with the shim and 0.01% without it. Task 2 did not repeat this measurement, because the controller ruled that helpers skip parity. The plan chose plain additive blending, as the spec rule says. This is not a deviation. This full run gave 0.01% with plain additive blending.

### Frames before the first step, from the plan's dry run

These counts come from the plan's dry run and from the task notes. No task measured them again.

- Structure flow: 2 extra advances before the first stepped frame on each side, so 122 advances after `step(120)`. The dry run gave 5.58% with 0 advances, 1.32% with 1, and 0.01% with 2.
- Warp field: 2 updates before the first step on each side, one at mount and one for the first `ResizeObserver` report.
- Dot matrix and emerald horizon: 0. Their resize handlers do not render.
- Gallery: the notes give no count. The model adds no time on the first frame, because there is no previous time.
- Glass toggle: 0. React's resize does not render or step the scene.
- Glass field and retro field of the dock: 0. Each field renders once per stepped frame on both sides.
- Orbital sphere: the notes of this plan give no count.

The random-call counts of each pair are in the table of the pairs above.

## Controller rulings

These rulings come from the ledger `.superpowers/sdd/2026-12-18-stage-3e-threlte-scenes/progress.md`.

- The work ran in waves. Task 1 ran in the main checkout. Tasks 2 to 7 ran in parallel worktrees, without parity. Task 8 ran in the main checkout, without parity. One helper ran the 17 pairs at 4cfe14b. Task 9 ran last with the full run. If the ruling is wrong, the controller loses time on merges.
- Worktree helpers linked each entry of `node_modules` except `$app`, `.vite` and `.vite-temp`. A single link let `svelte-kit sync` overwrite the generated files of the main checkout. If the ruling is wrong, a worktree check gives false `./$types` errors.
- Helpers skipped parity and the manual browser steps in Tasks 2 to 8. The parity ports are shared. If the ruling is wrong, a visual defect shows only at the parity run.
- `npm uninstall three128` runs only in the main checkout. Worktree `node_modules` entries are links into the main checkout. If the ruling is wrong, nothing extra breaks.
- Task 7 fix: the review found that the glass canvas of the dock used `dpr` [1, 2], while the glass field used `min(dpr, 2)`. The controller ruled it a real bug and gave the canvas `dpr={[0, 2]}` in 4cfe14b. If the ruling is wrong, nothing changes at a pixel ratio of 1 or more.
- Final review fixes: the review found the same mismatch for every scene, because the `ThreeCanvas` default was `dpr` [1, 2]. Below a pixel ratio of 1, the dot matrix and the emerald horizon then drew a different image from React. The default is now [0, 2], which gives `Math.min(devicePixelRatio, 2)` as the React renderers did. The dock no longer passes its own `dpr`. The review also found a second gap. Threlte follows `devicePixelRatio` live, but the glass field sized its render target only on a new box size. If the ratio changes, the field now sizes the target again. At a pixel ratio of 1, neither fix changes a pixel, so the parity numbers stand.
- Task 8 fix: the review found that the glass and shader toggles lost `speed`, because a revert command of the plan matched their line too. The controller ruled it a plan defect. 104b3c2 restored `speed` and added 4 tests of `skeuomorphicToggleProps`. If the ruling is wrong, a collection passes `speed` to a toggle that React did not pass it to. React lines 66-80 show that React passed it.
- 561851e corrected a grep count in the plan text of Task 8 Step 9. If the ruling is wrong, only the plan text changes.

## Regressions

I compared the 118 older pairs with the stage 3d results (109 match, 1 known, 1 review, 2 fail, 5 unverified). This plan changes no older component. It changes the shared `react-base.css`, which the plan 3d DOM pairs also load. Task 5 added the React rule `p { margin: 0 }` to it.

The 16 plan 3d DOM pairs did not move. 14 pairs show 0.00%. `rectangle-buttons-aster-glass-access` shows 0.49%, and `rectangle-buttons-aster-glass-arrow` shows 0.59%. These are the same numbers as in the stage 3d results. So the new paragraph rule changed no DOM pair.

The older pairs now give 108 match, 1 known, 2 review, 2 fail and 5 unverified. Pairs whose verdict changed:

| Pair | Stage 3d | This run | Reading |
| --- | --- | --- | --- |
| orbital-sphere | review 12.99% | review 5.52% (2 of 2 runs) | Task 1 gave the scene the r128 blend values and a floored viewport. The verdict stays, and the number falls. |
| amber-halftone | fail, seed guard 705 / 711 | match 0.00%, calls 705 / 705 | The seed guard passed because both sides made the same number of calls. |
| engraved-certificate | match | fail in batch 1 (screenshot timeout), then review 2.62% alone | A known flaky pair. The stage 3a results name a real 4200 ms timer as the cause of 2.62%. |

`matrix-field` is a flaky pair, not a regression. Here it failed the seed guard in batch 4 and in the rerun, with calls 103 / 97 and 0.00% pixels. In stage 3d it matched at the end, but it failed with 103 / 97 in batch 2. The controller ran the pair 3 times on the plan 3d commit b287380 in a scratch worktree. The runs gave match, fail with 103 / 97, and match. On HEAD the controller saw 4 fails with 103 / 97. The reference side makes 97 or 103 calls from run to run. This is the same kind of flakiness as the Neuform Tailwind rebuilds.

These pairs failed in a batch and matched in the rerun alone:

- `defense-lines`: blank reference image in batch 1, match 0.00% alone.
- `fluid-field`: calls 901 / 895 in batch 1, match 0.00% alone.
- `logic-core`: blank port image in batch 1, match 0.00% alone.
- `data-field`: calls 1061 / 1055 in batch 2, match 0.00% alone.
- `woven-cloth-washi`: screenshot timeout in batch 2, match 0.00% alone.
- `kage-landing-page`: `page.goto` timeout in batch 3, match 0.00% alone, calls 3260 / 3260.
- `elements`: `page.goto` timeout in batch 3, match 0.00% alone, calls 1640 / 1640.

The older pairs `uplink-loader`, `koi-studies` and `bestsellers-book-showcase` still match. Their foreground difference is 0.57%, 0.22% and 1.73% (stage 3d: 0.31%, 0.57% and 1.04%). All three have tolerance 0.02. The numbers move between runs. `bestsellers-book-showcase` plays animated cover videos. It gave 2.17% in stage 3b and 0.88% in stage 3c.

Pairs with an unchanged verdict:

- `wireframe-forms`: known at 20.33%.
- `sketchbook`: fail on the font guard on both sides. It timed out in batch 3 and took a screenshot alone, with 0.00% pixels.
- The five unverified pairs timed out in batch 3 and again alone: `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`.

## Decisions

The 17 numbers below are the numbers of the approved plan. Parity shows the final image only. It does not move the pointer, hover, focus or press. Where parity cannot show a decision, the unit test is named.

1. One port folder for each React folder: `find dist/scenes -type f | wc -l` printed 139. The build and `publint` pass.
2. All public components in `./three`: the root entry check printed 0 Three.js imports for `dist/index.js` and 2 for `dist/three.js`. If a leaked name is added, the test `exports exactly those 8 components as values` in `src/lib/three.test.ts` fails. The control showed this. The test `the root entry imports neither three nor @threlte/core` covers the source.
3. Scene style: see decision 3 above. 16 of 17 pairs match.
4. Raw WebGL with `renderLoop`: `skeuomorphic-toggle-shader` and `animated-top-dock-retro` match at 0.00%.
5. The grey blend: `orbital-sphere` fell from 12.99% to 5.52%. The warp field pairs match at 0.00%. The test file is `src/lib/scenes/r128Blending.test.ts`.
6. The floored viewport: the plan's dry run gave these numbers, and this run gave the same final values. The orbital sphere went from 9.32% to 5.52%, the gallery from 0.35% to 0.04%, and the structure flow from 0.90% to 0.01%. `ThreeCanvas.svelte.test.ts` checks the `ViewportFloor` task.
7. Light intensity: the four warp field pairs match at 0.00%. The keycaps pair has the lit keycaps. The tests are in `src/lib/scenes/legacyLight.test.ts` and `r128PointLightFalloff.test.ts`.
8. Color of the r149 scenes: `gallery` matches at 0.04%, and `skeuomorphic-toggle-glass` matches at 3.66% within tolerance 0.05.
9. Static variant imports: see the bundle section. No test covers the absence of the fallback.
10. Pause off screen: no pair covers it. Five scenes give `useTask` the option `running: () => !paused`. They are the dot matrix, the emerald horizon, the structure flow, the warp field and the glass field of the dock. The orbital sphere, the gallery and the glass toggle call `stop()` and `start()` from an effect. The pause test in `GalleryScene.svelte.test.ts` checks it.
11. Gallery rest pose under reduced motion: the model test "is at rest at elapsed 0" and the scene test "never runs the task in reduced motion" cover it. Task 4 skipped the browser check by ruling.
12. Unknown variant: the test "an unknown variant shows the sable dock" in `animated-top-dock.svelte.test.ts`. The server tests render `toString` for both collections.
13. Gallery webp files with `?url`: `ls dist/scenes/gallery/assets` printed the five files, and the `file:///` count is 0.
14. Base CSS in the test route: the 16 plan 3d DOM pairs keep their stage 3d numbers. The 6 DOM and raw WebGL pairs of the toggles and the dock match at 0.00%.
15. `randomGuard: false`: only `structure-flow` uses it. Its note in the run reads "random calls differ (30048 / 30068), guard off for this pair". The `seedGuard` tests in `tests/parity/classify.test.mjs` cover the option.
16. Parity pairs: 16 new pairs and the moved `orbital-sphere` ran. 16 match, and 1 is `review`.
17. The `three128` alias: Step 2 printed no import of an alias outside `legacy/`. `npm uninstall three128` removed it. `grep -c "three165" package.json` printed 1, so `three165` stays.

## Differences from React

These are the differences that tasks accepted, and the test that covers each.

- Every Three.js scene follows `devicePixelRatio` live, because Threlte does. React read the ratio once, at mount. After a page zoom or a move to another monitor, the dot matrix and the emerald horizon change scale. React kept the first scale. Test: the `ThreeCanvas` default `dpr` test and the glass field ratio test.
- An unknown variant of `AnimatedTopDock`, such as `toString`, shows the sable dock. React crashed. Test: "an unknown variant shows the sable dock".
- The collections show no empty fallback `<div>` while code loads, because the variants load at once. No test covers the absence of the fallback.
- The structure flow collection passes every prop except `variant` to the variant. A Neuform variant does not read the scene props, such as `speed`. The packaged skeuomorphic toggle gets only the rest props and `speed`. Two tests in `skeuomorphic-toggle-collection.svelte.test.ts` cover it. One starts "gives the packaged toggle the rest and speed". The other starts "gets the appearance props and speed".
- Every Three.js scene pauses off screen and while the tab is hidden. The glass toggle did not pause in React. No pair covers it.
- The shader toggle loop pauses off screen. React ran it all the time. The scene clamps the first frame after a pause to 50 milliseconds. `shaderToggleScene.test.ts` covers the 50 ms clamp.
- The shader toggle clamps `speed` from the first frame. React clamped it one effect later. No test covers the first frame.
- The gallery under reduced motion shows its rest pose. Tests: see decision 11.
- If the glass toggle scene cannot start, the port removes the canvas. React kept an empty canvas. No test reaches this path.
- The glass toggle buffer: Threlte floors 619.875 to 619 rows, and React rounded to 620. The scene sets 620 rows again before each draw (the canvas buffer edit of Task 6). The pair `skeuomorphic-toggle-glass` covers it.
- The DOM has one more level. React rendered `div > canvas`. The port renders the `ThreeCanvas` wrapper and the Threlte `div` between them. The hue filter sits on the wrapper. The stage 2 results show that this gives the same pixels.

## Bundle

- `du -sh dist/scenes` printed 1.8M for 139 files. The count includes the compiled test files that the package step copies, so the size is an upper bound. `dist/scenes/gallery` takes 1.1M of it.
- The largest moved source modules are `glassToggleScene.ts` at 24471 bytes and `warpFieldRenderer.ts` at 23060 bytes. The next are `shaderToggleGlsl.ts` at 12519 bytes and `glassParticleField.ts` at 11784 bytes. The five webp files are larger, from 85466 to 391108 bytes, but they are assets and not modules.
- The five Gallery textures ship as files. `svelte-package` copies them to `dist/scenes/gallery/assets/`. `images.ts` imports each one with `?url`, so Vite gives the page a URL for the file.
- The cost of the static imports. I followed every relative import from each collection in `dist` and added the file sizes, without minifying:
  - `dist/components/StructureFlowCollection.svelte` reaches 97 files and 1070020 bytes.
  - `dist/components/SkeuomorphicToggleCollection.svelte` reaches 44 files and 448195 bytes.
  - `dist/components/AnimatedTopDock.svelte` reaches 14 files and 79947 bytes.
  - `dist/three.js` reaches 137 files and 2384142 bytes.

  These sizes include the raw HTML pages of the Neuform frames. An app that uses one variant of a collection still bundles every variant.

## Open items

- The five unverified pairs `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. If a parity run on a machine with a load average below 4 takes a screenshot for each, close these items.
- The orbital-sphere review at 5.52%. If a later stage changes the sphere scene, the blend shim or `ThreeCanvas`, reopen this item.
- The amber-halftone pair matched with 705 / 705 calls. If it fails the seed guard again, debug it as a port bug.
- The sketchbook font guard failure on both sides. If the font loads on both sides in a run alone, reopen the pair.
- The flaky pairs void-field, matrix-field, fluid-field, data-field, engraved-certificate, flow-field, woven-cloth-iridescent, defense-lines and logic-core. If a run with equal random-call counts still fails, debug the pair as a port bug.
- The `bestsellers-book-showcase` pair at 1.73%, with tolerance 0.02. If a run gives more than 2%, compare it on an idle machine, as the stage 3b results say.
- The aster-glass pairs at 0.49% and 0.59%. If a later run shows a larger difference, find the cause.
- The full parity run took 80 minutes in 5 batches on a loaded machine. If a later run needs to be faster, run it on a machine with a low load.
- Decision 9 cost: a collection adds all its variant code to the bundle of an app that uses one variant. If stage 4 or a consumer app finds a collection too large, load the variants lazily.
- Decision 13 limit: an app without Vite cannot use the packaged gallery. If stage 5 supports such apps, move the webp files to the `./assets/*` export.
- The `three165` alias stays for the bookshelf. If plan 3f ports the bookshelf, remove `three165` from `package.json`.
- `legacy/vite.config.js` still lists `three128` in `optimizeDeps`. If the port deletes `legacy/`, this line goes with it.
- No pair reaches the pointer tilt of the toggles, the hover and focus states of the dock, or the off state of a toggle. If the parity tool learns to move the pointer, add pairs for them.
- The deferred minor items of the task reviews, in the `task-N-review.md` files of the ledger folder. If a later plan touches the named file, fix the item there.
