# Stage 3d results

Stage 3d ports 6 DOM and CSS components. This file records the final checks on branch `port/stage-3d`. The full parity run ran at commit 71978d3 (Task 6). Task 7 adds only tests, a test index entry and this file. It does not change any component. The commit that holds this file comes after 71978d3. If the controller rewrites the commit trailer, as in stage 3c, its hash will change.

## Summary

The full parity set has 118 pairs. That is 102 pairs from stages 2, 3a, 3b and 3c, plus 16 pairs of this plan.

The load average at the start of the full run was 23.7 (1 minute) and about 16 (15 minutes). The `uptime` output before the full run read "load averages: 18.84 21.95 16.72". Other work ran on the same machine. The load rose to 77 during the reruns. So some failures are timeouts.

The full run did not finish in one piece. The tool that started it stopped the command after 30 minutes. The first 88 pairs printed real verdicts. The last 30 pairs (from `crt` on) printed errors that say the browser closed. Those 30 results are not valid, and I did not count them. I ran those 30 pairs again as batch 2, in one command, at a load average of 16.82 (1 minute). I then ran every older pair that did not match 2 more times. At the end I ran sketchbook, elements and kage-landing-page once more alone, at a load average of 60.79.

After the reruns these are the verdicts:

| Verdict | All 118 pairs | 16 pairs of this plan |
| --- | --- | --- |
| match | 109 | 16 |
| known | 1 | 0 |
| review | 1 | 0 |
| fail | 2 | 0 |
| unverified (timeout) | 5 | 0 |

All 16 pairs of this plan matched in batch 2. None needed a rerun. Their foreground difference is 0.00% in 14 pairs. Two pairs differ a little. `rectangle-buttons-aster-glass-access` is 0.49% and `rectangle-buttons-aster-glass-arrow` is 0.59%. Both are under the tolerance of 2%. The earlier run of the 16 pairs at 71978d3 gave the same two numbers.

The two older pairs that fail:

- `amber-halftone` has 0.00% pixel difference and fails the seed guard, with 705 / 711 random calls, in the first full run. The reruns printed the same verdict (3 of 3 runs).
- `sketchbook` has 0.00% pixel difference and fails the console-error guard on both sides (a blocked font). It timed out on `page.goto` in 3 full-set and rerun runs. In the run alone it took a screenshot.

The one `review` pair is `orbital-sphere`, at 12.99% (3 of 3 runs). The one `known` pair is `wireframe-forms`, at 20.33% (3 of 3 runs).

The five unverified pairs are `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`. They timed out in 3 of 3 runs. No screenshot exists for them. I do not count them as passes. They are the same five as in the stage 3c results.

Other checks, at 71978d3 plus the Task 7 files:

- `npx vitest run src/lib/components/dom.ssr.test.ts src/lib/index.test.ts`: 2 files and 12 tests passed. That is 7 server tests and 5 export tests.
- `npm test`: 61 files and 991 tests passed. The count before this task was 983. This task adds 8 tests: 1 export test, 1 name-count test and 6 server render tests.
- `npm run check`: 1169 files, 0 errors, 0 warnings. The compiler gives no `css_unused_selector` warning.
- `npm run build`: it succeeded. `publint` printed "All good!".
- `ls build/dev/dom | wc -l` printed 9. The grep count of keys in `src/routes/dev/dom/effects.ts` printed 9. The count of `/dev/dom/` links in `build/index.html` printed 9. The three counts are equal, so prerender built a page for every key, and the test index links to each one.
- The grep for `from 'three'` in `dist/dom` and the six component files printed 0. Nothing in this plan imports `three`.
- `du -sh dist/dom` printed 172K, and `find dist/dom -type f | wc -l` printed 25.
- `ls dist/dom/section-elements/assets` printed `testimonials-dots.svg`, `testimonials-illustration.svg` and `testimonials-keyboard.svg`.
- `grep -rl 'file:///' build dist | wc -l` printed 0. No built page and no package file holds a `file:///` URL.
- The autofixer printed `issues: []` and `suggestions: []` for `src/routes/+page.svelte`.

## Pairs of this plan

Foreground is the difference from batch 2 (the first valid run of each pair). Random calls are reference / port from the same run. No pair of this plan failed in any run, so no pair needs a runs subsection.

