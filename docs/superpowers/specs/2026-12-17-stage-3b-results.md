# Stage 3b results

Stage 3b ports 29 iframe components. This file records the final checks on branch `port/stage-3b`. The full parity run and the counts below ran at commit 0608d0d. The final review fixes followed in a91ed8b and 15b15d0. They changed CharacterCarousel, TextPathStudies, TextPathStudy and JapaneseTowerLandscape.

After those fixes, at 15b15d0:

- `npm test` passed 571 tests. `npm run check` printed 0 errors. `npm run build` passed, and `publint` printed "All good!".
- The nine pairs of the changed components ran again. character-carousel, character-filmstrip, globe-study, outline-typeflow, morphing-glyph-cloud, cloth-study, ripple-study and ball-study matched at 0.00%. character-wave matched at 0.03%.
- japanese-tower did not run again. It stays unverified, as below.

## Summary

The full parity set has 83 pairs. That is 47 pairs from stages 2 and 3a, plus 36 pairs of this plan. The first full run gave 70 match, 1 known, 2 review, and 10 fail. The load average was 10 to 42, because another project ran a test suite on the same machine. So most failures are timeouts.

I ran every pair that did not match 2 more times, alone. After those reruns the verdicts are:

| Verdict | All 83 pairs | 36 pairs of this plan |
| --- | --- | --- |
| match | 73 | 28 |
| known | 1 | 0 |
| review | 1 | 1 |
| fail | 3 | 2 |
| unverified (timeout) | 5 | 5 |

The five unverified pairs timed out in 3 of 3 runs here and 3 of 3 runs in the earlier report. No screenshot exists for them. I do not count them as passes. The earlier report is `.superpowers/sdd/2026-12-17-stage-3b-iframe-components/parity-report.md`, run at commit 31f045b.

The two plan pairs that fail:

- `sketchbook` has 0.00% pixel difference and fails the console-error guard on both sides. See the table.
- `kage-landing-page` has 0.00% to 0.02% pixel difference over this task and the earlier report, and fails the seed guard. See the table.

Other checks:

- `npm test`: 32 files and 536 tests passed at commit 0608d0d. After the final review fixes, 541 tests pass, in both the jsdom and the ssr project.
- The new tests `src/lib/components/iframes.ssr.test.ts` and `src/lib/index.test.ts` passed together: 2 files and 33 tests.
- `npm run check`: 1074 files, 0 errors, 0 warnings.
- `npm run build`: it succeeded. `publint` printed "All good!".
- `find src/lib/iframes -name '*.html' | wc -l` printed 14. `find dist/iframes -name '*.html' | wc -l` printed 14.
- `ls build/dev/iframe | wc -l` printed 32. The grep count of keys in `src/routes/dev/iframe/effects.ts` printed 32.

## Pairs of this plan

Foreground ratio is the first run of this task that took a screenshot. Random calls are reference / port from that run. A dash means the run took no screenshot.

