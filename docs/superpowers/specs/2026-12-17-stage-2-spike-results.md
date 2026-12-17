# Stage 2 spike results

Date: 2026-12-17. Measured at commit f5fe517.

## Probe

```
PASS main page has the frame clock
PASS main page uses the seeded sequence
PASS reseed() starts the sequence again
PASS reseed() sets the call counter to 0
PASS step(3) runs three frames
PASS step(3) moves time by three frames
PASS sandboxed iframe has the frame clock
PASS sandboxed iframe uses the seeded sequence
PASS sandboxed iframe starts at the frozen time
```

## Reference build

The reference worktree `../threeui-svelte-react-reference` has one change that is not committed. Upstream `public/spark-badge.html` reads `params` but does not declare it, so the page throws. This line follows `'use strict';` in that file:

```js
const params = new URLSearchParams(location.search);
```

The reference `dist/` was built after this change. To build it again, follow plan Task 1, Step 1c. Without the change, the reference badge page throws, and the spark-badge pair fails.

## Parity

The tool now classifies on the foreground ratio. That is the changed pixels divided by the pixels brighter than 8 (max channel) in either image. The table also gives the full-frame ratio for reference.

| Pair | Random mode | Random calls (reference / port) | Mismatch | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| condensation | seeded | 816 / 816 | foreground 0.43% (frame 0.00%) | match | Same drops at the same positions and sizes. No visible difference. |
| spark-badge | seeded | 0 / 0 | foreground 0.00% (frame 0.00%) | match | No visible difference. The page has no `Math.random`, so 0 / 0 is correct. |
| orbital-sphere | 0.37 | 197 / 333 | foreground 16.18% (frame 1.01%) | fail | Orbit lines and halos are grey in the reference and violet in the port. The diff also marks many sphere dots. |

The orbital sphere pair uses a constant random value, so all six orbits have the same radius and tilt. It does not test errors that affect one orbit only.

Other facts from stages 1 and 2:

- `static/spark-badge.html` crashed upstream because `params` was undefined. The port fixes this in one line. The same fix is applied, but not committed, in the reference worktree.
- The orbital sphere reference really runs three r128, through the `three128` alias. The Task 10 report said 0.149.0, and that is wrong.
- Evidence, from the reference `dist/assets` folder: `OrbitalSphereBackground-*.js` imports `./three.module-1BtAFUfd.js`. In that chunk, the revision string is `"128"`.
- The other chunk, `three.module-9GAnzxY7.js`, holds `"149"`. The source file starts with `import * as THREE from "three128"`. The Task 11 report has the commands and output.

## Color handling for r128 scenes

`legacyColor` with `LinearSRGBColorSpace` and `NoToneMapping` gives the r128 colors. The opaque pink nodes (`0xd946ef`) match in the parity images. The remaining color difference has a different cause, described below.

Visible differences from Task 10, Step 7:

- Orbit lines: grey `rgb(59,59,59)` in the reference, violet `rgb(140,92,248)` in the port. Kind: color.
- Satellite halos: grey `rgb(78,78,79)` in the reference, bright violet `rgb(219,147,255)` in the port. Kind: color and brightness.
- Sphere dots: the port dots look a little bluer and brighter. Kind: color and brightness.
- Sphere position and outline: the same. No point-size or line-width difference is visible. Kind: layout, no difference.

### Why the reference draws additive colors grey

Cause: settled for Chromium. It is not a SwiftShader artifact.

What I tested:

1. A small test page (scratchpad only) draws a plane with the orbit material: `0x8b5cf6`, transparent, opacity 0.25, `AdditiveBlending`. It runs on an `alpha: true` canvas with r128 and with r187.
2. I read the stored canvas pixel with `readPixels` and took a screenshot of the composited page.
3. I ran it with no CSS filter, with `hue-rotate(0deg)` on the canvas, and with `hue-rotate(0deg)` on a wrapper div.
4. I ran it in SwiftShader, in headless Chrome on the Apple M1 GPU (ANGLE Metal), and with `--headless=new`.
5. On the real reference page, I removed the canvas filter with injected CSS and measured the orbital pair again.

What I measured:

- r128 uses `blendFunc(SRC_ALPHA, ONE)` for additive blending. That also multiplies the alpha channel by the alpha.
- r187 uses `blendFuncSeparate(SRC_ALPHA, ONE, ONE, ONE)`. It adds the full alpha.
- One layer stores RGBA `35,23,62,16` with r128 and `35,23,62,64` with r187. The RGB is the same, only the alpha differs.
- Six layers (the six orbits overlap at the constant random value) store `210,138,255,96` with r128 and `210,138,255,255` with r187.
- Without a CSS filter, both screenshots show the violet RGB.
- With `hue-rotate(0deg)` on the canvas or on a wrapper, the r128 screenshot shows grey. Each channel equals the stored alpha: `16,16,16` and `96,96,96`.
- With the filter, r187 still shows violet.
- SwiftShader and the M1 GPU give identical numbers.
- r187 with r128 alpha factors (`CustomBlending`, `blendSrcAlpha = SrcAlphaFactor`) stores the r128 values and shows the same grey.
- The reference React component always sets `filter: hue-rotate(...)` on its canvas, also at hue 0.
- On the real page, without the reference filter, the lines turn violet. At (625,70) the reference gives `125,83,222`, and the port gives `140,92,248`.
- The halo turns violet too: brightest pixel `217,146,253` in the reference and `219,147,255` in the port. With the filter, it is `78,78,79`.
- With the two alignment fixes from "Rotation offset" applied, the pair gives 7.11% with the filter and 0.00% without it.

