# Stage 3c results

Stage 3c ports 10 canvas and raw WebGL components. This file records the final checks on branch `port/stage-3c`. The full parity run ran at commit 38d01c3. That commit adds the server render test and the export test. The controller later rewrote the commit trailer, so the hash changed from 677eca5 to 38d01c3. The code did not change. The parity tool change e96cb24 is part of it.

## Summary

The full parity set has 102 pairs. That is 83 pairs from stages 2, 3a and 3b, plus 19 pairs of this plan.

The load average at the start of the full run was 27.52, 23.45 and 18.98 (1, 5 and 15 minutes). Other work ran on the same machine. The load stayed between 10 and 28 during the runs. So some failures are timeouts.

The first full run gave 86 match, 1 known, 2 review and 13 fail. I ran every pair that did not match 2 more times. Then I ran three of them (sketchbook, elements and kage-landing-page) once more alone. After the reruns these are the verdicts:

| Verdict | All 102 pairs | 19 pairs of this plan |
| --- | --- | --- |
| match | 92 | 19 |
| known | 1 | 0 |
| review | 1 | 0 |
| fail | 3 | 0 |
| unverified (timeout) | 5 | 0 |

All 19 pairs of this plan matched in the first full run. None needed a rerun. Their foreground difference is 0.00% in every pair.

The three older pairs that fail:

- `amber-halftone` has 0.00% pixel difference and fails the seed guard, with 705 / 711 random calls, in all 3 runs.
- `kage-landing-page` has 0.02% pixel difference and fails the seed guard, with 2096 / 2056 calls, in the run where it took a screenshot. It timed out on `page.goto` in the other 3 runs.
- `sketchbook` has 0.00% pixel difference and fails the console-error guard on the reference side. It timed out on `page.goto` in 3 runs. In the run alone it took a screenshot.

The one `review` pair is `orbital-sphere`, at 12.99%. The one `known` pair is `wireframe-forms`, at 20.33%.

