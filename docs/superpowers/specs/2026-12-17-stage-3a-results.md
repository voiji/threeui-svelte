# Stage 3a results

Stage 3a ports the Neuform effects. This file records the final checks on branch `port/stage-3a`.

## Summary

The full parity set has 47 pairs. The first full run gave 44 match, 1 known, 0 review, and 2 fail.

- The `known` pair is wireframe-forms. Decision 4 explains it.
- The `fail` pair orbital-sphere is the stage 2 result. It matches line 37 of `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`, which also gives 16.18%. No stage 3a change touches it.
- The `fail` pair performance-gauges fails the seed guard. Its pixels are 0.00% in two runs and 0.62% in the third.

Other checks:

- `npm test`: 21 files and 310 tests passed, in both the jsdom and the ssr project.
- The new test files `src/lib/components/neuform.ssr.test.ts` and `src/lib/index.test.ts`, with `src/lib/neuform/documents.test.ts`, passed together: 3 files and 179 tests.
- `npm run check`: 1003 files, 0 errors, 0 warnings.
- `npm run build`: it succeeded. `publint` printed "All good!".
- `ls dist/neuform/sources | wc -l` printed 53. `ls build/dev/neuform | wc -l` printed 53.

## Parity rulings

- The neon-sign pair is removed. The React router cannot reach its page, so no reference exists. The component `NeonTypography` stays public and stays in the 46 names. The set has 47 pairs, one fewer than the plan table.
- Commit 3fe3217 changed the tool. The port page now loads, then reloads, before the tool measures an iframe pair. The reference iframe loads twice, so both sides now see the same number of Tailwind CDN rebuilds.
- Commit d740797 changed the size guard. A size mismatch now counts as a failed guard. Before the change, a pair with a known difference printed `known` for a size mismatch.
- The tool, the tolerances, the guards, and the pairs were not changed in this task.

### Flaky pairs

The Tailwind CDN inside each iframe rebuilds a variable number of times. Each rebuild takes 6 random calls. So the random-call count can differ between the two sides.

| Pair | Earlier rounds | This task, run 1 |
| --- | --- | --- |
| amber-halftone | Seed guard fails on 705 / 711 calls. Pixels 0.00%. | match 0.00% |
| engraved-certificate | review 2.63% on two runs. A real 4200 ms timer causes it. | match 0.00% |
| topology-field | fail 3.42%, 2.55%, 2.55%. The calls were 1701 / 1689 and 1695 / 1689. | match 0.00% |

The controller inspected the topology-field diff image. The geometry and edges are identical. Only the brightness of the random twinkling nodes differs. The controller accepted the pair by visual inspection.

The record of those rounds is in `.superpowers/sdd/2026-12-17-stage-3a-neuform-effects/parity-w3-report.md`.

### Performance gauges

Performance-gauges passed in Task 7 (0.00% and 0.21%). It failed in all three runs here.

| Run | Verdict line |
| --- | --- |
| 1 (full set) | fail, foreground 0.00% (frame 0.00%), random calls differ |
| 2 (rerun) | fail, foreground 0.00% (frame 0.00%), random calls differ |
| 3 (rerun) | fail, foreground 0.62% (frame 0.31%), random calls 307 / 313 |

The 6-call difference in run 3 is the size of one Tailwind rebuild in parity-w3-report.md. The controller accepted the pair as flaky. Task 7 measured a match twice, and the highest pixel difference in these three runs was 0.62%.

### Orbital sphere

Orbital-sphere printed `fail`, foreground 16.18% (frame 1.01%), in all three runs. The random calls in these runs were not saved. The stage 2 run measured 197 / 333, and the stage 2 results file gives the cause.

## All pairs, run 1

The random-call counts were saved only for the pairs that the reruns repeated. The reruns overwrote `tests/parity/report/results.json`. The other rows say "not saved". That directory is ignored by git.