| Pair | Verdict | Foreground | Random calls | Note |
| --- | --- | --- | --- | --- |
| constellation-field | match | 0.00% | 708 / 708 |  |
| star-portal | match | 0.00% | 1149 / 1149 |  |
| woven-cloth | match | 0.00% | 1024349 / 1024349 |  |
| woven-cloth-iridescent | match | 0.00% | 452 / 452 |  |
| woven-cloth-atelier | match | 0.00% | 456 / 456 |  |
| woven-cloth-washi | match | 0.00% | 268 / 268 |  |
| brand-orbs | match | 0.00% | 0 / 0 |  |
| character-carousel | match | 0.00% | 0 / 0 |  |
| character-filmstrip | match | 0.00% | 0 / 0 |  |
| character-wave | match | 0.03% | 0 / 0 |  |
| elements | match | 0.00% | 0 / 0 | Run 1 timed out on `page.goto`. Runs 2 and 3 matched at 0.00%. |
| elemental-water | match | 0.00% | 1640 / 1640 |  |
| elemental-lightning | match | 0.00% | 1880 / 1880 |  |
| elemental-flame | match | 0.00% | 1920 / 1920 |  |
| generative-tree | match | 0.00% | 0 / 0 |  |
| semantic-bloom | match | 0.00% | 350 / 350 |  |
| liquid-metal-button | match | 0.00% | 0 / 0 |  |
| liquid-metal-button-pill | match | 0.00% | 0 / 0 |  |
| liquid-metal-button-circle | match | 0.00% | 0 / 0 |  |
| uplink-loader | match | 0.01% | 128000 / 128000 |  |
| globe-study | match | 0.00% | 0 / 0 |  |
| outline-typeflow | match | 0.00% | 0 / 0 |  |
| morphing-glyph-cloud | match | 0.00% | 0 / 0 |  |
| cloth-study | match | 0.00% | 0 / 0 |  |
| ripple-study | match | 0.00% | 0 / 0 |  |
| ball-study | match | 0.00% | 0 / 0 |  |
| sketchbook | fail (pixel match, shared guard failure) | 0.00% in runs 2 and 3 | 0 / 0 | Run 1 timed out on `page.goto`. See the ruling below. |
| sylva-living-world | unverified (timeout) | - | - | `locator.screenshot` timed out after 30 s in runs 1 to 3. |
| japanese-tower | unverified (timeout) | - | - | `locator.screenshot` timed out after 30 s in runs 1 to 3. |
| landscape | unverified (timeout) | - | - | Run 1 timed out on `page.goto`. Runs 2 and 3 timed out on `locator.screenshot`. |
| koi-studies | match | 0.04% | 0 / 0 |  |
| bestsellers-book-showcase | review | 2.17% | 0 / 0 | See the review note below. |
| complete-shelf-landing-page | unverified (timeout) | - | - | `locator.screenshot` timed out after 30 s in runs 1 to 3. |
| kage-landing-page | fail (seed guard) | 0.01% in run 2, 0.00% in run 3 | 2056 / 2344 in run 2, 2056 / 2096 in run 3 | Run 1 timed out on `page.goto`. See the note below. |
| meng-to-sketchbook-landing-page | match | 0.00% | 0 / 0 |  |
| sylva-hero | unverified (timeout) | - | - | `locator.screenshot` timed out after 30 s in runs 1 to 3. |

### Sketchbook

The pixels match at 0.00% with 0 / 0 random calls and equal sizes. The console-error guard fails on both sides in runs 2 and 3. The message is `Access to font at 'http://localhost:5174/sketchbook/newsreader.woff2' from origin 'null' has been blocked by CORS policy`.

- Reason: the sketchbook frame is a srcdoc frame, so its origin is null. `vite preview` sends no CORS header for `/sketchbook/newsreader.woff2`. The React reference logs the same error on port 5174, so the cause is upstream behavior and not a port defect.
- Ruling: the controller counts this pair as a pixel match with a shared guard failure. The tool and the guard stay unchanged, as the plan requires.
- Condition that brings it back: a consumer app on a host without CORS headers also fails to load the sketchbook font. When plan 3x decides the asset hosting, raise it.

### Bestsellers book showcase

The pair printed `match` at 0.55% in the earlier run. It printed `review` in all 4 runs of this task, at 2.17%, 3.62%, 2.22%, and 1.03%. The 2.17% value comes from the full run 1 output. The other three values are in the Task 9 report. The pair has no random calls (0 / 0) and the sizes are equal (1102x720). The diff image of the last run (1.03%) shows red pixels only on the three animated cover videos. These are the Codex ring, the Claude Code logo, and the Cursor ripples. The text, the layout, and the page frame show no difference. Task 8 expected a video frame difference. I did not change the pair or its tolerance. The verdict stays `review`.

### Kage landing page

Pixels are 0.01% in run 2 and 0.00% in run 3 of this task. The earlier report recorded 0.00% and 0.02%. The seed guard fails because the Tailwind CDN script inside the iframe rebuilds a different number of times on each run. The earlier report recorded one match at 0.00% and one fail at 0.02% (2056 / 3260). The reference count stays at 2056 in all runs. The port count changes from run to run. The cause matches the flaky pairs in `docs/superpowers/specs/2026-12-17-stage-3a-results.md`.

## Regressions

I compared the 47 pairs of stages 2 and 3a with `docs/superpowers/specs/2026-12-17-stage-3a-results.md`. No pair has a worse final verdict.

| Pair | Stage 3a | This run, run 1 | Final |
| --- | --- | --- | --- |
| orbital-sphere | fail 16.18% | fail 16.18% (197 / 333) | fail 16.18% in runs 2 and 3. Unchanged. |
| wireframe-forms | known 20.33% | known 20.33% (169 / 169) | Unchanged. |
| performance-gauges | fail | match 0.00% (307 / 307) | Improved. The flaky pair matched. |
| connectivity-graph | match 0.00% | fail 0.01%, random calls 2332 / 2326 | match 0.00% in runs 2 and 3. Flake. |
| engraved-certificate | match 0.00% | review 2.62% | match 0.00% in runs 2 and 3. The stage 3a results list this as a flaky pair. |
| condensation | match 0.43% | match 0.43% | Unchanged. |