| Pair | Verdict | Foreground | Random calls | Note |
| --- | --- | --- | --- | --- |
| circle-buttons | match | 0.00% | 0 / 0 | The component has a CSS aura animation. The two sides reached the same phase. |
| circle-buttons-plus | match | 0.00% | 0 / 0 |  |
| circle-buttons-mail | match | 0.00% | 0 / 0 |  |
| lumen-cta | match | 0.00% | 0 / 0 | CSS transitions only. |
| article-headings | match | 0.00% | 0 / 0 |  |
| rectangle-buttons | match | 0.00% | 0 / 0 | The dark pill has a CSS animation. |
| rectangle-buttons-trochil-signal | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-attune-thermal | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-tideform-outline | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-understory-arrow-pill | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-meridian-keycap-primary | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-meridian-keycap-secondary | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-halvorsen-arrow-pill | match | 0.00% | 0 / 0 |  |
| rectangle-buttons-aster-glass-access | match | 0.49% | 0 / 0 | The cause of the small difference is unknown. I did not test it. |
| rectangle-buttons-aster-glass-arrow | match | 0.59% | 0 / 0 | The cause of the small difference is unknown. I did not test it. |
| rectangle-buttons-lumen-cta-ghost | match | 0.00% | 0 / 0 |  |

Which components have a CSS animation or transition: `CircleButtons` (orbit animation and transitions), `EditorialIntroSection` and `NewsletterFooterSection` (animations), the dark glass button inside `RectangleButtons` (animation), and `LumenCta` (transitions). If a later run fails one of these pairs, check timing first.

## Controller rulings

These rulings come from the ledger `.superpowers/sdd/2026-12-17-stage-3d-dom-css/progress.md`.

- The work ran in waves. Task 1 ran in the main checkout. Tasks 2 to 5 ran in parallel worktrees, without parity runs. Task 6 ran in the main checkout, without parity runs. One helper ran the parity pairs of the 16 new pairs. Task 7 ran last with the full parity run. The owner allows parallel helpers, Task 6 needs Tasks 3 and 4, and the parity ports are shared. If the ruling is wrong, the controller loses time on merges.
- Helpers skipped the manual steps that say to open a page in a browser. No browser is available, and parity covers the pages. If the ruling is wrong, a visual defect shows only at parity time.
- Worktree helpers linked each entry of `node_modules` except `$app`. A single symlink to the whole folder let `svelte-kit sync` overwrite the generated files of the main checkout during drafting. If the ruling is wrong, a worktree check gives false `./$types` errors.

## Regressions

I compared the 102 older pairs with `docs/superpowers/specs/2026-12-17-stage-3c-results.md` (92 match, 1 known, 1 review, 3 fail, 5 unverified). Plan 3d changes no tool and no older component. So a change below comes from load or from a flaky pair.

Pairs whose verdict changed:

| Pair | Stage 3c | This task | Reading |
| --- | --- | --- | --- |
| kage-landing-page | fail 0.02%, calls 2096 / 2056 | match 0.02%, calls 3260 / 3260, in the run alone. It timed out on `page.goto` in the 3 runs of the set. | The seed guard passed this time because both sides made the same number of calls. The page makes a different number of random calls on each run. I did not find the cause. |
| void-field | match (stage 3a) | fail in the first full run (calls 325 / 319), then match 0.00% in 2 of 2 reruns | Flaky. It has the same pattern as fluid-field in stage 3c. |
| matrix-field | match 0.00% | fail in batch 2 (calls 103 / 97), then match 0.00% in 2 of 2 reruns | Flaky, with the same pattern. |

The older pairs `uplink-loader`, `koi-studies` and `bestsellers-book-showcase` still match. Their foreground difference is 0.31%, 0.57% and 1.04% (stage 3c: 0.43%, 0.47% and 0.88%). The numbers move a little between runs. No pair got worse in a way that changes its verdict.

Pairs with an unchanged verdict:

- `orbital-sphere`: review at 12.99%.
- `wireframe-forms`: known at 20.33%.
- `amber-halftone`: fail with 705 / 711 calls.
- `sketchbook`: fail on the font guard.
- `elements`: match at 0.00% with 1640 / 1640 calls in the run alone.

The five unverified pairs timed out again.

`tests/parity/report/results.json` holds only the last command (the run alone of 3 pairs). The scratch copies of the full run and of batch 2 are outside the repository.

## Decisions

Parity shows the final image only. It does not move the pointer, hover, focus or press. Where parity cannot show a decision, the unit test is named.

- Decision 1 (one folder for each React folder): `find dist/dom -type f | wc -l` printed 25. The build and `publint` pass.
- Decision 2 (CSS moves verbatim): 16 pairs match. 14 of them show 0.00% difference. The `diff` steps of Tasks 2 to 6 proved the CSS blocks. The two aster pairs differ by 0.49% and 0.59% for an unknown reason.
- Decision 3 (`onclick` for `onClick`): the tests "onclick goes to the button, not to the root" in `src/lib/components/circle-buttons.svelte.test.ts` and `src/lib/components/lumen-cta.svelte.test.ts`.
- Decision 4 (`?url` imports for the three images). Three checks cover it:
  - The test "writes image URLs that a browser can load" in `src/lib/components/section-elements.ssr.test.ts`.
  - The test "loads the three SVG layers from the package assets, with the React sizes" in `section-elements.svelte.test.ts`.
  - The image check in `src/lib/components/dom.ssr.test.ts`.

  `grep -rl 'file:///' build dist` printed 0.