What I infer: r128 writes pixels whose color is larger than their alpha. The canvas is premultiplied, so these values are not valid. The CSS filter path in Chrome clamps the color to the alpha, and that gives grey.

The same effect can explain the bluer port dots, but I did not check this. The dots use opacity 0.8, so r128 stores alpha 0.64. The blue channel of `0xa78bfa` is larger than that, so the filter can clamp it. The 0.00% result without the filter shows that the dots match otherwise.

Still open: I tested Chromium only. Safari and Firefox can show the violet look for the same reference.

Which look to target, as a recommendation only:

- Grey, as Chrome shows the React library today: target this one, because the port aims at what React users see. Smallest change: give the additive materials `CustomBlending` with `blendSrc = SrcAlphaFactor`, `blendDst = OneFactor`, `blendSrcAlpha = SrcAlphaFactor`, `blendDstAlpha = OneFactor`. In this scene it applies to the orbit lines and the halos. The points material is additive too, but I did not check whether it needs the change. I tested this change on a standalone test page only, not on the port scene. The look depends on the invalid pixels, so it can differ in other browsers.
- Violet, as the r128 source asks: no port change. The parity tool then has to remove the reference canvas filter for this pair.

Other r128 scenes in `legacy/src/shaders` with the same risk. I read these lines in the port repository:

- `warp-field`: `warpFieldRenderer.ts` line 1 imports `three128`. Lines 51, 255, 397 and 403 create materials with `AdditiveBlending`. `WarpFieldBackground.tsx` line 8 puts `hue-rotate` on the canvas.
- `structure-flow`: `structureFlowRenderer.ts` line 1 imports `three128`. Line 27 creates an additive `PointsMaterial`. No file in the folder has a CSS filter.
- I did not render either scene, so the grey effect there is not tested.

## Rotation offset

The diff image shows a geometry offset, apart from the color result. The reference is ahead of the port. In the sweep below, the ratio is lowest at +2 frames for the port, and there it is 0.00%.

The reason is in the r128 design: `resize()` calls `render()`, and every `render()` moves the rotation. Task 10 found two resize calls before the count: one at mount and one at the first ResizeObserver delivery.

A second, smaller cause adds pixel noise. The reference preview is 1102 x 619.875 CSS px, but r128 gives the canvas 619 rows. The browser stretches 619 rows to 619.875 and blurs every dot. The port canvas is 1102 x 620.

I measured both with the reference canvas filter removed. A throwaway copy of the runner changed the port frame count. In the second row it also set the reference preview to 620 px high.

| Port frames minus reference frames | -4 | -2 | -1 | 0 | +1 | +2 | +3 | +4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Preview 619.875 px high | 31.20% | 23.53% | 19.18% | 14.41% | 10.24% | 8.75% | 10.59% | 14.13% |
| Preview 620 px high | | | | 24.67% | 15.08% | 0.00% | 15.67% | |

At +2 and 620 px, the pair matches with 0.00% (frame 0.00%). So geometry, motion, opaque colors and dots are exact.

The 16.18% failure has three causes, and all are known:

- The grey color from the reference canvas filter: 7.11% with the alignment fixes in place.
- The two-frame offset.
- The 619.875 px stretch in the reference.

The last two are parity tool settings, not port faults.

## Bundle cost

- `npm run build` gives one chunk over 500 kB, and Vite warns about it. The file is `build/_app/immutable/nodes/4.4__xd9Yn.js`: 769.30 kB, gzip 196.04 kB. It holds three.js and Threlte for the orbital sphere dev page.
- The brief's command lists `chunks/*.js` only, so it misses this file. The largest file in `chunks/` is 55.29 kB.
- I ran the preview servers (`node tests/parity/serve.mjs` after a fresh build) and recorded every script that the browser loaded.
- `/dev/condensation` loads 13 scripts, about 107 kB of decoded script in total. None of them holds three.js.
- `/dev/orbital-sphere` loads the three.js node file.

Threlte notes for stage 3:

- Threlte 8.7 deprecates `useTask().start` and `stop`. The `running: () => !paused` option removes the `$effect` in the orbital scene.
- The Threlte renderer context sets `ColorManagement.enabled = true` globally. That is the three.js default. The scene does not depend on it, because all colors go through `legacyColor`.

## Recommendation for stage 3

Change the approach for r128 scenes: keep `legacyColor` and declarative Threlte, and add one r128 shim for additive blending.

- Reason: with the tool aligned and the reference filter off, the port matches the reference at 0.00%. The only color fault comes from a blend-factor change between r128 and r187, not from Threlte.
- Change: a small helper that gives a material the r128 additive blend factors listed above. Use it on every additive material in an r128 scene that has a canvas filter. Orbital sphere and probably warp field need it. I tested the blend factors on a standalone test page only, not on the port scene.
- Owner decision first: grey (the shipped Chrome look) or violet (the source intent). The helper is needed only for grey.
- Parity tool: step the port two frames more than the reference for r128 renderers, or count the reference renders. Also give the reference preview a whole-pixel height.
- No version alias is needed. Nothing in the orbital sphere needs r128 itself.
- Use `running` in `useTask` in place of `start` and `stop`.