| Pair | Verdict | Foreground | Random calls (reference / port) | Note |
| --- | --- | --- | --- | --- |
| condensation | match | 0.43% | not saved |  |
| spark-badge | match | 0.00% | not saved |  |
| orbital-sphere | fail | 16.18% | 197 / 333 (stage 2 run) | Stage 2 result, unchanged. Orbit lines are grey in the reference and violet in the port. |
| particle-drift | match | 0.00% | not saved |  |
| connectivity-graph | match | 0.00% | not saved |  |
| particle-network | match | 0.00% | not saved |  |
| flux-vortex | match | 0.00% | not saved |  |
| flow-field | match | 0.00% | not saved |  |
| amber-halftone | match | 0.00% | not saved | Flaky pair in earlier rounds. It matched in this run. |
| gateway-flow | match | 0.00% | not saved |  |
| interface-lines | match | 0.00% | not saved |  |
| wireframe-forms | known | 20.33% | 169 / 169 (round 2 of W3p) | Known difference: React loses its first controls message (decision 4). |
| defense-lines | match | 0.00% | not saved |  |
| topo-field | match | 0.00% | not saved |  |
| diagnostics-panel | match | 0.00% | not saved |  |
| nebula | match | 0.00% | not saved |  |
| fluid-field | match | 0.00% | not saved |  |
| halftone-flow | match | 0.00% | not saved |  |
| ember-storm | match | 0.00% | not saved |  |
| engraved-certificate | match | 0.00% | not saved | Flaky pair in earlier rounds. It matched in this run. |
| expanse-field | match | 0.00% | not saved |  |
| logic-core | match | 0.00% | not saved |  |
| ignition-button | match | 0.00% | not saved |  |
| induction-button | match | 0.00% | not saved |  |
| plasma-button | match | 0.00% | not saved |  |
| tactile-button | match | 0.00% | not saved |  |
| thinking-button | match | 0.00% | not saved |  |
| sliding-text-cta | match | 0.00% | not saved |  |
| floating-dots-cta | match | 0.00% | not saved |  |
| launch-button | match | 0.00% | not saved |  |
| dot-border-button | match | 0.00% | not saved |  |
| gradient-cta | match | 0.00% | not saved |  |
| spinning-border-button | match | 0.00% | not saved |  |
| glassmorphism-cta | match | 0.00% | not saved |  |
| generate-button | match | 0.00% | not saved |  |
| gradient-pill-button | match | 0.00% | not saved |  |
| gradient-beam-cta | match | 0.00% | not saved |  |
| threeui-intro | match | 0.00% | not saved |  |
| particle-wordmark | match | 0.00% | not saved |  |
| audio-wordmark | match | 0.00% | not saved |  |
| dimensional-field | match | 0.00% | not saved |  |
| cloud-field | match | 0.00% | not saved |  |
| data-field | match | 0.00% | not saved |  |
| topology-field | match | 0.00% | not saved | Failed 2.5 to 3.4% in earlier rounds. It matched in this run. |
| void-field | match | 0.00% | not saved |  |
| performance-gauges | fail | 0.00% | 307 / 313 (run 3) | Seed guard fails on random calls. Pixels were 0.00% in runs 1 and 2 and 0.62% in run 3. |
| gallery-heading | match | 0.00% | not saved |  |

## Decision 4

Task 4, Step 7 measured `window.__SF_CONTROLS` inside the wireframe forms iframe. The result is in `parity-w3-report.md`, section "Step 7".

- React reference: `speed 1, opacity 1`. The iframe received no `threeui-controls` message.
- Port: `speed 3, opacity 0.35`. The iframe received one `threeui-controls` message.

So React loses its first controls message. The pair carries a `knownDifference` and prints `known` at foreground 20.33% (frame 0.22%). The random calls were 169 / 169 in the last W3p round, so the seed guard passes.

## Network

The pages in `dist/neuform/sources` name these hosts. The counts are the number of times that the host appears in the 53 files.

| Host | Count |
| --- | --- |
| cdnjs.cloudflare.com | 68 |
| cdn.tailwindcss.com | 46 |
| fonts.googleapis.com | 41 |
| hoirqrkdgbmvpwutwuwj.supabase.co | 38 |
| code.iconify.design | 35 |
| www.epilude.com | 28 |
| fonts.gstatic.com | 13 |
| images.unsplash.com | 3 |
| wypspaektjjiccarxrgy.supabase.co | 2 |
| unpkg.com | 2 |
| cdn.skypack.dev, i.pravatar.cc, static.cloudflareinsights.com, tailwindcss.com | 1 each |

I did not record which hosts the browser really loaded during the run. The tool does not log requests. The report of this run lists no network error and no page error from a CDN. The one CDN effect is the variable Tailwind rebuild count, which is described above. The reference shell asks `api.github.com` for a star count. The tool answers that call locally, at `tests/parity/run.mjs:50`.

## Bundle

- `du -sh dist/neuform/sources` printed 1.0M for 53 files.
- The largest page is `creator-studio-intro.html` at 57430 bytes. The next is `performance-gauges.html` at 45113 bytes.
- `du -sh dist` printed 1.9M.

## Open items

- Performance-gauges is accepted as a flaky pair. The condition that brings it back: a run with equal random-call counts that still fails. Then it is a port bug.
- Orbital-sphere stays a failure from stage 2. The condition that brings it back: plan 3b or a later stage changes the sphere scene or the filter.
- The flaky pairs amber-halftone, engraved-certificate, and topology-field. The condition that brings them back: a run with equal random-call counts that still fails. Then debug it as a port bug.
- The neon-sign pair. The condition that brings it back: the plan 3b catalog makes the React page reachable.
- The tool does not save random calls per pair across runs. The condition that brings it back: the next full run. Copy `tests/parity/report/results.json` before any rerun.