The other 41 pairs matched at 0.00% to 0.01% in run 1.

## Decisions

No task wrote a separate measurement for a plan decision. Parity screenshots are taken on screen after the load, so they do not test off-screen behavior or a fade. The unit tests give this evidence.

- Decision 2 (off screen behavior): not measured in parity. Two files have "off screen" tests: `src/lib/components/brand-orbs-carousel.svelte.test.ts` and `src/lib/components/elements-bloom.svelte.test.ts`. If the observer reports off screen, these tests expect no iframe. Back on screen, they expect the iframe again. `src/lib/components/sketchbook-sylva.svelte.test.ts` has the test "removes the iframe off screen".
- Decision 6 (sketchbook fade): not measured in parity. `src/lib/frames/HtmlDocumentFrame.svelte` sets `transition: opacity 180ms ease-out` and removes it under `prefers-reduced-motion: reduce`. `src/lib/components/sketchbook-sylva.svelte.test.ts` checks that the sketchbook frame has no `no-fade` class.
- Decision 3 (unknown variant): the final review found three components without the `Object.hasOwn` guard: TextPathStudies, CharacterCarousel, and the `country` prop of JapaneseTowerLandscape. They are fixed. Tests in `srcdoc-pages.svelte.test.ts`, `brand-orbs-carousel.svelte.test.ts`, and `url-scenes.svelte.test.ts` now pass an unknown name and `toString` to each one.
- Decision 12 (extra pairs): the four extra pairs woven-cloth-atelier, woven-cloth-washi, liquid-metal-button-pill, and liquid-metal-button-circle all match at 0.00%. They stay.
- Decision 4 (`sourceUrl`): two pages with the default URL have a verified pair: koi-studies (0.04%) and meng-to-sketchbook-landing-page (0.00%). The other four landing pages have no verified pair. The server test `src/lib/components/iframes.ssr.test.ts` renders all 29 names without an iframe.

## Bundle

- `du -sh dist/iframes` printed 2.0M for 14 HTML files.
- The largest moved source is `src/lib/iframes/character-carousel/sources/character-wave.html` at 268690 bytes. The next is `character-filmstrip.html` in the same folder at 266063 bytes.

## Open items

- The five unverified pairs sylva-living-world, japanese-tower, landscape, complete-shelf-landing-page, and sylva-hero. The condition that brings them back: a parity run on a machine with a load average below 4 takes a screenshot for each. Run `npm run parity -- <name>` and read the verdict. If only the port side times out on an idle machine, it is a port bug. If both sides time out, it is the 30 s tool limit. The controller ran a probe at a load average of 16 to 24. It loaded each of these five pages on both sides. Then it took one element screenshot, without the frame stepping. The table gives the screenshot times.

  | Pair | Reference | Port |
  | --- | --- | --- |
  | japanese-tower | 23.1 s | 20.2 s |
  | landscape | 23.2 s | 20.7 s |
  | sylva-living-world | 11.4 s | 11.3 s |
  | complete-shelf-landing-page | 7.4 s | 8.0 s |
  | sylva-hero | 52.3 s | 22.5 s |

  On four pairs the reference side is as slow as the port or slower. On complete-shelf-landing-page the port is 0.6 s slower, and both sides are under 10 s. So the timeouts come from the load. The probe gives no pixel comparison, so the pairs stay unverified.
- The bestsellers-book-showcase `review` verdict. The condition that brings it back: the diff stays above 2% on an idle machine. Then compare the cover video start time on both sides.
- The sketchbook guard failure. The condition is in the Sketchbook section above.
- The kage-landing-page seed guard. The condition that brings it back: a run with equal random-call counts that still fails. Then debug it as a port bug.
- The flaky pairs connectivity-graph and engraved-certificate. The condition that brings them back: a run with equal random-call counts that still fails.
- Orbital-sphere stays a failure from stage 2. The condition that brings it back: a later stage changes the sphere scene or the filter.
- The pairs run slowly under load, and the 30 s screenshot timeout is a tool constant. The condition that brings it back: the unverified pairs time out again on an idle machine. Then raise the timeout in a task that owns the tool.