The five unverified pairs are `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. They timed out in 3 of 3 runs. No screenshot exists for them. I do not count them as passes. They are the same five as in the stage 3b results.

Other checks, at 38d01c3:

- `npm test`: 52 files and 829 tests passed. The count before this task was 817. This task adds 12 tests: 1 export test, 1 name-count test and 10 server render tests.
- `npm run check`: 1138 files, 0 errors, 0 warnings.
- `npm run build`: it succeeded. `publint` printed "All good!".
- `ls build/dev/canvas | wc -l` printed 16. The grep count of keys in `src/routes/dev/canvas/effects.ts` printed 16. The counts are equal, so prerender built a page for every key.
- `grep -rlE "from ['\"]three['\"]" dist/renderers | wc -l` printed 0. No renderer imports `three`.
- The autofixer printed no issues for `src/routes/+page.svelte`.

## Pairs of this plan

Foreground is the difference from the first full run, at commit 38d01c3. Random calls are reference / port from the same run.

| Pair | Verdict | Foreground | Random calls | Note |
| --- | --- | --- | --- | --- |
| ribbon-field | match | 0.00% | 0 / 0 | Failed 3 of 3 at 14.55% in the earlier report at bfd8992. See the ribbon field section. |
| stream-convergence | match | 0.00% | 0 / 0 |  |
| bell-field | match | 0.00% | 464 / 464 | The 500 ms wait was enough in this run. |
| portal-field | match | 0.00% | 247 / 247 |  |
| liquid-form | match | 0.00% | 0 / 0 |  |
| crt | match | 0.00% | 0 / 0 |  |
| crt-cinematic | match | 0.00% | 0 / 0 |  |
| crt-blue-screen | match | 0.00% | 0 / 0 |  |
| crt-nintendo | match | 0.00% | 0 / 0 |  |
| typography-vortex | match | 0.00% | 0 / 0 | The earlier report at bfd8992 gave 0.03%. |
| energy-orb | match | 0.00% | 0 / 0 |  |
| matrix-field | match | 0.00% | 97 / 97 |  |
| matrix-field-atmospheric-blade | match | 0.00% | 0 / 0 |  |
| matrix-field-vanishing-array | match | 0.00% | 0 / 0 |  |
| matrix-field-halftone-relay | match | 0.00% | 0 / 0 |  |
| predictive-arc | match | 0.00% | 0 / 0 |  |
| predictive-arc-data-pixel | match | 0.00% | 0 / 0 |  |
| predictive-arc-signal-particles | match | 0.00% | 153 / 153 |  |
| predictive-arc-override-grid | match | 0.00% | 165 / 165 |  |

### Ribbon field

The earlier parity run at bfd8992 failed this pair 3 of 3 times at the same 14.55% foreground and 2.62% frame difference. That report is a local file under `.superpowers/` and is not in the repository. The controller found the cause. The parity tool rounded the React box height 619.875 to 620. The port canvas then had one more pixel row, and the dot grid of the ribbon shader moved. Commit e96cb24 passes the exact size. With it, the pair matched at 0.00% in the first full run. The pair was not run again, because it did not fail.

## Controller rulings

These rulings come from the ledger `.superpowers/sdd/2026-12-17-stage-3c-canvas-webgl/progress.md`.

- The work ran in waves. Task 1 ran in the main checkout. Tasks 2 to 6 ran in parallel worktrees, without parity runs. Task 7 ran in the main checkout, without parity runs. One helper ran every parity step after the merges. Task 8 ran last. The owner allows parallel helpers. These are the independent sets. Parity is flaky under concurrent load. If the ruling is wrong, the controller loses time on merge conflicts.
- Helpers skipped the manual steps that say to open a dev route in a browser. A helper has no browser, and parity covers these steps. If the ruling is wrong, a visual defect shows only at parity time.
- The parity tool passes the exact React box size to the port, and does not round it (commit e96cb24). The React preview is 16:9 (1102x619.875). Rounding to 620 gave the ribbon canvas one more pixel row and shifted its dot grid. With the exact size, ribbon-field matched at 0.00% in a controller experiment. The plan forbids helpers to change the tool, so this is a controller ruling. If the ruling is wrong, earlier pairs of plans 3a and 3b can change result. The Regressions section checks every pair.

## Regressions

I compared the 83 older pairs with `docs/superpowers/specs/2026-12-17-stage-3b-results.md` and `docs/superpowers/specs/2026-12-17-stage-3a-results.md`. The tool change e96cb24 can affect any of them, because the port now gets the exact box size.

Pairs whose verdict changed:

| Pair | Before | This task | Reading |
| --- | --- | --- | --- |
| orbital-sphere | fail 16.18%, calls 197 / 333 (stages 2 and 3a, and in the stage 3b results) | review 12.99%, calls 197 / 333, in 3 of 3 runs | The verdict changed from fail to review, only because the foreground fell below the review limit. The cause is unknown. e96cb24 is one possible cause. Orbital-sphere is a 3D scene, so a size change moves its pixels. I did not run it at 5677c7b to prove the cause. |
| amber-halftone | match 0.00% (stage 3a, run 1) | fail 0.00%, calls 705 / 711, in 3 of 3 runs | The stage 3a results list this pair as flaky and record the same call counts, 705 / 711, in earlier rounds. These counts came before e96cb24, so the tool change does not explain this failure. The pixels match. The seed guard fails. |
| bestsellers-book-showcase | review 2.17% (stage 3b) | match 0.88% | Improved. The pair plays animated cover videos, so it varies between runs. |

Other older pairs that matched in the first full run: 67. Their foreground is 0.00% to 0.01%, except two. uplink-loader is 0.43% (stage 3b: 0.01%) and koi-studies is 0.47% (stage 3b: 0.04%). Both still match, but their difference rose. The pair bestsellers-book-showcase is in the table above. The cause is unknown. e96cb24 is one possible cause, since both are iframe pages that now get the exact box size. I did not test the cause. `tests/parity/report/results.json` holds the full run, and the scratch copy is `results-full.json`.

Pairs that failed or reviewed in the first full run and matched after a rerun, which is the same flaky pattern as in stage 3b:

| Pair | Run 1 | Run 2 | Run 3 |
| --- | --- | --- | --- |
| flow-field | timeout on `locator.screenshot` | match 0.00%, calls 12500 / 12500 | match 0.00% |
| fluid-field | fail, calls 901 / 895 | match 0.00%, calls 895 / 895 | fail, calls 901 / 895 |
| data-field | fail 3.38%, calls 1061 / 1055 | match 0.00%, calls 1055 / 1055 | fail 3.38%, calls 1061 / 1055 |
| engraved-certificate | review 2.62% | match 0.00% | review 2.62% |
| woven-cloth-iridescent | timeout on `locator.screenshot` | match 0.00%, calls 452 / 452 | match 0.00% |
| elements | timeout on `page.goto` | timeout on `page.goto` | timeout on `page.goto` |

Elements matched at 0.00%, with 1640 / 1640 calls, in a fourth run alone, at a load average of 18. Fluid-field, data-field and engraved-certificate print a different verdict on each run, with the same numbers each time. So they are flaky pairs, and the cause is the Tailwind rebuild count or a real timer, as the stage 3a results say.

Pairs that timed out in all full-run and rerun attempts, so they are unverified, as in stage 3b: japanese-tower, landscape, complete-shelf-landing-page, sylva-hero and sylva-living-world. In the stage 3b results, sketchbook, elements and kage-landing-page were also slow. In the run alone they took screenshots again, and gave the stage 3b numbers: sketchbook 0.00% with the shared font guard failure, elements 0.00%, and kage-landing-page 0.02% with calls 2096 / 2056. Run alone, the same pairs loaded. So the load caused the timeouts, and e96cb24 did not.

The rerun commands ran `node tests/parity/run.mjs <names>` in three groups. Group 1 had the 15 pairs above. Group 2 repeated them. Group 3 had sketchbook, elements and kage-landing-page. The load averages at the start of the groups were 12.46, 20.15 and 18.13 (1 minute).

## Decisions

Parity shows the final image only. It does not move the pointer and it does not test off-screen behavior. Where parity cannot show a decision, the unit test is named.

- Decision 1 (one folder for each React folder): `find dist/renderers -type f | wc -l` printed 76. Every renderer lives in `src/lib/renderers/<folder>/`. The build and `publint` pass.
- Decision 2 (renderer moved out of the effect): 19 pairs match at 0.00%. This shows that the moved renderers draw the same image as React.
- Decision 3 (no context gives `NOOP_RENDERER`): `src/lib/attachments/renderLoop.svelte.test.ts` has the tests "runs a factory that returns NOOP_RENDERER without errors" and "NOOP_RENDERER has the three renderer methods and cannot be changed". `src/lib/components/CrtBackground.svelte.test.ts` covers the CRT fallback.
- Decision 4 (`renderOnResize`): the unit test "with renderOnResize false, a resize sizes the renderer and draws nothing" in `renderLoop.svelte.test.ts`. Parity supports it for bell-field, which has equal random calls, 464 / 464, and for portal-field, 247 / 247.
- Decision 5 (loop differences): see the next section.
- Decision 6 (unknown variant, `Object.hasOwn`): `src/lib/components/canvases.svelte.test.ts` mounts every public component with `toString` as variant and mode. `CrtBackground.svelte.test.ts` covers `bogus`, `toString`, `constructor` and `__proto__`. `laser.svelte.test.ts` covers `ice` and `toString`. `predictive-arc.svelte.test.ts` and `globe.svelte.test.ts` cover `toString` and `unknown`. No parity pair covers this.
- Decision 7 (typography vortex font): the pair `typography-vortex` matches at 0.00%. The font file is `src/lib/styles/fonts/fragment-mono.woff2`, 14.8K, loaded by `src/lib/styles/fragment-mono.css`. The test file is `TypographyVortexCanvas.svelte.test.ts`.
- Decision 8 (`PredictiveArcCanvas` is the 8-variant collection): the pairs `predictive-arc`, `predictive-arc-data-pixel`, `predictive-arc-signal-particles` and `predictive-arc-override-grid` match at 0.00%. The test "exports every canvas component of plan 3c" in `src/lib/index.test.ts` lists the name.
- Decision 9 (static imports in collections): no task measured the cost. The test index at `src/routes/+page.svelte` links to all 16 dev pages, and each page was prerendered. See the open items.
- Decision 10 (19 pairs): all 19 match. The 500 ms wait of `bell-field` was enough in the first full run, with 464 / 464 calls. Pointer code has unit tests only, because the parity tool does not move the pointer.

The server render test `src/lib/components/canvases.ssr.test.ts` renders each of the 10 names in Node without a window. Each name renders a `<div` and no `<iframe`. All 10 pass.

## Loop differences

These are the differences of decision 5, and the test that covers each.

- `renderLoop` restarts after the page is shown again. Two tests cover it. The first is "pauses while the host is off screen and resumes when it returns" in `renderLoop.svelte.test.ts`. The second is "reports false while the document is hidden" in `src/lib/attachments/observeVisibility.test.ts`.
- If the page is hidden at mount, `renderLoop` still draws the first frame, except for the seven components that pass `renderOnResize: false`. Test: "creates the renderer with the canvas, sizes it, and renders once" covers the first frame. No test mounts the page hidden. This part has no direct test.
- `renderLoop` reads the last intersection entry. The test "uses the last entry when one callback batches several entries" in `observeVisibility.test.ts` covers it.
- With `NOOP_RENDERER`, the loop still runs and each frame does nothing. Test: "runs a factory that returns NOOP_RENDERER without errors" in `renderLoop.svelte.test.ts`.
- Under reduced motion, the laser variants draw every frame, and the image stays the same. Test: "reduced motion holds the time at 2.75" in `src/lib/renderers/laser/laserVariantsRenderer.test.ts`.

## Bundle

- `du -sh dist/renderers` printed 464K for 76 files. That count includes the compiled test files that the package step copies. So the size is an upper bound. If the package step stops shipping test files, measure the size again.
- The largest moved source module is `src/lib/renderers/crt/crtScreens.ts` at 22165 bytes. Its compiled file `dist/renderers/crt/crtScreens.js` is 21696 bytes. The next is `src/lib/renderers/typography-vortex/typographyVortexRenderer.ts` at 19687 bytes.

## Open items

- The five unverified pairs japanese-tower, landscape, complete-shelf-landing-page, sylva-hero and sylva-living-world. If a parity run on a machine with a load average below 4 takes a screenshot for each, close these items. The stage 3b results hold the probe that shows the reference side is as slow as the port.
- The orbital-sphere review at 12.99%. If a later stage changes the sphere scene or the filter, reopen this item. To learn whether e96cb24 caused the move from 16.18%, run the pair at 5677c7b with the old tool.
- The amber-halftone seed guard failure, with calls 705 / 711 in 3 of 3 runs. If a run with equal random-call counts still fails, debug it as a port bug.
- The kage-landing-page seed guard and the sketchbook font guard. The conditions are in the stage 3b results.
- The flaky pairs fluid-field, data-field, engraved-certificate, flow-field and woven-cloth-iridescent. If a run with equal random-call counts still fails, debug the pair as a port bug.
- Decision 9 cost: a collection adds all its variant code to the bundle of an app that uses one variant. If stage 4 or a consumer app measures its bundle and finds the canvas collections too large, load the variants lazily.
- Minor review notes, deferred in the ledger: the `RecordingContext` proxy does not special-case `toString` and `valueOf`. A test of `PredictiveArcCanvas` does not check that the Neuform variants receive `class` and HTML attributes. If a test that depends on either one fails, fix both.
- The `Component<any>` type without an eslint-disable comment in two laser files. If the repository adds a lint gate for `any`, fix both files.