- Decision 5 (unknown variant, `Object.hasOwn`): `rectangle-buttons.svelte.test.ts` has the tests that `ice`, `toString`, `constructor`, `__proto__` and `hasOwnProperty` fall back to `dark-pill`. `article-headings.svelte.test.ts`, `circle-buttons.svelte.test.ts`, `lumen-cta.svelte.test.ts` and `dom.svelte.test.ts` cover `toString`. No parity pair covers this.
- Decision 6 (unused attributes on the root). Two tests cover it:
  - "passes class, style and attributes, and keeps every option off the root" in `rectangle-buttons.svelte.test.ts`.
  - "adds class after its own classes, and puts style and other attributes on the root" in `section-elements.svelte.test.ts`.
- Decision 7 (static variant imports): no task measured the cost. The size of `dist/dom` is 172K for 25 files. See the open items.
- Decision 8 (base CSS in the test route only): 16 of 16 pairs match. This shows that the copy gives the port the same page rules as React.
- Decision 9 (`lumen.html` stays in `legacy/`): no test or measurement. The file is not part of any build.
- Decision 10 (16 pairs): all 16 match.

The server render test `src/lib/components/dom.ssr.test.ts` renders each of the 6 names in Node without a window. Each name renders its root tag and root class, no `<iframe`, and no `<img` without a `src`. All 6 pass.

## Differences from React

This plan has no frame loop. These are the differences that tasks accepted, and the test that covers each.

- A React event prop such as `onClick` is `onclick` in the port. Tests: see decision 3.
- The text animation collection and the circle buttons keep their React defaults for an unknown variant. `RectangleButtons` shows `dark-pill` where React threw an error. Tests: see decision 5.
- A component puts the attributes that it does not use on its root element. Some React components dropped them. Tests: see decision 6.
- The collections show no empty fallback `<div>` while code loads, because variants load at once. No test covers the absence of the fallback.
- The three section images load with `?url` imports instead of `new URL(..., import.meta.url)`. An app without Vite cannot use the packaged section elements. Tests: see decision 4.
- The text animation collection sets `data-mode` from its own mode and overrides a `data-mode` from the caller. An option that is `undefined` takes its default, where React gave `NaN`. These came from the Task 5 review. No test covers them.
- Scoped CSS raises the specificity of rules such as the root background of `LumenCta`. A consumer rule with a single class cannot override them. This came from the Task 3 review. No test covers it.

## Bundle

- `du -sh dist/dom` printed 172K for 25 files. That count includes the compiled test files that the package step copies, so the size is an upper bound. The three SVG files are part of it.
- The largest moved source module is `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte`, at 24884 bytes. The next is `src/lib/dom/rectangle-buttons/collection.ts`, at 6179 bytes. The SVG `testimonials-illustration.svg` is larger, at 29401 bytes, but it is an asset and not a module.
- The three images ship as files. `svelte-package` copies them to `dist/dom/section-elements/assets/`. The components import each one with `?url`, so Vite gives the page a URL for the file.

## Open items

- The five unverified pairs japanese-tower, landscape, complete-shelf-landing-page, sylva-hero and sylva-living-world. If a parity run on a machine with a load average below 4 takes a screenshot for each, close these items. The stage 3b results hold the probe that shows the reference side is as slow as the port.
- The orbital-sphere review at 12.99%. If a later stage changes the sphere scene or the filter, reopen this item. To learn whether e96cb24 caused the move from 16.18%, run the pair at 5677c7b with the old tool.
- The amber-halftone seed guard failure, with calls 705 / 711 in 3 of 3 runs. If a run with equal random-call counts still fails, debug it as a port bug.
- The sketchbook font guard failure (a blocked font on both sides). The stage 3b results hold the conditions. If the font loads on both sides in a run alone, reopen the pair.
- The kage-landing-page random-call counts. If it fails the seed guard again in a run alone, debug the pair as a port bug.
- The flaky pairs void-field, matrix-field, fluid-field, data-field, engraved-certificate, flow-field and woven-cloth-iridescent. If a run with equal random-call counts still fails, debug the pair as a port bug.
- The aster-glass pairs at 0.49% and 0.59%. If a later run shows a larger difference, find the cause. Check the glass effect of the two buttons first.
- The full parity run takes more than 30 minutes on a loaded machine. If the tool that starts it stops it again, run it in batches of pair names. Record each batch.
- Decision 7 cost: a collection adds all its variant code to the bundle of an app that uses one variant. If stage 4 or a consumer app measures its bundle and finds the DOM collections too large, load the variants lazily.
- Decision 4 limit: an app without Vite cannot use the packaged section elements. If stage 5 supports such apps, move the three SVG files to the `./assets/*` export and build the URL from a base path.
- No pair covers `EditorialIntroSection` and `NewsletterFooterSection`, because their catalog ids are variants of `saas-dark`, which has no catalog entry. If stage 4 adds that entry, add a pair for each.
