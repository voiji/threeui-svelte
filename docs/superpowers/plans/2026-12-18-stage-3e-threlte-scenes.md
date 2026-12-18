# Stage 3e: Small Threlte Scenes and the Collections with Three.js Variants Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the 7 exports that use Three.js, and the internal components that their two collections need. Add the shared Threlte wrapper and the r128 blend shim, and move `OrbitalSphereBackground` onto them.

**Architecture:** Each Three.js component renders the shared wrapper `ThreeCanvas`, which mounts a Threlte `<Canvas>` in the browser only and pauses it off screen. Small scenes are declarative Threlte trees. Three medium scene modules stay imperative and run inside the Threlte canvas. Raw WebGL parts use `renderLoop` from plan 3c. All public components go in the `./three` entry. Task 1 adds the shared pieces. Tasks 2 to 7 each port one group. Task 8 adds the two collections. Task 9 checks the whole plan.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- `three` ^0.187.0 and `@threlte/core` ^8.7.0. The React reference uses `three` 0.149.0 and `three128` 0.128.0.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read "Package entry points", "Threlte scenes", "Canvas and raw WebGL components", "Public API rules" and "Svelte rules for all code" before you start. The inventory, section 4, lists every component of this plan: `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The color rules come from `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3e`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- `browser` comes from `$app/env`. This SvelteKit version has no `$app/environment`.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../scenes/ThreeCanvas.svelte'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value. This includes values that only the markup uses, such as a CSS filter string.
- `$effect` only syncs with an external system, for example the start and stop of a `useTask`. An attachment must not read reactive state during setup. Read such values with `untrack`.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too. The Svelte compiler must give no warning, `css_unused_selector` included.
- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`. Callback props such as `onChange` keep their names.
- Move the CSS. Do not rewrite it. Each task shows every change to a copied rule as an exact before and after, and a `diff` step proves that nothing else changed.
- Unchanged `.ts` modules move with `git mv`. A moved module that changes shows each edit as an exact before and after, with the reason. Keep the React formatting of moved code. Do not run Prettier on moved code.
- Keep every `Math.random` call in the same order and count as React. Keep every per-frame increment as a per-frame increment.
- Every public component of this plan goes in `src/lib/three.ts`. The root entry `src/lib/index.ts` must not import `three` or `@threlte/core`, directly or through another module. A test from Task 1 checks this.
- The React files stay in `legacy/` until the port deletes that folder. After a move, some of their imports point at files that no longer exist. Nothing builds or checks `legacy/`, so leave them.
- The repository has no Prettier configuration. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format files that you did not create.
- `npm run check` prints a stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before its result. It is known noise. Ignore it.
- If a step adds entries at the end of an array or an object, and the last entry has no trailing comma, add one first. In `tests/parity/pairs.json`, put a comma after the object that was last before.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. They hold the owner's local tool configuration. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

The owner approves these before execution starts. Each line names the cost of a wrong decision.

1. One port folder for each React folder: `src/lib/scenes/<folder>/`. It holds the scenes, the scene modules, the raw WebGL renderers, the defaults, the assets and the internal components. Public components stay in `src/lib/components/`. If wrong, files move. Nothing outside this plan imports them.
2. All 7 public components go in the `./three` entry, including `AnimatedTopDock` and the two collections. Each has a Three.js part, and a dynamic `import()` of Three.js code in the root entry still breaks an app without `three`. If wrong, an app that uses only the DOM variants of the dock must still install `three`.
3. Scene style. The spec says that small and medium scenes become declarative Threlte trees. This plan does that for the dot matrix, the emerald horizon, the structure flow and the gallery. Three scene modules stay imperative and run inside the Threlte canvas: the warp field (487 lines), the glass toggle (662) and the glass particle field of the dock (321). Each keeps its React structure and names, so that a reviewer can compare it line by line. The glass particle field also keeps its own two scenes and two cameras, and it draws its three passes itself with Threlte's automatic rendering off. If wrong, a later plan rewrites these three modules as Threlte trees.
4. The raw WebGL parts, the shader toggle and the retro field of the dock, use `renderLoop` from plan 3c, not Threlte. If wrong, they move into Threlte with no change to what they draw.
5. The grey blend. `R128_ADDITIVE_BLENDING` gives an additive material the blend values of r128. Per the spec rule, it goes on the additive materials of the r128 scenes that have a CSS filter: the orbital sphere and the warp field. In the warp field it changes no pixel, because the scene background is opaque. The structure flow has no filter, and the shim made no difference there (0.01% with and without), so it keeps plain additive blending. If wrong, the orbit lines show violet instead of grey, as they did before this plan.
6. `ThreeCanvas` floors the canvas viewport before each frame. Three.js r128 and r149 floored it, and r187 rounds it. At the usual preview height of 619.875 pixels, a rounded viewport moves the whole image up by half a pixel. With the fix, the orbital sphere pair went from 9.32% to 5.52%. The gallery went from 0.35% to 0.04%, and the structure flow from 0.90% to 0.01%. If wrong, every Three.js image moves by half a pixel.
7. Lights from r128 and r149 get their intensity multiplied by π (`legacyLightIntensity`). The source is the Three.js r155 lighting change. This is exact for ambient and directional lights. The warp field's point light cannot match with any `decay` and `distance`, so its materials get the r128 falloff formula through `onBeforeCompile`. If a later Three.js renames the shader part that this code replaces, the code throws. If wrong, the lit keycaps of the warp field look brighter.
8. Color of the r149 scenes (gallery, glass toggle): sRGB output where React set `sRGBEncoding`, `legacyColor` for hex colors, and sRGB textures. React's own `srgb()` helper in the glass toggle becomes `legacyColor(hex).convertSRGBToLinear()`, which gives the same color. If wrong, these two scenes show different colors, and their parity pairs show it.
9. The collections and the dock import their variants statically. React loaded them lazily and showed an empty fallback while the code loaded. The port has no fallback. If wrong, a collection adds its variant code to the bundle of an app that uses only one variant.
10. Every Three.js scene pauses off screen and while the tab is hidden, through `ThreeCanvas`. The glass toggle did not pause in React. If wrong, the glass toggle stops its idle animation while it is out of view, and nothing else changes.
11. Gallery with reduced motion shows its rest pose. React drew one frame whose pose depended on the age of the page, because of a negative elapsed time. That frame cannot be reproduced. If wrong, the gallery's still frame under reduced motion differs from one React page load.
12. An unknown variant shows the default, looked up with `Object.hasOwn`, as in plans 3b to 3d. `AnimatedTopDock` with `variant: 'toString'` shows the sable dock, where React crashed. If wrong, the lookups go back to the React behavior.
13. The Gallery webp files load with `?url` imports, as the plan 3d SVG files do. An app without Vite cannot use the packaged gallery. If wrong, stage 5 moves the files to the `./assets/*` export.
14. The test route `/dev/three/[name]` loads the React base CSS of plan 3d and the JetBrains Mono font, as `/dev/dom/[name]` does. Task 5 adds the React rule `p { margin: 0 }` (`legacy/src/styles.css:1474`) to that file. The package does not ship it. If wrong, the DOM parts of the toggles and the dock differ because of the page, not the component.
15. The parity tool gets a pair option `"randomGuard": false`. Three.js and Threlte call `Math.random` for every object id, so the call counts of the two sides never agree. With the option, a count difference goes into the note and does not fail the pair. Only the `structure-flow` pair uses it, because its points need a seeded random to spread. The other Three.js pairs use the constant random value 0.37, as the orbital sphere pair does. If wrong, a real random-order bug in the structure flow passes unseen. The pair still checks density, brightness and the mask.
16. Parity pairs: 16 new pairs, listed in the table below, plus the moved `orbital-sphere` pair. The collection variants that run through Neuform effects or the orbital sphere reuse their earlier pairs. The frame clock does not hover, focus, press or move the pointer. So no pair reaches the pointer tilt of the toggles, the hover and focus states of the dock, or the off state of a toggle. If wrong, a pair fails, and its task records the cause.
17. If no file outside `legacy/` imports the `three128` development alias after this plan, Task 9 removes it. The spec keeps each alias until its last scene is ported. `three165` stays for the bookshelf in plan 3f. If wrong, the alias goes back into `package.json`.

## The 7 components

| Task | Public export | Internal components | New parity pairs |
| --- | --- | --- | --- |
| 1 | none (moves `OrbitalSphereBackground`) | `ThreeCanvas` | none (moves `orbital-sphere`) |
| 2 | `DotMatrixBackground`, `EmeraldHorizonBackground` | `StructureFlowBackground` | `dot-matrix`, `emerald-horizon`, `structure-flow` |
| 3 | `WarpFieldBackground` | `WarpFieldScene` | `warp-field`, `warp-field-letters`, `warp-field-keycaps`, `warp-field-hyperspace` |
| 4 | `Gallery` | `GalleryScene` | `gallery` |
| 5 | none | `ModernToggle`, `ShaderToggle` | `skeuomorphic-toggle-modern`, `skeuomorphic-toggle-shader` |
| 6 | none | `GlassToggle` | `skeuomorphic-toggle-glass` |
| 7 | `AnimatedTopDock` | `GlassParticleScene` | `animated-top-dock`, `animated-top-dock-modern`, `animated-top-dock-retro`, `animated-top-dock-glass` |
| 8 | `StructureFlowCollection`, `SkeuomorphicToggleCollection` | none | `skeuomorphic-toggle` |

## Order of execution

Task 1 comes first. Tasks 2 to 7 do not depend on each other. Task 8 needs Tasks 2, 5 and 6. Task 9 comes last.

Tasks 2 to 8 each add lines at the end of these shared files:

- `src/lib/three.ts`
- `src/lib/test-utils/threeExports.ts`
- `src/lib/three.test.ts`
- `src/lib/components/three.svelte.test.ts`
- `src/routes/dev/three/effects.ts`
- `tests/parity/pairs.json`

If tasks run in parallel, the lines conflict on merge. All of them are additions, so a merge keeps both sides.

Each task runs its parity pairs in its last steps. The parity tool uses the fixed ports 5173 and 5174. If tasks run in parallel, run the parity steps one at a time after the merges.

---

### Task 1: Shared pieces for the Three.js components

**Files:**
- Create: `src/lib/scenes/ThreeCanvas.svelte`, `src/lib/scenes/ViewportFloor.svelte`, `src/lib/scenes/r128Blending.ts`, `src/lib/scenes/legacyLight.ts`
- Create: `src/lib/test-utils/ThreeCanvasStub.svelte`, `src/lib/test-utils/FakeThrelteCanvas.svelte`, `src/lib/test-utils/threeExports.ts`
- Create: `src/routes/dev/three/effects.ts`, `src/routes/dev/three/[name]/+page.ts`, `src/routes/dev/three/[name]/+page.svelte`
- Move with `git mv`: `legacy/src/shaders/skeuomorphic-toggle/toggleMode.ts` to `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts`, then edit it
- Modify: `src/lib/components/OrbitalSphereBackground.svelte`, `src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`, `src/routes/+page.svelte`, `tests/parity/pairs.json`, `tests/parity/classify.mjs`, `tests/parity/run.mjs`
- Delete: `src/routes/dev/orbital-sphere/+page.svelte`
- Test: `src/lib/scenes/r128Blending.test.ts`, `src/lib/scenes/legacyLight.test.ts`, `src/lib/scenes/ThreeCanvas.svelte.test.ts`, `src/lib/components/OrbitalSphereBackground.svelte.test.ts`, `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.test.ts`, `src/lib/three.test.ts`, `src/lib/components/three.svelte.test.ts`, `tests/parity/classify.test.mjs`

This task adds no new public component and no new parity pair. It moves the one Threlte scene onto the shared wrapper. It also moves the dev route of that scene.

**Interfaces:**
- Consumes: `observeVisibility` from `src/lib/attachments/observeVisibility.ts`. `splitProps` from `src/lib/attachments/splitProps.ts`. `installFakeObservers`, `installFakeAnimationFrames` and `setDocumentHidden` from `src/lib/test-utils/observers.ts`. `DevStage.svelte` and `src/routes/dev/dom/react-base.css`. The `Canvas` component of `@threlte/core` 8.7.
- Produces, for Tasks 2 to 9:
  - `src/lib/scenes/ThreeCanvas.svelte`. Props: `colorSpace?: ColorSpace` (default `LinearSRGBColorSpace`), `toneMapping?: ToneMapping` (default `NoToneMapping`), `dpr?: number | [number, number]` (default `[1, 2]`), `createRenderer?: (canvas: HTMLCanvasElement) => WebGLRenderer` (default `new WebGLRenderer({ canvas, alpha: true, antialias: true })`), `class?: ClassValue`, `style?: string`, `children: Snippet<[{ paused: boolean }]>`. It renders `<div class="three-canvas">` with `position: absolute; inset: 0`. The Threlte `<Canvas>` mounts inside it only in the browser, after mount. `paused` is true while the `<div>` is off screen or the document is hidden. Inside the canvas, the internal `ViewportFloor.svelte` floors the WebGL viewport right before Threlte draws each frame, as r128 and r149 did. No scene needs its own `renderer.setRenderTarget(null)` call. A scene uses it like this:

    ```svelte
    <ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
    	{#snippet children({ paused })}
    		<MyScene {options} {paused} />
    	{/snippet}
    </ThreeCanvas>
    ```

  - `src/lib/scenes/r128Blending.ts` exports `R128_ADDITIVE_BLENDING`. It is a frozen object, typed `as const`, with `blending: CustomBlending`, `blendSrc: SrcAlphaFactor`, `blendDst: OneFactor`, `blendSrcAlpha: SrcAlphaFactor` and `blendDstAlpha: OneFactor`. A declarative material spreads it: `<T.LineBasicMaterial {...R128_ADDITIVE_BLENDING} />`. An imperative module passes it to the constructor or uses `Object.assign(material, R128_ADDITIVE_BLENDING)`.
  - `src/lib/scenes/legacyLight.ts` exports `legacyLightIntensity(intensity: number): number`. It returns `intensity * Math.PI`. See the notes for point and spot lights.
  - `src/lib/test-utils/ThreeCanvasStub.svelte`. It renders `<div data-three-canvas>` with the `class` and `style` that it gets. If a component passes `colorSpace` or `toneMapping`, the stub also writes `data-color-space` or `data-tone-mapping`. It renders no children.
  - The `vi.mock` call for the stub. The path is relative to the test file. From `src/lib/components/`:

    ```ts
    vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
    	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
    }));
    ```

    From `src/lib/scenes/<folder>/`, the two paths are `'../ThreeCanvas.svelte'` and `'../../test-utils/ThreeCanvasStub.svelte'`.
  - `src/lib/test-utils/FakeThrelteCanvas.svelte`. A test that mounts `ThreeCanvas` itself replaces `@threlte/core` with it. Only `ThreeCanvas.svelte.test.ts` uses it now.
  - The pair option `"randomGuard": false` in `tests/parity/pairs.json`. It is for a `"seeded"` pair of a Three.js scene, where Three.js and Threlte draw random numbers for object ids. With it, a difference in the random-call count goes into the note and does not fail the pair. The pure function `seedGuard(pair, randomCalls)` in `tests/parity/classify.mjs` holds the rule.
  - `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts` exports `ToggleMode`, `ToggleModePreference`, `readAutomaticToggleMode`, `clamp`, and `createToggleMode(getPreference: () => ToggleModePreference): { readonly current: ToggleMode }`. Call `createToggleMode` while a component initializes, because it creates an `$effect`. Pass a getter, for example `createToggleMode(() => mode)`, and read `.current` in markup or in `$derived`.
  - `src/routes/dev/three/effects.ts` exports `THREE_DEV_EFFECTS: Record<string, Component<any>>`. It starts with `'orbital-sphere': OrbitalSphereBackground`. A task adds its import from `'#lib/three.js'` for a public component. It adds `import X from '#lib/scenes/<folder>/X.svelte';` for an internal component. Each task adds one entry per key at the end of the object, with a trailing comma.
  - The route `/dev/three/[name]` renders `THREE_DEV_EFFECTS[name]` inside `DevStage`, with the JSON in `?props=` as props. An unknown name gives a 404. Prerender builds one page per key. The page loads `src/routes/dev/dom/react-base.css` and the JetBrains Mono font of the React site, as `/dev/dom/[name]` does.
  - `src/lib/components/three.svelte.test.ts` holds `PUBLIC_THREE_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][]`, with the `OrbitalSphereBackground` row. A task adds one import and one row per public component. Each row adds 2 tests.
  - `src/lib/test-utils/threeExports.ts` exports `THREE_EXPORTS`, with `'OrbitalSphereBackground'` under `// Stage 2`. A task adds a `// Task N` comment line and its names.
  - `src/lib/three.test.ts` holds `INTERNAL_THREE_COMPONENTS`. A task adds the name of each internal component there, for example `'StructureFlowBackground'`. The file also checks that the root entry imports neither `three` nor `@threlte/core`, transitively.
  - After this task, `npm test` reports 68 test files and 1029 tests.

- [ ] **Step 1: Write the test for the r128 blend shim**

Create `src/lib/scenes/r128Blending.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { CustomBlending, LineBasicMaterial, OneFactor, ShaderMaterial, SrcAlphaFactor } from 'three';
import { R128_ADDITIVE_BLENDING } from './r128Blending.js';

describe('R128_ADDITIVE_BLENDING', () => {
	test('holds the blend factors of r128 additive blending: SRC_ALPHA, ONE for color and alpha', () => {
		expect(R128_ADDITIVE_BLENDING).toEqual({
			blending: CustomBlending,
			blendSrc: SrcAlphaFactor,
			blendDst: OneFactor,
			blendSrcAlpha: SrcAlphaFactor,
			blendDstAlpha: OneFactor
		});
	});

	test('sets the factors on a material through its constructor', () => {
		const material = new LineBasicMaterial({ transparent: true, ...R128_ADDITIVE_BLENDING });

		expect(material.blending).toBe(CustomBlending);
		expect(material.blendSrc).toBe(SrcAlphaFactor);
		expect(material.blendDst).toBe(OneFactor);
		expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
		expect(material.blendDstAlpha).toBe(OneFactor);
	});

	test('sets the factors on an existing material with Object.assign', () => {
		const material = Object.assign(new ShaderMaterial(), R128_ADDITIVE_BLENDING);

		expect(material.blending).toBe(CustomBlending);
		expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
		expect(material.blendDstAlpha).toBe(OneFactor);
	});

	test('cannot be changed by a scene', () => {
		expect(Object.isFrozen(R128_ADDITIVE_BLENDING)).toBe(true);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/r128Blending.test.ts`

Expected: FAIL with `Failed to resolve import "./r128Blending.js"`.

- [ ] **Step 2: Create the r128 blend shim**

Create `src/lib/scenes/r128Blending.ts`. The values are the five values of measurement M1:

```ts
import { CustomBlending, OneFactor, SrcAlphaFactor } from 'three';

/**
 * The additive blending of Three.js r128, for r187 materials.
 *
 * r128 drew AdditiveBlending with blendFunc(SRC_ALPHA, ONE), for color and alpha.
 * r187 uses blendFuncSeparate(SRC_ALPHA, ONE, ONE, ONE), so the alpha channel adds the full alpha.
 * On a canvas with a CSS filter, Chrome shows the r128 pixels grey and the r187 pixels in color.
 * The owner chose the grey of the React version (stage 2 spike results).
 *
 * Spread it on a declarative material: `<T.LineBasicMaterial {...R128_ADDITIVE_BLENDING} />`.
 * In an imperative module, pass it to the constructor or use `Object.assign(material, R128_ADDITIVE_BLENDING)`.
 */
export const R128_ADDITIVE_BLENDING = Object.freeze({
	blending: CustomBlending,
	blendSrc: SrcAlphaFactor,
	blendDst: OneFactor,
	blendSrcAlpha: SrcAlphaFactor,
	blendDstAlpha: OneFactor
} as const);
```

Run: `npx vitest run --project jsdom src/lib/scenes/r128Blending.test.ts`

Expected: `Tests  4 passed (4)`.

- [ ] **Step 3: Write the test for the light helper**

Create `src/lib/scenes/legacyLight.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { legacyLightIntensity } from './legacyLight.js';

describe('legacyLightIntensity', () => {
	test('multiplies the intensity by PI, as the legacy light mode of r128 and r149 did', () => {
		expect(legacyLightIntensity(1)).toBeCloseTo(Math.PI, 12);
		expect(legacyLightIntensity(1.9)).toBeCloseTo(1.9 * Math.PI, 12);
		expect(legacyLightIntensity(0.45)).toBeCloseTo(0.45 * Math.PI, 12);
	});

	test('keeps a light that is off at 0', () => {
		expect(legacyLightIntensity(0)).toBe(0);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/legacyLight.test.ts`

Expected: FAIL with `Failed to resolve import "./legacyLight.js"`.

- [ ] **Step 4: Create the light helper**

The factor is PI. These are the sources:
- The three.js forum post "Updates to lighting in three.js r155" (discourse.threejs.org/t/53733). The Migration Guide links it from its r155 entry. The post says that ambient, hemisphere and directional intensities "can be restored by multiplying `PI` with the existing light intensity values".
- The r149 source in the React reference checkout: `node_modules/three/src/renderers/webgl/WebGLLights.js:227` sets `scaleFactor = ( physicallyCorrectLights !== true ) ? Math.PI : 1`. Lines 241 to 383 multiply ambient, directional, spot, point and hemisphere lights by it.
- The r128 source in `node_modules/three128`: `lights_pars_begin.glsl.js:47`, `lights_phong_pars_fragment.glsl.js:25` and `lights_physical_pars_fragment.glsl.js:76` run `irradiance *= PI` under `#ifndef PHYSICALLY_CORRECT_LIGHTS`.

Create `src/lib/scenes/legacyLight.ts`:

```ts
/**
 * Converts the intensity of a light from a Three.js r128 or r149 scene to r187 units.
 *
 * Before r155, the renderer ran in the legacy light mode unless `physicallyCorrectLights` was true.
 * In that mode it multiplied each light by PI:
 * - r149 `src/renderers/webgl/WebGLLights.js:227`: `scaleFactor = physicallyCorrectLights !== true ? Math.PI : 1`,
 *   used for ambient, directional, spot, point and hemisphere lights.
 * - r128 shaders: `irradiance *= PI` under `#ifndef PHYSICALLY_CORRECT_LIGHTS`, in `lights_pars_begin`
 *   (ambient light), `lights_phong_pars_fragment` and `lights_physical_pars_fragment` (punctual lights).
 * r155 removed the legacy mode. The three.js forum post "Updates to lighting in three.js r155"
 * (discourse.threejs.org/t/53733) says that ambient, hemisphere and directional intensities
 * "can be restored by multiplying `PI` with the existing light intensity values".
 *
 * This is exact for ambient, hemisphere and directional lights. A point or spot light keeps a
 * difference, because its distance falloff changed. The same post says: "Restoring their decay
 * to the previous behavior isn't possible because of different computations in the shader."
 */
export function legacyLightIntensity(intensity: number): number {
	return intensity * Math.PI;
}
```

Run: `npx vitest run --project jsdom src/lib/scenes/legacyLight.test.ts`

Expected: `Tests  2 passed (2)`.

- [ ] **Step 5: Create the fake Threlte canvas for the wrapper test**

jsdom has no WebGL, so the test of `ThreeCanvas` replaces the Threlte `<Canvas>`. The fake shows its props as data attributes and renders its children.

Create `src/lib/test-utils/FakeThrelteCanvas.svelte`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	// Stands in for the Threlte <Canvas> in jsdom, which has no WebGL. It shows the props that
	// it got as data attributes and renders its children.
	let {
		colorSpace,
		toneMapping,
		dpr,
		createRenderer,
		children
	}: {
		colorSpace?: string;
		toneMapping?: number;
		dpr?: number | [number, number];
		createRenderer?: unknown;
		children?: Snippet;
	} = $props();
</script>

<div
	data-fake-threlte-canvas
	data-color-space={colorSpace}
	data-tone-mapping={toneMapping}
	data-dpr={String(dpr)}
	data-create-renderer={typeof createRenderer}
>
	{@render children?.()}
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/test-utils/FakeThrelteCanvas.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 6: Write the test for the wrapper**

The scene in this test is a raw snippet. Its `setup` runs an `$effect`, so the file name ends in `.svelte.test.ts`. The mock of `@threlte/core` also fakes `useThrelte` and `useTask`, because `ViewportFloor` runs inside the canvas. The last test checks that it floors the viewport before each draw.

Create `src/lib/scenes/ThreeCanvas.svelte.test.ts`:

```ts
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LinearSRGBColorSpace, NoToneMapping, SRGBColorSpace, ACESFilmicToneMapping } from 'three';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import ThreeCanvas from './ThreeCanvas.svelte';

// jsdom has no WebGL, so the Threlte canvas is replaced by a component that renders its children.
// ViewportFloor runs inside it and registers a task. The fakes record that task.
const threlte = vi.hoisted(() => ({
	renderer: { setRenderTarget: vi.fn() },
	autoRenderTask: { key: 'auto-render' },
	tasks: [] as { callback: () => void; options: Record<string, unknown> }[]
}));
vi.mock('@threlte/core', async () => ({
	Canvas: (await import('../test-utils/FakeThrelteCanvas.svelte')).default,
	useThrelte: () => ({ renderer: threlte.renderer, autoRenderTask: threlte.autoRenderTask }),
	useTask: (callback: () => void, options: Record<string, unknown>) => {
		threlte.tasks.push({ callback, options });
	}
}));

// A scene that shows the paused value that ThreeCanvas passes to it.
const scene = createRawSnippet((state: () => { paused: boolean }) => ({
	render: () => '<p data-scene></p>',
	setup(node) {
		$effect(() => {
			node.setAttribute('data-paused', String(state().paused));
		});
	}
}));

function mountCanvas(props: Record<string, unknown> = {}) {
	const component = mount(ThreeCanvas, { target: document.body, props: { children: scene, ...props } });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return component;
}

describe('ThreeCanvas', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		threlte.tasks.length = 0;
		threlte.renderer.setRenderTarget.mockClear();
	});

	test('renders a host <div> with the class and style, and the canvas inside it', () => {
		const component = mountCanvas({ class: 'extra', style: 'filter: hue-rotate(30deg)' });

		const host = document.body.querySelector('div.three-canvas');
		expect(host?.classList.contains('extra')).toBe(true);
		expect(host?.getAttribute('style')).toContain('filter: hue-rotate(30deg)');
		expect(host?.querySelector('[data-fake-threlte-canvas] [data-scene]')).not.toBeNull();
		unmount(component);
	});

	test('passes the r128 defaults to the Threlte canvas', () => {
		const component = mountCanvas();

		const canvas = document.body.querySelector('[data-fake-threlte-canvas]');
		expect(canvas?.getAttribute('data-color-space')).toBe(LinearSRGBColorSpace);
		expect(canvas?.getAttribute('data-tone-mapping')).toBe(String(NoToneMapping));
		expect(canvas?.getAttribute('data-dpr')).toBe('1,2');
		expect(canvas?.getAttribute('data-create-renderer')).toBe('function');
		unmount(component);
	});

	test('passes the color space, tone mapping and pixel ratio that it gets', () => {
		const component = mountCanvas({
			colorSpace: SRGBColorSpace,
			toneMapping: ACESFilmicToneMapping,
			dpr: 1
		});

		const canvas = document.body.querySelector('[data-fake-threlte-canvas]');
		expect(canvas?.getAttribute('data-color-space')).toBe(SRGBColorSpace);
		expect(canvas?.getAttribute('data-tone-mapping')).toBe(String(ACESFilmicToneMapping));
		expect(canvas?.getAttribute('data-dpr')).toBe('1');
		unmount(component);
	});

	test('pauses the scene while the host is off screen', () => {
		const component = mountCanvas();
		const sceneNode = () => document.body.querySelector('[data-scene]');
		expect(sceneNode()?.getAttribute('data-paused')).toBe('false');

		FakeIntersectionObserver.instances[0].emit(false);
		flushSync();
		expect(sceneNode()?.getAttribute('data-paused')).toBe('true');

		FakeIntersectionObserver.instances[0].emit(true);
		flushSync();
		expect(sceneNode()?.getAttribute('data-paused')).toBe('false');
		unmount(component);
	});

	test('pauses the scene while the document is hidden', () => {
		const component = mountCanvas();

		setDocumentHidden(true);
		flushSync();
		expect(document.body.querySelector('[data-scene]')?.getAttribute('data-paused')).toBe('true');

		setDocumentHidden(false);
		flushSync();
		expect(document.body.querySelector('[data-scene]')?.getAttribute('data-paused')).toBe('false');
		unmount(component);
	});

	test('stops observing the host on unmount', () => {
		const component = mountCanvas();
		const observer = FakeIntersectionObserver.instances[0];

		unmount(component);

		expect(observer.disconnected).toBe(true);
	});

	test('floors the viewport right before Threlte draws each frame, as r128 and r149 did', () => {
		const component = mountCanvas();

		expect(threlte.tasks).toHaveLength(1);
		const [{ callback, options }] = threlte.tasks;
		expect(options).toEqual({ before: threlte.autoRenderTask, autoInvalidate: false });
		callback();
		expect(threlte.renderer.setRenderTarget).toHaveBeenCalledWith(null);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/ThreeCanvas.svelte.test.ts`

Expected: FAIL with `Failed to resolve import "./ThreeCanvas.svelte"`.

- [ ] **Step 7: Create the wrapper**

The code comes from the stage 2 `OrbitalSphereBackground.svelte`: the `track` attachment, the `mounted` and `visible` state, the renderer factory and the `<Canvas>` props. The wrapper puts them in one place for every scene.

The wrapper also fixes the viewport for every scene. r187 `setSize` rounds the viewport, and r128 and r149 floored it:
- r187 `node_modules/three/src/renderers/WebGLRenderer.js:822`: `setViewport` uses `.round()`, and `setSize` calls `setViewport`.
- r128 `WebGLRenderer.js:462` and r149 `WebGLRenderer.js:465` (React reference checkout) use `.floor()`.
- r187 `setRenderTarget(null)` sets the viewport with `.floor()` (`WebGLRenderer.js:3073`).

At a box height of 619.875 px, the buffer has 619 rows. r187 draws a 620-row viewport on it, so the image moves up by about half a pixel. Threlte runs `setSize` in its resize stage, before the main stage. `ViewportFloor` runs a task in the render stage, right before the auto render task. That task calls `renderer.setRenderTarget(null)`. With `autoInvalidate: false`, the task asks for no frames.

Create `src/lib/scenes/ViewportFloor.svelte`:

```svelte
<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';

	// r187 setSize() rounds the viewport: a canvas of 619.875 px gets a 620-row viewport on a
	// 619-row buffer, and the image moves up by about half a pixel. r128 and r149 floored it.
	// setRenderTarget(null) sets the floored viewport again. This task runs right before
	// Threlte draws each frame. It does not ask for frames, so an on-demand scene stays idle.
	const { renderer, autoRenderTask } = useThrelte();

	useTask(() => renderer.setRenderTarget(null), { before: autoRenderTask, autoInvalidate: false });
</script>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/ViewportFloor.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Create `src/lib/scenes/ThreeCanvas.svelte`:

```svelte
<script module lang="ts">
	import { WebGLRenderer } from 'three';

	// The renderer of the React scenes: a transparent canvas with antialiasing.
	function createDefaultRenderer(canvas: HTMLCanvasElement) {
		return new WebGLRenderer({ canvas, alpha: true, antialias: true });
	}
</script>

<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import { LinearSRGBColorSpace, NoToneMapping, type ColorSpace, type ToneMapping } from 'three';
	import { observeVisibility } from '../attachments/observeVisibility.js';
	import ViewportFloor from './ViewportFloor.svelte';

	type Props = {
		/** The canvas color space. The default gives the look of an r128 scene. */
		colorSpace?: ColorSpace;
		toneMapping?: ToneMapping;
		/** The React scenes use `Math.min(devicePixelRatio, 2)`. */
		dpr?: number | [number, number];
		createRenderer?: (canvas: HTMLCanvasElement) => WebGLRenderer;
		/** For the host <div>. */
		class?: ClassValue;
		/** For the host <div>, for example the CSS filter that React put on its canvas. */
		style?: string;
		/** The scene. `paused` is true while the host is off screen or the document is hidden. */
		children: Snippet<[{ paused: boolean }]>;
	};

	let {
		colorSpace = LinearSRGBColorSpace,
		toneMapping = NoToneMapping,
		dpr = [1, 2],
		createRenderer = createDefaultRenderer,
		class: className,
		style,
		children
	}: Props = $props();

	// The canvas mounts only in the browser, after mount, so prerender never runs WebGL code.
	let mounted = $state(false);
	let visible = $state(true);

	function track(host: HTMLElement) {
		mounted = true;
		return observeVisibility(host, (next) => (visible = next));
	}
</script>

<div class={['three-canvas', className]} {style} {@attach track}>
	{#if mounted}
		<Canvas {createRenderer} {toneMapping} {colorSpace} {dpr}>
			<ViewportFloor />
			{@render children({ paused: !visible })}
		</Canvas>
	{/if}
</div>

<style>
	.three-canvas {
		position: absolute;
		inset: 0;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/ThreeCanvas.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Run: `npx vitest run --project jsdom src/lib/scenes/ThreeCanvas.svelte.test.ts`

Expected: `Tests  7 passed (7)`. Without the line `<ViewportFloor />`, the test "floors the viewport right before Threlte draws each frame" fails.

- [ ] **Step 8: Create the test stub of the wrapper**

Create `src/lib/test-utils/ThreeCanvasStub.svelte`:

```svelte
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	// Replaces ThreeCanvas in component tests, because jsdom has no WebGL. It renders the host
	// <div> with the class and style that ThreeCanvas would get, and no scene. It also shows the
	// color space and the tone mapping, so a test can check them. Use it with vi.mock, as
	// src/lib/components/three.svelte.test.ts shows.
	let {
		class: className,
		style,
		colorSpace,
		toneMapping
	}: {
		class?: ClassValue;
		style?: string;
		colorSpace?: string;
		toneMapping?: number;
		[key: string]: unknown;
	} = $props();
</script>

<div
	data-three-canvas
	class={className}
	{style}
	data-color-space={colorSpace}
	data-tone-mapping={toneMapping}
></div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/test-utils/ThreeCanvasStub.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

`package.json` leaves `dist/test-utils` out of the package, so the stub does not ship.

- [ ] **Step 9: Write the test for the orbital sphere on the wrapper**

This test shows the `vi.mock` call that every later task copies. React put `filter: hue-rotate(...)` on its canvas (`legacy/src/shaders/orbital-sphere/OrbitalSphereBackground.tsx:9`). The port puts it on the wrapper `<div>`, as stage 2 put it on its own wrapper.

Create `src/lib/components/OrbitalSphereBackground.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import OrbitalSphereBackground from './OrbitalSphereBackground.svelte';

// jsdom has no WebGL. The path is relative to this test file and names the same module that
// the component imports, so the component gets the stub.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

describe('OrbitalSphereBackground', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React root with the canvas host inside it', () => {
		const component = mount(OrbitalSphereBackground, {
			target: document.body,
			props: { class: 'extra', id: 'sphere' }
		});
		flushSync();

		const root = document.body.querySelector('div.threeui-background.orbital-sphere');
		expect(root?.classList.contains('extra')).toBe(true);
		expect(root?.id).toBe('sphere');
		expect(root?.querySelector('[data-three-canvas]')).not.toBeNull();
		unmount(component);
	});

	test('puts the hue filter of React on the canvas host, with the r128 color space', () => {
		const component = mount(OrbitalSphereBackground, { target: document.body, props: { hue: 45 } });
		flushSync();

		const host = document.body.querySelector('[data-three-canvas]');
		expect(host?.getAttribute('style')).toContain('filter: hue-rotate(45deg)');
		// The component leaves the color space to the ThreeCanvas default.
		expect(host?.hasAttribute('data-color-space')).toBe(false);
		unmount(component);
	});

	test('passes no option to the root as an HTML attribute', () => {
		const component = mount(OrbitalSphereBackground, {
			target: document.body,
			props: { speed: 2, hue: 10, scale: 1.5 }
		});
		flushSync();

		const root = document.body.querySelector('div.orbital-sphere');
		expect(root?.hasAttribute('speed')).toBe(false);
		expect(root?.hasAttribute('hue')).toBe(false);
		expect(root?.hasAttribute('scale')).toBe(false);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/OrbitalSphereBackground.svelte.test.ts`

Expected: `Tests  3 failed (3)` with `Error: THREE.WebGLRenderer: Error creating WebGL context.` The component still renders the Threlte `<Canvas>` itself, so the mock does not reach it.

- [ ] **Step 10: Move the orbital sphere onto the wrapper**

Replace the whole file `src/lib/components/OrbitalSphereBackground.svelte` with this content:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { splitProps } from '../attachments/splitProps.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import OrbitalSphereScene from '../scenes/orbital-sphere/OrbitalSphereScene.svelte';
	import {
		ORBITAL_SPHERE_DEFAULTS,
		type OrbitalSphereOptions
	} from '../scenes/orbital-sphere/options.js';
	import '../styles/background.css';

	type Props = Partial<OrbitalSphereOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof OrbitalSphereOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, ORBITAL_SPHERE_DEFAULTS));
	const options = $derived({ ...ORBITAL_SPHERE_DEFAULTS, ...split.options });
</script>

<div {...split.attrs} class={['threeui-background', 'orbital-sphere', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<OrbitalSphereScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
```

These parts of the old file are gone, because `ThreeCanvas` does them now:
- The imports of `Canvas`, `LinearSRGBColorSpace`, `NoToneMapping`, `WebGLRenderer` and `observeVisibility`.
- `mounted`, `visible`, `track` and `createRenderer`.
- The `{#if mounted}` block, the `<div class="orbital-sphere__canvas">` and its `<Canvas>`.
- The scoped rule `.orbital-sphere__canvas { position: absolute; inset: 0; }`. `ThreeCanvas` has the same rule for its own `<div>`. The old rule matches nothing now. If it stays, the compiler warns `css_unused_selector`.

The canvas still mounts only after mount. So `src/lib/components/ssr.ssr.test.ts` still passes: the server render has the root and no `<canvas>`.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/OrbitalSphereBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Run: `npx vitest run --project jsdom src/lib/components/OrbitalSphereBackground.svelte.test.ts`

Expected: `Tests  3 passed (3)`.

- [ ] **Step 11: Give the three additive materials of the orbital sphere the r128 blend factors**

The orbital sphere has three additive materials and a CSS filter on its canvas. So the spec rule applies to all three (measurement M1). React created them in `legacy/src/shaders/orbital-sphere/orbitalSphereRenderer.ts` with `blending: THREE.AdditiveBlending`.

In `src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`, change the imports.

Before:

```ts
	import { AdditiveBlending, BufferAttribute, BufferGeometry, type Group, type Line } from 'three';
	import { legacyColor } from '../legacyColor.js';
```

After:

```ts
	import { BufferAttribute, BufferGeometry, type Group, type Line } from 'three';
	import { legacyColor } from '../legacyColor.js';
	import { R128_ADDITIVE_BLENDING } from '../r128Blending.js';
```

Then replace each of the three lines `blending={AdditiveBlending}` with `{...R128_ADDITIVE_BLENDING}`. The three lines are on the `<T.PointsMaterial>`, the `<T.LineBasicMaterial>` and the halo `<T.MeshBasicMaterial>`. The `<T.PointsMaterial>` keeps `depthWrite={false}` after the spread.

Before, on each of the three materials (the indentation differs):

```svelte
			blending={AdditiveBlending}
```

After:

```svelte
			{...R128_ADDITIVE_BLENDING}
```

Run: `grep -c "R128_ADDITIVE_BLENDING" src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`

Expected: `4`. That is one import and three materials.

Run: `grep -c "AdditiveBlending}" src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`

Expected: `0`.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte --svelte-version 5.61.1`

Expected: `issues: []`. Two suggestions about `start` and `stop` inside an `$effect` were there before this task. The `$effect` starts and stops the `useTask` of Threlte, which is an external system, so keep it.

- [ ] **Step 12: Write the test for the toggle mode module**

`toggleMode.ts` ports to a `.svelte.ts` module, because `createToggleMode` uses runes. The test creates it in `$effect.root`, which stands in for the component.

Create `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.test.ts`:

```ts
import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	clamp,
	createToggleMode,
	readAutomaticToggleMode,
	type ToggleMode,
	type ToggleModePreference
} from './toggleMode.svelte.js';

type MediaListener = () => void;

// A matchMedia stub for "(prefers-color-scheme: dark)" that a test can change.
function installColorScheme(dark: boolean) {
	const listeners = new Set<MediaListener>();
	const media = {
		get matches() {
			return dark;
		},
		media: '(prefers-color-scheme: dark)',
		addEventListener: vi.fn((_type: string, listener: MediaListener) => listeners.add(listener)),
		removeEventListener: vi.fn((_type: string, listener: MediaListener) => listeners.delete(listener))
	};
	vi.stubGlobal(
		'matchMedia',
		vi.fn(() => media)
	);
	return {
		media,
		listeners,
		set(next: boolean) {
			dark = next;
			listeners.forEach((listener) => listener());
		}
	};
}

// MutationObserver callbacks run as microtasks.
const nextMicrotask = () => new Promise<void>((done) => queueMicrotask(done));

function resetRoot() {
	const root = document.documentElement;
	delete root.dataset.theme;
	delete root.dataset.scheme;
	root.className = '';
}

describe('readAutomaticToggleMode', () => {
	beforeEach(resetRoot);
	afterEach(() => {
		vi.unstubAllGlobals();
		resetRoot();
	});

	test('reads data-theme first, then data-scheme', () => {
		installColorScheme(true);
		document.documentElement.dataset.scheme = 'dark';
		document.documentElement.dataset.theme = 'light';
		expect(readAutomaticToggleMode()).toBe('light');

		delete document.documentElement.dataset.theme;
		expect(readAutomaticToggleMode()).toBe('dark');
	});

	test('reads the light and dark classes of the root', () => {
		installColorScheme(true);
		document.documentElement.classList.add('light');
		expect(readAutomaticToggleMode()).toBe('light');

		document.documentElement.className = 'dark';
		expect(readAutomaticToggleMode()).toBe('dark');
	});

	test('falls back to the system color scheme', () => {
		installColorScheme(false);
		expect(readAutomaticToggleMode()).toBe('light');

		installColorScheme(true);
		expect(readAutomaticToggleMode()).toBe('dark');
	});
});

describe('createToggleMode', () => {
	let destroy: (() => void) | undefined;

	beforeEach(resetRoot);
	afterEach(() => {
		destroy?.();
		destroy = undefined;
		vi.unstubAllGlobals();
		resetRoot();
	});

	// $effect needs an owner. In a component, the component is the owner.
	function create(getPreference: () => ToggleModePreference) {
		let mode: { readonly current: ToggleMode } | undefined;
		destroy = $effect.root(() => {
			mode = createToggleMode(getPreference);
		});
		flushSync();
		return mode!;
	}

	test('returns a fixed preference and adds no listener', () => {
		const scheme = installColorScheme(true);
		const observe = vi.spyOn(MutationObserver.prototype, 'observe');

		const mode = create(() => 'light');

		expect(mode.current).toBe('light');
		expect(scheme.media.addEventListener).not.toHaveBeenCalled();
		expect(observe).not.toHaveBeenCalled();
		observe.mockRestore();
	});

	test('follows the system color scheme for "auto"', () => {
		const scheme = installColorScheme(true);
		const mode = create(() => 'auto');
		expect(mode.current).toBe('dark');

		scheme.set(false);
		flushSync();

		expect(mode.current).toBe('light');
	});

	test('follows the data-theme attribute of the root for "auto"', async () => {
		installColorScheme(true);
		const mode = create(() => 'auto');

		document.documentElement.dataset.theme = 'light';
		await nextMicrotask();
		flushSync();

		expect(mode.current).toBe('light');
	});

	test('removes the listeners when the preference leaves "auto"', () => {
		const scheme = installColorScheme(true);
		const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
		let preference = $state<ToggleModePreference>('auto');
		const mode = create(() => preference);
		expect(scheme.listeners.size).toBe(1);

		preference = 'light';
		flushSync();

		expect(mode.current).toBe('light');
		expect(scheme.listeners.size).toBe(0);
		expect(disconnect).toHaveBeenCalledTimes(1);
		disconnect.mockRestore();
	});

	test('removes the listeners when its owner is destroyed', () => {
		const scheme = installColorScheme(true);
		create(() => 'auto');
		expect(scheme.listeners.size).toBe(1);

		destroy?.();
		destroy = undefined;

		expect(scheme.listeners.size).toBe(0);
	});
});

describe('clamp', () => {
	test('keeps a value between the minimum and the maximum', () => {
		expect(clamp(-1, 0, 1)).toBe(0);
		expect(clamp(0.4, 0, 1)).toBe(0.4);
		expect(clamp(2, 0, 1)).toBe(1);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.test.ts`

Expected: FAIL with `Failed to resolve import "./toggleMode.svelte.js"`.

- [ ] **Step 13: Move the React toggle mode module**

Run: `git mv legacy/src/shaders/skeuomorphic-toggle/toggleMode.ts src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts`

This removes the React file from `legacy/`, as decision D4 says. `GlassToggle.tsx`, `ModernToggle.tsx`, `ShaderToggle.tsx` and `SkeuomorphicToggleCollection.tsx` in `legacy/` still import `./toggleMode`. Nothing builds or checks `legacy/`, so leave them.

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.test.ts`

Expected: FAIL with `Failed to resolve import "react" from "src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts"`.

- [ ] **Step 14: Port the React hook to `createToggleMode`**

Keep the React formatting of the file: two-space indents and double quotes. Do not run Prettier on it. `readAutomaticToggleMode` (React lines 6-14), the two types (lines 3-4) and `clamp` (lines 43-45) stay as they are. Only the import and the hook change.

Edit 1. React line 1 and the empty line 2 go away.

Before:

```ts
import { useEffect, useState } from "react";

export type ToggleMode = "dark" | "light";
```

After:

```ts
export type ToggleMode = "dark" | "light";
```

Edit 2. React lines 16-41, the hook `useToggleMode`, become `createToggleMode`.
- `useState` becomes `$state`, with the same first value. React read it once during the first render. The port reads it once while the component initializes.
- `enabled` becomes `$derived`. If `enabled` changes, the `$effect` runs again. Nothing else makes it run again. This matches the React dependency list `[enabled]`.
- The `$effect` body is the `useEffect` body, with `setAutomatic(...)` written as an assignment. It keeps the same `MutationObserver`, the same `matchMedia` listener, and the same first `update()` call.
- The return value becomes an object with a `current` getter, because a plain value cannot change after the call.

Before:

```ts
/* Mirrors the packaged export's automatic appearance: the site's own
   data-theme/data-scheme attribute wins, then the system preference. */
export function useToggleMode(preference: ToggleModePreference): ToggleMode {
  const enabled = preference === "auto";
  const [automatic, setAutomatic] = useState<ToggleMode>(readAutomaticToggleMode);

  useEffect(() => {
    if (!enabled || typeof document === "undefined" || typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setAutomatic(readAutomaticToggleMode());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-scheme", "data-theme"],
    });
    media.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, [enabled]);

  if (preference === "light" || preference === "dark") return preference;
  return automatic;
}
```

After:

```ts
/* Mirrors the packaged export's automatic appearance: the site's own
   data-theme/data-scheme attribute wins, then the system preference.
   Call it while a component initializes, because it creates an $effect. */
export function createToggleMode(getPreference: () => ToggleModePreference): { readonly current: ToggleMode } {
  const enabled = $derived(getPreference() === "auto");
  let automatic = $state<ToggleMode>(readAutomaticToggleMode());

  $effect(() => {
    if (!enabled || typeof document === "undefined" || typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => (automatic = readAutomaticToggleMode());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-scheme", "data-theme"],
    });
    media.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  });

  return {
    get current() {
      const preference = getPreference();
      if (preference === "light" || preference === "dark") return preference;
      return automatic;
    },
  };
}
```

The whole file is now:

```ts
export type ToggleMode = "dark" | "light";
export type ToggleModePreference = ToggleMode | "auto";

export function readAutomaticToggleMode(): ToggleMode {
  if (typeof document === "undefined" || typeof window === "undefined") return "dark";
  const root = document.documentElement;
  const declared = root.dataset.theme ?? root.dataset.scheme;
  if (declared === "light" || declared === "dark") return declared;
  if (root.classList.contains("light")) return "light";
  if (root.classList.contains("dark")) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/* Mirrors the packaged export's automatic appearance: the site's own
   data-theme/data-scheme attribute wins, then the system preference.
   Call it while a component initializes, because it creates an $effect. */
export function createToggleMode(getPreference: () => ToggleModePreference): { readonly current: ToggleMode } {
  const enabled = $derived(getPreference() === "auto");
  let automatic = $state<ToggleMode>(readAutomaticToggleMode());

  $effect(() => {
    if (!enabled || typeof document === "undefined" || typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => (automatic = readAutomaticToggleMode());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-scheme", "data-theme"],
    });
    media.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  });

  return {
    get current() {
      const preference = getPreference();
      if (preference === "light" || preference === "dark") return preference;
      return automatic;
    },
  };
}

export function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
```

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.test.ts`

Expected: `Tests  9 passed (9)`.

Run: `git add src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts && git diff --cached -M --summary | grep toggleMode`

Expected: `rename legacy/src/shaders/skeuomorphic-toggle/toggleMode.ts => src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts (70%)`.

Run: `git diff --cached -M -- legacy/src/shaders/skeuomorphic-toggle/toggleMode.ts src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts | grep -E '^[-+]([^-+]|$)' | wc -l`

Expected: `26`. That is 11 removed and 15 added lines, all inside the two edits above.

- [ ] **Step 15: Write the list of public Three.js components and the entry test**

Create `src/lib/test-utils/threeExports.ts`:

```ts
/** The public components of the ./three entry, in task order. */
export const THREE_EXPORTS = [
	// Stage 2
	'OrbitalSphereBackground',
] as const;

export type ThreeExport = (typeof THREE_EXPORTS)[number];
```

The second test group of the next file loads an entry again, with `three` and `@threlte/core` wrapped in mocks that record each load. A mock that throws does not work here. Vitest replaces its error with a generic message, and the shim reads `CustomBlending` while its module loads. So each mock calls `importOriginal()` and only records the name. The first test of the group is the control: it proves that the check sees both packages in `three.ts`.

Create `src/lib/three.test.ts`:

```ts
import { describe, expect, test, vi } from 'vitest';
import { THREE_EXPORTS } from './test-utils/threeExports.js';
import * as root from './index.js';
import * as three from './three.js';

// Components that the ./three entry must not export. Tasks 2 to 8 add their internal components.
const INTERNAL_THREE_COMPONENTS = [
	'ThreeCanvas',
	'ThreeCanvasStub',
	'ViewportFloor',
	'OrbitalSphereScene',
];

describe('three entry', () => {
	test('exports every Three.js component', () => {
		const missing = THREE_EXPORTS.filter((name) => !(name in three));
		expect(missing).toEqual([]);
	});

	test('exports no internal component', () => {
		const exported = INTERNAL_THREE_COMPONENTS.filter((name) => name in three);
		expect(exported).toEqual([]);
	});

	test('the root entry exports no Three.js component', () => {
		const exported = THREE_EXPORTS.filter((name) => name in root);
		expect(exported).toEqual([]);
	});
});

// A bundler reads every import of an entry. If the root entry imports three or @threlte/core,
// directly or through any module that it imports, an app without three fails to build.
// These tests load an entry again, with both packages wrapped in mocks that record each load.
describe('root entry imports', () => {
	async function packagesLoadedBy(entry: () => Promise<unknown>) {
		const loaded: string[] = [];
		vi.resetModules();
		vi.doMock('three', (importOriginal) => {
			loaded.push('three');
			return importOriginal();
		});
		vi.doMock('@threlte/core', (importOriginal) => {
			loaded.push('@threlte/core');
			return importOriginal();
		});
		try {
			await entry();
		} finally {
			vi.doUnmock('three');
			vi.doUnmock('@threlte/core');
			vi.resetModules();
		}
		return loaded.sort();
	}

	test('the check sees both packages in the ./three entry, so it can catch an import', async () => {
		expect(await packagesLoadedBy(() => import('./three.js'))).toEqual(['@threlte/core', 'three']);
	});

	test('the root entry imports neither three nor @threlte/core', async () => {
		expect(await packagesLoadedBy(() => import('./index.js'))).toEqual([]);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/three.test.ts`

Expected: `Tests  5 passed (5)`.

- [ ] **Step 16: Prove that the root entry check fails for a Three.js import**

Add a Three.js component to the root entry for a moment:

Run: `echo "export { default as OrbitalSphereBackground2 } from './components/OrbitalSphereBackground.svelte';" >> src/lib/index.ts && npx vitest run --project jsdom src/lib/three.test.ts`

Expected: `Tests  1 failed | 4 passed (5)`. The failed test is `the root entry imports neither three nor @threlte/core`, and the received value is `["@threlte/core", "three"]`. The root entry reaches both packages only through the component and `ThreeCanvas`, so the check follows imports transitively.

Run: `git checkout src/lib/index.ts`

Expected: `Updated 1 path from the index`.

- [ ] **Step 17: Write the shared test of the public Three.js components**

Create `src/lib/components/three.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import OrbitalSphereBackground from './OrbitalSphereBackground.svelte';

// jsdom has no WebGL, so every Three.js component gets the stub in place of ThreeCanvas.
// The path is relative to this test file and names the module that the components import.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// Every public Three.js component, with a CSS selector for the root element that it renders
// with no props. Tasks 2 to 8 add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_THREE_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][] = [
	['OrbitalSphereBackground', OrbitalSphereBackground, '.threeui-background.orbital-sphere'],
];

describe('public Three.js components', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// A raw WebGL field or a DOM controller runs on requestAnimationFrame. The fake runs a
		// frame only on step().
		frames = installFakeAnimationFrames();
		// Some components read reduced motion or the color scheme. jsdom has no matchMedia.
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
	});

	afterEach(() => {
		// unstubAllGlobals puts back the observers, the animation frames and matchMedia.
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('names each component once', () => {
		const names = PUBLIC_THREE_COMPONENTS.map(([name]) => name);
		expect(new Set(names).size).toBe(names.length);
	});

	test.each(PUBLIC_THREE_COMPONENTS)('%s mounts with no props and unmounts', (_name, Effect, rootSelector) => {
		const component = mount(Effect, { target: document.body, props: {} });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		frames.step(16);

		expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
		expect(() => unmount(component)).not.toThrow();
	});

	// An unknown variant, even an Object.prototype member, shows the default.
	// Each row's rootSelector matches the root of the default variant, so the same check applies.
	test.each(PUBLIC_THREE_COMPONENTS)(
		'%s shows its default for toString as variant',
		(_name, Effect, rootSelector) => {
			const component = mount(Effect, { target: document.body, props: { variant: 'toString' } });
			flushSync();
			frames.step(16);

			expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
```

Run: `npx vitest run --project jsdom src/lib/components/three.svelte.test.ts`

Expected: `Tests  3 passed (3)`. `OrbitalSphereBackground` has no `variant` prop, so `variant="toString"` lands on its root as an HTML attribute. The check still applies.

- [ ] **Step 18: Create the effect list of the Three.js test route**

Create `src/routes/dev/three/effects.ts`:

```ts
import type { Component } from 'svelte';
import { OrbitalSphereBackground } from '#lib/three.js';

/**
 * Every Three.js component, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const THREE_DEV_EFFECTS: Record<string, Component<any>> = {
	'orbital-sphere': OrbitalSphereBackground,
};
```

- [ ] **Step 19: Create the route loader**

Create `src/routes/dev/three/[name]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';
import { THREE_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(THREE_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(THREE_DEV_EFFECTS, params.name)) {
		error(404, `Unknown Three.js component: ${params.name}`);
	}
	return { name: params.name };
};
```

- [ ] **Step 20: Create the route page**

The page copies `src/routes/dev/dom/[name]/+page.svelte`. It loads the same React base CSS and the same font. Tasks 5, 7 and 8 render DOM markup and text, and the React previews inherit these rules from the React site. The orbital sphere has no text, and its parity number does not change with the CSS (step 26).

Create `src/routes/dev/three/[name]/+page.svelte`:

```svelte
<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { THREE_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';
	import '../../dom/react-base.css';

	let { data }: PageProps = $props();

	const Effect = $derived(THREE_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<svelte:head>
	<!-- The React site loads its body font here (legacy/index.html:60-64). -->
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
```

Run: `npx @sveltejs/mcp svelte-autofixer "src/routes/dev/three/[name]/+page.svelte" --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 21: Remove the old orbital sphere route and update the test index**

Run: `git rm src/routes/dev/orbital-sphere/+page.svelte`

Expected: `rm 'src/routes/dev/orbital-sphere/+page.svelte'`.

In `src/routes/+page.svelte`, add the import after the line `import { DOM_DEV_EFFECTS } from './dev/dom/effects.js';`:

```ts
	import { THREE_DEV_EFFECTS } from './dev/three/effects.js';
```

Delete this line. Prerender runs with `strict: true`, so a link to the deleted route fails the build:

```svelte
	<li><a href="/dev/orbital-sphere">Orbital sphere (Threlte)</a></li>
```

Add this item at the end of the list, before the closing `</ul>`:

```svelte
	<li>
		Three.js components (Threlte)
		<ul>
			{#each Object.keys(THREE_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/three/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/routes/+page.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 22: Point the orbital sphere pair at the new route**

In `tests/parity/pairs.json`, change one line of the `orbital-sphere` pair.

Before:

```json
		"port": "/dev/orbital-sphere",
```

After:

```json
		"port": "/dev/three/orbital-sphere",
```

The rest of the pair stays: `"selector": ".threeui-background.orbital-sphere"`, `"frames": 120`, `"random": 0.37` and `"tolerance": 0.05`.

- [ ] **Step 23: Add the `randomGuard` option to the parity tool**

If the two sides of a `"seeded"` pair make a different number of `Math.random` calls, the pair fails. Three.js and Threlte draw 4 random values for each object id, and the two sides create different objects. So a seeded Three.js pair always fails the guard. Its random values can still line up. The structure flow of Task 2 shows it: 30048 calls on the React side and 30068 on the port side. A constant `random` of 0.37 gives a blank structure flow image, which proves nothing. The new pair option `"randomGuard": false` keeps the pair seeded. A count difference then goes into the note and does not fail the pair. The mount guard of a seeded pair stays on.

Add these tests at the end of `tests/parity/classify.test.mjs`, and change its import line.

Before:

```js
import { classify } from './classify.mjs';
```

After:

```js
import { classify, seedGuard } from './classify.mjs';
```

Add at the end of the file:

```js
describe('seedGuard', () => {
	const seeded = { random: 'seeded' };

	test('passes a seeded pair whose random-call counts are equal', () => {
		expect(seedGuard(seeded, { reference: 333, port: 333 })).toEqual({ note: '', fail: false });
	});

	test('fails a seeded pair whose random-call counts differ', () => {
		expect(seedGuard(seeded, { reference: 30048, port: 30068 })).toEqual({
			note: 'random calls differ: result not valid',
			fail: true
		});
	});

	test('notes the difference but passes when the pair turns the guard off', () => {
		expect(seedGuard({ ...seeded, randomGuard: false }, { reference: 30048, port: 30068 })).toEqual({
			note: 'random calls differ (30048 / 30068), guard off for this pair',
			fail: false
		});
	});

	test('keeps the guard on for randomGuard: true', () => {
		expect(seedGuard({ ...seeded, randomGuard: true }, { reference: 1, port: 2 }).fail).toBe(true);
	});

	test('ignores the counts of a pair with a constant random value', () => {
		expect(seedGuard({ random: 0.37 }, { reference: 197, port: 333 })).toEqual({ note: '', fail: false });
	});
});
```

Run: `npx vitest run --project jsdom tests/parity/classify.test.mjs`

Expected: FAIL with `seedGuard is not a function`, in the 5 new tests.

Add this function at the end of `tests/parity/classify.mjs`, after `classify`, with one empty line before it:

```js
/**
 * Checks the random-call counts of a seeded pair. If the counts differ, the two sides used
 * different random values, and the image proves nothing. Three.js and Threlte call Math.random
 * for each object id, so a Three.js pair can differ in count while its values still line up.
 * Such a pair sets `randomGuard: false`. Then a count difference goes into the note only.
 * @param {{ random: number | 'seeded', randomGuard?: boolean }} pair
 * @param {{ reference: number, port: number }} randomCalls
 * @returns {{ note: string, fail: boolean }}
 */
export function seedGuard(pair, randomCalls) {
	if (pair.random !== 'seeded' || randomCalls.reference === randomCalls.port) {
		return { note: '', fail: false };
	}
	if (pair.randomGuard === false) {
		return {
			note: `random calls differ (${randomCalls.reference} / ${randomCalls.port}), guard off for this pair`,
			fail: false
		};
	}
	return { note: 'random calls differ: result not valid', fail: true };
}
```

In `tests/parity/run.mjs`, make these four changes.

Before:

```js
import { classify } from './classify.mjs';
```

After:

```js
import { classify, seedGuard } from './classify.mjs';
```

Before:

```js
	const seedNote =
		pair.random === 'seeded' && randomCalls.reference !== randomCalls.port
			? 'random calls differ: result not valid'
			: '';
```

After:

```js
	const seed = seedGuard(pair, randomCalls);
```

Before:

```js
	const note = [sizeNote, seedNote, blankNote, frameNote, mountNote, errorNote].filter(Boolean).join('; ');
```

After:

```js
	const note = [sizeNote, seed.note, blankNote, frameNote, mountNote, errorNote].filter(Boolean).join('; ');
```

Before:

```js
	const guardFail = Boolean(sizeNote || seedNote || blankNote || mountFail || errorNote);
```

After:

```js
	const guardFail = Boolean(sizeNote || seed.fail || blankNote || mountFail || errorNote);
```

Run: `npx vitest run --project jsdom tests/parity/classify.test.mjs`

Expected: `Tests  8 passed (8)`.

Run: `grep -c "seedNote" tests/parity/run.mjs`

Expected: `0`.

No pair of this task uses the option. Task 2 adds the first one, `structure-flow`.

- [ ] **Step 24: Run the tests and the type check**

Run: `npm test`

Expected: `Test Files  68 passed (68)` and `Tests  1029 passed (1029)`. Before this task the counts were 61 and 991. The 7 new files add 33 tests: 4, 2, 7, 3, 9, 5 and 3. `classify.test.mjs` adds 5 tests.

Run: `npm run check`

Expected: `0 ERRORS 0 WARNINGS`. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

- [ ] **Step 25: Build the site and the package**

Run: `npm run build`

Expected: the build ends with `All good!` from `publint`.

Run: `ls build/dev/three && test ! -e build/dev/orbital-sphere.html && echo old route gone`

Expected: `orbital-sphere.html` and then `old route gone`.

- [ ] **Step 26: Run the orbital sphere pair**

The parity tool starts both preview servers on ports 5173 and 5174. If a port is in use by another helper, wait and run again. Do not stop a server that you did not start. In a git worktree, set `PARITY_REFERENCE_DIR` to the absolute path of the React reference checkout. The default path is relative to the current folder.

Run: `node tests/parity/run.mjs orbital-sphere`

Expected: `review orbital-sphere foreground 5.52% (frame 0.38%)`. Before this task the pair gave `review` at 12.99%. Two changes give the drop. The blend shim makes the lines and halos grey, as in the reference: 9.32% without `ViewportFloor`. The floored viewport puts the point cloud on the same pixel rows as the reference: 5.52%. The rest of the difference is single points in the cloud. The two screenshots in `tests/parity/report/` show no visible difference.

- [ ] **Step 27: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the shared Threlte wrapper, the r128 blend shim and the Three.js test route

Move OrbitalSphereBackground onto ThreeCanvas and give its three additive
materials the r128 blend factors. Floor the WebGL viewport as r128 did.
Port toggleMode to a runes module. Add the randomGuard pair option.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: DotMatrixBackground, EmeraldHorizonBackground, and the internal StructureFlowBackground

This task ports two public exports and one internal component. All three are small r128 scenes, so they become declarative Threlte trees (decision D3).

| Component | React source | Public | Port file | Dev effect key | Root selector with no props |
| --- | --- | --- | --- | --- | --- |
| `DotMatrixBackground` | `dot-matrix/DotMatrixBackground.tsx` (19 lines), `dotMatrixShaders.ts` (34 lines) | yes | `src/lib/components/DotMatrixBackground.svelte` | `dot-matrix` | `.threeui-background.dot-matrix` |
| `EmeraldHorizonBackground` | `emerald-horizon/EmeraldHorizonBackground.tsx` (21 lines), `emeraldHorizonShaders.ts` (42 lines) | yes | `src/lib/components/EmeraldHorizonBackground.svelte` | `emerald-horizon` | `.threeui-background.emerald-horizon` |
| `StructureFlowBackground` | `structure-flow/StructureFlowBackground.tsx` (20 lines), `structureFlowRenderer.ts` (46 lines) | no | `src/lib/scenes/structure-flow/StructureFlowBackground.svelte` | `structure-flow-background` | `.threeui-background.structure-flow` |

Read these rulings before you start.

1. The React folders are `legacy/src/shaders/dot-matrix/`, `emerald-horizon/` and `structure-flow/`. `community.css` has only the shared `.threeui-background` rules for these components. They already live in `src/lib/styles/background.css`. The rule `.threeui-background > canvas` cannot match in the port, because the canvas sits inside the `ThreeCanvas` wrapper. `ThreeCanvas` sizes its own canvas. No CSS moves in this task, and no `<style>` block is needed.
2. Each component keeps the React DOM, with one more level. React rendered `div.threeui-background > canvas`. The port renders `div.threeui-background > div (ThreeCanvas wrapper) > div (Threlte) > canvas`. The CSS `filter` of React sat on the canvas. The port puts it on the wrapper, through the `style` prop of `ThreeCanvas`. The stage 2 results show that this gives the same pixels.
3. r128 recipe (decision D7). `ThreeCanvas` uses `LinearSRGBColorSpace` and `NoToneMapping` by default. The only hex color in these scenes is `0xffffff` in the structure flow, and it goes through `legacyColor`. The two shader scenes write their colors in GLSL, so they need no conversion. `ShaderMaterial` in r187 does not add a color space conversion, so GLSL output reaches the canvas as written.
4. Additive blending (decision D7). Only the structure flow has an additive material. It has no CSS `filter`, but its host has `opacity: 0.8` and a `mask-image`. Step 20 runs its parity pair with `R128_ADDITIVE_BLENDING` and without it. The integration run gave 0.01% both ways. That is a tie, so the port follows the spec rule and uses plain `AdditiveBlending`. This is not a deviation.
5. The structure flow draws 15000 points with `Math.random`. The port keeps every call of React in the same order (`model.ts`). A minifier removes the unused second call of each point (`Math.random(); // The canonical renderer sampled v...`). Step 20 shows that both the React build and the port build lose it. Unit tests run without a bundler, so they see all 3 calls per point.
6. Rotation and resize (decision D8). The React resize handler of the structure flow calls `render()`, and `render()` adds to the rotation. React calls the handler twice at mount, once by hand and once for the first `ResizeObserver` report. It calls it once more for each later size change. The dry run counted 2 extra `render()` calls before the first stepped frame on the React side. It counted 2 extra advances on the port side, so both sides have 122 advances after `step(120)`. The port does this in one `$effect` on the measured width and height. The dot matrix and the emerald horizon do not render in their resize handlers, so they need no such step.
7. Time (decision D8). React computed `(now - startedAt) * 0.001 * speed` with the `requestAnimationFrame` timestamp `now`. Threlte tasks get no timestamp, so the port calls `performance.now()` in the task. `frame-clock.js` returns the same value from `performance.now()` and as the `requestAnimationFrame` argument. The scene reads `performance.now()` once for `startedAt`. React did the same once, in its effect.
8. Resolution. The shaders read `gl_FragCoord.xy / uResolution.xy`. React passed the fractional box size from `getBoundingClientRect()`. The Threlte `size` store gives the same fractional values, because it also reads `getBoundingClientRect()`. The scene sets `uResolution` from the `size` store in each task. The canvas buffer is 1102 by 619 on both sides. The box is 1102 by 619.875. Measurement M2 of the brief shows this, so the grid matches.
9. Cameras. React made the two shader cameras with fixed bounds and never resized them. The port gives `manual` to both `T.OrthographicCamera` elements, so Threlte does not change their bounds. The vertex shaders ignore the camera. The structure flow camera is a perspective camera, and Threlte keeps its aspect equal to the size, as React did in `resize()`.
10. Pointer. React listened to `pointermove` on the dot matrix canvas. The port listens on `renderer.domElement`, which is the same canvas. The mapping from pointer to target moves into the pure function `pointerToTarget`, so a unit test can check it. The parity tool cannot move a pointer, so only this test covers the pointer state.
11. Defaults. React declared `DOT_MATRIX_DEFAULTS` and `EMERALD_HORIZON_DEFAULTS` with `as const`. The port types them as `DotMatrixOptions` and `EmeraldHorizonOptions`, as plan 3a to 3d did for the orbital sphere. The values do not change. The structure flow keeps its React type `StructureFlowOptions`.
12. Files that move. The two shader modules move with `git mv` and stay at a 100% rename. `structureFlowRenderer.ts` does not move. Its logic goes into `model.ts` and the scene, and the file stays in `legacy/` with the React wrappers, as plan 3c left them. `three128.d.ts` stays too.
13. Pairs. `dot-matrix` and `emerald-horizon` each get one pair with the constant random value 0.37. They draw no random numbers, but three.js draws random numbers for object ids. That makes the count of calls differ (48 on the React side, 68 on the port side). A `"seeded"` pair will fail the seed guard on that count alone. The structure flow gets the pair `structure-flow`, seeded, with `"randomGuard": false` of Task 1. Its catalog route also belongs to the collection of Task 8. Step 20 measures the shim and the rotation count with this pair.

**Files:**
- Create: `src/lib/scenes/dot-matrix/options.ts`, `src/lib/scenes/dot-matrix/model.ts`, `src/lib/scenes/dot-matrix/DotMatrixScene.svelte`, `src/lib/components/DotMatrixBackground.svelte`
- Create: `src/lib/scenes/emerald-horizon/options.ts`, `src/lib/scenes/emerald-horizon/EmeraldHorizonScene.svelte`, `src/lib/components/EmeraldHorizonBackground.svelte`
- Create: `src/lib/scenes/structure-flow/options.ts`, `src/lib/scenes/structure-flow/model.ts`, `src/lib/scenes/structure-flow/StructureFlowScene.svelte`, `src/lib/scenes/structure-flow/StructureFlowBackground.svelte`
- Move (`git mv`): `legacy/src/shaders/dot-matrix/dotMatrixShaders.ts` to `src/lib/scenes/dot-matrix/dotMatrixShaders.ts`, and `legacy/src/shaders/emerald-horizon/emeraldHorizonShaders.ts` to `src/lib/scenes/emerald-horizon/emeraldHorizonShaders.ts`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/three.test.ts`, `src/lib/components/three.svelte.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/scenes/structure-flow/model.test.ts`, `src/lib/scenes/dot-matrix/model.test.ts`, `src/lib/components/three-backgrounds.svelte.test.ts`

**Interfaces:**
- Consumes (from Task 1, never redefined here):
  - `src/lib/scenes/ThreeCanvas.svelte`: props `colorSpace`, `toneMapping`, `dpr`, `createRenderer`, `class`, `style` and `children: Snippet<[{ paused: boolean }]>`.
  - `src/lib/scenes/legacyColor.ts` (stage 2): `legacyColor(hex: number): Color`.
  - `src/lib/test-utils/ThreeCanvasStub.svelte`: the stub for `vi.mock`.
  - `THREE_DEV_EFFECTS` in `src/routes/dev/three/effects.ts`, and the route `/dev/three/[name]`.
  - `PUBLIC_THREE_COMPONENTS` in `src/lib/components/three.svelte.test.ts`.
  - `THREE_EXPORTS` in `src/lib/test-utils/threeExports.ts`, and `src/lib/three.test.ts`.
  - `splitProps` from `src/lib/attachments/splitProps.ts`, and `src/lib/styles/background.css`.
- Produces:
  - `src/lib/components/DotMatrixBackground.svelte` and `EmeraldHorizonBackground.svelte`: public. The root `<div>` has the classes `threeui-background <scene> <class>`.
  - `src/lib/scenes/dot-matrix/options.ts`: `DotMatrixOptions`, `DOT_MATRIX_DEFAULTS`, `DotMatrixBackgroundProps`.
  - `src/lib/scenes/emerald-horizon/options.ts`: `EmeraldHorizonOptions`, `EMERALD_HORIZON_DEFAULTS`, `EmeraldHorizonBackgroundProps`.
  - `src/lib/scenes/structure-flow/options.ts`: `StructureFlowOptions`, `STRUCTURE_FLOW_DEFAULTS`, `StructureFlowBackgroundProps`. Task 8 imports these.
  - `src/lib/scenes/structure-flow/StructureFlowBackground.svelte`: internal. Task 8 imports it into `collection.ts`.
  - `src/lib/three.ts`: `DotMatrixBackground`, `EmeraldHorizonBackground`, and the types `DotMatrixBackgroundProps`, `DotMatrixOptions`, `EmeraldHorizonBackgroundProps`, `EmeraldHorizonOptions`.
  - Dev effect keys `dot-matrix`, `emerald-horizon`, `structure-flow-background`.
  - Parity pairs `dot-matrix`, `emerald-horizon` and `structure-flow`.

- [ ] **Step 1: Check that Task 1 is in place and the React sources are unchanged**

The line numbers in this task come from commit `b287380`.

```bash
git diff --quiet b287380 -- legacy/src/shaders/dot-matrix legacy/src/shaders/emerald-horizon legacy/src/shaders/structure-flow && echo unchanged
ls src/lib/scenes/ThreeCanvas.svelte src/lib/scenes/r128Blending.ts src/lib/scenes/legacyColor.ts src/lib/test-utils/ThreeCanvasStub.svelte src/lib/test-utils/threeExports.ts src/lib/three.test.ts src/lib/components/three.svelte.test.ts src/routes/dev/three/effects.ts 'src/routes/dev/three/[name]/+page.svelte'
```

Expected output: `unchanged`, then the eight paths. If a path is missing, stop. Task 1 is not merged into this branch.

- [ ] **Step 2: Move the two shader modules**

```bash
mkdir -p src/lib/scenes/dot-matrix src/lib/scenes/emerald-horizon src/lib/scenes/structure-flow
git mv legacy/src/shaders/dot-matrix/dotMatrixShaders.ts src/lib/scenes/dot-matrix/dotMatrixShaders.ts
git mv legacy/src/shaders/emerald-horizon/emeraldHorizonShaders.ts src/lib/scenes/emerald-horizon/emeraldHorizonShaders.ts
git diff --cached -M --stat
```

Expected output: two lines that end with `| 0`, for example `.../src/shaders => src/lib/scenes}/dot-matrix/dotMatrixShaders.ts | 0`. A change count of 0 proves a 100% rename. The shaders are plain GLSL strings, and r187 `ShaderMaterial` accepts `gl_FragColor` and `varying`, so they need no edit.

- [ ] **Step 3: Write the structure flow model test (it must fail)**

Create `src/lib/scenes/structure-flow/model.test.ts`:

```ts
import { afterEach, describe, expect, test, vi } from 'vitest';
import {
	buildStructureFlowPositions,
	STRUCTURE_FLOW_COUNT,
	STRUCTURE_FLOW_RADIUS,
	structureFlowMask
} from './model.js';

afterEach(() => {
	vi.restoreAllMocks();
});

describe('buildStructureFlowPositions', () => {
	test('draws 3 random numbers for each point, and skips the second one', () => {
		// u, the unused v, then the value for phi: structureFlowRenderer.ts:18-21.
		const draws = [0.25, 0.99, 0.5, 0.75, 0.01, 0];
		const random = vi.spyOn(Math, 'random');
		draws.forEach((value) => random.mockReturnValueOnce(value));

		const positions = buildStructureFlowPositions(2, 25);

		expect(random).toHaveBeenCalledTimes(6);
		const point = (u: number, phiDraw: number) => {
			const theta = u * 2 * Math.PI;
			const phi = Math.acos(phiDraw * 0.8 + 0.2);
			return [
				25 * Math.sin(phi) * Math.cos(theta),
				25 * Math.cos(phi) - 20,
				25 * Math.sin(phi) * Math.sin(theta)
			];
		};
		const expected = [...point(0.25, 0.5), ...point(0.75, 0)];
		expect(positions).toHaveLength(6);
		expected.forEach((value, index) => expect(positions[index]).toBeCloseTo(value, 4));
	});

	test('puts every point of the default cloud on the upper dome', () => {
		const positions = buildStructureFlowPositions();
		expect(positions).toHaveLength(STRUCTURE_FLOW_COUNT * 3);
		for (let index = 0; index < positions.length; index += 3) {
			const x = positions[index];
			const y = positions[index + 1] + 20;
			const z = positions[index + 2];
			expect(Math.hypot(x, y, z)).toBeCloseTo(STRUCTURE_FLOW_RADIUS, 3);
			// phi stays in [0, acos(0.2)], so y is at least radius * 0.2.
			expect(y).toBeGreaterThanOrEqual(STRUCTURE_FLOW_RADIUS * 0.2 - 1e-3);
		}
	});
});

describe('structureFlowMask', () => {
	test('writes the React gradient for the defaults', () => {
		expect(structureFlowMask(0.2, 0.5)).toBe(
			'linear-gradient(to bottom, transparent 20%, black 50%, black 100%)'
		);
	});

	test('multiplies by 100 without rounding, as React did', () => {
		expect(structureFlowMask(0.45, 0.8)).toBe(
			`linear-gradient(to bottom, transparent ${0.45 * 100}%, black ${0.8 * 100}%, black 100%)`
		);
	});
});
```

```bash
npx vitest run src/lib/scenes/structure-flow/model.test.ts
```

Expected output: the file fails with `Failed to resolve import "./model.js"`.

- [ ] **Step 4: Write the structure flow model**

Create `src/lib/scenes/structure-flow/model.ts`. It ports `structureFlowRenderer.ts:14-25` and `StructureFlowBackground.tsx:18`.

```ts
// structureFlowRenderer.ts:14-25. Pure: the only outside input is Math.random.
export const STRUCTURE_FLOW_COUNT = 15000;
export const STRUCTURE_FLOW_RADIUS = 25;

/** Returns the point positions. It calls Math.random 3 times for each point, in the React order. */
export function buildStructureFlowPositions(
	count = STRUCTURE_FLOW_COUNT,
	radius = STRUCTURE_FLOW_RADIUS
): Float32Array {
	const positions = new Float32Array(count * 3);
	for (let index = 0; index < count; index += 1) {
		const u = Math.random();
		Math.random(); // The canonical renderer sampled v even though it did not use it.
		const theta = u * 2 * Math.PI;
		const phi = Math.acos(Math.random() * 0.8 + 0.2);
		positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
		positions[index * 3 + 1] = radius * Math.cos(phi) - 20;
		positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
	}
	return positions;
}

/** StructureFlowBackground.tsx:18. The CSS mask that fades the dome in from the top. */
export function structureFlowMask(maskStart: number, maskSolid: number): string {
	return `linear-gradient(to bottom, transparent ${maskStart * 100}%, black ${maskSolid * 100}%, black 100%)`;
}
```

```bash
npx vitest run src/lib/scenes/structure-flow/model.test.ts
```

Expected output: 1 file and 4 tests passed.

- [ ] **Step 5: Write the dot matrix model test (it must fail)**

Create `src/lib/scenes/dot-matrix/model.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { pointerToTarget } from './model.js';

const bounds = { left: 100, top: 50, width: 400, height: 200 };

describe('pointerToTarget', () => {
	test('gives 0 at the center', () => {
		expect(pointerToTarget(300, 150, bounds)).toEqual({ x: 0, y: -0 });
	});

	test('gives -1 and 1 at the left and right edges, and flips the y axis', () => {
		expect(pointerToTarget(100, 50, bounds)).toEqual({ x: -1, y: 1 });
		expect(pointerToTarget(500, 250, bounds)).toEqual({ x: 1, y: -1 });
	});

	test('reads a box with no size as 1 pixel, so it never divides by zero', () => {
		const empty = { left: 0, top: 0, width: 0, height: 0 };
		expect(pointerToTarget(1, 1, empty)).toEqual({ x: 1, y: -1 });
	});
});
```

```bash
npx vitest run src/lib/scenes/dot-matrix/model.test.ts
```

Expected output: the file fails with `Failed to resolve import "./model.js"`.

- [ ] **Step 6: Write the dot matrix model**

Create `src/lib/scenes/dot-matrix/model.ts`. It ports `DotMatrixBackground.tsx:13`.

```ts
export type PointerBounds = { left: number; top: number; width: number; height: number };

/**
 * DotMatrixBackground.tsx:13. Maps a pointer position to the range -1 to 1 on both axes.
 * The y axis points up, as in the shader. A box with no size counts as 1 pixel.
 */
export function pointerToTarget(
	clientX: number,
	clientY: number,
	bounds: PointerBounds
): { x: number; y: number } {
	return {
		x: ((clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
		y: -(((clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1)
	};
}
```

```bash
npx vitest run src/lib/scenes/dot-matrix/model.test.ts
```

Expected output: 1 file and 3 tests passed.

- [ ] **Step 7: Write the three options modules**

Create `src/lib/scenes/dot-matrix/options.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

// DotMatrixBackground.tsx:4-5. The React `as const` becomes a typed object, as in the orbital sphere.
export type DotMatrixOptions = {
	speed: number;
	gridScale: number;
	mouseAmount: number;
	pulseSpeed: number;
	radius: number;
	opacity: number;
	hue: number;
};

export const DOT_MATRIX_DEFAULTS: DotMatrixOptions = {
	speed: 1,
	gridScale: 60,
	mouseAmount: 0.04,
	pulseSpeed: 0.4,
	radius: 0.15,
	opacity: 0.35,
	hue: 0
};

/** The React props, with `class` for `className` and the root attributes. */
export type DotMatrixBackgroundProps = Partial<DotMatrixOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof DotMatrixOptions>;
```

Create `src/lib/scenes/emerald-horizon/options.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

// EmeraldHorizonBackground.tsx:5-6. The React `as const` becomes a typed object, as in the orbital sphere.
export type EmeraldHorizonOptions = {
	speed: number;
	waveScale: number;
	variation: number;
	glow: number;
	vignette: number;
	hue: number;
};

export const EMERALD_HORIZON_DEFAULTS: EmeraldHorizonOptions = {
	speed: 1,
	waveScale: 1,
	variation: 1,
	glow: 1,
	vignette: 1,
	hue: 0
};

/** The React props, with `class` for `className` and the root attributes. */
export type EmeraldHorizonBackgroundProps = Partial<EmeraldHorizonOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof EmeraldHorizonOptions>;
```

Create `src/lib/scenes/structure-flow/options.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

// structureFlowRenderer.ts:3-4. StructureFlowBackground.tsx:4 gives the props type.
export type StructureFlowOptions = {
	speed: number;
	pointSize: number;
	opacity: number;
	maskStart: number;
	maskSolid: number;
};

export const STRUCTURE_FLOW_DEFAULTS: StructureFlowOptions = {
	speed: 1,
	pointSize: 0.08,
	opacity: 0.4,
	maskStart: 0.2,
	maskSolid: 0.5
};

/** The React props, with `class` for `className` and the root attributes. */
export type StructureFlowBackgroundProps = Partial<StructureFlowOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof StructureFlowOptions>;
```

- [ ] **Step 8: Write the component test and the shared rows (they must fail)**

Create `src/lib/components/three-backgrounds.svelte.test.ts`. It uses the `vi.mock` call of Task 1 that replaces `ThreeCanvas` with the stub. The style text goes through the browser (jsdom here), so the test checks the parts that React set, not the raw string.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import StructureFlowBackground from '../scenes/structure-flow/StructureFlowBackground.svelte';
import DotMatrixBackground from './DotMatrixBackground.svelte';
import EmeraldHorizonBackground from './EmeraldHorizonBackground.svelte';

// jsdom has no WebGL. The stub stands in for the Threlte canvas wrapper.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

function render(component: typeof DotMatrixBackground, props: Record<string, unknown> = {}) {
	const instance = mount(component, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLElement>(':scope > div')!;
	return { root, canvas: root.querySelector<HTMLElement>('[data-three-canvas]'), instance };
}

describe('the small background scenes', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each([
		['DotMatrixBackground', DotMatrixBackground, 'dot-matrix'],
		['EmeraldHorizonBackground', EmeraldHorizonBackground, 'emerald-horizon']
	] as const)('%s has the React root classes and one hue filter on the canvas', (_name, Effect, scene) => {
		const { root, canvas, instance } = render(Effect, { class: 'extra' });
		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', scene, 'extra'])
		);
		expect(root.getAttribute('style')).toBeNull();
		expect(canvas?.style.filter).toBe('hue-rotate(0deg)');
		expect(() => unmount(instance)).not.toThrow();
	});

	test.each([
		['DotMatrixBackground', DotMatrixBackground],
		['EmeraldHorizonBackground', EmeraldHorizonBackground]
	] as const)('%s turns the hue option into the canvas filter, not into an attribute', (_name, Effect) => {
		const { root, canvas } = render(Effect, { hue: 120, speed: 2, id: 'bg' });
		expect(canvas?.style.filter).toBe('hue-rotate(120deg)');
		// An option never reaches the root. An attribute that is not an option does.
		expect(root.hasAttribute('hue')).toBe(false);
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.id).toBe('bg');
	});

	test('StructureFlowBackground has the React root, opacity, mask and an unfiltered canvas', () => {
		const { root, canvas, instance } = render(StructureFlowBackground);
		expect(root.className).toContain('threeui-background');
		expect(root.classList.contains('structure-flow')).toBe(true);
		// The browser and jsdom normalize the style text. So check the parts that React set.
		expect(root.style.opacity).toBe('0.8');
		expect(root.getAttribute('style')).toContain('transparent 20%, black 50%, black 100%');
		// React put no filter on this canvas.
		expect(canvas?.hasAttribute('style')).toBe(false);
		expect(() => unmount(instance)).not.toThrow();
	});

	test('StructureFlowBackground writes the mask options into the mask and keeps a user style first', () => {
		const { root } = render(StructureFlowBackground, {
			maskStart: 0.1,
			maskSolid: 0.6,
			style: 'color: red',
			speed: 2
		});
		expect(root.getAttribute('style')).toMatch(/^color: red; opacity: 0\.8;/);
		expect(root.getAttribute('style')).toContain('transparent 10%, black 60%, black 100%');
		expect(root.hasAttribute('speed')).toBe(false);
	});

	test('an undefined option keeps its default', () => {
		const { root } = render(StructureFlowBackground, { maskStart: undefined });
		expect(root.getAttribute('style')).toContain('transparent 20%, black 50%');
	});
});
```

Now add the shared rows. In `src/lib/components/three.svelte.test.ts`, add these two lines after the last component import:

```ts
import DotMatrixBackground from './DotMatrixBackground.svelte';
import EmeraldHorizonBackground from './EmeraldHorizonBackground.svelte';
```

Add these two rows at the end of the `PUBLIC_THREE_COMPONENTS` array. If the last row has no trailing comma, add one first.

```ts
	['DotMatrixBackground', DotMatrixBackground, '.threeui-background.dot-matrix'],
	['EmeraldHorizonBackground', EmeraldHorizonBackground, '.threeui-background.emerald-horizon'],
```

In `src/lib/test-utils/threeExports.ts`, add these lines at the end of the `THREE_EXPORTS` array, after the lines of Task 1. Keep the trailing commas.

```ts
	// Task 2
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
```

In `src/lib/three.test.ts`, find the test "exports no internal component". Add the string `'StructureFlowBackground'` to its list of internal names. If Task 1 named the test differently, find it with `grep -n "internal" src/lib/three.test.ts`.

```bash
npx vitest run src/lib/components/three-backgrounds.svelte.test.ts src/lib/components/three.svelte.test.ts src/lib/three.test.ts
```

Expected output: the three files fail. The first two fail with `Failed to resolve import "./DotMatrixBackground.svelte"`. `three.test.ts` fails with `DotMatrixBackground` and `EmeraldHorizonBackground` in its list of missing exports.

- [ ] **Step 9: Write DotMatrixScene.svelte**

Create `src/lib/scenes/dot-matrix/DotMatrixScene.svelte`. It ports `DotMatrixBackground.tsx:8-17`.

```svelte
<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { Vector2 } from 'three';
	import { CORE_UPLINK_FRAGMENT_SHADER, CORE_UPLINK_VERTEX_SHADER } from './dotMatrixShaders.js';
	import { pointerToTarget } from './model.js';
	import type { DotMatrixOptions } from './options.js';

	let { options, paused }: { options: DotMatrixOptions; paused: boolean } = $props();

	const { size, renderer } = useThrelte();

	// DotMatrixBackground.tsx:10 and 12. The React code started its clock when the effect ran.
	const startedAt = performance.now();
	const mouse = new Vector2();
	const target = new Vector2();
	const uniforms = {
		uTime: { value: 0 },
		uResolution: { value: new Vector2() },
		uMouse: { value: mouse },
		uGridScale: { value: 60 },
		uMouseAmount: { value: 0.04 },
		uPulseSpeed: { value: 0.4 },
		uRadius: { value: 0.15 },
		uOpacity: { value: 0.35 }
	};

	// DotMatrixBackground.tsx:13 and 16. React listened on its own canvas.
	$effect(() => {
		const canvas = renderer.domElement;
		const pointer = (event: PointerEvent) => {
			const next = pointerToTarget(event.clientX, event.clientY, canvas.getBoundingClientRect());
			target.x = next.x;
			target.y = next.y;
		};
		canvas.addEventListener('pointermove', pointer, { passive: true });
		return () => canvas.removeEventListener('pointermove', pointer);
	});

	// DotMatrixBackground.tsx:14-15. React drew once per frame, and the visible check stopped the loop.
	// Threlte sets the size and draws, so the task only sets the uniforms.
	useTask(
		() => {
			mouse.lerp(target, 0.05);
			uniforms.uResolution.value.set($size.width, $size.height);
			uniforms.uTime.value = (performance.now() - startedAt) * 0.001 * options.speed;
			uniforms.uGridScale.value = options.gridScale;
			uniforms.uMouseAmount.value = options.mouseAmount;
			uniforms.uPulseSpeed.value = options.pulseSpeed;
			uniforms.uRadius.value = options.radius;
			uniforms.uOpacity.value = options.opacity;
		},
		{ running: () => !paused }
	);
</script>

<T.OrthographicCamera makeDefault manual args={[-1, 1, 1, -1, 0.1, 10]} position.z={1} />

<T.Mesh>
	<T.PlaneGeometry args={[2, 2]} />
	<T.ShaderMaterial
		args={[
			{
				uniforms,
				vertexShader: CORE_UPLINK_VERTEX_SHADER,
				fragmentShader: CORE_UPLINK_FRAGMENT_SHADER,
				transparent: true,
				depthWrite: false
			}
		]}
	/>
</T.Mesh>
```

Each change from React, with the reason:

| React | Port | Reason |
| --- | --- | --- |
| `new THREE.WebGLRenderer(...)`, `setPixelRatio(Math.min(devicePixelRatio, 2))` (lines 9) | `ThreeCanvas` with `dpr` `[1, 2]` | Threlte owns the renderer. |
| `new THREE.Scene()`, `scene.add(new THREE.Mesh(...))` (line 9, 11) | `<T.Mesh>` | Declarative tree. |
| `OrthographicCamera(-1, 1, 1, -1, 0.1, 10)`, `camera.position.z = 1` (line 9) | `<T.OrthographicCamera makeDefault manual ...>` | `manual` stops Threlte from resizing the bounds. |
| `resize()` with `setSize` and `uResolution.set` (line 14) | Threlte `setSize`, and `uResolution.set` in the task | The `size` store has the same fractional values. |
| `render(now)` with `(now - startedAt)` (line 15) | `performance.now()` in the task | See ruling 7. |
| `requestAnimationFrame` loop and `IntersectionObserver` (line 16) | `useTask` with `running`, and `ThreeCanvas` | If the scene is off screen, `ThreeCanvas` pauses it. |
| `geometry.dispose()`, `material.dispose()`, `renderer.dispose()` (line 17) | none | Threlte disposes what it creates. |

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/scenes/dot-matrix/DotMatrixScene.svelte --svelte-version 5.61.1
```

Expected output: `issues: []`. The tool adds 4 suggestions about a function call inside `$effect`. The first names the `pointerToTarget` call. The effect connects a DOM listener, which is an external system, so ignore them.

- [ ] **Step 10: Write DotMatrixBackground.svelte**

Create `src/lib/components/DotMatrixBackground.svelte`. It ports `DotMatrixBackground.tsx:6-7` and `18`.

```svelte
<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import {
		DOT_MATRIX_DEFAULTS,
		type DotMatrixBackgroundProps
	} from '../scenes/dot-matrix/options.js';
	import DotMatrixScene from '../scenes/dot-matrix/DotMatrixScene.svelte';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	let { class: className, ...rest }: DotMatrixBackgroundProps = $props();

	const split = $derived(splitProps(rest, DOT_MATRIX_DEFAULTS));
	const options = $derived({ ...DOT_MATRIX_DEFAULTS, ...split.options });
</script>

<!-- DotMatrixBackground.tsx:18 -->
<div {...split.attrs} class={['threeui-background', 'dot-matrix', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<DotMatrixScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
```

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/DotMatrixBackground.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []`.

- [ ] **Step 11: Write EmeraldHorizonScene.svelte and EmeraldHorizonBackground.svelte**

Create `src/lib/scenes/emerald-horizon/EmeraldHorizonScene.svelte`. It ports `EmeraldHorizonBackground.tsx:9-19`. The changes from React are the same as in Step 9, with these differences: the camera is `OrthographicCamera(-1, 1, 1, -1, 0, 1)` at the origin, the material also has `depthTest: false`, and the resolution starts as `Vector2(1, 1)`.

```svelte
<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { Vector2 } from 'three';
	import { LUMINA_FRAGMENT_SHADER, LUMINA_VERTEX_SHADER } from './emeraldHorizonShaders.js';
	import type { EmeraldHorizonOptions } from './options.js';

	let { options, paused }: { options: EmeraldHorizonOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	// EmeraldHorizonBackground.tsx:12 and 14. The React code started its clock when the effect ran.
	const start = performance.now();
	const uniforms = {
		u_time: { value: 0 },
		u_resolution: { value: new Vector2(1, 1) },
		u_wave_scale: { value: 1 },
		u_variation: { value: 1 },
		u_glow: { value: 1 },
		u_vignette: { value: 1 }
	};

	// EmeraldHorizonBackground.tsx:15-16. React drew once per frame, and the visible check stopped the loop.
	// Threlte sets the size and draws, so the task only sets the uniforms.
	useTask(
		() => {
			uniforms.u_resolution.value.set($size.width, $size.height);
			uniforms.u_time.value = (performance.now() - start) * 0.001 * options.speed;
			uniforms.u_wave_scale.value = options.waveScale;
			uniforms.u_variation.value = options.variation;
			uniforms.u_glow.value = options.glow;
			uniforms.u_vignette.value = options.vignette;
		},
		{ running: () => !paused }
	);
</script>

<T.OrthographicCamera makeDefault manual args={[-1, 1, 1, -1, 0, 1]} />

<T.Mesh>
	<T.PlaneGeometry args={[2, 2]} />
	<T.ShaderMaterial
		args={[
			{
				vertexShader: LUMINA_VERTEX_SHADER,
				fragmentShader: LUMINA_FRAGMENT_SHADER,
				uniforms,
				depthWrite: false,
				depthTest: false
			}
		]}
	/>
</T.Mesh>
```

Create `src/lib/components/EmeraldHorizonBackground.svelte`. It ports `EmeraldHorizonBackground.tsx:7-8` and `20`.

```svelte
<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import EmeraldHorizonScene from '../scenes/emerald-horizon/EmeraldHorizonScene.svelte';
	import {
		EMERALD_HORIZON_DEFAULTS,
		type EmeraldHorizonBackgroundProps
	} from '../scenes/emerald-horizon/options.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	let { class: className, ...rest }: EmeraldHorizonBackgroundProps = $props();

	const split = $derived(splitProps(rest, EMERALD_HORIZON_DEFAULTS));
	const options = $derived({ ...EMERALD_HORIZON_DEFAULTS, ...split.options });
</script>

<!-- EmeraldHorizonBackground.tsx:20 -->
<div {...split.attrs} class={['threeui-background', 'emerald-horizon', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<EmeraldHorizonScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
```

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/scenes/emerald-horizon/EmeraldHorizonScene.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/EmeraldHorizonBackground.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []` for both.

- [ ] **Step 12: Write StructureFlowScene.svelte and StructureFlowBackground.svelte**

Create `src/lib/scenes/structure-flow/StructureFlowScene.svelte`. It ports `structureFlowRenderer.ts:7-45` and `StructureFlowBackground.tsx:8-16`.

```svelte
<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { untrack } from 'svelte';
	import { AdditiveBlending, BufferAttribute, BufferGeometry, type Object3D } from 'three';
	import { legacyColor } from '../legacyColor.js';
	import { buildStructureFlowPositions } from './model.js';
	import type { StructureFlowOptions } from './options.js';

	let { options, paused }: { options: StructureFlowOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	// structureFlowRenderer.ts:13 and 26.
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(buildStructureFlowPositions(), 3));

	// Plain variable: the frame task moves the object. No reactivity needed.
	let points: Object3D | undefined;

	// structureFlowRenderer.ts:38-39. React moved the rotation in render(), so each call advanced it.
	function advance() {
		if (!points) return;
		points.rotation.y += 0.0008 * options.speed;
		points.rotation.z += 0.0002 * options.speed;
	}

	// StructureFlowBackground.tsx:11 and 14. The React resize handler called render(), so each resize advanced
	// the rotation too. React called it twice at mount: once by hand and once for the first
	// ResizeObserver report. It called it once more for each later size change.
	const width = $derived($size.width);
	const height = $derived($size.height);
	let mounted = false;
	$effect(() => {
		void [width, height];
		untrack(() => {
			advance();
			if (!mounted) advance();
			mounted = true;
		});
	});

	// StructureFlowBackground.tsx:12. React drew once per frame, and the visible check stopped the loop.
	useTask(advance, { running: () => !paused });
</script>

<T.PerspectiveCamera makeDefault fov={60} near={0.1} far={1000} position.y={5} position.z={30} />

<T.Points
	{geometry}
	oncreate={(ref) => {
		points = ref;
	}}
>
	<T.PointsMaterial
		size={options.pointSize}
		color={legacyColor(0xffffff)}
		transparent
		opacity={options.opacity}
		blending={AdditiveBlending}
		depthWrite={false}
	/>
</T.Points>
```

Each change from React, with the reason:

| React | Port | Reason |
| --- | --- | --- |
| `material.size = options.pointSize` and `material.opacity = options.opacity` in `render()` (lines 40-41) | `size={...}` and `opacity={...}` props | If a prop changes, Threlte updates the material. |
| `color: 0xffffff` (line 27) | `legacyColor(0xffffff)` | Decision D7. White is the same in both color spaces. |
| `blending: THREE.AdditiveBlending` (line 27) | `AdditiveBlending`, no shim | Ruling 4 and Step 20. |
| `camera.aspect = width / Math.max(1, height)` in `resize()` (line 32) | none | Threlte sets the aspect of the default camera from the fractional size. |
| `renderer.setSize(width, height, false)` (line 34) | none | Threlte sets the size. |
| `render()` call inside `resize()` (`StructureFlowBackground.tsx:11`) | the `$effect` on `width` and `height` | Ruling 6. |

Create `src/lib/scenes/structure-flow/StructureFlowBackground.svelte`. It ports `StructureFlowBackground.tsx:5-7` and `17-19`. React gave no `style` prop. The port takes one, puts it first, and lets the opacity and the mask win.

```svelte
<script lang="ts">
	import { splitProps } from '../../attachments/splitProps.js';
	import ThreeCanvas from '../ThreeCanvas.svelte';
	import { structureFlowMask } from './model.js';
	import StructureFlowScene from './StructureFlowScene.svelte';
	import {
		STRUCTURE_FLOW_DEFAULTS,
		type StructureFlowBackgroundProps
	} from './options.js';
	import '../../styles/background.css';

	let { class: className, style, ...rest }: StructureFlowBackgroundProps = $props();

	const split = $derived(splitProps(rest, STRUCTURE_FLOW_DEFAULTS));
	const options = $derived({ ...STRUCTURE_FLOW_DEFAULTS, ...split.options });

	// StructureFlowBackground.tsx:17-18. One style string. A user style comes first, so that the
	// opacity and the mask of the component win.
	const mask = $derived(structureFlowMask(options.maskStart, options.maskSolid));
	const rootStyle = $derived(
		[style, `opacity: 0.8; -webkit-mask-image: ${mask}; mask-image: ${mask}`].filter(Boolean).join('; ')
	);
</script>

<!-- StructureFlowBackground.tsx:19 -->
<div {...split.attrs} class={['threeui-background', 'structure-flow', className]} style={rootStyle}>
	<ThreeCanvas>
		{#snippet children({ paused })}
			<StructureFlowScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
```

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/scenes/structure-flow/StructureFlowScene.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/scenes/structure-flow/StructureFlowBackground.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` for both. The scene gets 3 suggestions, which name `untrack` and `advance` inside `$effect`. The effect syncs a Three.js object with the measured size, and it must not track `options`, so keep it.

- [ ] **Step 13: Run the component tests and the shared tests**

The three files need the public exports first, so add them now. Append these lines at the end of `src/lib/three.ts`, after the lines of Task 1:

```ts
export { default as DotMatrixBackground } from './components/DotMatrixBackground.svelte';
export type { DotMatrixBackgroundProps, DotMatrixOptions } from './scenes/dot-matrix/options.js';
export { default as EmeraldHorizonBackground } from './components/EmeraldHorizonBackground.svelte';
export type {
	EmeraldHorizonBackgroundProps,
	EmeraldHorizonOptions
} from './scenes/emerald-horizon/options.js';
```

```bash
npx vitest run src/lib/scenes src/lib/components/three-backgrounds.svelte.test.ts src/lib/components/three.svelte.test.ts src/lib/three.test.ts
```

Expected output: all files pass. The dry run printed 4 files and 17 tests before Task 1 added its rows. The counts here include the rows of Task 1.

- [ ] **Step 14: Add the dev effects**

In `src/routes/dev/three/effects.ts`, add these entries at the end of the `THREE_DEV_EFFECTS` object, with trailing commas. Add the imports after the existing imports. `StructureFlowBackground` is internal, so the key is a kebab-case name.

```ts
import { DotMatrixBackground, EmeraldHorizonBackground } from '#lib/three.js';
import StructureFlowBackground from '#lib/scenes/structure-flow/StructureFlowBackground.svelte';
```

If `effects.ts` already imports from `#lib/three.js`, add the two names to that import instead.

```ts
	'dot-matrix': DotMatrixBackground,
	'emerald-horizon': EmeraldHorizonBackground,
	'structure-flow-background': StructureFlowBackground,
```

- [ ] **Step 15: Check types and the compiler**

```bash
npm run check
```

Expected output, after the known stack trace about `legacy/vite.config.js`: `COMPLETED ... FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. The dry run read `COMPLETED 1195 FILES 0 ERRORS 0 WARNINGS`. The compiler gives no `css_unused_selector` warning, because these components have no `<style>` block.

- [ ] **Step 16: Run the whole unit test suite**

```bash
npm test
```

Expected output: every file passes. The dry run read `64 passed` files and `1003 passed` tests with the stand-in pieces of Task 1. The numbers on the real branch are higher.

- [ ] **Step 17: Build and package**

```bash
npm run build
```

Expected output: the build ends with `Wrote site to "build"`, then `publint` prints `All good!`. Then check that the root entry does not import `three`:

```bash
grep -c "DotMatrixBackground\|EmeraldHorizonBackground" dist/index.js dist/three.js
```

Expected output: `dist/index.js:0` and `dist/three.js:2`. The root entry must not name the two components. The `three` entry must export them. The shared tests of Task 1 check that the root entry imports no `three` code.

- [ ] **Step 18: Add the three parity pairs**

`/three-js/dot-matrix` and `/three-js/emerald-horizon` resolve in the React app. The React catalog gives both ids the category `Three.js`. Each is a variant of the structure flow with its own route, as `flux-vortex` is. The catalog control defaults equal the component defaults for both ids, so neither pair needs `props`. The constant random value follows ruling 13.

`/three-js/structure-flow` resolves too. The React route shows the default variant of the collection, the structure flow background. The port route is the internal component, `/dev/three/structure-flow-background`. The catalog defaults equal `STRUCTURE_FLOW_DEFAULTS`, so the pair needs no `props`.

The structure flow pair is `"seeded"`, with the option `"randomGuard": false` of Task 1. A constant random value puts all 15000 points on one spot, so the image is blank and proves nothing. A seeded run gives each side the same random sequence for its points. Three.js and Threlte also draw random numbers for object ids. So the counts differ by 20: 30048 on the React side and 30068 on the port side. The option writes that difference into the note and keeps the pixel result. The port starts its points 8 draws later than React. So the pair checks the density, the brightness, the blend and the mask of the cloud. It does not check exact point positions.

In `tests/parity/pairs.json`, put a comma after the last object, then add these three objects at the end of the array:

```json
	{
		"name": "dot-matrix",
		"reference": "/three-js/dot-matrix",
		"port": "/dev/three/dot-matrix",
		"selector": ".threeui-background.dot-matrix",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.02
	},
	{
		"name": "emerald-horizon",
		"reference": "/three-js/emerald-horizon",
		"port": "/dev/three/emerald-horizon",
		"selector": ".threeui-background.emerald-horizon",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.02
	},
	{
		"name": "structure-flow",
		"reference": "/three-js/structure-flow",
		"port": "/dev/three/structure-flow-background",
		"selector": ".threeui-background.structure-flow",
		"frames": 120,
		"random": "seeded",
		"randomGuard": false,
		"tolerance": 0.02
	}
```

- [ ] **Step 19: Run the three pairs**

If port 5173 or 5174 is in use by another helper, wait and try again. Do not stop a server that you did not start.

```bash
npm run build && node tests/parity/run.mjs dot-matrix emerald-horizon structure-flow
```

Expected output, from the integration run:

```
match  dot-matrix foreground 0.00% (frame 0.00%)
match  emerald-horizon foreground 0.00% (frame 0.00%)
match  structure-flow foreground 0.01% (frame 0.00%) random calls differ (30048 / 30068), guard off for this pair
```

Open `tests/parity/report/dot-matrix-port.png`. It must show a grid of dim cyan dots, and the image must not be blank. Open `tests/parity/report/structure-flow-port.png`. It must show the dome of points under the mask, and the image must not be blank. The pairs cannot reach the pointer state. The pointer test in Step 5 covers the mapping. The hue filter at a value other than 0 is covered by the unit test in Step 8.

- [ ] **Step 20: Measure the structure flow (decisions D7 and D8)**

This step changes files temporarily and commits nothing. Run each part from a clean tree and restore it at the end.

Part A: the random draws of the point cloud. Both bundles drop the unused `Math.random()` per point, so the point cloud has 2 draws per point. Check that with this command:

```bash
grep -rhoE ".{60}Math\.random\(\)\*\.8\+\.2.{40}" build/_app/immutable ../threeui-svelte-react-reference/dist/assets | head -2
```

Expected output: two lines. Each has `Math.random()*2*Math.PI` followed by `Math.acos(Math.random()*.8+.2)`, and no standalone `Math.random()` call between them.

Part B: the blend shim. Edit `src/lib/scenes/structure-flow/StructureFlowScene.svelte`. Change the import line from `import { AdditiveBlending, BufferAttribute, ...` to `import { BufferAttribute, ...` (drop `AdditiveBlending`). Add `import { R128_ADDITIVE_BLENDING } from '../r128Blending.js';` after the `legacyColor` import. Replace the line `blending={AdditiveBlending}` by `{...R128_ADDITIVE_BLENDING}`. Run the pair again:

```bash
npm run build && node tests/parity/run.mjs structure-flow
```

Expected output, from the integration run: `foreground 0.01% (frame 0.00%)`, the same as without the shim. If the shim number is clearly lower than the plain number, stop and tell the controller. The shim then wins, and the spec rule needs a deviation.

The scene file is new in this task, so `git checkout` has no old version to restore. Undo the three edits by hand, and check them:

```bash
grep -c "R128_ADDITIVE_BLENDING" src/lib/scenes/structure-flow/StructureFlowScene.svelte
grep -c "blending={AdditiveBlending}" src/lib/scenes/structure-flow/StructureFlowScene.svelte
```

Expected output: `0`, then `1`.

Part C: the rotation count. Change only the number of advances before the first step, and run the `structure-flow` pair each time. The integration run gave these numbers:

| Advances before the first step | Foreground difference |
| --- | --- |
| 0 | 5.58% |
| 1 | 1.32% |
| 2 (the code of Step 12) | 0.01% |

To repeat the row for 1 advance, delete the line `if (!mounted) advance();` from the effect and run the pair. To repeat the row for 0 advances, also delete the whole `$effect`. Restore both edits afterwards. The ratio must fall with each advance up to 2, and it must be the lowest at 2.

Then count directly. Put this temporary line at the top of `advance()` in the scene: `(window as any).__advs = [...((window as any).__advs ?? []), 'x'];`. Build, and run this in the browser console of `/dev/three/structure-flow-background?w=1102&h=619.875&parity=1` after the `parity:mount` event and one `window.__parity.render()` call: `window.__advs.length`. Expected output: `2`. After `window.__parity.step(120)`, expected output: `122`. On the React side, count `drawArrays` calls from an init script that wraps `WebGLRenderingContext.prototype.drawArrays`. Reset the counter in `window.__parity.reseed`. The dry run read 2 calls after the Restart click and 122 after `step(120)`. Remove the temporary line.

```bash
git diff --stat -- tests/parity/pairs.json
```

Expected output: only the three objects of Step 18 show as added.

- [ ] **Step 21: Check the final state of the files and commit**

```bash
git status --short -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff -M --stat HEAD | tail -3
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the dot matrix, emerald horizon and structure flow backgrounds as Threlte scenes

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected output of the status command: the 14 new files, the two renamed shader modules, and the six modified files of the Files list. No file of `.claude`, `.pi`, `.serena`, `.superpowers` or `.impeccable` appears.

---

### Task 3: Warp field

This task ports one export, `WarpFieldBackground`. The React folder is `legacy/src/shaders/warp-field/`. It holds `WarpFieldBackground.tsx` (9 lines) and `warpFieldRenderer.ts` (487 lines). `community.css` has no rule for this component. The root uses `.threeui-background`, which `src/lib/styles/background.css` already ports.

The renderer has 4 variants: `streaks`, `letters`, `keycaps` and `hyperspace`. It draws 2D canvas textures for the glyph atlas, the sparks, the tunnel and the glow. It has additive materials, and the keycaps use Lambert materials with an ambient light, two directional lights and a point light. React puts a CSS filter on the canvas.

The module stays imperative (decision D3). It moves with `git mv` and keeps its React formatting, its structure and its names. Step 6 shows each change as an exact before and after.

**Files:**
- Move with `git mv`: `legacy/src/shaders/warp-field/warpFieldRenderer.ts` to `src/lib/scenes/warp-field/warpFieldRenderer.ts`
- Create: `src/lib/scenes/warp-field/r128PointLightFalloff.ts`, `src/lib/scenes/warp-field/props.ts`, `src/lib/scenes/warp-field/WarpFieldScene.svelte`, `src/lib/components/WarpFieldBackground.svelte`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/components/three.svelte.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Delete: nothing. `legacy/src/shaders/warp-field/WarpFieldBackground.tsx` stays in `legacy/` until the port deletes that folder.
- Test: `src/lib/scenes/warp-field/r128PointLightFalloff.test.ts`, `src/lib/scenes/warp-field/warpFieldRenderer.test.ts`, `src/lib/components/WarpFieldBackground.svelte.test.ts`

**Interfaces:**
- Consumes, from Task 1:
  - `src/lib/scenes/ThreeCanvas.svelte` with the props `createRenderer`, `style` and the `children` snippet that gets `{ paused }`. The defaults of `colorSpace`, `toneMapping` and `dpr` are the r128 values. So this task does not pass them.
  - `R128_ADDITIVE_BLENDING` from `src/lib/scenes/r128Blending.ts`.
  - `legacyLightIntensity` from `src/lib/scenes/legacyLight.ts`.
  - `src/lib/test-utils/ThreeCanvasStub.svelte` and the `vi.mock` call of Task 1.
  - `THREE_DEV_EFFECTS`, `PUBLIC_THREE_COMPONENTS` and `THREE_EXPORTS`.
- Consumes, from earlier plans: `legacyColor` from `src/lib/scenes/legacyColor.ts`, `splitProps` from `src/lib/attachments/splitProps.ts`, `installRecordingContexts` from `src/lib/test-utils/contexts.ts`, and `src/lib/styles/background.css`.
- Produces:
  - `src/lib/three.ts` exports `WarpFieldBackground` and the types `WarpFieldBackgroundProps`, `WarpFieldOptions` and `WarpFieldVariant`.
  - `src/lib/scenes/warp-field/r128PointLightFalloff.ts` exports `r128LightsParsBegin()` and `applyR128PointLightFalloff(material)`. Another r128 scene with a point or spot light can use them.
  - `src/lib/scenes/warp-field/warpFieldRenderer.ts` exports `WARP_FIELD_VARIANTS`, `WarpFieldVariant`, `WarpFieldOptions`, `WARP_FIELD_DEFAULTS` and `createWarpFieldRenderer(scene, camera, getOptions)`. The function returns `{ resize(width, height), update(), dispose() }`.
  - The test route `/dev/three/warp-field` and 4 parity pairs: `warp-field`, `warp-field-letters`, `warp-field-keycaps` and `warp-field-hyperspace`.

- [ ] **Step 1: Move the renderer module**

Run:

```bash
mkdir -p src/lib/scenes/warp-field
git mv legacy/src/shaders/warp-field/warpFieldRenderer.ts src/lib/scenes/warp-field/warpFieldRenderer.ts
git diff --cached -M --stat -- legacy/src/shaders/warp-field src/lib/scenes/warp-field
```

Expected:

```
 {legacy/src/shaders => src/lib/scenes}/warp-field/warpFieldRenderer.ts | 0
 1 file changed, 0 insertions(+), 0 deletions(-)
```

Without the `mkdir`, `git mv` stops with `fatal: destination directory does not exist`.

- [ ] **Step 2: Write the failing falloff test**

The keycaps have a point light with `distance` 900. r128 ran in its legacy light mode, and its point light falloff was a straight line, `saturate(1 - d / 900)`. r187 has only the physical falloff, `1 / max(pow(d, decay), 0.01)` times `pow2(saturate(1 - pow4(d / 900)))`. No value of `decay` and `distance` gives the straight line. So the bodies get the r128 formula through `onBeforeCompile`. The notes give the measurements behind this choice.

Create `src/lib/scenes/warp-field/r128PointLightFalloff.test.ts`:

```ts
import { MeshLambertMaterial, ShaderChunk, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { describe, expect, test } from 'vitest';
import { applyR128PointLightFalloff, r128LightsParsBegin } from './r128PointLightFalloff.js';

const R128_LINE = 'return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );';

describe('r128PointLightFalloff', () => {
	test('replaces the r187 falloff and keeps the rest of the chunk', () => {
		const chunk = r128LightsParsBegin();
		expect(ShaderChunk.lights_pars_begin).toContain('distanceFalloff');
		expect(chunk).not.toContain('distanceFalloff');
		expect(chunk).toContain(R128_LINE);
		// Everything after the function, the light structs and their getters, stays.
		expect(chunk).toContain('getPointLightInfo');
		expect(chunk).toContain('getSpotLightInfo');
	});

	test('patches the fragment shader of the material and gives it its own program key', () => {
		const material = new MeshLambertMaterial();
		applyR128PointLightFalloff(material);
		const shader = {
			vertexShader: 'void main() {}',
			fragmentShader: '#include <lights_pars_begin>\nvoid main() {}'
		} as WebGLProgramParametersWithUniforms;
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(shader.fragmentShader).toContain(R128_LINE);
		expect(shader.fragmentShader).not.toContain('#include <lights_pars_begin>');
		expect(shader.vertexShader).toBe('void main() {}');
		expect(material.customProgramCacheKey()).toBe('r128-point-light-falloff');
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/warp-field/r128PointLightFalloff.test.ts`

Expected: `Test Files  1 failed (1)` with `Error: Failed to resolve import "./r128PointLightFalloff.js"`.

- [ ] **Step 3: Create the falloff helper**

The r128 text comes from `punctualLightIntensityToIrradianceFactor` in the r128 `bsdfs` chunk, the branch without `PHYSICALLY_CORRECT_LIGHTS`. The r187 text is `getDistanceAttenuation` in `node_modules/three/src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js`, lines 56-71.

Create `src/lib/scenes/warp-field/r128PointLightFalloff.ts`:

```ts
import { ShaderChunk, type Material } from 'three';

// The r187 distance falloff of a point or spot light, in the `lights_pars_begin` chunk.
const R187_FALLOFF = /float getDistanceAttenuation\([\s\S]*?return distanceFalloff;\s*\}/;

// The r128 falloff without PHYSICALLY_CORRECT_LIGHTS: `punctualLightIntensityToIrradianceFactor`
// in the r128 `bsdfs` chunk. It falls in a straight line from 1 at the light to 0 at `distance`.
const R128_FALLOFF = `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
		return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
	}
	return 1.0;
}`;

/** The r187 `lights_pars_begin` chunk with the r128 point and spot light falloff. */
export function r128LightsParsBegin(): string {
	const chunk = ShaderChunk.lights_pars_begin.replace(R187_FALLOFF, R128_FALLOFF);
	if (chunk === ShaderChunk.lights_pars_begin) {
		throw new Error('r128PointLightFalloff: the lights_pars_begin chunk has no getDistanceAttenuation to replace');
	}
	return chunk;
}

/**
 * Gives a lit material the point light falloff of r128. Three.js r155 dropped the legacy
 * light mode, and no `decay` and `distance` pair gives the r128 straight-line falloff.
 * Use it with the r128 `decay`, which was 1 by default.
 */
export function applyR128PointLightFalloff(material: Material): void {
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace('#include <lights_pars_begin>', r128LightsParsBegin());
	};
	// Three.js shares one program between materials with the same key. A patched material
	// must not share a program with a material that has the r187 falloff.
	material.customProgramCacheKey = () => 'r128-point-light-falloff';
}
```

Run: `npx vitest run --project jsdom src/lib/scenes/warp-field/r128PointLightFalloff.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  2 passed (2)`.

- [ ] **Step 4: Write the failing module test**

The module no longer creates a WebGL renderer, so jsdom can run it with a real `Scene` and a real `PerspectiveCamera`. `installRecordingContexts` gives the 2D canvases a fake context, so the texture code takes its normal path.

A count of `Math.random` calls is not a good check here. Three.js draws every object id from `Math.random`, so the count depends on Three.js internals. The tests count the objects of each layer instead.

Create `src/lib/scenes/warp-field/warpFieldRenderer.test.ts`:

```ts
import {
	AmbientLight,
	CustomBlending,
	DirectionalLight,
	FogExp2,
	Group,
	LineBasicMaterial,
	LineSegments,
	Mesh,
	OneFactor,
	PerspectiveCamera,
	PointLight,
	Points,
	PointsMaterial,
	Scene,
	SrcAlphaFactor,
	type Material
} from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts } from '../../test-utils/contexts.js';
import { legacyColor } from '../legacyColor.js';
import {
	createWarpFieldRenderer,
	WARP_FIELD_DEFAULTS,
	type WarpFieldOptions,
	type WarpFieldVariant
} from './warpFieldRenderer.js';

function setup(overrides: Partial<WarpFieldOptions> = {}) {
	const scene = new Scene();
	const camera = new PerspectiveCamera();
	let options: WarpFieldOptions = { ...WARP_FIELD_DEFAULTS, ...overrides };
	const field = createWarpFieldRenderer(scene, camera, () => options);
	const group = scene.children.find((child): child is Group => child instanceof Group)!;
	return {
		scene,
		camera,
		field,
		group,
		setOptions(next: Partial<WarpFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

function streaksOf(group: Group) {
	return group.children.find((child): child is LineSegments => child instanceof LineSegments)!;
}

describe('createWarpFieldRenderer', () => {
	beforeEach(() => {
		// The glyph, spark, tunnel and glow textures draw on 2D canvases. jsdom has none.
		installRecordingContexts();
		// A constant value puts every object of a layer at the same place, so the checks know it.
		vi.spyOn(Math, 'random').mockReturnValue(0.37);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	// Three.js draws an object id from Math.random too, so a count of random calls depends on
	// Three.js internals. These checks count the objects that each layer builds instead.
	test.each<[WarpFieldVariant, number, number]>([
		['streaks', 400, 1 + 40],
		['letters', 260, 1 + 260],
		['keycaps', 220, 1 + 95 + 1],
		['hyperspace', 1200, 1 + 2]
	])('%s builds %i streaks and its payload layer', (variant, streaks, children) => {
		const { group } = setup({ variant });
		expect(streaksOf(group).geometry.getAttribute('position').count).toBe(streaks * 2);
		// The streak lines, then the tiles, letters, caps and sparks, or tunnel and glow.
		expect(group.children).toHaveLength(children);
	});

	test('each keycap carries one legend, and the spark layer has 750 points', () => {
		const { group } = setup({ variant: 'keycaps' });
		const sparks = group.children.find((child): child is Points => child instanceof Points)!;
		expect(sparks.geometry.getAttribute('position').count).toBe(750);
		const caps = group.children.filter((child) => !(child instanceof LineSegments) && !(child instanceof Points));
		expect(caps).toHaveLength(95);
		for (const cap of caps) {
			expect(cap.children).toHaveLength(1);
			// The body material has the r128 point light falloff.
			expect(((cap as Mesh).material as Material).customProgramCacheKey()).toBe('r128-point-light-falloff');
		}
	});

	test('uses the r128 background and fog colors, read as linear values', () => {
		const { scene } = setup({ variant: 'keycaps' });
		expect(scene.background).toEqual(legacyColor(0x03070c));
		expect(scene.fog).toBeInstanceOf(FogExp2);
		expect((scene.fog as FogExp2).color).toEqual(legacyColor(0x03070c));
		expect((scene.fog as FogExp2).density).toBe(0.001);
	});

	test('falls back to streaks for an unknown variant', () => {
		const { scene } = setup({ variant: 'toString' as WarpFieldVariant });
		expect(scene.background).toEqual(legacyColor(0x02040a));
	});

	test('sets up the camera as React created it', () => {
		const { camera } = setup();
		expect(camera.fov).toBe(75);
		expect(camera.near).toBe(0.1);
		expect(camera.far).toBe(2000);
		expect(camera.position.toArray()).toEqual([0, 0, 0]);
		expect(camera.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);
	});

	test('streak colors come from the palette as linear values', () => {
		const { group } = setup();
		const colors = streaksOf(group).geometry.getAttribute('color');
		// 0.37 picks palette index 1, 0x059669.
		const expected = legacyColor(0x059669);
		// The attribute stores 32-bit floats.
		expect(colors.getX(0)).toBeCloseTo(expected.r, 6);
		expect(colors.getY(0)).toBeCloseTo(expected.g, 6);
		expect(colors.getZ(0)).toBeCloseTo(expected.b, 6);
	});

	test('gives every additive material the r128 blend factors', () => {
		const additive: Material[] = [];
		for (const variant of ['streaks', 'keycaps', 'hyperspace'] as const) {
			const { scene } = setup({ variant });
			scene.traverse((object) => {
				const material = (object as { material?: Material }).material;
				if (material?.blending === CustomBlending) additive.push(material);
			});
		}
		// Streak lines in all three, the keycap sparks, the hyperspace tunnel and glow.
		expect(additive).toHaveLength(6);
		for (const material of additive) {
			expect(material.blendSrc).toBe(SrcAlphaFactor);
			expect(material.blendDst).toBe(OneFactor);
			expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
			expect(material.blendDstAlpha).toBe(OneFactor);
		}
	});

	test('converts the keycap lights to r187 units', () => {
		const { scene } = setup({ variant: 'keycaps' });
		const ambient = scene.children.find((child) => child instanceof AmbientLight) as AmbientLight;
		const [key, rim] = scene.children.filter((child) => child instanceof DirectionalLight) as DirectionalLight[];
		const flash = scene.children.find((child) => child instanceof PointLight) as PointLight;
		expect(ambient.intensity).toBeCloseTo(Math.PI, 10);
		expect(ambient.color).toEqual(legacyColor(0x0f1a17));
		expect(key.intensity).toBeCloseTo(1.9 * Math.PI, 10);
		expect(rim.intensity).toBeCloseTo(0.45 * Math.PI, 10);
		expect(flash.intensity).toBeCloseTo(0.8 * Math.PI, 10);
		// The r128 default decay, with the r128 falloff of r128PointLightFalloff.ts.
		expect(flash.distance).toBe(900);
		expect(flash.decay).toBe(1);
	});

	test('update moves the streaks by speed times the variant scale', () => {
		const { field, group } = setup();
		const positions = streaksOf(group).geometry.getAttribute('position');
		// 0.37 puts the first streak at z = (0.37 - 0.5) * 2000 = -260.
		expect(positions.getZ(0)).toBeCloseTo(-260, 3);
		field.update();
		expect(positions.getZ(0)).toBeCloseTo(-245, 3);
		field.update();
		expect(positions.getZ(0)).toBeCloseTo(-230, 3);
	});

	test('update reads fov and opacity from the options each frame', () => {
		const { field, group, camera, setOptions } = setup();
		const material = streaksOf(group).material as LineBasicMaterial;
		expect(material.opacity).toBeCloseTo(0.6, 10);
		setOptions({ fov: 90, streakOpacity: 0.3 });
		field.update();
		expect(camera.fov).toBe(90);
		expect(material.opacity).toBeCloseTo(0.3, 10);
	});

	test('the keycap sparks run 1.35 times faster than the caps', () => {
		const { field, group } = setup({ variant: 'keycaps', speed: 10 });
		const sparks = group.children.find((child): child is Points => child instanceof Points)!;
		expect(sparks.material).toBeInstanceOf(PointsMaterial);
		const positions = sparks.geometry.getAttribute('position');
		const before = positions.getZ(0);
		field.update();
		expect(positions.getZ(0) - before).toBeCloseTo(10 * 0.7 * 1.35, 3);
	});

	test('dispose removes the field, the lights, the background and the fog', () => {
		const { scene, field } = setup({ variant: 'keycaps' });
		field.dispose();
		expect(scene.children).toEqual([]);
		expect(scene.background).toBeNull();
		expect(scene.fog).toBeNull();
	});
});
```

- [ ] **Step 5: Run the module test and see it fail**

Run: `npx vitest run --project jsdom src/lib/scenes/warp-field/warpFieldRenderer.test.ts`

Expected: `Tests  15 failed (15)`. Each test fails with `TypeError: getOptions is not a function`, because the moved module still takes a canvas as its first argument. The import `three128` resolves, because `package.json` has it as a dev dependency.

- [ ] **Step 6: Port the module to r187 and Threlte**

Make these edits in `src/lib/scenes/warp-field/warpFieldRenderer.ts`. Each "before" occurs once in the file. Keep the React formatting. Do not run Prettier on this file.

1. Line 1. The port has one Three.js version, r187. Three helpers come from Task 1, `legacyColor` comes from stage 2, and the falloff helper comes from Step 3.

Before:

```ts
import * as THREE from "three128";
```

After:

```ts
import * as THREE from "three";
import { legacyColor } from "../legacyColor.js";
import { legacyLightIntensity } from "../legacyLight.js";
import { R128_ADDITIVE_BLENDING } from "../r128Blending.js";
import { applyR128PointLightFalloff } from "./r128PointLightFalloff.js";
```

2. Line 31. r128 read a hex value as linear RGB. In r187, `new THREE.Color(hex)` converts it from sRGB. `legacyColor` keeps the r128 value (decision D7).

Before:

```ts
  const palette = settings.palette.map((hex) => new THREE.Color(hex));
```

After:

```ts
  const palette = settings.palette.map((hex) => legacyColor(hex));
```

3. Line 51. The streak lines are additive, and React put a CSS filter on the canvas. Decision D7 asks for the r128 blend factors here.

Before:

```ts
  const material = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: opacity * settings.opacityScale, blending: THREE.AdditiveBlending });
```

After:

```ts
  const material = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: opacity * settings.opacityScale, ...R128_ADDITIVE_BLENDING });
```

4. Line 79. White is the same in both color spaces. The change keeps the rule that every hex color goes through `legacyColor`.

Before:

```ts
  const template = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, side: THREE.DoubleSide });
```

After:

```ts
  const template = new THREE.MeshBasicMaterial({ color: legacyColor(0xffffff), transparent: true, opacity, side: THREE.DoubleSide });
```

5. Line 84. In r187, `setHex` converts from sRGB. The two `Math.random` calls stay in the same order.

Before:

```ts
    material.color.setHex(Math.random() > 0.6 ? 0xa7f3d0 : Math.random() > 0.5 ? 0xd1fae5 : 0xffffff);
```

After:

```ts
    material.color.copy(legacyColor(Math.random() > 0.6 ? 0xa7f3d0 : Math.random() > 0.5 ? 0xd1fae5 : 0xffffff));
```

6. Line 167, the letter tints. A number in a material `color` is read as sRGB in r187.

Before:

```ts
    map: atlas.texture, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
  }));
  const letters
```

After:

```ts
    map: atlas.texture, color: legacyColor(color), transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
  }));
  const letters
```

7. Line 255, the keycap sparks. The material is additive, so it gets the r128 blend factors, and its color goes through `legacyColor`.

Before:

```ts
  const material = new THREE.PointsMaterial({ map: texture, color, size, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
```

After:

```ts
  const material = new THREE.PointsMaterial({ map: texture, color: legacyColor(color), size, transparent: true, opacity, ...R128_ADDITIVE_BLENDING, depthWrite: false, sizeAttenuation: true });
```

8. Line 276, the keycap bodies. The color and the emissive color go through `legacyColor`. The new second line gives the bodies the r128 point light falloff of Step 3.

Before:

```ts
  const bodies = [0x3d4844, 0x505c57, 0x2b3431].map((color) => new THREE.MeshLambertMaterial({ color, emissive: 0x03110b, transparent: true, opacity }));
```

After:

```ts
  const bodies = [0x3d4844, 0x505c57, 0x2b3431].map((color) => new THREE.MeshLambertMaterial({ color: legacyColor(color), emissive: legacyColor(0x03110b), transparent: true, opacity }));
  bodies.forEach((body) => applyR128PointLightFalloff(body));
```

9. Line 278, the keycap legends.

Before:

```ts
    map: atlas.texture, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
  }));
  const ambient
```

After:

```ts
    map: atlas.texture, color: legacyColor(color), transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
  }));
  const ambient
```

10. Lines 280-285, the four lights. Each intensity goes through `legacyLightIntensity` (decision D7). r187 gives a point light `decay` 2 by default, so the port passes the r128 default, 1.

Before:

```ts
  const ambient = new THREE.AmbientLight(0x0f1a17, 1);
  const key = new THREE.DirectionalLight(0xf4fffb, 1.9);
  key.position.set(0.4, 1, 0.7);
  const rim = new THREE.DirectionalLight(0x34d399, 0.45);
  rim.position.set(-0.7, -0.4, 0.5);
  const flash = new THREE.PointLight(0x10b981, 0.8, 900);
```

After:

```ts
  const ambient = new THREE.AmbientLight(legacyColor(0x0f1a17), legacyLightIntensity(1));
  const key = new THREE.DirectionalLight(legacyColor(0xf4fffb), legacyLightIntensity(1.9));
  key.position.set(0.4, 1, 0.7);
  const rim = new THREE.DirectionalLight(legacyColor(0x34d399), legacyLightIntensity(0.45));
  rim.position.set(-0.7, -0.4, 0.5);
  const flash = new THREE.PointLight(legacyColor(0x10b981), legacyLightIntensity(0.8), 900, 1);
```

11. Line 397, the hyperspace tunnel. It is additive.

Before:

```ts
  const tunnelMaterial = new THREE.MeshBasicMaterial({ map: tunnelTexture, side: THREE.BackSide, transparent: true, opacity: opacity * 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
```

After:

```ts
  const tunnelMaterial = new THREE.MeshBasicMaterial({ map: tunnelTexture, side: THREE.BackSide, transparent: true, opacity: opacity * 0.6, ...R128_ADDITIVE_BLENDING, depthWrite: false });
```

12. Line 403, the hyperspace glow. It is additive.

Before:

```ts
  const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
```

After:

```ts
  const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, transparent: true, opacity, ...R128_ADDITIVE_BLENDING, depthWrite: false });
```

13. Lines 441-450. Threlte owns the scene, the camera and the renderer (decision D3). The module takes the scene and the camera. Threlte sets the pixel ratio from the `dpr` prop of `ThreeCanvas`, which is `[1, 2]`, the same as line 450. The Threlte default camera has fov 75, far 1000 and position z 5, so the module sets the React values on it.

Before:

```ts
export function createWarpFieldRenderer(canvas: HTMLCanvasElement, getOptions: () => WarpFieldOptions) {
  const startOptions = getOptions();
  const variant: WarpFieldVariant = WARP_FIELD_VARIANTS.includes(startOptions.variant) ? startOptions.variant : WARP_FIELD_DEFAULTS.variant;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKGROUND[variant]);
  scene.fog = new THREE.FogExp2(BACKGROUND[variant], 0.001);
  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 2000);
  camera.position.z = 0;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
```

After:

```ts
export function createWarpFieldRenderer(scene: THREE.Scene, camera: THREE.PerspectiveCamera, getOptions: () => WarpFieldOptions) {
  const startOptions = getOptions();
  const variant: WarpFieldVariant = WARP_FIELD_VARIANTS.includes(startOptions.variant) ? startOptions.variant : WARP_FIELD_DEFAULTS.variant;
  scene.background = legacyColor(BACKGROUND[variant]);
  scene.fog = new THREE.FogExp2(legacyColor(BACKGROUND[variant]), 0.001);
  camera.fov = 75;
  camera.near = 0.1;
  camera.far = 2000;
  camera.position.set(0, 0, 0);
  camera.rotation.set(0, 0, 0);
  camera.updateProjectionMatrix();
```

14. Lines 463-468. Threlte sizes the renderer from its own size measurement. `render()` becomes `update()`, because the Threlte render task draws the frame.

Before:

```ts
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render() {
```

After:

```ts
      camera.updateProjectionMatrix();
    },
    update() {
```

15. Lines 479-485. Threlte draws the frame. After its canvas unmounts, Threlte disposes the renderer. The scene belongs to Threlte, so `dispose` takes the field out of it.

Before:

```ts
      });
      renderer.render(scene, camera);
    },
    dispose() {
      layers.forEach((layer) => layer.dispose());
      renderer.dispose();
    },
```

After:

```ts
      });
    },
    dispose() {
      layers.forEach((layer) => layer.dispose());
      scene.remove(group);
      scene.background = null;
      scene.fog = null;
    },
```

Nothing else changes. Every `Math.random` call stays in place, in the same order. Every per-frame increment stays a per-frame increment. `elapsed += 1 / 60` (line 474) counts frames, not clock time, so the module does not read `performance.now()`.

The canvas textures need no change. In r187 a `CanvasTexture` has `NoColorSpace`, so the texels are used as they are, as r128 did with `LinearEncoding`. The fog formula of `FogExp2` is the same in r128 and r187.

Run: `git diff --cached -M --stat -- legacy/src/shaders/warp-field src/lib/scenes/warp-field; git diff -M --stat -- src/lib/scenes/warp-field/warpFieldRenderer.ts`

Expected: the first line still shows the 100% rename from Step 1. The second command prints:

```
 src/lib/scenes/warp-field/warpFieldRenderer.ts | 60 ++++++++++++----------
 1 file changed, 33 insertions(+), 27 deletions(-)
```

- [ ] **Step 7: Run the module test and see it pass**

Run: `npx vitest run --project jsdom src/lib/scenes/warp-field/warpFieldRenderer.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  15 passed (15)`.

- [ ] **Step 8: Create the props type**

React declared `WarpFieldBackgroundProps` in the component file (`WarpFieldBackground.tsx` line 4). A `.svelte` file cannot export a type to `three.ts` in the same way, so the type goes in a module.

Create `src/lib/scenes/warp-field/props.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';
import type { WarpFieldOptions } from './warpFieldRenderer.js';

/**
 * The props of `WarpFieldBackground` (React `WarpFieldBackground.tsx` line 4). React took
 * `className`. The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 */
export type WarpFieldBackgroundProps = Partial<WarpFieldOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof WarpFieldOptions>;
```

- [ ] **Step 9: Write the failing component test**

The test replaces `ThreeCanvas` with the Task 1 stub, so jsdom needs no WebGL. The stub renders `<div data-three-canvas>` with the `class` and `style` that it gets.

Create `src/lib/components/WarpFieldBackground.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import WarpFieldBackground from './WarpFieldBackground.svelte';

vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

function render(props: Record<string, unknown> = {}) {
	const component = mount(WarpFieldBackground, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('[data-three-canvas]') as HTMLDivElement;
	return { component, root, canvas };
}

describe('WarpFieldBackground', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('renders the React root classes and the canvas host', () => {
		const { component, root, canvas } = render();
		expect(root.className).toBe('threeui-background warp-field');
		expect(canvas).not.toBeNull();
		unmount(component);
	});

	test('puts the React filter on the canvas host, with the default options', () => {
		const { component, canvas } = render();
		expect(canvas.getAttribute('style')).toContain('filter: hue-rotate(0deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('builds the filter from hue, saturation and brightness', () => {
		const { component, canvas } = render({ hue: -40, saturation: 1.5, brightness: 0.8 });
		expect(canvas.getAttribute('style')).toContain('filter: hue-rotate(-40deg) saturate(1.5) brightness(0.8)');
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but no option', () => {
		const { component, root } = render({ class: 'hero', id: 'warp', 'aria-hidden': 'true', speed: 3, variant: 'letters' });
		expect(root.className).toBe('threeui-background warp-field hero');
		expect(root.id).toBe('warp');
		expect(root.getAttribute('aria-hidden')).toBe('true');
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});
```

The filter checks use `toContain`, because the stub can add a closing `;` to the style text.

Run: `npx vitest run --project jsdom src/lib/components/WarpFieldBackground.svelte.test.ts`

Expected: `Test Files  1 failed (1)` with `Error: Failed to resolve import "./WarpFieldBackground.svelte"`.

- [ ] **Step 10: Create the scene component**

React `WarpFieldBackground.tsx` line 7 holds the frame loop. These are the parts that move into the scene component:

- `resize()` runs once at mount, and again on each `ResizeObserver` delivery. Each call moves every layer by one frame and draws it. The browser delivers the first observation before the first animation frame. So React updates the field twice before the parity tool steps its first frame. The port updates and draws in the same two places.
- The draw in `resize` matters too. The first draw computes the bounding sphere that frustum culling uses for the streaks and the sparks. Without it, the keycaps pair lost a spark that the reference showed.
- `tick()` updates the field once per animation frame. If the host is off screen or the tab is hidden, the loop stops. `useTask` with `running` does the same, with the `paused` value from `ThreeCanvas`.
- Threlte sizes the renderer and the default camera itself, and its render task draws each frame. `resize` only sets the camera aspect, as React did.
- r187 `setSize` rounds the viewport, and r128 floored it. `ThreeCanvas` of Task 1 floors the viewport again before each draw, for every scene. So the scene needs no `renderer.setRenderTarget(null)` call of its own.

Create `src/lib/scenes/warp-field/WarpFieldScene.svelte`:

```svelte
<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import type { PerspectiveCamera } from 'three';
	import { createWarpFieldRenderer, type WarpFieldOptions } from './warpFieldRenderer.js';

	let { options, paused }: { options: WarpFieldOptions; paused: boolean } = $props();

	const { scene, camera, dom, renderer } = useThrelte();

	// The module reads the options once per frame through this getter, as React read optionsRef.
	const field = createWarpFieldRenderer(scene, camera.current as PerspectiveCamera, () => options);

	// React WarpFieldBackground.tsx line 7: resize() runs once at mount and then on each
	// ResizeObserver delivery. Each call moves every layer by one frame and draws it.
	// Threlte sizes the renderer and the camera in its own frame loop.
	function resize() {
		const bounds = dom.getBoundingClientRect();
		field.resize(bounds.width, bounds.height);
		field.update();
		renderer.render(scene, camera.current);
	}
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(dom);

	// React tick(): one update per animation frame, stopped off screen and in a hidden tab.
	useTask(
		() => {
			field.update();
		},
		{ running: () => !paused }
	);

	onDestroy(() => {
		resizeObserver.disconnect();
		field.dispose();
	});
</script>
```

`camera.current` is the Threlte default camera, a `PerspectiveCamera`. The module sets the React fov, near, far and position on it. If a component sets another camera without `makeDefault`, Threlte puts its default camera back. So the module uses the default camera and does not create one.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/warp-field/WarpFieldScene.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 11: Create the public component**

The markup comes from `WarpFieldBackground.tsx` line 8. React rendered `<div className="threeui-background warp-field">` with a `<canvas>` inside it. The filter of that canvas goes to the `style` of `ThreeCanvas`, whose `<div>` holds the Threlte canvas. The stage 2 spike showed that a filter on a parent of the canvas gives the same result as a filter on the canvas.

Create `src/lib/components/WarpFieldBackground.svelte`:

```svelte
<script lang="ts">
	import { WebGLRenderer } from 'three';
	import { splitProps } from '../attachments/splitProps.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import WarpFieldScene from '../scenes/warp-field/WarpFieldScene.svelte';
	import type { WarpFieldBackgroundProps } from '../scenes/warp-field/props.js';
	import { WARP_FIELD_DEFAULTS } from '../scenes/warp-field/warpFieldRenderer.js';
	import '../styles/background.css';

	let { class: className, ...rest }: WarpFieldBackgroundProps = $props();

	const split = $derived(splitProps(rest, WARP_FIELD_DEFAULTS));
	const options = $derived({ ...WARP_FIELD_DEFAULTS, ...split.options });
	// React WarpFieldBackground.tsx line 8 put this filter on the <canvas>.
	const canvasStyle = $derived(
		`filter: hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);

	// React warpFieldRenderer.ts line 449 created its renderer with these options.
	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
</script>

<div {...split.attrs} class={['threeui-background', 'warp-field', className]}>
	<ThreeCanvas {createRenderer} style={canvasStyle}>
		{#snippet children({ paused })}
			<WarpFieldScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
```

The component has no `<style>` block. `background.css` holds the root rules, and `ThreeCanvas` holds the rules of its own `<div>`.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/WarpFieldBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 12: Run the component test and see it pass**

Run: `npx vitest run --project jsdom src/lib/components/WarpFieldBackground.svelte.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  4 passed (4)`.

- [ ] **Step 13: Export the component from the `./three` entry**

Add these lines at the end of `src/lib/three.ts`:

```ts
export { default as WarpFieldBackground } from './components/WarpFieldBackground.svelte';
export type { WarpFieldBackgroundProps } from './scenes/warp-field/props.js';
export type { WarpFieldOptions, WarpFieldVariant } from './scenes/warp-field/warpFieldRenderer.js';
```

Add this entry at the end of the `THREE_EXPORTS` array in `src/lib/test-utils/threeExports.ts`:

```ts
	// Task 3
	'WarpFieldBackground',
```

- [ ] **Step 14: Add the shared component test row**

In `src/lib/components/three.svelte.test.ts`, add this import after the last component import:

```ts
import WarpFieldBackground from './WarpFieldBackground.svelte';
```

Add this row at the end of `PUBLIC_THREE_COMPONENTS`:

```ts
	['WarpFieldBackground', WarpFieldBackground, '.threeui-background.warp-field'],
```

The row passes the `toString` test, because `WARP_FIELD_VARIANTS.includes('toString')` is false and the module falls back to `streaks`. With the stub, the scene does not run in jsdom. Step 4 tests the fallback in the module itself.

- [ ] **Step 15: Add the test route entry**

In `src/routes/dev/three/effects.ts`, add this import line after the last import. A line of its own keeps the merge simple, because Tasks 2 to 7 add lines here in parallel.

```ts
import { WarpFieldBackground } from '#lib/three.js';
```

Add this entry at the end of `THREE_DEV_EFFECTS`:

```ts
	'warp-field': WarpFieldBackground,
```

The 4 variants share this entry. A parity pair picks the variant with `?props`.

- [ ] **Step 16: Add the parity pairs**

The React catalog has one entry, `warp-field` (`legacy/src/data/shaders.tsx` lines 11589-11760), with 4 variants. `shaderRoutePath` in `legacy/src/routes.js` (lines 46-51) gives each variant its own route, `/three-js/warp-field/<variant>`. `resolveShaderSelection` (lines 108-127) accepts each of the 4 ids. A route without a variant shows the first variant, `streaks`. So each variant gets one pair.

The React detail page passes `{ ...activeVariant.props, ...previewSettings }` (`legacy/src/components/ShaderDocumentation.tsx` line 224). The control defaults equal `WARP_FIELD_DEFAULTS`, so `props` holds only the variant. The `streaks` variant has empty props, so its pair has no `props`.

Add these 4 objects at the end of the array in `tests/parity/pairs.json`:

```json
	{
		"name": "warp-field",
		"reference": "/three-js/warp-field",
		"port": "/dev/three/warp-field",
		"selector": ".threeui-background.warp-field",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.0001
	},
	{
		"name": "warp-field-letters",
		"reference": "/three-js/warp-field/letters",
		"port": "/dev/three/warp-field",
		"selector": ".threeui-background.warp-field",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.0001,
		"props": {
			"variant": "letters"
		}
	},
	{
		"name": "warp-field-keycaps",
		"reference": "/three-js/warp-field/keycaps",
		"port": "/dev/three/warp-field",
		"selector": ".threeui-background.warp-field",
		"frames": 153,
		"random": 0.37,
		"tolerance": 0.0001,
		"props": {
			"variant": "keycaps"
		}
	},
	{
		"name": "warp-field-hyperspace",
		"reference": "/three-js/warp-field/hyperspace",
		"port": "/dev/three/warp-field",
		"selector": ".threeui-background.warp-field",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.0001,
		"props": {
			"variant": "hyperspace"
		}
	}
```

Put a comma after the object that was last before.

The pairs use the constant random value 0.37, as the `orbital-sphere` pair does. A seeded run cannot pass the random-call guard, for two reasons:

- Three.js draws 4 `Math.random` values for each object id. A `CanvasTexture` takes 4 in r128 and 8 in r187, because r187 gives each texture a `Source` with its own id.
- Threlte creates its own scene, camera and renderer objects before the module runs.

With 0.37, every object of a layer sits at the same place. So the pairs check the colors, the blend, the fog, the lights, the camera and the frame count. They do not check how the objects spread across the corridor.

The pairs differ from the `orbital-sphere` pair in two values:

- The tolerance is 0.0001, not 0.05. The background is `0x02040a`, so the foreground ratio counts nearly every pixel, and 0.05 cannot fail. All 4 pairs give 0 changed pixels. Without the update in `resize`, the pairs gave 0.03% (review), 0.11% (fail) and a blank image (fail).
- The keycaps pair steps 153 frames. Then the one cap is about 610 units from the point light, inside its 900-unit range. At 120 frames the cap is past the range, and the pair does not see the light.

- [ ] **Step 17: Run the tests and the type check**

Run: `npm test`

Expected: every test file passes. This task adds 23 tests: 2 in the falloff test, 15 in the module test, 4 in the component test, and 2 from the shared row.

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

- [ ] **Step 18: Build and run the parity pairs**

Run: `npm run build && node tests/parity/run.mjs warp-field warp-field-letters warp-field-keycaps warp-field-hyperspace`

Expected:

```
match  warp-field foreground 0.00% (frame 0.00%)
match  warp-field-letters foreground 0.00% (frame 0.00%)
match  warp-field-keycaps foreground 0.00% (frame 0.00%)
match  warp-field-hyperspace foreground 0.00% (frame 0.00%)
```

The build prerenders `/dev/three/warp-field`. If port 5173 or 5174 is in use by another helper, wait and run the parity command again. Do not stop a server that you did not start.

The frame clock does not run timers or CSS animations, and it gives no pointer input. The warp field uses none of them. The pairs reach every state of the component, except a resize after mount and a change of `fov` or opacity.

- [ ] **Step 19: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the warp field background with its four variants and parity pairs

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Gallery

Gallery is a cylinder of 16 image panels in an r149 scene. The scene is small, so it becomes a declarative Threlte tree. The decision has these reasons:

- The scene holds one group, 16 meshes, one shared geometry and 16 materials. This is data, and `<T.Mesh>` in an `{#each}` block shows it better than imperative code.
- The only imperative part is the frame step (`Gallery.tsx:106-115`). It runs in `useTask`, as in `OrbitalSphereScene.svelte`. It moves the group directly, because a reactive prop will apply one frame late.
- The scene needs no render call. Threlte renders after its tasks. A loaded texture calls `invalidate()`, as React rendered in `onLoad` (`:79-85`).
- The pure parts (panel layout, elapsed time, pose, canvas style) go in `model.ts`. They have unit tests, because jsdom cannot render WebGL.
- The scene itself has a test against a fake Threlte. It checks the props that reach the scene: `speed`, `scale`, `paused` and reduced motion.

If an owner wants every scene imperative under D3, this task is the cheapest one to change. The 200 lines of React map one to one onto `GalleryScene.svelte`.

Color follows D7 for r149. The canvas uses `SRGBColorSpace`, and each texture uses `SRGBColorSpace`. The scene has no hex color, no light, no additive material and no tone mapping. So it needs no `legacyColor`, no `legacyLightIntensity` and no `R128_ADDITIVE_BLENDING`. The dry run in the notes shows that the canvas color space matters: without it, the pair differs by 18.21%.

The webp files move to `src/lib/scenes/gallery/assets/` (D11). The scene imports them with `?url`.

**Files:**
- Create: `src/lib/components/Gallery.svelte`
- Create: `src/lib/components/Gallery.svelte.test.ts`
- Create: `src/lib/scenes/gallery/GalleryScene.svelte`
- Create: `src/lib/scenes/gallery/GalleryScene.svelte.test.ts`
- Create: `src/lib/test-utils/FakeThrelteObject.svelte` and `src/lib/test-utils/fakeThrelte.ts`
- Create: `src/lib/scenes/gallery/options.ts`
- Create: `src/lib/scenes/gallery/model.ts`
- Create: `src/lib/scenes/gallery/model.test.ts`
- Create: `src/lib/scenes/gallery/images.ts`
- Create: `src/lib/scenes/gallery/images.test.ts`
- Move (`git mv`): `legacy/src/shaders/gallery/assets/gallery-1.webp` to `gallery-5.webp` into `src/lib/scenes/gallery/assets/`
- Delete (`git rm`): `legacy/src/shaders/gallery/gallery.css`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/components/three.svelte.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Stays in `legacy/`: `legacy/src/shaders/gallery/Gallery.tsx`. After the move, its imports point at missing files. Nothing builds `legacy/`.

**Interfaces:**
- Consumes from Task 1: `ThreeCanvas` (`src/lib/scenes/ThreeCanvas.svelte`) with the props `colorSpace` and `children: Snippet<[{ paused: boolean }]>`. `ThreeCanvasStub` (`src/lib/test-utils/ThreeCanvasStub.svelte`). `THREE_DEV_EFFECTS` (`src/routes/dev/three/effects.ts`), the route `/dev/three/[name]`, `PUBLIC_THREE_COMPONENTS` (`three.svelte.test.ts`), `THREE_EXPORTS` (`threeExports.ts`) and `src/lib/three.ts`.
- Task 4 requires that `ThreeCanvas` leaves the Threlte `renderMode` at its default `'on-demand'`. The scene relies on it (see the notes).
- Produces: the public component `Gallery`, and the types `GalleryProps` and `GalleryOptions`, both from `three.ts`. Internal: `GalleryScene`, `GALLERY_DEFAULTS`, `GALLERY_IMAGE_URLS` and the helpers of `model.ts`.
- Nothing else in plan 3e imports from `src/lib/scenes/gallery/`.

React source map:

| React | Port |
| --- | --- |
| `Gallery.tsx:5-11` image URLs | `images.ts` |
| `:13-31` props and defaults | `options.ts` |
| `:33-35` `clamp` | `model.ts` |
| `:57-59` renderer, clear color, `outputEncoding` | `<ThreeCanvas colorSpace={SRGBColorSpace}>` |
| `:61-66` camera and group | `GalleryScene.svelte` template |
| `:68-104` geometry, textures, materials, panels | `GalleryScene.svelte` script and template, `model.ts` |
| `:106-115` `render` | `useTask` in `GalleryScene.svelte`, `advanceElapsed` and `galleryPose` in `model.ts` |
| `:117-139` `tick`, `start`, `stop` | `$effect` with `start` and `stop` of `useTask` |
| `:141-150` `resize` | Threlte (sizes the canvas and the camera) |
| `:152-168` observers | `ThreeCanvas` (`observeVisibility`) |
| `:170-181` cleanup | `onDestroy` in `GalleryScene.svelte`, Threlte |
| `:184-203` markup | `Gallery.svelte` |
| `gallery.css` | scoped `<style>` of `Gallery.svelte`, verbatim |

- [ ] **Step 1: Check the base and the Task 1 pieces**

```bash
git diff --quiet b287380 -- legacy/src/shaders/gallery && echo unchanged
ls src/lib/scenes/ThreeCanvas.svelte src/lib/test-utils/ThreeCanvasStub.svelte src/lib/test-utils/threeExports.ts src/routes/dev/three/effects.ts src/lib/components/three.svelte.test.ts
grep -n "renderMode" src/lib/scenes/ThreeCanvas.svelte || echo "no renderMode: good"
```

Expected: `unchanged`, then the five paths, then `no renderMode: good`. If `ThreeCanvas` sets a `renderMode`, stop and ask the controller. See the notes.

- [ ] **Step 2: Move the five webp files**

```bash
mkdir -p src/lib/scenes/gallery
git mv legacy/src/shaders/gallery/assets src/lib/scenes/gallery/assets
git diff -M --cached --name-status -- legacy src/lib/scenes/gallery
```

Expected:

```
R100	legacy/src/shaders/gallery/assets/gallery-1.webp	src/lib/scenes/gallery/assets/gallery-1.webp
R100	legacy/src/shaders/gallery/assets/gallery-2.webp	src/lib/scenes/gallery/assets/gallery-2.webp
R100	legacy/src/shaders/gallery/assets/gallery-3.webp	src/lib/scenes/gallery/assets/gallery-3.webp
R100	legacy/src/shaders/gallery/assets/gallery-4.webp	src/lib/scenes/gallery/assets/gallery-4.webp
R100	legacy/src/shaders/gallery/assets/gallery-5.webp	src/lib/scenes/gallery/assets/gallery-5.webp
```

- [ ] **Step 3: Write the failing tests for the model and the image list**

Create `src/lib/scenes/gallery/model.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import {
	GALLERY_CYLINDER_ARGS,
	GALLERY_PANELS,
	advanceElapsed,
	clamp,
	galleryCanvasStyle,
	galleryPose
} from './model.js';
import { GALLERY_DEFAULTS } from './options.js';

describe('clamp', () => {
	test('keeps a value inside the range', () => {
		expect(clamp(5, 0, 3)).toBe(3);
		expect(clamp(-1, 0, 3)).toBe(0);
		expect(clamp(1.5, 0, 3)).toBe(1.5);
	});
});

describe('GALLERY_PANELS', () => {
	// Gallery.tsx:99-104
	test('has 16 panels, spaced 2.4 units apart from y = -19.2', () => {
		expect(GALLERY_PANELS).toHaveLength(16);
		expect(GALLERY_PANELS[0].positionY).toBeCloseTo(-19.2, 10);
		expect(GALLERY_PANELS[8].positionY).toBeCloseTo(0, 10);
		expect(GALLERY_PANELS[15].positionY).toBeCloseTo(16.8, 10);
	});

	test('turns each panel by 4 pi / 16 more than the one before', () => {
		expect(GALLERY_PANELS[0].rotationY).toBe(0);
		expect(GALLERY_PANELS[4].rotationY).toBeCloseTo(Math.PI, 10);
		expect(GALLERY_PANELS[15].rotationY).toBeCloseTo((15 / 16) * Math.PI * 4, 10);
	});

	// Gallery.tsx:68
	test('uses an open cylinder of radius 5 that covers 0.4 pi', () => {
		expect(GALLERY_CYLINDER_ARGS).toEqual([5, 5, 1.8, 64, 1, true, 0, Math.PI * 0.4]);
	});
});

describe('advanceElapsed', () => {
	// Gallery.tsx:106-115
	test('adds nothing on the first frame, when there is no previous time', () => {
		expect(advanceElapsed(0.5, 0, 1000, 1)).toBe(0.5);
	});

	test('adds the time since the previous frame, in seconds, times the speed', () => {
		expect(advanceElapsed(0, 1000, 1016, 1)).toBeCloseTo(0.016, 10);
		expect(advanceElapsed(1, 1000, 1020, 2)).toBeCloseTo(1.04, 10);
	});

	test('counts at most 0.05 seconds for one frame', () => {
		expect(advanceElapsed(0, 1000, 1500, 1)).toBeCloseTo(0.05, 10);
	});

	test('clamps the speed to 0 through 3', () => {
		expect(advanceElapsed(0, 1000, 1016, 10)).toBeCloseTo(0.048, 10);
		expect(advanceElapsed(0, 1000, 1016, -1)).toBe(0);
	});
});

describe('galleryPose', () => {
	// Gallery.tsx:111-112
	test('is at rest at elapsed 0', () => {
		expect(galleryPose(0)).toEqual({ rotationY: 0, positionY: 0 });
	});

	test('turns by 0.18 per second and drifts by sin(elapsed) * 1.5', () => {
		const pose = galleryPose(Math.PI / 2);
		expect(pose.rotationY).toBeCloseTo((Math.PI / 2) * 0.18, 10);
		expect(pose.positionY).toBeCloseTo(1.5, 10);
	});
});

describe('galleryCanvasStyle', () => {
	// Gallery.tsx:197-200
	test('writes the clamped opacity and the three filter functions', () => {
		expect(galleryCanvasStyle(GALLERY_DEFAULTS)).toBe(
			'opacity: 1; filter: hue-rotate(0deg) saturate(1) brightness(1);'
		);
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 0.5, hue: 90, saturation: 1.2, brightness: 0.8 })
		).toBe('opacity: 0.5; filter: hue-rotate(90deg) saturate(1.2) brightness(0.8);');
	});

	test('clamps every value to the range of its catalog control', () => {
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 9, hue: 999, saturation: -1, brightness: 9 })
		).toBe('opacity: 1; filter: hue-rotate(180deg) saturate(0) brightness(1.65);');
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 0, hue: -999, saturation: 9, brightness: 0 })
		).toBe('opacity: 0.05; filter: hue-rotate(-180deg) saturate(2) brightness(0.35);');
	});
});
```

Create `src/lib/scenes/gallery/images.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { GALLERY_IMAGE_URLS } from './images.js';

describe('GALLERY_IMAGE_URLS', () => {
	// Gallery.tsx:5-11
	test('lists the five webp files in order', () => {
		expect(GALLERY_IMAGE_URLS).toHaveLength(5);
		GALLERY_IMAGE_URLS.forEach((url, index) => {
			expect(url).toMatch(new RegExp(`gallery-${index + 1}[^/]*\\.webp$`));
		});
	});

	test('gives URLs that a browser can load, not file: URLs', () => {
		for (const url of GALLERY_IMAGE_URLS) expect(url).not.toMatch(/^file:/);
	});
});
```

- [ ] **Step 4: Run the tests and see them fail**

```bash
npx vitest run src/lib/scenes/gallery
```

Expected: both files fail, with no test run. The output has these lines:

```
 FAIL  |jsdom| src/lib/scenes/gallery/images.test.ts [ src/lib/scenes/gallery/images.test.ts ]
Error: Failed to resolve import "./images.js" from "src/lib/scenes/gallery/images.test.ts". Does the file exist?
 FAIL  |jsdom| src/lib/scenes/gallery/model.test.ts [ src/lib/scenes/gallery/model.test.ts ]
Error: Failed to resolve import "./model.js" from "src/lib/scenes/gallery/model.test.ts". Does the file exist?
```

- [ ] **Step 5: Write the options, the model and the image list**

`GALLERY_DEFAULTS` has the type `GalleryOptions`, not `as const`. With `as const`, `splitProps` gives each option the literal type of its default, for example `1`. Create `src/lib/scenes/gallery/options.ts` (React `:13-31`):

```ts
import type { HTMLAttributes } from 'svelte/elements';

// Gallery.tsx:13-22 and :24-31
export type GalleryOptions = {
	speed: number;
	scale: number;
	opacity: number;
	hue: number;
	saturation: number;
	brightness: number;
};

export const GALLERY_DEFAULTS: GalleryOptions = {
	speed: 1,
	scale: 1,
	opacity: 1,
	hue: 0,
	saturation: 1,
	brightness: 1
};

export type GalleryProps = Partial<GalleryOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof GalleryOptions>;
```

Create `src/lib/scenes/gallery/model.ts`. Each block names its React lines. `advanceElapsed` is `:107-109` as a pure function. The React `previousTime` of 0 means "no frame before". `galleryCanvasStyle` is the `style` object of `:197-200`, as a string.

```ts
import type { GalleryOptions } from './options.js';

// Gallery.tsx:33-35
export function clamp(value: number, minimum: number, maximum: number) {
	return Math.min(maximum, Math.max(minimum, value));
}

// Gallery.tsx:68. The arguments of the panel CylinderGeometry: an open cylinder of radius 5
// and height 1.8, 64 radial segments, that covers 0.4 pi of the circle.
export const GALLERY_CYLINDER_ARGS = [5, 5, 1.8, 64, 1, true, 0, Math.PI * 0.4] as const;

// Gallery.tsx:91-104. Panel i sits at y = (i - 8) * 2.4 and turns by i / 16 * 4 pi.
export const GALLERY_PANELS = Array.from({ length: 16 }, (_, index) => ({
	positionY: (index - 8) * 2.4,
	rotationY: (index / 16) * Math.PI * 4
}));

// Gallery.tsx:107-109. `time` and `previousTime` are in milliseconds. A previousTime of 0
// means that no frame came before, so nothing is added.
export function advanceElapsed(
	elapsed: number,
	previousTime: number,
	time: number,
	speed: number
): number {
	const safeSpeed = clamp(speed, 0, 3);
	if (!previousTime) return elapsed;
	return elapsed + Math.min((time - previousTime) / 1000, 0.05) * safeSpeed;
}

// Gallery.tsx:111-112
export function galleryPose(elapsed: number) {
	return { rotationY: elapsed * 0.18, positionY: Math.sin(elapsed) * 1.5 };
}

// Gallery.tsx:197-200. React put these on the canvas element.
export function galleryCanvasStyle(options: GalleryOptions): string {
	const opacity = clamp(options.opacity, 0.05, 1);
	const hue = clamp(options.hue, -180, 180);
	const saturation = clamp(options.saturation, 0, 2);
	const brightness = clamp(options.brightness, 0.35, 1.65);
	return `opacity: ${opacity}; filter: hue-rotate(${hue}deg) saturate(${saturation}) brightness(${brightness});`;
}
```

Create `src/lib/scenes/gallery/images.ts`. React built the URLs with `new URL(..., import.meta.url)` (`:5-11`). The port imports each file with `?url`, for the reason in plan 3d decision 4:

```ts
// Gallery.tsx:5-11. React built these with new URL(..., import.meta.url). That gives a file:
// URL in a server build, so the port imports each file with ?url (plan 3d decision 4).
import gallery1 from './assets/gallery-1.webp?url';
import gallery2 from './assets/gallery-2.webp?url';
import gallery3 from './assets/gallery-3.webp?url';
import gallery4 from './assets/gallery-4.webp?url';
import gallery5 from './assets/gallery-5.webp?url';

export const GALLERY_IMAGE_URLS = [gallery1, gallery2, gallery3, gallery4, gallery5] as const;
```

- [ ] **Step 6: Run the tests and see them pass**

```bash
npx vitest run src/lib/scenes/gallery
```

Expected: `Test Files  2 passed (2)` and `Tests  14 passed (14)`.

- [ ] **Step 7: Write the failing component test and the failing scene test**

The component test replaces `ThreeCanvas` with the stub (D4), so the scene does not render. It checks the host markup, the classes, the attributes and the style strings. Create `src/lib/components/Gallery.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers } from '../test-utils/observers.js';

// jsdom has no WebGL. The stub keeps the host element of ThreeCanvas and drops the scene.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

import Gallery from './Gallery.svelte';

function mountGallery(props: Record<string, unknown> = {}) {
	const component = mount(Gallery, { target: document.body, props });
	flushSync();
	const host = document.body.querySelector<HTMLElement>(':scope > div')!;
	const canvas = host.querySelector<HTMLElement>('.gallery__canvas')!;
	return { component, host, canvas };
}

describe('Gallery', () => {
	beforeEach(() => {
		installFakeObservers();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// Gallery.tsx:184-203
	test('renders the React host, with the fixed attributes', () => {
		const { host } = mountGallery();
		expect(host.className).toMatch(/^threeui-background gallery( svelte-\w+)?$/);
		expect(host.getAttribute('data-mode')).toBe('light');
		expect(host.getAttribute('role')).toBe('img');
		expect(host.getAttribute('aria-label')).toBe('Rotating cylindrical image gallery');
	});

	test('renders one hidden canvas box that holds the canvas, with the filter of the defaults', () => {
		const { host, canvas } = mountGallery();
		expect([...host.children]).toEqual([canvas]);
		expect(canvas.getAttribute('aria-hidden')).toBe('true');
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 1; filter: hue-rotate(0deg) saturate(1) brightness(1);'
		);
		expect(canvas.querySelector(':scope > [data-three-canvas]')).not.toBeNull();
	});

	test('puts the opacity and the filter in the style, and clamps them', () => {
		const { canvas } = mountGallery({ opacity: 0.4, hue: 45, saturation: 1.5, brightness: 1.2 });
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 0.4; filter: hue-rotate(45deg) saturate(1.5) brightness(1.2);'
		);
	});

	test('clamps each value to the range of its catalog control', () => {
		const { canvas } = mountGallery({ opacity: 0, hue: -400, saturation: 5, brightness: 0 });
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 0.05; filter: hue-rotate(-180deg) saturate(2) brightness(0.35);'
		);
	});

	test('updates the style when a prop changes', () => {
		const props = $state({ hue: 0 });
		const { canvas } = mountGallery(props);
		props.hue = 90;
		flushSync();
		expect(canvas.getAttribute('style')).toContain('hue-rotate(90deg)');
	});

	test('does not write the scene options as attributes', () => {
		const { host } = mountGallery({ speed: 2, scale: 1.2, opacity: 0.5, hue: 10 });
		for (const name of ['speed', 'scale', 'opacity', 'hue', 'saturation', 'brightness']) {
			expect(host.hasAttribute(name)).toBe(false);
		}
	});

	test('adds the class, the style and other attributes to the host', () => {
		const { host } = mountGallery({
			class: 'hero-gallery',
			style: 'top: 4px',
			id: 'g',
			'aria-label': 'Our work'
		});
		expect(host.classList.contains('threeui-background')).toBe(true);
		expect(host.classList.contains('gallery')).toBe(true);
		expect(host.classList.contains('hero-gallery')).toBe(true);
		expect(host.getAttribute('style')).toBe('top: 4px;');
		expect(host.id).toBe('g');
		expect(host.getAttribute('aria-label')).toBe('Our work');
	});

	test('unmounts without error', () => {
		const { component } = mountGallery();
		expect(() => unmount(component)).not.toThrow();
		expect(document.body.children).toHaveLength(0);
	});
});
```

Svelte writes `style="top: 4px;"` with a closing semicolon, so the test expects it.

The scene test needs a fake Threlte, because jsdom has no WebGL. `FakeThrelteObject.svelte` stands for every `<T.*>` element. It records its props, and it gives a plain object to `oncreate`. A read of a recorded prop gives the current value, as in Threlte. Create `src/lib/test-utils/fakeThrelte.ts`:

```ts
/**
 * What a scene test needs from a fake Threlte. FakeThrelteObject.svelte adds one entry here
 * for each `<T.*>` element that a scene renders, in render order.
 */
export type FakeThrelteEntry = {
	/** The props of the element. A read gives the current value, as in Threlte. */
	props: Record<string, unknown>;
	/** True if the element has an `oncreate` prop. */
	readonly hasOncreate: boolean;
	/** The object that `oncreate` received. */
	ref: { rotation: { y: number }; position: { y: number } };
};

export const created: FakeThrelteEntry[] = [];
```

Create `src/lib/test-utils/FakeThrelteObject.svelte`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { created } from './fakeThrelte.js';

	// Stands for every `<T.*>` element in a scene test. It builds a plain object, gives it to
	// `oncreate`, and renders its children, like a Threlte element that has a parent.
	let {
		oncreate,
		children,
		...rest
	}: { oncreate?: (ref: unknown) => void; children?: Snippet; [key: string]: unknown } = $props();

	const ref = { rotation: { y: 0 }, position: { y: 0 } };
	created.push({
		get props() {
			return rest;
		},
		get hasOncreate() {
			return oncreate !== undefined;
		},
		ref
	});
	$effect(() => {
		oncreate?.(ref);
	});
</script>

{@render children?.()}
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/test-utils/FakeThrelteObject.svelte --svelte-version 5.61.1`

Expected: `issues: []`. It prints one suggestion about calling `oncreate` in an `$effect`. Ignore it. Threlte also calls `oncreate` in an effect.

Create `src/lib/scenes/gallery/GalleryScene.svelte.test.ts`. The mock of `three` replaces only `TextureLoader`, so no image loads. The test calls the frame task by hand, with a fixed `performance.now`. It reads the group pose and the props of the elements.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { Texture, SRGBColorSpace } from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { created } from '../../test-utils/fakeThrelte.js';
import { GALLERY_IMAGE_URLS } from './images.js';
import { GALLERY_DEFAULTS, type GalleryOptions } from './options.js';

// jsdom has no WebGL, so the scene runs against a fake Threlte and a fake texture loader.
const { tasks, loads, invalidate } = vi.hoisted(() => ({
	tasks: [] as { callback: () => void; started: boolean }[],
	loads: [] as { url: string; texture: unknown; onLoad: () => void }[],
	invalidate: vi.fn()
}));

vi.mock('@threlte/core', async () => {
	const FakeObject = (await import('../../test-utils/FakeThrelteObject.svelte')).default;
	return {
		// Every <T.*> element is the same fake.
		T: new Proxy({}, { get: () => FakeObject }),
		useThrelte: () => ({ renderer: { capabilities: { getMaxAnisotropy: () => 16 } }, invalidate }),
		useTask: (callback: () => void) => {
			const task = { callback, started: true };
			tasks.push(task);
			return {
				start: () => {
					task.started = true;
				},
				stop: () => {
					task.started = false;
				}
			};
		}
	};
});

vi.mock('three', async (importOriginal) => {
	const actual = await importOriginal<typeof import('three')>();
	return {
		...actual,
		TextureLoader: class {
			load(url: string, onLoad: () => void) {
				const texture = new actual.Texture();
				loads.push({ url, texture, onLoad });
				return texture;
			}
		}
	};
});

import GalleryScene from './GalleryScene.svelte';

function mountScene(options: Partial<GalleryOptions> = {}, paused = false) {
	const props = $state({ options: { ...GALLERY_DEFAULTS, ...options }, paused });
	const component = mount(GalleryScene, { target: document.body, props });
	flushSync();
	const group = created.find((entry) => entry.hasOncreate)!;
	return { props, component, group, task: tasks[0] };
}

describe('GalleryScene', () => {
	let now: number;

	beforeEach(() => {
		created.length = 0;
		tasks.length = 0;
		loads.length = 0;
		invalidate.mockClear();
		now = 1000;
		vi.spyOn(performance, 'now').mockImplementation(() => now);
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => ({ matches: false }))
		);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// Gallery.tsx:78-89
	test('loads the five images, as sRGB textures with anisotropy 8', () => {
		mountScene();
		expect(loads.map((load) => load.url)).toEqual([...GALLERY_IMAGE_URLS]);
		for (const load of loads) {
			expect((load.texture as Texture).colorSpace).toBe(SRGBColorSpace);
			expect((load.texture as Texture).anisotropy).toBe(8);
		}
	});

	// Gallery.tsx:91-97 and :99-104
	test('renders 16 materials that share the 5 textures, with the React settings', () => {
		mountScene();
		const materials = created.filter((entry) => 'map' in entry.props);
		expect(materials).toHaveLength(16);
		materials.forEach((material, index) => {
			expect(material.props.map).toBe(loads[index % 5].texture);
			expect(material.props.opacity).toBe(0.85);
			expect(material.props.toneMapped).toBe(false);
			expect(material.props.transparent).toBe(true);
		});
		const meshes = created.filter((entry) => 'geometry' in entry.props);
		expect(meshes).toHaveLength(16);
		expect(new Set(meshes.map((mesh) => mesh.props.geometry)).size).toBe(1);
		expect(meshes[3].props['position.y']).toBeCloseTo((3 - 8) * 2.4, 10);
	});

	// Gallery.tsx:61-63
	test('uses the React camera', () => {
		mountScene();
		const camera = created.find((entry) => entry.props.fov !== undefined)!;
		expect(camera.props).toMatchObject({ fov: 35, near: 0.1, far: 100, 'position.z': 18, makeDefault: true });
	});

	test('asks for a frame when a texture loads, and disposes a texture that loads after unmount', () => {
		const { component } = mountScene();
		loads[0].onLoad();
		expect(invalidate).toHaveBeenCalledTimes(1);

		unmount(component);
		const dispose = vi.spyOn(loads[1].texture as Texture, 'dispose');
		invalidate.mockClear();
		loads[1].onLoad();
		expect(dispose).toHaveBeenCalled();
		expect(invalidate).not.toHaveBeenCalled();
	});

	// Gallery.tsx:108 and :113
	test('clamps the scale to 0.7 through 1.35', () => {
		const { props, group } = mountScene({ scale: 5 });
		expect(group.props.scale).toBe(1.35);
		props.options = { ...GALLERY_DEFAULTS, scale: 0.1 };
		flushSync();
		expect(group.props.scale).toBe(0.7);
	});

	// Gallery.tsx:106-115. 16.667 ms is one frame of the parity frame clock.
	test('moves the group by 0.18 turns per second of elapsed time', () => {
		const { group, task } = mountScene();
		now = 1000 + 1000 / 60;
		task.callback();
		const elapsed = 1 / 60;
		expect(group.ref.rotation.y).toBeCloseTo(elapsed * 0.18, 10);
		expect(group.ref.position.y).toBeCloseTo(Math.sin(elapsed) * 1.5, 10);
	});

	test('passes the speed to the elapsed time, and reads a changed speed in the next frame', () => {
		const { props, group, task } = mountScene({ speed: 3 });
		now = 1016;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(0.016 * 3 * 0.18, 10);
		props.options = { ...GALLERY_DEFAULTS, speed: 0 };
		flushSync();
		const before = group.ref.rotation.y;
		now = 1032;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(before, 10);
	});

	// Gallery.tsx:117-139
	test('stops the task when paused, starts it again, and adds no time for the first frame after', () => {
		const { props, group, task } = mountScene();
		expect(task.started).toBe(true);

		props.paused = true;
		flushSync();
		expect(task.started).toBe(false);

		props.paused = false;
		flushSync();
		expect(task.started).toBe(true);
		now = 9000;
		task.callback();
		expect(group.ref.rotation.y).toBe(0);
		now = 9016;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(0.016 * 0.18, 10);
	});

	// Gallery.tsx:76 and :128-131
	test('never runs the task in reduced motion', () => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
		);
		const { task } = mountScene();
		expect(task.started).toBe(false);
	});
});
```

- [ ] **Step 8: Run both tests and see them fail**

```bash
npx vitest run src/lib/components/Gallery.svelte.test.ts src/lib/scenes/gallery/GalleryScene.svelte.test.ts
```

Expected: both files fail, with no test run. The output has these lines:

```
 FAIL  |jsdom| src/lib/components/Gallery.svelte.test.ts [ src/lib/components/Gallery.svelte.test.ts ]
Error: Failed to resolve import "./Gallery.svelte" from "src/lib/components/Gallery.svelte.test.ts". Does the file exist?
 FAIL  |jsdom| src/lib/scenes/gallery/GalleryScene.svelte.test.ts [ src/lib/scenes/gallery/GalleryScene.svelte.test.ts ]
Error: Failed to resolve import "./GalleryScene.svelte" from "src/lib/scenes/gallery/GalleryScene.svelte.test.ts". Does the file exist?
```

- [ ] **Step 9: Write GalleryScene.svelte**

The scene mounts only in the browser, inside the `Canvas` of `ThreeCanvas`. So `window` and `performance` are safe in its script. Create `src/lib/scenes/gallery/GalleryScene.svelte`.

Each change from React is below as a before and after, with the reason:

| React | Port | Reason |
| --- | --- | --- |
| `new THREE.WebGLRenderer(...)`, `setClearColor(0x000000, 0)`, `renderer.outputEncoding = THREE.sRGBEncoding` (`:57-59`) | `<ThreeCanvas colorSpace={SRGBColorSpace}>` in `Gallery.svelte` | The wrapper makes the renderer. A renderer with `alpha: true` clears to alpha 0, so `setClearColor` adds nothing. r187 has `outputColorSpace`, which the `colorSpace` prop sets. |
| `texture.encoding = THREE.sRGBEncoding` (`:86`) | `texture.colorSpace = SRGBColorSpace` | r187 renamed the property. |
| `new THREE.PerspectiveCamera(35, 1, 0.1, 100)`, `camera.aspect = ...`, `updateProjectionMatrix()` (`:62-63`, `:147-148`) | `<T.PerspectiveCamera makeDefault ...>` | If the canvas size changes, Threlte sets the aspect. |
| `loader.load(url, () => { if (disposed) {...} renderer.render(scene, camera) })` (`:79-85`) | `loader.load(url, () => { if (destroyed) ... else invalidate() })` | Threlte owns the render call. `invalidate()` asks for a frame. This matters in reduced motion, where no task runs. |
| `render(time = performance.now())` and `tick(time)` (`:106-125`) | one `useTask` callback that reads `performance.now()` | The frame clock sets `performance.now()` and the `requestAnimationFrame` time to the same value. See the notes. |
| `if (previousTime) elapsed += ...` with `previousTime = 0` at the start (`:73`) | `let previousTime = performance.now()` | React ran `render()` in its first `resize()` (`:149`), which set `previousTime` at mount. The port sets it at mount too. Without it, the port adds one frame less than React. |
| `stop()` sets `previousTime = 0` (`:138`) | the `$effect` sets `previousTime = 0` in its stop branch | Same rule: the first frame after a pause adds no time. |
| `start()` calls `render(0)` in reduced motion and never starts the loop (`:128-131`) | the `$effect` never starts the task in reduced motion | The port draws the rest pose, `elapsed` 0. React does not. Its `render(0)` follows the `render()` of the first `resize()`, which sets `previousTime` to `performance.now()`. So `render(0)` adds `(0 - previousTime) / 1000`, a negative number with no lower bound. The React still pose depends on the page age. See the notes. |
| `gallery.scale.setScalar(safeScale)` in each frame (`:113`) | `scale={safeScale}` on `<T.Group>`, a `$derived` value | A prop change in reduced motion now applies at once. React applied it only on the next resize. |
| `geometry.dispose()`, `materials.forEach(dispose)`, `textures.forEach(dispose)`, `renderer.dispose()` (`:177-180`) | `onDestroy` disposes the geometry and the textures | Threlte disposes the 16 materials, which are `<T.MeshBasicMaterial>` children. On unmount of the canvas, Threlte disposes the renderer. |

```svelte
<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { CylinderGeometry, DoubleSide, SRGBColorSpace, TextureLoader, type Group } from 'three';
	import { GALLERY_IMAGE_URLS } from './images.js';
	import {
		GALLERY_CYLINDER_ARGS,
		GALLERY_PANELS,
		advanceElapsed,
		clamp,
		galleryPose
	} from './model.js';
	import type { GalleryOptions } from './options.js';

	let { options, paused }: { options: GalleryOptions; paused: boolean } = $props();

	const { renderer, invalidate } = useThrelte();

	// Gallery.tsx:76. The scene mounts only in the browser, at the time that React ran its effect.
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	let destroyed = false;

	// Gallery.tsx:68-89. One geometry for all 16 panels, and one texture for each image.
	const geometry = new CylinderGeometry(...GALLERY_CYLINDER_ARGS);
	const loader = new TextureLoader();
	const textures = GALLERY_IMAGE_URLS.map((url) => {
		// Gallery.tsx:79-85. Threlte renders a frame only when a task runs or a prop changes.
		// In reduced motion no task runs, so a loaded texture asks for a frame, as React rendered.
		const texture = loader.load(url, () => {
			if (destroyed) texture.dispose();
			else invalidate();
		});
		// React: texture.encoding = THREE.sRGBEncoding (:86)
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
		return texture;
	});

	// Gallery.tsx:108 and :113. React read the scale in every frame.
	const safeScale = $derived(clamp(options.scale, 0.7, 1.35));

	// Plain variables: the frame task moves the group and reads them. No reactivity needed.
	let group: Group | undefined;
	let elapsed = 0;
	// React set this in its first resize render (:110, :149), at mount.
	let previousTime = performance.now();

	// Gallery.tsx:106-115, without the render call, which Threlte makes after the tasks.
	const { start, stop } = useTask(() => {
		if (!group) return;
		const time = performance.now();
		elapsed = advanceElapsed(elapsed, previousTime, time, options.speed);
		previousTime = time;
		const pose = galleryPose(elapsed);
		group.rotation.y = pose.rotationY;
		group.position.y = pose.positionY;
	});

	// Gallery.tsx:117-139. In reduced motion the task never starts, so the scene stays at rest
	// (elapsed 0). React drew one still frame with render(0), after a render at performance.now().
	// That adds (0 - previousTime) / 1000 to elapsed, a negative number with no lower bound,
	// so the React still pose depends on the page age. The port cannot match it.
	// A pause resets previousTime, so the first frame after it adds no time.
	$effect(() => {
		if (reducedMotion || paused) {
			stop();
			previousTime = 0;
		} else {
			start();
		}
	});

	onDestroy(() => {
		destroyed = true;
		geometry.dispose();
		textures.forEach((texture) => texture.dispose());
	});
</script>

<!-- Gallery.tsx:61-63 -->
<T.PerspectiveCamera makeDefault fov={35} near={0.1} far={100} position.z={18} />

<!-- Gallery.tsx:65-66 and :91-104. The 16 materials share the 5 textures, as in React. -->
<T.Group
	oncreate={(ref) => {
		group = ref;
	}}
	scale={safeScale}
>
	{#each GALLERY_PANELS as panel, index (index)}
		<T.Mesh {geometry} position.y={panel.positionY} rotation.y={panel.rotationY}>
			<T.MeshBasicMaterial
				map={textures[index % textures.length]}
				opacity={0.85}
				side={DoubleSide}
				toneMapped={false}
				transparent
			/>
		</T.Mesh>
	{/each}
</T.Group>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/gallery/GalleryScene.svelte --svelte-version 5.61.1`

Expected: `issues: []`. It prints two suggestions about calling `start` and `stop` in an `$effect`. Ignore them. D13 allows this case, and `OrbitalSphereScene.svelte` has the same two.

- [ ] **Step 10: Write Gallery.svelte, prove the CSS is verbatim, and delete the CSS file**

The host keeps the React markup. The canvas box `<div class="gallery__canvas">` replaces the React `<canvas class="gallery__canvas">`. It holds `aria-hidden`, the `opacity` and the `filter`. `ThreeCanvas` has no prop for `aria-hidden`. Also, a scoped `.gallery__canvas` rule cannot reach an element inside another component, and the CSS must stay verbatim. A filter on a `<div>` with one canvas child gives the same pixels as a filter on the canvas.

The fixed attributes `data-mode`, `role` and `aria-label` come before `{...split.attrs}`. So a user can override `aria-label`. React had no rest props, so this is new behavior (see the notes).

Create `src/lib/components/Gallery.svelte`. The `<style>` block is `gallery.css`, byte for byte. It needs no `:global()`, because the host and the canvas box are in this component.

```svelte
<script lang="ts">
	import { SRGBColorSpace } from 'three';
	import { splitProps } from '../attachments/splitProps.js';
	import GalleryScene from '../scenes/gallery/GalleryScene.svelte';
	import { galleryCanvasStyle } from '../scenes/gallery/model.js';
	import { GALLERY_DEFAULTS, type GalleryProps } from '../scenes/gallery/options.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	// Gallery.tsx:37-46 and :184-203. The <style> block is gallery.css, verbatim.
	let { class: className, ...rest }: GalleryProps = $props();

	const split = $derived(splitProps(rest, GALLERY_DEFAULTS));
	const options = $derived({ ...GALLERY_DEFAULTS, ...split.options });
	const canvasStyle = $derived(galleryCanvasStyle(options));
</script>

<div
	data-mode="light"
	role="img"
	aria-label="Rotating cylindrical image gallery"
	{...split.attrs}
	class={['threeui-background', 'gallery', className]}
>
	<div class="gallery__canvas" aria-hidden="true" style={canvasStyle}>
		<ThreeCanvas colorSpace={SRGBColorSpace}>
			{#snippet children({ paused })}
				<GalleryScene {options} {paused} />
			{/snippet}
		</ThreeCanvas>
	</div>
</div>

<style>
.threeui-background.gallery {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background-color: #f1f1ef;
  background-image: radial-gradient(rgba(13, 13, 13, 0.13) 1px, transparent 1px);
  background-size: 28px 28px;
  pointer-events: none;
}

.gallery__canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/Gallery.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

```bash
diff <(git show b287380:legacy/src/shaders/gallery/gallery.css) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/components/Gallery.svelte | sed '1d;$d') && echo css verbatim
git rm legacy/src/shaders/gallery/gallery.css
```

Expected output: `css verbatim`, then `rm 'legacy/src/shaders/gallery/gallery.css'`.

`community.css` has no rule for `.gallery`. The base rules for `.threeui-background` come from `src/lib/styles/background.css`, which the component imports. So there are no dead rules to delete.

- [ ] **Step 11: Run the component test and the scene test and see them pass**

```bash
npx vitest run src/lib/components/Gallery.svelte.test.ts src/lib/scenes/gallery/GalleryScene.svelte.test.ts
```

Expected: `Test Files  2 passed (2)` and `Tests  17 passed (17)`. The component test has 8 tests, and the scene test has 9.

- [ ] **Step 12: Add the shared rows**

Append to `src/lib/three.ts`, after the last export line:

```ts
export { default as Gallery } from './components/Gallery.svelte';
export type { GalleryOptions, GalleryProps } from './scenes/gallery/options.js';
```

In `src/lib/test-utils/threeExports.ts`, add this at the end of the `THREE_EXPORTS` array. If the last entry has no trailing comma, add one first:

```ts
	// Task 4
	'Gallery',
```

In `src/lib/components/three.svelte.test.ts`, add the import next to the other component imports, and the row at the end of `PUBLIC_THREE_COMPONENTS`. If the last row has no trailing comma, add one first:

```ts
import Gallery from './Gallery.svelte';
```

```ts
	['Gallery', Gallery, '.threeui-background.gallery'],
```

In `src/routes/dev/three/effects.ts`, add `Gallery` to the import from `'#lib/three.js'`, and add the entry at the end of `THREE_DEV_EFFECTS`. If the last entry has no trailing comma, add one first:

```ts
	gallery: Gallery,
```

The key `gallery` is the catalog id (`legacy/src/data/shaders.tsx:9566`).

- [ ] **Step 13: Run all tests and the type check**

```bash
npx vitest run src/lib/scenes/gallery src/lib/components/Gallery.svelte src/lib/components/three.svelte src/lib/three.test
npm test
npm run check
```

Expected:
- The first command: `Test Files  6 passed (6)`. Task 4 adds 33 tests. The counts are 12 in `model.test.ts`, 2 in `images.test.ts` and 9 in `GalleryScene.svelte.test.ts`. Then 8 in `Gallery.svelte.test.ts`, and 2 in `three.svelte.test.ts`.
- `npm test`: every test passes.
- `npm run check`: `0 errors` and `0 warnings`. The stack trace about `legacy/vite.config.js` is known noise. The compiler gives no `css_unused_selector` warning.

- [ ] **Step 14: Prove that the site build and the package ship the webp files (D11)**

The scene runs only in the browser, so the prerendered pages hold no image URL. The proof checks the server build, the client build, the package and a plain Vite consumer.

```bash
npm run build
grep -rhoE "_app/immutable/assets/gallery-[0-9]\.[A-Za-z0-9_-]+\.webp" .svelte-kit/output/server | sort -u
ls build/_app/immutable/assets | grep gallery-
grep -rlE "gallery-[0-9]\.[A-Za-z0-9_-]+\.webp" build/_app/immutable/chunks
grep -rh "gallery-[0-9]" .svelte-kit/output/server --include='*.js' | grep -c "file:"
ls build/dev/three
ls dist/scenes/gallery/assets
grep -c "?url';" dist/scenes/gallery/images.js
npm pack --dry-run 2>&1 | grep -c "dist/scenes/gallery/assets/gallery-"
```

Expected:
- `npm run build` succeeds, and `publint` prints `All good!`.
- The server `grep` prints five lines, `_app/immutable/assets/gallery-<n>.<hash>.webp` for `n` from 1 to 5. The `grep -c` command prints `0`, because the server build has no `file:` URL for the images.
- `build/_app/immutable/assets` has the same five files with the same hashes. The files are larger than 4 kB, so Vite does not inline them.
- The `grep -rl` prints one client chunk. It holds the five `../assets/gallery-<n>.<hash>.webp` references.
- `build/dev/three` has `gallery.html` and the pages of other tasks.
- `dist/scenes/gallery/assets` lists the five files. The `?url` count is `5`, and the `npm pack` count is `5`.

Then build a plain Vite app that imports the packaged component. It shows that a consumer resolves the `?url` imports in `dist`. The folder `.g4-consumer` is temporary.

```bash
mkdir -p .g4-consumer
cat > .g4-consumer/index.html <<'EOS'
<!doctype html><html><body><div id="app"></div><script type="module" src="./main.js"></script></body></html>
EOS
cat > .g4-consumer/main.js <<'EOS'
import { mount } from 'svelte';
import Gallery from '../dist/components/Gallery.svelte';
mount(Gallery, { target: document.getElementById('app') });
EOS
cat > .g4-consumer/vite.config.mjs <<'EOS'
import { svelte } from '@sveltejs/vite-plugin-svelte';
export default { root: import.meta.dirname, plugins: [svelte()], build: { outDir: 'out', emptyOutDir: true } };
EOS
npx vite build --config .g4-consumer/vite.config.mjs
ls .g4-consumer/out/assets | grep gallery-
rm -rf .g4-consumer
```

Expected: the build succeeds, and `ls` prints five lines, `gallery-<n>-<hash>.webp`.

- [ ] **Step 15: Add the parity pair**

Add this object at the end of `tests/parity/pairs.json`. Put a comma after the object that was last before. The reference route is `/ui-elements/gallery`. The catalog category is `UI Elements` (`legacy/src/data/shaders.tsx:9566-9600`), and `categoryRouteSegment` gives `ui-elements`. The catalog defaults equal the component defaults, so the pair has no `props`.

```json
	{
		"name": "gallery",
		"reference": "/ui-elements/gallery",
		"port": "/dev/three/gallery",
		"selector": ".threeui-background.gallery",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.02
	}
```

The tolerance is `0.02`, as for the DOM and canvas pairs, and not the `0.05` of `orbital-sphere`. That pair needs `0.05` for its point cloud. The Gallery gave 0.04% in the integration run, so `0.02` leaves room. `random` is `0.37`, as for `orbital-sphere`, and not `"seeded"`. Gallery calls `Math.random` nowhere. Three.js and Threlte call it to make object UUIDs. The counts differ between the two sides (220 for React, 352 for the port in the dry run). The `"seeded"` mode compares the counts, so it marks the result as not valid. A fixed value skips that check.

- [ ] **Step 16: Run the parity pair**

```bash
npm run build && node tests/parity/run.mjs gallery
```

Expected: `match  gallery foreground 0.04% (frame 0.04%)`, with no note. Allow a drift of a few hundredths of a percent. If ports 5173 or 5174 are in use by another process, wait and run again. Do not stop a process that you did not start.

Open `tests/parity/report/index.html` and look at the three images. The difference is as follows:
- Red dots on high-contrast edges inside the panels, for example the petals and the carved wall. You cannot see them in the screenshots. One likely cause is the sRGB decode. r149 decoded the texture in the shader. r187 decodes it in the sampler. The dry run did not measure this cause.
- A few yellow pixels along some panel edges. React rounds the box height 619.875 to 620 (`Gallery.tsx:143-144`), and its canvas buffer is 1102 by 620. The Threlte canvas buffer is 1102 by 619, as measure M2 found for the orbital sphere. Before Task 1 floored the viewport in `ThreeCanvas`, these pixels were thin lines along the top edges, and the pair gave 0.35%. You cannot see the pixels either.

The parity pair cannot reach three states. One is the pause for an element outside the viewport. One is the pause in a hidden tab. One is the reduced-motion branch. The frame clock does not move the viewport, and the tool runs with motion enabled. The next step checks that the reduced-motion branch is still. It cannot check that it matches React (see the notes).

- [ ] **Step 17: Check the reduced-motion branch in a browser**

The script opens the built test page twice, once with `reducedMotion: 'reduce'` and once with `'no-preference'`. In each run it takes two screenshots 1.5 seconds apart. The reduced-motion frames must be equal and show the images. The normal frames must differ. This proves that the branch is still. It does not prove that the pose equals the React pose.

```bash
cat > .g4-reduced-motion.mjs <<'EOS'
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';

const PORT = 5190;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
for (let attempt = 0; attempt < 60; attempt += 1) {
	try {
		if ((await fetch(`http://localhost:${PORT}/`)).ok) break;
	} catch {}
	await new Promise((done) => setTimeout(done, 500));
}
const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});

async function twoShots(reducedMotion) {
	const context = await browser.newContext({ viewport: { width: 960, height: 540 }, reducedMotion });
	const page = await context.newPage();
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto(`http://localhost:${PORT}/dev/three/gallery`, { waitUntil: 'load' });
	await page.locator('.threeui-background.gallery canvas').waitFor({ state: 'visible' });
	await page.waitForTimeout(2500);
	const first = await page.screenshot();
	await page.waitForTimeout(1500);
	const second = await page.screenshot();
	await context.close();
	return { same: first.equals(second), errors, kilobytes: Math.round(first.length / 1024) };
}

const reduced = await twoShots('reduce');
const normal = await twoShots('no-preference');
console.log(`reduce: identical = ${reduced.same}, screenshot = ${reduced.kilobytes} KB, errors = ${reduced.errors.length}`);
console.log(`no-preference: identical = ${normal.same}, screenshot = ${normal.kilobytes} KB, errors = ${normal.errors.length}`);
await browser.close();
server.kill();
EOS
node .g4-reduced-motion.mjs
rm .g4-reduced-motion.mjs
```

Expected: `reduce: identical = true, screenshot = 182 KB, errors = 0` and `no-preference: identical = false, screenshot = 187 KB, errors = 0`. The sizes can differ by a few KB. A reduced-motion screenshot of about 3 KB means that the page shows only the paper grid. In that case the texture load did not call `invalidate()`.

- [ ] **Step 18: Open the dev page (manual)**

Run `npm run dev` and open `/dev/three/gallery`. Check that the 16 panels turn and drift. Open `/dev/three/gallery?props={"hue":90,"opacity":0.5}` and check that the colors shift and the panels fade. If you have no browser, skip this step, as the plan 3c rulings allow.

- [ ] **Step 19: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "$(cat <<'EOS'
Port Gallery as a declarative Threlte scene

The 16 image panels are a Threlte tree with the frame step in useTask. The five
webp files ship in the package and load with ?url imports. The canvas and the
textures use sRGB, as the r149 scene did. A reduced-motion visitor sees one
still frame.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOS
)"
```

Expected `git status --short` before the commit:

```
R  legacy/src/shaders/gallery/assets/gallery-1.webp -> src/lib/scenes/gallery/assets/gallery-1.webp
R  legacy/src/shaders/gallery/assets/gallery-2.webp -> src/lib/scenes/gallery/assets/gallery-2.webp
R  legacy/src/shaders/gallery/assets/gallery-3.webp -> src/lib/scenes/gallery/assets/gallery-3.webp
R  legacy/src/shaders/gallery/assets/gallery-4.webp -> src/lib/scenes/gallery/assets/gallery-4.webp
R  legacy/src/shaders/gallery/assets/gallery-5.webp -> src/lib/scenes/gallery/assets/gallery-5.webp
D  legacy/src/shaders/gallery/gallery.css
A  src/lib/components/Gallery.svelte
A  src/lib/components/Gallery.svelte.test.ts
M  src/lib/components/three.svelte.test.ts
A  src/lib/scenes/gallery/GalleryScene.svelte
A  src/lib/scenes/gallery/GalleryScene.svelte.test.ts
A  src/lib/scenes/gallery/images.test.ts
A  src/lib/scenes/gallery/images.ts
A  src/lib/scenes/gallery/model.test.ts
A  src/lib/scenes/gallery/model.ts
A  src/lib/scenes/gallery/options.ts
A  src/lib/test-utils/FakeThrelteObject.svelte
A  src/lib/test-utils/fakeThrelte.ts
M  src/lib/test-utils/threeExports.ts
M  src/lib/three.ts
M  src/routes/dev/three/effects.ts
M  tests/parity/pairs.json
```

Git can pair the deleted CSS file with the new `Gallery.svelte` as a rename. That is fine.

---

### Task 5: The internal ModernToggle and ShaderToggle

This task ports two internal components. `ModernToggle` is DOM and CSS. `ShaderToggle` is raw WebGL. The React folder is `legacy/src/shaders/skeuomorphic-toggle/`. This task exports nothing. Task 8 uses both in `SkeuomorphicToggleCollection`.

| Component | React source | Port file | Dev key | Root with no props |
| --- | --- | --- | --- | --- |
| `ModernToggle` | `ModernToggle.tsx:35`, `modern-toggle.css` (216 lines) | `src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte` | `modern-toggle` | `.modern-toggle` |
| `ShaderToggle` | `ShaderToggle.tsx:38`, `shader-toggle.css` (108 lines), `shaderToggleScene.ts` (199 lines), `shaderToggleGlsl.ts` (298 lines) | `src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte` | `shader-toggle` | `.shader-toggle` |

`community.css` and `styles.css` have no rule for either component. `toggleMode.ts` belongs to Task 1.

Read these rulings before you start.

1. Both components are internal (decision D1). They live in `src/lib/scenes/skeuomorphic-toggle/`. They have no row in `PUBLIC_THREE_COMPONENTS`, no name in `THREE_EXPORTS`, and no line in `three.ts`. Each has one key in `THREE_DEV_EFFECTS`.
2. `ShaderToggle` uses no Three.js. It uses `renderLoop` from plan 3c (decision D3). The scene file keeps its React name and loses its own animation loop. Ruling 8 lists the edits.
3. The defaults and the types of each component move into a small module: `modernToggle.ts` and `shaderToggle.ts`. The defaults keep the React text. The props type becomes `<Name>Props` and the options type becomes `<Name>Options` (decision D9).
4. `onChange` is not an option. The component takes it out of the props first, as `CircleButtons` does with `onclick`. Then `splitProps` sees only options and root attributes. `className` becomes `class`. `style` is a string.
5. React called `onChange` inside the state updater (`ModernToggle.tsx:119-125`). React can run an updater twice in development. The port flips `on` and calls `onChange` once.
6. `defaultOn` sets the first value only, as in React. A later change of the prop does nothing. The code reads it with `untrack`, so the compiler gives no `state_referenced_locally` warning.
7. The spring of `ModernToggle` (`ModernToggle.tsx:56-117`) is an attachment factory, `spring(on)`, on the thumb. The markup calls it with `on`, so Svelte builds a new attachment each time `on` changes. It runs the cleanup of the old one first. This is the same rule as the React effect with `[on]`. The body reads only its argument and no reactive state, as decision D6 requires. The attachment finds the switch with `thumb.parentElement`, because the thumb is the direct child of the switch. React used a second ref for this. The progress and velocity still live in `thumb.dataset`, as in React.
8. `ShaderToggle` changes in five places, and each one is listed as a `diff` in Step 12:
   - `createShaderToggleScene({ canvas, mode, speed, size, on })` becomes `createShaderToggleRenderer(canvas, getOptions, onFootprint)`. The factory has the shape that `renderLoop` needs.
   - The five setters (`setMode`, `setSpeed`, `setSize`, `setOn`, `setPointer`) become fields of the options. `render` reads them on each frame. The component clamps speed and size at the same two places as React did.
   - The scene calls `onFootprint` after each resize and after each size change. It replaces `measureSwitch` and `syncSwitchFootprint`. The component keeps the footprint in `$state` and sets the width and height of the switch with `style:` directives.
   - The scene loses `requestAnimationFrame`, `cancelAnimationFrame`, `disposed` and `handle`. `renderLoop` owns the loop. The component passes `renderOnResize: false`, because the React `resize` drew nothing.
   - The comment in `dispose` about StrictMode no longer applies. It keeps the rule that the code never forces a context loss.
9. React built the scene in an effect and caught its error with `setSupported(false)`. The port catches the error in the factory that it passes to `renderLoop`. It sets `supported` to `false` and returns `NOOP_RENDERER`. The fallback paragraph shows as in React.
10. `renderLoop` pauses the loop while the stage is off screen or the tab is hidden. React ran the loop all the time. The first frame after a pause has a long delta, and the scene clamps it to 50 milliseconds. The spring of `ModernToggle` has its own loop and does not pause. This is an accepted difference. See the notes.
11. The stage of `ShaderToggle` handles its own click, `pointermove` and `pointerleave`. These handlers come after the spread, so they win over an attribute of the same name. The props type leaves the three names out.
12. The CSS moves verbatim into the scoped `<style>` block. Every selector names markup of its own component. So no selector needs `:global()`, and the compiler reports no `css_unused_selector`. Steps 7 and 17 prove this with a `diff`. Then they remove the React CSS files with `git rm`.
13. `ModernToggle` puts its caption in a `<p>` and sets no margin. It also inherits the line height of the body. The React site sets `p { margin: 0 }` and `line-height: 22px` on the body. A page without these rules shows the switch about 6 pixels higher. This is a React behavior and the port keeps it. Task 1 loads the React base CSS of plan 3d into the `/dev/three` test route, and Step 20 adds the paragraph reset to it. Then the parity pair compares the component and not the page.
14. `shaderToggleGlsl.ts` moves with `git mv` and stays byte for byte the same (decision D1). Its two importers use the `.js` extension in the port.
15. The catalog has a route for the `modern` and the `shader` variant of `skeuomorphic-toggle`. This task adds both parity pairs. They use the internal routes `/dev/three/modern-toggle` and `/dev/three/shader-toggle`. The collection task must not add them again.

**Files:**
- Create: `src/lib/scenes/skeuomorphic-toggle/modernToggle.ts`, `src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte`, `src/lib/scenes/skeuomorphic-toggle/shaderToggle.ts`, `src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte`
- Move with `git mv`: `legacy/src/shaders/skeuomorphic-toggle/shaderToggleGlsl.ts` and `legacy/src/shaders/skeuomorphic-toggle/shaderToggleScene.ts` to `src/lib/scenes/skeuomorphic-toggle/`. The first stays unchanged. The second gets the edits of ruling 8.
- Delete with `git rm`: `legacy/src/shaders/skeuomorphic-toggle/modern-toggle.css`, `legacy/src/shaders/skeuomorphic-toggle/shader-toggle.css`
- Modify: `src/routes/dev/three/effects.ts`, `src/routes/dev/dom/react-base.css`, `tests/parity/pairs.json`
- Test: `src/lib/scenes/skeuomorphic-toggle/modernToggle.svelte.test.ts`, `src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.test.ts`, `src/lib/scenes/skeuomorphic-toggle/shaderToggle.svelte.test.ts`, `src/lib/scenes/skeuomorphic-toggle/skeuomorphicToggle.ssr.test.ts`, `src/lib/scenes/skeuomorphic-toggle/internalExports.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts`, with `ToggleMode`, `ToggleModePreference`, `clamp(value, minimum, maximum)` and `createToggleMode(getPreference): { readonly current: ToggleMode }`. Task 1 calls it only during component setup, so its `$effect` has an owner. `THREE_DEV_EFFECTS` in `src/routes/dev/three/effects.ts` and the route `/dev/three/[name]`. `DevStage` renders the effect only in the browser.
  - From plan 3c: `renderLoop`, `NOOP_RENDERER` and `FrameRenderer` from `src/lib/attachments/renderLoop.ts`, and `splitProps` from `src/lib/attachments/splitProps.ts`.
  - From plan 3d: `src/routes/dev/dom/react-base.css`.
  - Test helpers: `installFakeObservers`, `installFakeAnimationFrames`, `setDocumentHidden`, `FakeResizeObserver` and `FakeIntersectionObserver` from `src/lib/test-utils/observers.ts`, and `installRecordingContexts` and `callsTo` from `src/lib/test-utils/contexts.ts`.
- Produces:
  - `src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte`. Props type `ModernToggleProps`. Root `<div>` with the classes `modern-toggle` and the user `class`, `data-mode` and `data-state`.
  - `src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte`. Props type `ShaderToggleProps`. Same root attributes, with the class `shader-toggle`.
  - `src/lib/scenes/skeuomorphic-toggle/modernToggle.ts`: `MODERN_TOGGLE_DEFAULTS`, `ModernToggleOptions`, `ModernToggleProps`.
  - `src/lib/scenes/skeuomorphic-toggle/shaderToggle.ts`: `SHADER_TOGGLE_DEFAULTS`, `ShaderToggleOptions`, `ShaderToggleProps`.
  - `src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.ts`: `createShaderToggleRenderer`, `ShaderToggleSceneOptions`, `SwitchFootprint`.
  - `src/lib/scenes/skeuomorphic-toggle/shaderToggleGlsl.ts`: `SHADER_TOGGLE_VERTEX`, `buildShaderToggleFragment`. Unchanged.
  - Dev keys `modern-toggle` and `shader-toggle`.
  - Parity pairs `skeuomorphic-toggle-modern` and `skeuomorphic-toggle-shader`.

- [ ] **Step 1: Check the React sources and the pieces of Task 1**

The line numbers in this task are from commit `b287380`. Check that the files have not changed since then:

```bash
git diff --quiet b287380 -- \
  legacy/src/shaders/skeuomorphic-toggle/ModernToggle.tsx \
  legacy/src/shaders/skeuomorphic-toggle/ShaderToggle.tsx \
  legacy/src/shaders/skeuomorphic-toggle/modern-toggle.css \
  legacy/src/shaders/skeuomorphic-toggle/shader-toggle.css \
  legacy/src/shaders/skeuomorphic-toggle/shaderToggleScene.ts \
  legacy/src/shaders/skeuomorphic-toggle/shaderToggleGlsl.ts \
  legacy/src/shaders/community.css && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Check that Task 1 made the pieces that this task uses:

```bash
ls src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts "src/routes/dev/three/effects.ts" "src/routes/dev/three/[name]/+page.svelte"
grep -n "export function createToggleMode\|export function clamp\|export type ToggleMode" src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts
```

Expected output: the three paths, then four `export` lines, because the pattern for `ToggleMode` also matches `ToggleModePreference`. If a path is missing, stop. This task runs after Task 1.

- [ ] **Step 2: Write the failing test of ModernToggle**

The test replaces the layout of jsdom, which has none. It gives the switch a width of 100, the thumb an offset of 5 and a width of 40. So the thumb travels 100 - 2 * 5 - 40 = 50 pixels. jsdom rewrites the transform string that the code writes, so the helper `transformOf` reads its numbers. The spring tests step a fake frame clock and check the values of the React formula.

Create `src/lib/scenes/skeuomorphic-toggle/modernToggle.svelte.test.ts`:

```ts
import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeAnimationFrames } from '../../test-utils/observers.js';
import ModernToggle from './ModernToggle.svelte';
import { MODERN_TOGGLE_DEFAULTS, type ModernToggleProps } from './modernToggle.js';

let component: ReturnType<typeof mount> | undefined;
let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion = false;

function render(props: ModernToggleProps = {}) {
	component = mount(ModernToggle, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.firstElementChild as HTMLDivElement;
	return {
		root,
		button: root.querySelector<HTMLButtonElement>('button')!,
		thumb: root.querySelector<HTMLSpanElement>('.modern-toggle__thumb')!,
		caption: root.querySelector<HTMLParagraphElement>('.modern-toggle__caption')!
	};
}

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/**
 * The numbers of the thumb transform. jsdom rewrites the string that the code writes, for
 * example `translate3d(50.00px, 0, 0) scale(1.0000, 1.0000)` becomes `translate3d(50px, 0px, 0px) scale(1)`.
 */
function transformOf(thumb: HTMLElement) {
	const match = /translate3d\(([-\d.]+)px.*scale\(([-\d.]+)(?:, ([-\d.]+))?\)/.exec(thumb.style.transform)!;
	const [, x, scaleX, scaleY] = match;
	return { x: Number(x), scaleX: Number(scaleX), scaleY: Number(scaleY ?? scaleX) };
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

beforeEach(() => {
	reducedMotion = false;
	frames = installFakeAnimationFrames();
	vi.spyOn(performance, 'now').mockReturnValue(0);
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
	// jsdom has no layout. These sizes give the thumb a travel of 100 - 2 * 5 - 40 = 50 pixels.
	vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
	vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(5);
	vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
});

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.documentElement.removeAttribute('data-theme');
	document.documentElement.removeAttribute('data-scheme');
	document.documentElement.className = '';
	document.body.innerHTML = '';
});

describe('MODERN_TOGGLE_DEFAULTS', () => {
	test('keeps the React defaults', () => {
		expect(MODERN_TOGGLE_DEFAULTS).toEqual({
			mode: 'auto',
			defaultOn: true,
			label: 'Live Sync',
			size: 1,
			opacity: 1,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});
});

describe('ModernToggle markup', () => {
	test('renders the React markup with no props', () => {
		const { root, button, thumb, caption } = render();

		expect(reactClasses(root)).toEqual(['modern-toggle']);
		expect(tags(root)).toEqual(['div', 'div']);
		expect(reactClasses(root.children[0])).toEqual(['modern-toggle__halo']);
		expect(root.children[0].getAttribute('aria-hidden')).toBe('true');
		expect(reactClasses(root.children[1])).toEqual(['modern-toggle__stack']);
		expect(tags(root.children[1])).toEqual(['button', 'p']);

		expect(button.type).toBe('button');
		expect(reactClasses(button)).toEqual(['modern-toggle__switch']);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(tags(button)).toEqual(['span', 'span']);
		expect(reactClasses(button.children[0])).toEqual(['modern-toggle__track']);
		expect(button.children[0].getAttribute('aria-hidden')).toBe('true');
		expect(thumb.getAttribute('aria-hidden')).toBe('true');

		const mark = thumb.querySelector('.modern-toggle__mark')!;
		const [check, dash] = [...mark.querySelectorAll('svg')];
		expect(tags(thumb)).toEqual(['span']);
		expect(check.getAttribute('viewBox')).toBe('0 0 24 24');
		expect(check.dataset.mark).toBe('check');
		expect(check.querySelector('path')!.getAttribute('d')).toBe('M5 12.8 9.6 17.4 19 8');
		expect(dash.dataset.mark).toBe('dash');
		expect(dash.querySelector('path')!.getAttribute('d')).toBe('M6.5 12h11');

		expect(reactClasses(caption)).toEqual(['modern-toggle__caption']);
		expect(tags(caption)).toEqual(['span', 'b']);
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
	});

	test('writes the five style values of the stage, in the React order', () => {
		const { root } = render();

		expect(
			root
				.getAttribute('style')!
				.startsWith(
					'--modern-toggle-scale: 1; --modern-toggle-hue: 0deg; --modern-toggle-saturation: 1; ' +
						'--modern-toggle-brightness: 1; opacity: 1'
				)
		).toBe(true);
	});

	test('clamps size, hue, saturation, brightness and opacity', () => {
		const { root } = render({ size: 9, hue: -400, saturation: 5, brightness: 0, opacity: 0 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('2.5');
		expect(root.style.getPropertyValue('--modern-toggle-hue')).toBe('-180deg');
		expect(root.style.getPropertyValue('--modern-toggle-saturation')).toBe('2');
		expect(root.style.getPropertyValue('--modern-toggle-brightness')).toBe('0.35');
		expect(root.style.opacity).toBe('0.05');
	});

	test('passes unclamped values that are in range', () => {
		const { root } = render({ size: 1.5, hue: 40, saturation: 0.5, brightness: 1.2, opacity: 0.6 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('1.5');
		expect(root.style.getPropertyValue('--modern-toggle-hue')).toBe('40deg');
		expect(root.style.getPropertyValue('--modern-toggle-saturation')).toBe('0.5');
		expect(root.style.getPropertyValue('--modern-toggle-brightness')).toBe('1.2');
		expect(root.style.opacity).toBe('0.6');
	});

	test('puts the user style after the custom properties, so it wins', () => {
		const { root } = render({ style: 'opacity: 0.5; margin: 3px' });

		expect(root.style.opacity).toBe('0.5');
		expect(root.style.margin).toBe('3px');
	});

	test('merges the class prop after the root class', () => {
		const { root } = render({ class: 'probe' });

		expect(reactClasses(root)).toEqual(['modern-toggle', 'probe']);
	});

	test('puts HTML attributes on the root and keeps options and onChange off it', () => {
		const { root } = render({
			id: 'toggle',
			'aria-label': 'Sync',
			onChange: () => {},
			label: 'Go',
			size: 2,
			defaultOn: false,
			mode: 'light'
		});

		expect(root.id).toBe('toggle');
		expect(root.getAttribute('aria-label')).toBe('Sync');
		for (const name of ['onChange', 'onchange', 'label', 'size', 'defaultOn', 'defaulton', 'mode']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
	});

	test('keeps an attachment key from the user on the root', () => {
		const seen: Element[] = [];
		const { root } = render({ [createAttachmentKey()]: (element: Element) => void seen.push(element) });

		expect(seen).toEqual([root]);
	});

	test('uses the default for an undefined option', () => {
		const { button, caption } = render({ label: undefined, defaultOn: undefined });

		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
	});
});

describe('ModernToggle mode', () => {
	test.each([
		['light', 'light'],
		['dark', 'dark']
	] as const)('mode %s sets data-mode %s', (mode, expected) => {
		const { root } = render({ mode });

		expect(root.dataset.mode).toBe(expected);
	});

	test('auto reads data-theme before the system setting', () => {
		document.documentElement.dataset.theme = 'light';
		const { root } = render();

		expect(root.dataset.mode).toBe('light');
	});

	test.each([
		[true, 'dark'],
		[false, 'light']
	])('auto reads the system setting when the page declares nothing: dark %s', (dark, expected) => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: query === '(prefers-color-scheme: dark)' ? dark : false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
		const { root } = render({ mode: 'auto' });

		expect(root.dataset.mode).toBe(expected);
	});

	test('auto follows a change of data-theme', async () => {
		document.documentElement.dataset.theme = 'dark';
		const { root } = render();
		expect(root.dataset.mode).toBe('dark');

		document.documentElement.dataset.theme = 'light';
		// A MutationObserver reports in a microtask.
		await Promise.resolve();
		flushSync();

		expect(root.dataset.mode).toBe('light');
	});

	test('an unknown mode acts as auto', () => {
		document.documentElement.dataset.theme = 'light';
		const { root } = render({ mode: 'toString' as never });

		expect(root.dataset.mode).toBe('light');
	});
});

describe('ModernToggle switch', () => {
	test.each([
		[undefined, 'on', 'true', 'On'],
		[true, 'on', 'true', 'On'],
		[false, 'off', 'false', 'Off']
	])('defaultOn %s gives data-state %s', (defaultOn, state, checked, text) => {
		const { root, button, caption } = render({ defaultOn });

		expect(root.dataset.state).toBe(state);
		expect(button.getAttribute('aria-checked')).toBe(checked);
		expect(caption.querySelector('b')!.textContent).toBe(text);
	});

	test('a click flips the state and calls onChange once with the new value', () => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange });

		button.click();
		flushSync();
		expect(root.dataset.state).toBe('off');
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(caption.querySelector('b')!.textContent).toBe('Off');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);

		button.click();
		flushSync();
		expect(root.dataset.state).toBe('on');
		expect(onChange).toHaveBeenCalledTimes(2);
		expect(onChange).toHaveBeenLastCalledWith(true);
	});

	test('a click works with no onChange', () => {
		const { root, button } = render({ defaultOn: false });

		button.click();
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('changing defaultOn after mount does not change the state', () => {
		const props = $state<ModernToggleProps>({ defaultOn: true });
		component = mount(ModernToggle, { target: document.body, props });
		flushSync();
		const root = document.body.firstElementChild as HTMLDivElement;

		props.defaultOn = false;
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('a new label reaches the aria-label and the caption', () => {
		const props = $state<ModernToggleProps>({ label: 'One' });
		component = mount(ModernToggle, { target: document.body, props });
		flushSync();
		const root = document.body.firstElementChild as HTMLDivElement;

		props.label = 'Two';
		flushSync();

		expect(root.querySelector('button')!.getAttribute('aria-label')).toBe('Two');
		expect(root.querySelector('.modern-toggle__caption span')!.textContent).toBe('Two');
	});
});

describe('ModernToggle spring', () => {
	test('puts an on thumb at the end of its travel after the first frame', () => {
		const { thumb } = render();

		frames.step(16);

		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
		expect(thumb.style.transformOrigin).toBe('right center');
		expect(frames.pending).toBe(0);
	});

	test('puts an off thumb at the start of its travel after the first frame', () => {
		const { thumb } = render({ defaultOn: false });

		frames.step(16);

		expect(thumb.dataset.progress).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 0, scaleX: 1, scaleY: 1 });
		expect(frames.pending).toBe(0);
	});

	test('runs the spring step of the React code for the first frame after a click', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);

		button.click();
		flushSync();
		frames.step(16);

		// delta 0.016. velocity = (1 * 210 - 0) * 0.016. value = velocity * 0.016.
		expect(Number(thumb.dataset.velocity)).toBeCloseTo(3.36, 10);
		expect(Number(thumb.dataset.progress)).toBeCloseTo(0.05376, 10);
		expect(thumb.style.transformOrigin).toBe('right center');
		expect(transformOf(thumb)).toEqual({ x: 2.69, scaleX: 1.0896, scaleY: 0.944 });
		expect(frames.pending).toBe(1);
	});

	test('limits one step to 32 milliseconds', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);

		button.click();
		flushSync();
		frames.step(5000);

		expect(Number(thumb.dataset.velocity)).toBeCloseTo(6.72, 10);
	});

	test('settles on the target and stops asking for frames', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();

		let time = 16;
		for (let index = 0; index < 600 && frames.pending; index += 1) frames.step((time += 16));

		expect(frames.pending).toBe(0);
		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
	});

	test('a click during a move starts from the stored progress and velocity', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();
		frames.step(32);
		frames.step(48);
		const progress = Number(thumb.dataset.progress);
		const velocity = Number(thumb.dataset.velocity);

		button.click();
		flushSync();

		// The old frame request is gone. The new effect keeps the stored values.
		expect(frames.pending).toBe(1);
		expect(Number(thumb.dataset.progress)).toBe(progress);
		expect(Number(thumb.dataset.velocity)).toBe(velocity);
		// The target is now 0, so the spring pulls the velocity down.
		frames.step(64);
		expect(Number(thumb.dataset.velocity)).toBeLessThan(velocity);
	});

	test('with reduced motion, puts the thumb at the target at once and asks for no frame', () => {
		reducedMotion = true;
		const { button, thumb } = render({ defaultOn: false });

		expect(thumb.dataset.progress).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 0, scaleX: 1, scaleY: 1 });
		button.click();
		flushSync();

		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
		expect(frames.pending).toBe(0);
	});

	test('cancels the pending frame when the component unmounts', () => {
		const { button } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();
		expect(frames.pending).toBe(1);

		unmount(component!);
		component = undefined;

		expect(frames.pending).toBe(0);
	});
});
```

- [ ] **Step 3: Run the test and see it fail**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/modernToggle.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "./ModernToggle.svelte"` (or `./modernToggle.js`). No test runs.

- [ ] **Step 4: Write the types and defaults module**

Create `src/lib/scenes/skeuomorphic-toggle/modernToggle.ts`. It keeps the React formatting: two spaces and double quotes. Lines 5 to 33 of `ModernToggle.tsx` give the defaults object, and lines 6 to 17 give the props. The edits are these:

- The import comes from `svelte/elements`, not `react`. It adds `ClassValue` and `HTMLAttributes`.
- The props type splits into `ModernToggleOptions` (the eight values that `splitProps` reads) and `ModernToggleProps`.
- `className` becomes `class`. `style` becomes a string. The root attributes join the type (decision D9).

```ts
// ModernToggle.tsx:5-33. Plan 3e Task 5 lists each edit.
import type { ClassValue, HTMLAttributes } from "svelte/elements";
import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `MODERN_TOGGLE_DEFAULTS`. */
export type ModernToggleOptions = {
  mode: ToggleModePreference;
  defaultOn: boolean;
  label: string;
  size: number;
  opacity: number;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, a string `style`, and the root attributes. */
export type ModernToggleProps = Partial<ModernToggleOptions> & {
  onChange?: (on: boolean) => void;
  class?: ClassValue;
  style?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof ModernToggleOptions | "class" | "style">;

export const MODERN_TOGGLE_DEFAULTS = {
  mode: "auto" as ToggleModePreference,
  defaultOn: true,
  label: "Live Sync",
  size: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;
```

Check that the defaults object is the React text:

```bash
diff <(sed -n '/^export const MODERN_TOGGLE_DEFAULTS/,/^} as const;/p' legacy/src/shaders/skeuomorphic-toggle/ModernToggle.tsx) <(sed -n '/^export const MODERN_TOGGLE_DEFAULTS/,/^} as const;/p' src/lib/scenes/skeuomorphic-toggle/modernToggle.ts) && echo defaults verbatim
```

Expected output: `defaults verbatim`.

- [ ] **Step 5: Write ModernToggle**

Create `src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte`. The script is `ModernToggle.tsx:35-134` and the markup is lines 136 to 164. The `<style>` block is `modern-toggle.css` with no indentation, so that Step 7 can prove it with a `diff`. The comments name the React lines.

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		MODERN_TOGGLE_DEFAULTS,
		type ModernToggleOptions,
		type ModernToggleProps
	} from './modernToggle.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// ModernToggle.tsx:35-48. The React default parameters become MODERN_TOGGLE_DEFAULTS and splitProps.
	let { onChange, class: className, style, ...rest }: ModernToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ModernToggleOptions = MODERN_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// ModernToggle.tsx:49. useToggleMode becomes createToggleMode.
	const resolvedMode = createToggleMode(() => options.mode);
	// ModernToggle.tsx:50. defaultOn sets the first value only, as in React.
	let on = $state(untrack(() => options.defaultOn));

	/* A light spring rather than an eased transition: the knob leans into the
	   travel, trails a little squash behind it, and settles with one small
	   overshoot. Damping ratio ~0.67 — enough to read as a spring, well short
	   of bouncy. */
	// ModernToggle.tsx:56-117. The effect that depends on [on] becomes an attachment factory.
	// The markup calls `spring(on)`, so Svelte builds a new attachment each time `on` changes. It runs
	// the cleanup of the old one first. The body reads only its argument, never reactive state.
	const spring = (on: boolean): Attachment<HTMLSpanElement> => (thumb) => {
		const control = thumb.parentElement as HTMLButtonElement;

		const reduceMotion = typeof window !== 'undefined'
			&& window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const target = on ? 1 : 0;
		let value = Number(thumb.dataset.progress ?? (on ? 1 : 0));
		let velocity = Number(thumb.dataset.velocity ?? 0);
		let handle = 0;
		let last = performance.now();

		const apply = (progress: number, speed: number) => {
			const travel = Math.max(0, control.clientWidth - thumb.offsetLeft * 2 - thumb.offsetWidth);
			/* Squash scales with how fast it is actually moving, and trails the
			   direction of travel. */
			const lean = Math.min(1, Math.abs(speed) / 6);
			const scaleX = 1 + lean * 0.16;
			const scaleY = 1 - lean * 0.1;
			thumb.style.transformOrigin = speed >= 0 ? 'right center' : 'left center';
			thumb.style.transform =
				`translate3d(${(progress * travel).toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
		};

		if (reduceMotion) {
			thumb.dataset.progress = String(target);
			thumb.dataset.velocity = '0';
			apply(target, 0);
			return;
		}

		const step = (now: number) => {
			const delta = Math.min(0.032, (now - last) / 1000);
			last = now;
			const stiffness = 210;
			const damping = 19.5;
			velocity += ((target - value) * stiffness - velocity * damping) * delta;
			value += velocity * delta;
			thumb.dataset.progress = String(value);
			thumb.dataset.velocity = String(velocity);
			apply(value, velocity);
			if (Math.abs(target - value) < 0.0006 && Math.abs(velocity) < 0.006) {
				value = target;
				velocity = 0;
				thumb.dataset.progress = String(target);
				thumb.dataset.velocity = '0';
				apply(target, 0);
				return;
			}
			handle = window.requestAnimationFrame(step);
		};

		handle = window.requestAnimationFrame(step);
		return () => window.cancelAnimationFrame(handle);
	};

	// ModernToggle.tsx:119-125. React called onChange inside the state updater. The port calls it once.
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// ModernToggle.tsx:127-134. The user style comes after the custom properties and the opacity,
	// so it wins, as in React.
	const stageStyle = $derived(
		`--modern-toggle-scale: ${clamp(options.size, 0.35, 2.5)}; ` +
			`--modern-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--modern-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--modern-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}` +
			(style ? `; ${style}` : '')
	);
</script>

<!-- ModernToggle.tsx:136-164 -->
<div
	{...split.attrs}
	class={['modern-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
>
	<div class="modern-toggle__halo" aria-hidden="true"></div>
	<div class="modern-toggle__stack">
		<button
			type="button"
			class="modern-toggle__switch"
			role="switch"
			aria-checked={on}
			aria-label={options.label}
			onclick={flip}
		>
			<span class="modern-toggle__track" aria-hidden="true"></span>
			<span class="modern-toggle__thumb" aria-hidden="true" {@attach spring(on)}>
				<span class="modern-toggle__mark">
					<svg viewBox="0 0 24 24" data-mark="check" aria-hidden="true">
						<path d="M5 12.8 9.6 17.4 19 8" />
					</svg>
					<svg viewBox="0 0 24 24" data-mark="dash" aria-hidden="true">
						<path d="M6.5 12h11" />
					</svg>
				</span>
			</span>
		</button>
		<p class="modern-toggle__caption">
			<span>{options.label}</span>
			<b>{on ? 'On' : 'Off'}</b>
		</p>
	</div>
</div>

<style>
.modern-toggle,
.modern-toggle *,
.modern-toggle *::before,
.modern-toggle *::after {
  box-sizing: border-box;
}

.modern-toggle {
  --modern-toggle-scale: 1;
  --modern-toggle-hue: 0deg;
  --modern-toggle-saturation: 1;
  --modern-toggle-brightness: 1;
  --modern-toggle-track: #e6e8ec;
  --modern-toggle-track-on: #2f6bff;
  --modern-toggle-edge: rgba(9, 12, 20, 0.09);
  --modern-toggle-edge-on: rgba(9, 12, 20, 0.06);
  --modern-toggle-thumb: #ffffff;
  --modern-toggle-thumb-shadow: 0 1px 1px rgba(9, 12, 20, 0.1), 0 6px 14px -4px rgba(9, 12, 20, 0.28);
  --modern-toggle-mark: #2f6bff;
  --modern-toggle-caption: rgba(15, 20, 32, 0.42);
  --modern-toggle-caption-on: rgba(15, 20, 32, 0.7);
  --modern-toggle-focus: rgba(47, 107, 255, 0.32);
  --modern-toggle-stage: #f7f8fa;
  --modern-toggle-stage-top: #ffffff;
  --modern-toggle-stage-bottom: #eceff4;
  --modern-toggle-halo: rgba(47, 107, 255, 0.1);
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: linear-gradient(180deg, var(--modern-toggle-stage-top) 0%, var(--modern-toggle-stage) 62%, var(--modern-toggle-stage-bottom) 100%);
  color-scheme: light;
  filter: hue-rotate(var(--modern-toggle-hue)) saturate(var(--modern-toggle-saturation)) brightness(var(--modern-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.modern-toggle[data-mode="dark"] {
  --modern-toggle-track: #22262f;
  --modern-toggle-track-on: #3b7bff;
  --modern-toggle-edge: rgba(255, 255, 255, 0.1);
  --modern-toggle-edge-on: rgba(255, 255, 255, 0.16);
  --modern-toggle-thumb: #f2f4f8;
  --modern-toggle-thumb-shadow: 0 1px 1px rgba(0, 0, 0, 0.5), 0 8px 18px -6px rgba(0, 0, 0, 0.7);
  --modern-toggle-mark: #1f5cf0;
  --modern-toggle-caption: rgba(232, 237, 247, 0.4);
  --modern-toggle-caption-on: rgba(232, 237, 247, 0.74);
  --modern-toggle-focus: rgba(94, 145, 255, 0.4);
  --modern-toggle-stage: #0c0e13;
  --modern-toggle-stage-top: #14171f;
  --modern-toggle-stage-bottom: #06070a;
  --modern-toggle-halo: rgba(59, 123, 255, 0.16);
  color-scheme: dark;
}

/* One soft pool of accent light, so the switch is not floating on a flat fill. */
.modern-toggle__halo {
  position: absolute;
  width: min(72cqw, 620px);
  height: min(72cqh, 380px);
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--modern-toggle-halo), transparent 72%);
  opacity: 0;
  transform: scale(0.86);
  transition: opacity 0.5s ease, transform 0.6s cubic-bezier(0.32, 0.72, 0, 1);
  pointer-events: none;
}

.modern-toggle[data-state="on"] .modern-toggle__halo {
  opacity: 1;
  transform: scale(1);
}

.modern-toggle__stack {
  position: relative;
  display: grid;
  gap: clamp(12px, 2.4cqh, 24px);
  justify-items: center;
  transform: scale(var(--modern-toggle-scale));
}

/* Every measurement below is a share of the switch's own width, so the control
   keeps its proportions at any stage size. */
.modern-toggle__switch {
  position: relative;
  display: block;
  width: clamp(104px, min(18cqw, 33cqh), 330px);
  aspect-ratio: 44 / 25;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  container-type: inline-size;
  -webkit-tap-highlight-color: transparent;
  appearance: none;
}

.modern-toggle__switch:focus-visible {
  outline: none;
}

.modern-toggle__track {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--modern-toggle-track);
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge);
  transition: background 0.46s cubic-bezier(0.32, 0.72, 0, 1), box-shadow 0.46s ease;
}

.modern-toggle[data-state="on"] .modern-toggle__track {
  background: var(--modern-toggle-track-on);
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge-on);
}

.modern-toggle__switch:focus-visible .modern-toggle__track {
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge), 0 0 0 4px var(--modern-toggle-focus);
}

.modern-toggle[data-state="on"] .modern-toggle__switch:focus-visible .modern-toggle__track {
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge-on), 0 0 0 4px var(--modern-toggle-focus);
}

/* The knob's transform is driven by a spring in JS, not by a transition —
   a CSS transition cannot squash on the way and settle on arrival, so the
   stretch had to be an :active snap that fought the travel. */
.modern-toggle__thumb {
  position: absolute;
  top: 4.6cqw;
  left: 4.6cqw;
  width: 47.6cqw;
  height: 47.6cqw;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: var(--modern-toggle-thumb);
  box-shadow: var(--modern-toggle-thumb-shadow);
  transform: translate3d(0, 0, 0);
  transform-origin: center;
  will-change: transform;
}

.modern-toggle__mark {
  position: relative;
  width: 36%;
  height: 36%;
  color: var(--modern-toggle-mark);
}

.modern-toggle__mark svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: opacity 0.28s ease, transform 0.34s cubic-bezier(0.32, 0.72, 0, 1);
}

.modern-toggle__mark svg[data-mark="check"] {
  opacity: 0;
  transform: scale(0.6) rotate(-18deg);
}

.modern-toggle__mark svg[data-mark="dash"] {
  opacity: 0.34;
  transform: scale(1);
}

.modern-toggle[data-state="on"] .modern-toggle__mark svg[data-mark="check"] {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

.modern-toggle[data-state="on"] .modern-toggle__mark svg[data-mark="dash"] {
  opacity: 0;
  transform: scale(0.6);
}

.modern-toggle__caption {
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  font-size: clamp(11px, 0.85cqw, 16px);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--modern-toggle-caption);
  transition: color 0.4s ease;
}

.modern-toggle[data-state="on"] .modern-toggle__caption {
  color: var(--modern-toggle-caption-on);
}

.modern-toggle__caption b {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .modern-toggle__halo,
  .modern-toggle__track,
  .modern-toggle__mark svg,
  .modern-toggle__caption {
    transition-duration: 0.01ms;
  }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 6: Run the test of ModernToggle**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/modernToggle.svelte.test.ts`

Expected: `Tests  32 passed (32)`.

The thumb attachment runs again each time `spring(on)` changes. The group `ModernToggle spring` proves the cleanup of the old attachment.

If you change `const stiffness = 210;` to another value, two tests fail: "runs the spring step of the React code for the first frame after a click" and "limits one step to 32 milliseconds". This shows that the spring tests check the React formula. Change the value back.

- [ ] **Step 7: Prove the CSS and remove the React file**

```bash
diff <(git show b287380:legacy/src/shaders/skeuomorphic-toggle/modern-toggle.css) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte | sed '1d;$d') && echo css verbatim
git rm legacy/src/shaders/skeuomorphic-toggle/modern-toggle.css
```

Expected output: `css verbatim`, then `rm 'legacy/src/shaders/skeuomorphic-toggle/modern-toggle.css'`.

`ModernToggle.tsx` stays in `legacy/`, as every React wrapper does. Its CSS import then points at a deleted file. Nothing builds `legacy/`, so leave it.

- [ ] **Step 8: Move the GLSL module**

```bash
git mv legacy/src/shaders/skeuomorphic-toggle/shaderToggleGlsl.ts src/lib/scenes/skeuomorphic-toggle/shaderToggleGlsl.ts
git diff --cached -M --summary -- legacy src/lib/scenes/skeuomorphic-toggle/shaderToggleGlsl.ts
```

Expected output contains this line:

```
 rename {legacy/src/shaders => src/lib/scenes}/skeuomorphic-toggle/shaderToggleGlsl.ts (100%)
```

The module has no import and needs no edit.

- [ ] **Step 9: Write the failing test of the scene**

The test uses the recording WebGL context of plan 3c. It checks the context request, the shader text, the canvas size, the footprint, the uniforms of the first frame, and the two springs. The numbers come from the React formulas, and each test names the formula.

Create `src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { buildShaderToggleFragment, SHADER_TOGGLE_VERTEX } from './shaderToggleGlsl.js';
import { createShaderToggleRenderer, type ShaderToggleSceneOptions } from './shaderToggleScene.js';

const DEFAULT_OPTIONS: ShaderToggleSceneOptions = {
	mode: 'dark',
	speed: 1,
	size: 1,
	on: true,
	pointerX: 0,
	pointerY: 0
};

let contexts: RecordingContext[];
let reducedMotion = false;

beforeEach(() => {
	contexts = installRecordingContexts();
	reducedMotion = false;
	vi.spyOn(performance, 'now').mockReturnValue(1000);
	vi.stubGlobal('devicePixelRatio', 1);
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({ matches: reducedMotion && query.includes('reduce'), media: query }))
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<ShaderToggleSceneOptions> = {}) {
	const canvas = document.createElement('canvas');
	document.body.append(canvas);
	let options: ShaderToggleSceneOptions = { ...DEFAULT_OPTIONS, ...overrides };
	const onFootprint = vi.fn();
	const renderer = createShaderToggleRenderer(canvas, () => options, onFootprint);
	return {
		canvas,
		renderer,
		onFootprint,
		gl: contexts[0],
		setOptions(next: Partial<ShaderToggleSceneOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createShaderToggleRenderer', () => {
	test('asks for a WebGL context without alpha, with antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ antialias: true, alpha: false });
	});

	test('falls back to experimental-webgl, and throws when neither is available', () => {
		vi.restoreAllMocks();
		const getContext = vi
			.spyOn(HTMLCanvasElement.prototype, 'getContext')
			.mockReturnValue(null);
		const canvas = document.createElement('canvas');

		expect(() => createShaderToggleRenderer(canvas, () => DEFAULT_OPTIONS, vi.fn())).toThrow(
			'WebGL is unavailable.'
		);
		expect(getContext.mock.calls.map(([name]) => name)).toEqual(['webgl', 'experimental-webgl']);
	});

	test('compiles the React vertex and fragment shaders and links one program', () => {
		const { gl } = setup();

		expect(callsTo(gl, 'shaderSource').map(([, source]) => source)).toEqual([
			SHADER_TOGGLE_VERTEX,
			buildShaderToggleFragment(true)
		]);
		expect(callsTo(gl, 'linkProgram')).toHaveLength(1);
		expect(callsTo(gl, 'useProgram')).toHaveLength(1);
		expect(callsTo(gl, 'drawArrays')).toHaveLength(0);
	});

	test('throws when a shader does not compile, and when the program does not link', () => {
		for (const [method, message] of [
			['getShaderParameter', 'Shader failed to compile'],
			['getProgramParameter', 'Program failed to link']
		]) {
			const canvas = document.createElement('canvas');
			// The recording context is cached per canvas, so the renderer gets this same object.
			const context = canvas.getContext('webgl') as unknown as Record<string, unknown>;
			context[method] = () => false;

			expect(() => createShaderToggleRenderer(canvas, () => DEFAULT_OPTIONS, vi.fn())).toThrow(
				message
			);
		}
	});

	test('sizes the canvas, the style and the viewport, and reports the footprint', () => {
		const { canvas, gl, renderer, onFootprint } = setup();

		renderer.resize(400.4, 200.4);

		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect([canvas.style.width, canvas.style.height]).toEqual(['400px', '200px']);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		// The unit is min(200 * 0.13 / 2, 400 * 0.18 / 4.7) = min(13, 15.32) = 13.
		expect(onFootprint).toHaveBeenCalledTimes(1);
		expect(onFootprint.mock.calls[0][0].width).toBeCloseTo(13 * 4.7, 10);
		expect(onFootprint.mock.calls[0][0].height).toBeCloseTo(26, 10);
	});

	test('caps the pixel ratio at 2 and never makes a canvas smaller than one pixel', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, renderer } = setup();

		renderer.resize(100, 50);
		expect([canvas.width, canvas.height]).toEqual([200, 100]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([2, 2]);
	});

	test('limits the capsule to 18 percent of the width in a narrow stage', () => {
		const { renderer, onFootprint } = setup();

		renderer.resize(100, 1000);

		// min(1000 * 0.13 / 2, 100 * 0.18 / 4.7) = 3.83. The footprint width is 4.7 units.
		expect(onFootprint.mock.calls[0][0].width).toBeCloseTo(100 * 0.18, 10);
	});

	test('scales the footprint with the size option, and reports it when the size changes', () => {
		const { renderer, onFootprint, setOptions } = setup({ size: 2 });
		renderer.resize(400, 200);
		expect(onFootprint.mock.calls[0][0].height).toBeCloseTo(52, 10);

		renderer.render(1016);
		expect(onFootprint).toHaveBeenCalledTimes(1);

		setOptions({ size: 0.5 });
		renderer.render(1032);
		expect(onFootprint).toHaveBeenCalledTimes(2);
		expect(onFootprint.mock.calls[1][0].height).toBeCloseTo(13, 10);
	});

	test('draws one triangle with the frame uniforms, and starts a toggle that is on at rest', () => {
		const { canvas, gl, renderer } = setup();
		renderer.resize(400, 200);

		renderer.render(1016);

		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLES', 0, 3]]);
		expect(lastUniform(gl, 'uniform2f', 'uRes')).toEqual([canvas.width, canvas.height]);
		expect(lastUniform(gl, 'uniform1f', 'uUnit')).toEqual([13]);
		expect(lastUniform(gl, 'uniform1f', 'uTime')?.[0]).toBeCloseTo(0.016, 10);
		expect(lastUniform(gl, 'uniform1f', 'uOn')).toEqual([1]);
		expect(lastUniform(gl, 'uniform1f', 'uProgress')).toEqual([1]);
		expect(lastUniform(gl, 'uniform1f', 'uMode')).toEqual([1]);
		expect(lastUniform(gl, 'uniform2f', 'uPointer')).toEqual([0, 0]);
	});

	test('starts a toggle that is off at progress 0, and the light mode gives uMode 0', () => {
		const { gl, renderer } = setup({ on: false, mode: 'light' });
		renderer.resize(400, 200);

		renderer.render(1016);

		expect(lastUniform(gl, 'uniform1f', 'uOn')).toEqual([0]);
		expect(lastUniform(gl, 'uniform1f', 'uProgress')).toEqual([0]);
		expect(lastUniform(gl, 'uniform1f', 'uMode')).toEqual([0]);
	});

	test('runs the React spring when the target changes', () => {
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		renderer.render(1016);

		setOptions({ on: false });
		renderer.render(1032);

		// stiffness 165, delta 0.016: velocity = -165 * 0.016, progress = 1 + velocity * 0.016.
		// The glow moves by min(1, 0.016 * 5.5) of the way to 0.
		expect(lastUniform(gl, 'uniform1f', 'uProgress')?.[0]).toBeCloseTo(1 - 165 * 0.016 * 0.016, 10);
		expect(lastUniform(gl, 'uniform1f', 'uOn')?.[0]).toBeCloseTo(1 - 0.016 * 5.5, 10);
	});

	test('uses a stiffer spring and a step of at most 16 milliseconds with reduced motion', () => {
		reducedMotion = true;
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		setOptions({ on: false });

		// delta 0.05. step = min(0.05, 0.016). velocity = -420 * 0.016.
		renderer.render(1050);

		expect(lastUniform(gl, 'uniform1f', 'uProgress')?.[0]).toBeCloseTo(1 - 420 * 0.016 * 0.016, 10);
	});

	test('limits one step to 50 milliseconds and scales time by the speed option', () => {
		const { gl, renderer } = setup({ speed: 2 });
		renderer.resize(400, 200);

		renderer.render(5000);

		expect(lastUniform(gl, 'uniform1f', 'uTime')?.[0]).toBeCloseTo(0.05 * 2, 10);
	});

	test('moves the smoothed pointer toward the pointer option', () => {
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		setOptions({ pointerX: 1, pointerY: -1 });

		renderer.render(1016);

		const [x, y] = lastUniform(gl, 'uniform2f', 'uPointer')!;
		expect(x).toBeCloseTo(0.016 * 3.4, 10);
		expect(y).toBeCloseTo(-0.016 * 3.4, 10);
	});

	test('deletes its buffer and program on dispose, and never forces a context loss', () => {
		const { gl, renderer } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(callsTo(gl, 'getExtension').map(([name]) => name)).not.toContain('WEBGL_lose_context');
	});
});
```

- [ ] **Step 10: Run the test and see it fail**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.test.ts`

Expected: the file fails with `Failed to resolve import "./shaderToggleScene.js"`.

- [ ] **Step 11: Write the types and defaults module of ShaderToggle**

Create `src/lib/scenes/skeuomorphic-toggle/shaderToggle.ts`. It is `ShaderToggle.tsx:6-36`, with the same edits as Step 4. The props type also leaves out `onclick`, `onpointermove` and `onpointerleave`, because the stage handles them (ruling 11).

```ts
// ShaderToggle.tsx:6-36. Plan 3e Task 5 lists each edit.
import type { ClassValue, HTMLAttributes } from "svelte/elements";
import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `SHADER_TOGGLE_DEFAULTS`. */
export type ShaderToggleOptions = {
  mode: ToggleModePreference;
  defaultOn: boolean;
  label: string;
  speed: number;
  size: number;
  opacity: number;
  hue: number;
  saturation: number;
  brightness: number;
};

/**
 * The React props, with `class` for `className`, a string `style`, and the root attributes.
 * The root handles its own click and pointer events, so these three are not props.
 */
export type ShaderToggleProps = Partial<ShaderToggleOptions> & {
  onChange?: (on: boolean) => void;
  class?: ClassValue;
  style?: string;
} & Omit<
    HTMLAttributes<HTMLDivElement>,
    keyof ShaderToggleOptions | "class" | "style" | "onclick" | "onpointermove" | "onpointerleave"
  >;

export const SHADER_TOGGLE_DEFAULTS = {
  mode: "auto" as ToggleModePreference,
  defaultOn: true,
  label: "Live Sync",
  speed: 1,
  size: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;
```

Check that the defaults object is the React text:

```bash
diff <(sed -n '/^export const SHADER_TOGGLE_DEFAULTS/,/^} as const;/p' legacy/src/shaders/skeuomorphic-toggle/ShaderToggle.tsx) <(sed -n '/^export const SHADER_TOGGLE_DEFAULTS/,/^} as const;/p' src/lib/scenes/skeuomorphic-toggle/shaderToggle.ts) && echo defaults verbatim
```

Expected output: `defaults verbatim`.

- [ ] **Step 12: Write the scene**

Move the file with `git mv`, so that the history follows it. Then replace its content with the text below. It is `shaderToggleScene.ts` of React with the edits of ruling 8. The file keeps the React formatting.

```bash
git mv legacy/src/shaders/skeuomorphic-toggle/shaderToggleScene.ts src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.ts
```

```ts
import type { FrameRenderer } from "../../attachments/renderLoop.js";
import { buildShaderToggleFragment, SHADER_TOGGLE_VERTEX } from "./shaderToggleGlsl.js";
import type { ToggleMode } from "./toggleMode.svelte.js";

/* The knobs that React pushed in through setMode, setSpeed, setSize, setOn and setPointer.
   The renderer reads them on each frame. The component clamps speed and size. */
export type ShaderToggleSceneOptions = {
  mode: ToggleMode;
  speed: number;
  size: number;
  on: boolean;
  pointerX: number;
  pointerY: number;
};

/* CSS-pixel footprint of the drawn capsule, so the DOM control matches it. */
export type SwitchFootprint = { width: number; height: number };

/* Control-space constants, shared with the fragment shader. */
const TRACK_HALF_LENGTH = 1.35;
const TRACK_RADIUS = 1;
const HEIGHT_SHARE = 0.13;
const WIDTH_SHARE = 0.18;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Shader could not be created.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader failed to compile: ${log ?? "unknown error"}`);
  }
  return shader;
}

export function createShaderToggleRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => ShaderToggleSceneOptions,
  onFootprint: (footprint: SwitchFootprint) => void,
): FrameRenderer {
  const { mode, speed, size, on } = getOptions();
  const context = canvas.getContext("webgl", { antialias: true, alpha: false })
    ?? canvas.getContext("experimental-webgl", { antialias: true, alpha: false });
  if (!context) throw new Error("WebGL is unavailable.");
  const gl = context as WebGLRenderingContext;

  /* Derivatives give the distance fields a one-pixel edge at any scale; the
     shader falls back to a fixed width when the extension is absent. */
  const hasDerivatives = Boolean(gl.getExtension("OES_standard_derivatives"));

  const program = gl.createProgram();
  if (!program) throw new Error("Program could not be created.");
  const vertex = compile(gl, gl.VERTEX_SHADER, SHADER_TOGGLE_VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, buildShaderToggleFragment(hasDerivatives));
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    throw new Error(`Program failed to link: ${log ?? "unknown error"}`);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    res: gl.getUniformLocation(program, "uRes"),
    unit: gl.getUniformLocation(program, "uUnit"),
    time: gl.getUniformLocation(program, "uTime"),
    on: gl.getUniformLocation(program, "uOn"),
    progress: gl.getUniformLocation(program, "uProgress"),
    mode: gl.getUniformLocation(program, "uMode"),
    pointer: gl.getUniformLocation(program, "uPointer"),
  };

  const pixelRatio = Math.min(typeof window === "undefined" ? 1 : window.devicePixelRatio || 1, 2);
  const reduceMotion = typeof window !== "undefined"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 1;
  let height = 1;
  let unit = 1;
  let sizeScale = size;
  let currentMode = mode;
  let currentSpeed = speed;
  let target = on ? 1 : 0;
  let progress = target;
  let velocity = 0;
  let glow = target;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let elapsed = 0;
  let last = typeof performance === "undefined" ? 0 : performance.now();

  function layout() {
    /* The capsule keeps ~13% of the stage height and never spills past 18% of
       its width, so all four variants read at the same size in the picker. */
    unit = Math.min(
      (height * HEIGHT_SHARE) / (TRACK_RADIUS * 2),
      (width * WIDTH_SHARE) / ((TRACK_HALF_LENGTH + TRACK_RADIUS) * 2),
    ) * sizeScale;
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = Math.max(1, Math.round(nextWidth));
    height = Math.max(1, Math.round(nextHeight));
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    layout();
    onFootprint(measureSwitch());
  }

  function measureSwitch() {
    return {
      width: unit * (TRACK_HALF_LENGTH + TRACK_RADIUS) * 2,
      height: unit * TRACK_RADIUS * 2,
    };
  }

  function render(now: number) {
    const next = getOptions();
    currentMode = next.mode;
    currentSpeed = next.speed;
    target = next.on ? 1 : 0;
    pointerX = next.pointerX;
    pointerY = next.pointerY;
    if (next.size !== sizeScale) {
      sizeScale = next.size;
      layout();
      onFootprint(measureSwitch());
    }

    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += delta * currentSpeed;

    const stiffness = reduceMotion ? 420 : 165;
    const damping = 2 * Math.sqrt(stiffness);
    const step = reduceMotion ? Math.min(delta, 0.016) : delta;
    velocity += (target - progress) * stiffness * step - velocity * damping * step;
    progress += velocity * step;
    glow += (target - glow) * Math.min(1, delta * 5.5);
    smoothX += (pointerX - smoothX) * Math.min(1, delta * 3.4);
    smoothY += (pointerY - smoothY) * Math.min(1, delta * 3.4);

    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.unit, unit * pixelRatio);
    gl.uniform1f(uniforms.time, elapsed);
    gl.uniform1f(uniforms.on, glow);
    gl.uniform1f(uniforms.progress, progress);
    gl.uniform1f(uniforms.mode, currentMode === "dark" ? 1 : 0);
    gl.uniform2f(uniforms.pointer, smoothX, smoothY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    resize,
    render,
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      /* Never force a context loss here: a lost context can never be re-acquired
         on the same canvas. */
    },
  };
}
```

Check that these are the only edits:

```bash
diff <(git show b287380:legacy/src/shaders/skeuomorphic-toggle/shaderToggleScene.ts) src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.ts
```

Expected output, in normal `diff` format. Each hunk is one of the edits of ruling 8, or an import that gets the `.js` extension:

```diff
1,2c1,3
< import { buildShaderToggleFragment, SHADER_TOGGLE_VERTEX } from "./shaderToggleGlsl";
< import type { ToggleMode } from "./toggleMode";
---
> import type { FrameRenderer } from "../../attachments/renderLoop.js";
> import { buildShaderToggleFragment, SHADER_TOGGLE_VERTEX } from "./shaderToggleGlsl.js";
> import type { ToggleMode } from "./toggleMode.svelte.js";
3a5,6
> /* The knobs that React pushed in through setMode, setSpeed, setSize, setOn and setPointer.
>    The renderer reads them on each frame. The component clamps speed and size. */
5d7
<   canvas: HTMLCanvasElement;
9a12,13
>   pointerX: number;
>   pointerY: number;
12,22c16,17
< export type ShaderToggleScene = {
<   setMode: (mode: ToggleMode) => void;
<   setSpeed: (speed: number) => void;
<   setSize: (size: number) => void;
<   setOn: (on: boolean) => void;
<   setPointer: (x: number, y: number) => void;
<   resize: (width: number, height: number) => void;
<   /* CSS-pixel footprint of the drawn capsule, so the DOM control matches it. */
<   measureSwitch: () => { width: number; height: number };
<   dispose: () => void;
< };
---
> /* CSS-pixel footprint of the drawn capsule, so the DOM control matches it. */
> export type SwitchFootprint = { width: number; height: number };
43,49c38,43
< export function createShaderToggleScene({
<   canvas,
<   mode,
<   speed,
<   size,
<   on,
< }: ShaderToggleSceneOptions): ShaderToggleScene {
---
> export function createShaderToggleRenderer(
>   canvas: HTMLCanvasElement,
>   getOptions: () => ShaderToggleSceneOptions,
>   onFootprint: (footprint: SwitchFootprint) => void,
> ): FrameRenderer {
>   const { mode, speed, size, on } = getOptions();
111,112d104
<   let disposed = false;
<   let handle = 0;
131a124
>     onFootprint(measureSwitch());
141,142c134,146
<   function frame(now: number) {
<     if (disposed) return;
---
>   function render(now: number) {
>     const next = getOptions();
>     currentMode = next.mode;
>     currentSpeed = next.speed;
>     target = next.on ? 1 : 0;
>     pointerX = next.pointerX;
>     pointerY = next.pointerY;
>     if (next.size !== sizeScale) {
>       sizeScale = next.size;
>       layout();
>       onFootprint(measureSwitch());
>     }
> 
164,165d167
< 
<     handle = window.requestAnimationFrame(frame);
168,169d169
<   handle = window.requestAnimationFrame(frame);
< 
171,187d170
<     setMode(next) {
<       currentMode = next;
<     },
<     setSpeed(next) {
<       currentSpeed = next;
<     },
<     setSize(next) {
<       sizeScale = next;
<       layout();
<     },
<     setOn(next) {
<       target = next ? 1 : 0;
<     },
<     setPointer(x, y) {
<       pointerX = x;
<       pointerY = y;
<     },
189c172
<     measureSwitch,
---
>     render,
191,192d173
<       disposed = true;
<       window.cancelAnimationFrame(handle);
195,196c176,177
<       /* Never force a context loss here: React remounts this effect on the same
<          canvas in StrictMode, and a lost context can never be re-acquired. */
---
>       /* Never force a context loss here: a lost context can never be re-acquired
>          on the same canvas. */
```

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.test.ts`

Expected: `Tests  15 passed (15)`.

- [ ] **Step 13: Write the failing test of ShaderToggle**

The test replaces the scene module with a mock that records the options getter and the footprint callback. The real scene has its own test in Step 9. The test mounts the real component with the real `renderLoop`, fake observers and fake frames. A pointer test gives the stage a box of 200 by 100 at (100, 50).

Create `src/lib/scenes/skeuomorphic-toggle/shaderToggle.svelte.test.ts`:

```ts
import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../../test-utils/observers.js';

const { created, mockState } = vi.hoisted(() => ({
	created: [] as Array<{
		getOptions: () => Record<string, unknown>;
		onFootprint: (footprint: { width: number; height: number }) => void;
		renderer: { resize: ReturnType<typeof vi.fn>; render: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> };
	}>,
	mockState: { fail: false }
}));

vi.mock('./shaderToggleScene.js', () => ({
	createShaderToggleRenderer: vi.fn(
		(
			_canvas: HTMLCanvasElement,
			getOptions: () => Record<string, unknown>,
			onFootprint: (footprint: { width: number; height: number }) => void
		) => {
			if (mockState.fail) throw new Error('WebGL is unavailable.');
			// Read the options during creation, like the real renderer does.
			getOptions();
			const renderer = { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			created.push({ getOptions, onFootprint, renderer });
			return renderer;
		}
	)
}));

import ShaderToggle from './ShaderToggle.svelte';
import { SHADER_TOGGLE_DEFAULTS, type ShaderToggleProps } from './shaderToggle.js';

let component: ReturnType<typeof mount> | undefined;
let frames: ReturnType<typeof installFakeAnimationFrames>;

function render(props: ShaderToggleProps = {}) {
	component = mount(ShaderToggle, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.firstElementChild as HTMLDivElement;
	return {
		root,
		button: root.querySelector<HTMLButtonElement>('button')!,
		caption: root.querySelector<HTMLParagraphElement>('.shader-toggle__caption')!
	};
}

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

/** Gives the stage a box, so that a pointer position maps to the range -1 to 1. */
function giveBox(root: HTMLElement) {
	root.getBoundingClientRect = () =>
		({ left: 100, top: 50, width: 200, height: 100, right: 300, bottom: 150 }) as DOMRect;
}

function pointer(root: HTMLElement, type: string, clientX: number, clientY: number) {
	root.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY }));
	flushSync();
}

beforeEach(() => {
	created.length = 0;
	mockState.fail = false;
	installFakeObservers();
	setDocumentHidden(false);
	frames = installFakeAnimationFrames();
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	vi.unstubAllGlobals();
	document.documentElement.removeAttribute('data-theme');
	document.body.innerHTML = '';
});

describe('SHADER_TOGGLE_DEFAULTS', () => {
	test('keeps the React defaults', () => {
		expect(SHADER_TOGGLE_DEFAULTS).toEqual({
			mode: 'auto',
			defaultOn: true,
			label: 'Live Sync',
			speed: 1,
			size: 1,
			opacity: 1,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});
});

describe('ShaderToggle markup', () => {
	test('renders the React markup with no props', () => {
		const { root, button, caption } = render();

		expect(reactClasses(root)).toEqual(['shader-toggle']);
		expect(root.dataset.state).toBe('on');
		expect(tags(root)).toEqual(['canvas', 'button', 'p']);
		expect(reactClasses(root.children[0])).toEqual(['shader-toggle__canvas']);
		expect(button.type).toBe('button');
		expect(reactClasses(button)).toEqual(['shader-toggle__switch']);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(button.childNodes).toHaveLength(0);
		expect(reactClasses(caption)).toEqual(['shader-toggle__caption']);
		expect(tags(caption)).toEqual(['span', 'b']);
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
		expect(root.querySelector('.shader-toggle__fallback')).toBeNull();
	});

	test('gives the switch no inline size before the scene reports a footprint', () => {
		const { button } = render();

		expect(button.getAttribute('style')).toBeNull();
	});

	test('writes the hue, saturation, brightness and opacity, in the React order', () => {
		const { root } = render();

		expect(
			root
				.getAttribute('style')!
				.startsWith(
					'--shader-toggle-hue: 0deg; --shader-toggle-saturation: 1; --shader-toggle-brightness: 1; opacity: 1'
				)
		).toBe(true);
	});

	test('clamps hue, saturation, brightness and opacity', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 9, opacity: 0 });

		expect(root.style.getPropertyValue('--shader-toggle-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--shader-toggle-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--shader-toggle-brightness')).toBe('1.65');
		expect(root.style.opacity).toBe('0.05');
	});

	test('puts the user style after the custom properties, so it wins', () => {
		const { root } = render({ style: 'opacity: 0.5; margin: 3px' });

		expect(root.style.opacity).toBe('0.5');
		expect(root.style.margin).toBe('3px');
	});

	test('merges the class prop after the root class', () => {
		const { root } = render({ class: 'probe' });

		expect(reactClasses(root)).toEqual(['shader-toggle', 'probe']);
	});

	test('puts HTML attributes on the root and keeps options and onChange off it', () => {
		const { root } = render({
			id: 'toggle',
			'aria-label': 'Sync',
			onChange: () => {},
			label: 'Go',
			speed: 2,
			size: 2,
			defaultOn: false,
			mode: 'light'
		});

		expect(root.id).toBe('toggle');
		expect(root.getAttribute('aria-label')).toBe('Sync');
		for (const name of ['onChange', 'onchange', 'label', 'speed', 'size', 'defaultOn', 'defaulton', 'mode']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
	});

	test('keeps an attachment key from the user on the root', () => {
		const seen: Element[] = [];
		const { root } = render({ [createAttachmentKey()]: (element: Element) => void seen.push(element) });

		expect(seen).toEqual([root]);
	});

	test('sets data-mode from the mode prop, and from the page for auto', () => {
		document.documentElement.dataset.theme = 'light';
		expect(render().root.dataset.mode).toBe('light');
		unmount(component!);
		document.body.innerHTML = '';

		expect(render({ mode: 'dark' }).root.dataset.mode).toBe('dark');
	});
});

describe('ShaderToggle scene', () => {
	test('creates one renderer on the canvas of the stage and passes it the options', () => {
		const { root } = render();

		expect(created).toHaveLength(1);
		expect(root.querySelector('canvas')).not.toBeNull();
		expect(created[0].getOptions()).toEqual({
			mode: 'light',
			speed: 1,
			size: 1,
			on: true,
			pointerX: 0,
			pointerY: 0
		});
	});

	test('clamps speed to 0..3 and size to 0.35..2.5 before the scene sees them', () => {
		render({ speed: 9, size: 0 });
		expect(created[0].getOptions()).toMatchObject({ speed: 3, size: 0.35 });
		unmount(component!);
		document.body.innerHTML = '';

		render({ speed: -1, size: 9 });
		expect(created[1].getOptions()).toMatchObject({ speed: 0, size: 2.5 });
	});

	test('passes the resolved mode and the defaultOn value', () => {
		render({ mode: 'dark', defaultOn: false });

		expect(created[0].getOptions()).toMatchObject({ mode: 'dark', on: false });
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<ShaderToggleProps>({ speed: 1, size: 1, mode: 'dark' });
		component = mount(ShaderToggle, { target: document.body, props });
		flushSync();

		props.speed = 2;
		props.size = 1.5;
		props.mode = 'light';
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toMatchObject({ speed: 2, size: 1.5, mode: 'light' });
	});

	test('changing defaultOn after mount does not change the state', () => {
		const props = $state<ShaderToggleProps>({ defaultOn: true });
		component = mount(ShaderToggle, { target: document.body, props });
		flushSync();

		props.defaultOn = false;
		flushSync();

		expect(created[0].getOptions().on).toBe(true);
	});

	test('sizes the renderer from the stage, draws only on frames, and stops when it unmounts', () => {
		render();
		const [{ renderer }] = created;

		expect(renderer.resize).toHaveBeenCalledTimes(1);
		// React drew only in its frame callback, so a resize draws nothing.
		FakeResizeObserver.instances[0].emit();
		expect(renderer.resize).toHaveBeenCalledTimes(2);
		expect(renderer.render).not.toHaveBeenCalled();

		frames.step(16);
		expect(renderer.render).toHaveBeenCalledTimes(1);
		expect(renderer.render).toHaveBeenLastCalledWith(16);

		unmount(component!);
		component = undefined;
		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
	});

	test('pauses the loop while the stage is off screen', () => {
		render();
		const [{ renderer }] = created;

		FakeIntersectionObserver.instances[0].emit(false);
		expect(frames.pending).toBe(0);
		FakeIntersectionObserver.instances[0].emit(true);
		frames.step(16);

		expect(renderer.render).toHaveBeenCalledTimes(1);
	});

	test('sizes the switch to the footprint that the scene reports, in whole pixels', () => {
		const { button } = render();

		created[0].onFootprint({ width: 61.1, height: 25.6 });
		flushSync();

		expect(button.style.width).toBe('61px');
		expect(button.style.height).toBe('26px');

		created[0].onFootprint({ width: 122.2, height: 52 });
		flushSync();

		expect(button.style.width).toBe('122px');
		expect(button.style.height).toBe('52px');
	});

	test('shows the fallback and draws nothing when the scene cannot be created', () => {
		mockState.fail = true;
		const { root } = render();
		const fallback = root.querySelector('.shader-toggle__fallback')!;

		expect(fallback.tagName).toBe('P');
		expect(fallback.textContent!.trim()).toBe(
			'This variant needs WebGL, which this browser did not provide.'
		);
		// The loop keeps running with the no-op renderer, so nothing throws.
		expect(() => frames.step(16)).not.toThrow();
		expect(() => unmount(component!)).not.toThrow();
		component = undefined;
	});
});

describe('ShaderToggle input', () => {
	test.each([
		['the stage', (root: HTMLElement) => root],
		['the switch', (root: HTMLElement) => root.querySelector('button')!]
	])('a click on %s flips the state once and calls onChange once', (_name, target) => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange });

		target(root).click();
		flushSync();

		expect(root.dataset.state).toBe('off');
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(caption.querySelector('b')!.textContent).toBe('Off');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(created[0].getOptions().on).toBe(false);

		target(root).click();
		flushSync();
		expect(root.dataset.state).toBe('on');
		expect(onChange).toHaveBeenLastCalledWith(true);
	});

	test('a click works with no onChange, and starts from defaultOn false', () => {
		const { root } = render({ defaultOn: false });
		expect(root.dataset.state).toBe('off');

		root.click();
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('maps the pointer to -1..1 with y up, and clamps it', () => {
		const { root } = render();
		giveBox(root);

		// The box is 200 by 100 at (100, 50). Its centre is (200, 100).
		pointer(root, 'pointermove', 250, 75);
		expect(created[0].getOptions()).toMatchObject({ pointerX: 0.5, pointerY: 0.5 });

		pointer(root, 'pointermove', 900, 900);
		expect(created[0].getOptions()).toMatchObject({ pointerX: 1, pointerY: -1 });

		pointer(root, 'pointermove', -900, -900);
		expect(created[0].getOptions()).toMatchObject({ pointerX: -1, pointerY: 1 });
	});

	test('returns the pointer to the centre when it leaves', () => {
		const { root } = render();
		giveBox(root);
		pointer(root, 'pointermove', 250, 75);

		pointer(root, 'pointerleave', 0, 0);

		expect(created[0].getOptions()).toMatchObject({ pointerX: 0, pointerY: 0 });
	});
});
```

- [ ] **Step 14: Run the test and see it fail**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/shaderToggle.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "./ShaderToggle.svelte"`.

- [ ] **Step 15: Write ShaderToggle**

Create `src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte`. The script is `ShaderToggle.tsx:38-123`. The markup is lines 125 to 178. The `<style>` block is `shader-toggle.css` with no indentation.

The stage is a `<div>` with click and pointer handlers. In the dry run, the compiler gave no accessibility warning for it. The autofixer reported an `svelte-ignore` for the two accessibility rules as unused, so the file has none. The `<button role="switch">` inside the stage is the keyboard and screen reader path, as in React.

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import { NOOP_RENDERER, renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		SHADER_TOGGLE_DEFAULTS,
		type ShaderToggleOptions,
		type ShaderToggleProps
	} from './shaderToggle.js';
	import {
		createShaderToggleRenderer,
		type ShaderToggleSceneOptions,
		type SwitchFootprint
	} from './shaderToggleScene.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// ShaderToggle.tsx:38-51. The React default parameters become SHADER_TOGGLE_DEFAULTS and splitProps.
	let { onChange, class: className, style, ...rest }: ShaderToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ShaderToggleOptions = SHADER_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// ShaderToggle.tsx:52. useToggleMode becomes createToggleMode.
	const resolvedMode = createToggleMode(() => options.mode);
	// ShaderToggle.tsx:57-58. defaultOn sets the first value only, as in React.
	let on = $state(untrack(() => options.defaultOn));
	let supported = $state(true);
	// The last pointer position that the host reported, in the range -1 to 1.
	let pointer = $state({ x: 0, y: 0 });
	// ShaderToggle.tsx:68-74. The footprint that the scene reports. It sizes the DOM switch.
	let footprint = $state<SwitchFootprint | undefined>();

	// ShaderToggle.tsx:94-108. The scene reads these on each frame. They replace the effects
	// that called setMode, setSpeed, setSize and setOn, and the setPointer calls of the handlers.
	// The clamps are the ones that React applied at those calls.
	const sceneOptions: ShaderToggleSceneOptions = $derived({
		mode: resolvedMode.current,
		speed: clamp(options.speed, 0, 3),
		size: clamp(options.size, 0.35, 2.5),
		on,
		pointerX: pointer.x,
		pointerY: pointer.y
	});

	// ShaderToggle.tsx:76-92. React built the scene in an effect and called setSupported(false)
	// when that threw. The loop then draws nothing.
	function createRenderer(canvas: HTMLCanvasElement, getOptions: () => ShaderToggleSceneOptions) {
		try {
			return createShaderToggleRenderer(canvas, getOptions, (next) => (footprint = next));
		} catch {
			supported = false;
			return NOOP_RENDERER;
		}
	}

	// ShaderToggle.tsx:60-66. React called onChange inside the state updater. The port calls it once.
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// ShaderToggle.tsx:110-116
	function handlePointerMove(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		const rect = event.currentTarget.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
		pointer = { x: clamp(x, -1, 1), y: clamp(-y, -1, 1) };
	}

	// ShaderToggle.tsx:118-123. The user style comes after the custom properties and the
	// opacity, so it wins, as in React.
	const stageStyle = $derived(
		`--shader-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--shader-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--shader-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}` +
			(style ? `; ${style}` : '')
	);
</script>

<!-- ShaderToggle.tsx:125-178. The stage is clickable as a whole, so the button inside it is the
     keyboard and screen reader path. -->
<div
	{...split.attrs}
	class={['shader-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
	onpointermove={handlePointerMove}
	onpointerleave={() => (pointer = { x: 0, y: 0 })}
	onclick={flip}
	{@attach renderLoop(createRenderer, () => sceneOptions, { renderOnResize: false })}
>
	<canvas class="shader-toggle__canvas"></canvas>
	<button
		type="button"
		class="shader-toggle__switch"
		role="switch"
		aria-checked={on}
		aria-label={options.label}
		style:width={footprint ? `${Math.round(footprint.width)}px` : undefined}
		style:height={footprint ? `${Math.round(footprint.height)}px` : undefined}
		onclick={(event) => {
			/* The whole stage is clickable, so keep the button from toggling twice. */
			event.stopPropagation();
			flip();
		}}
	></button>
	<p class="shader-toggle__caption">
		<span>{options.label}</span>
		<b>{on ? 'On' : 'Off'}</b>
	</p>
	{#if !supported}
		<p class="shader-toggle__fallback">
			This variant needs WebGL, which this browser did not provide.
		</p>
	{/if}
</div>

<style>
.shader-toggle,
.shader-toggle *,
.shader-toggle *::before,
.shader-toggle *::after {
  box-sizing: border-box;
}

.shader-toggle {
  --shader-toggle-hue: 0deg;
  --shader-toggle-saturation: 1;
  --shader-toggle-brightness: 1;
  --shader-toggle-stage: #f4f6fa;
  --shader-toggle-caption: rgba(17, 22, 34, 0.5);
  --shader-toggle-caption-on: rgba(17, 22, 34, 0.78);
  --shader-toggle-focus: rgba(58, 120, 255, 0.45);
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: var(--shader-toggle-stage);
  color-scheme: light;
  filter: hue-rotate(var(--shader-toggle-hue)) saturate(var(--shader-toggle-saturation)) brightness(var(--shader-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.shader-toggle[data-mode="dark"] {
  --shader-toggle-stage: #06070b;
  --shader-toggle-caption: rgba(233, 238, 250, 0.46);
  --shader-toggle-caption-on: rgba(233, 238, 250, 0.82);
  --shader-toggle-focus: rgba(122, 168, 255, 0.5);
  color-scheme: dark;
}

.shader-toggle__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* A real control sitting exactly over the drawn capsule, so the scene stays
   keyboard- and screen-reader-operable. */
.shader-toggle__switch {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 200px;
  height: 112px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  transform: translate(-50%, -50%);
  cursor: pointer;
  appearance: none;
}

.shader-toggle__switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--shader-toggle-focus);
}

.shader-toggle__caption {
  position: absolute;
  left: 50%;
  /* The control keeps 13% of the stage height, so the caption tracks the centre
     rather than the floor — otherwise it drifts away in a tall frame. */
  top: calc(50% + max(52px, 11cqh));
  transform: translateX(-50%);
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  margin: 0;
  font-size: clamp(11px, 1.9cqw, 14px);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--shader-toggle-caption);
  transition: color 0.45s ease;
  pointer-events: none;
}

.shader-toggle[data-state="on"] .shader-toggle__caption {
  color: var(--shader-toggle-caption-on);
}

.shader-toggle__caption b {
  font-weight: 500;
}

.shader-toggle__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
  color: var(--shader-toggle-caption);
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 16: Run the test of ShaderToggle**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/shaderToggle.svelte.test.ts`

Expected: `Tests  24 passed (24)`.

If you remove the line `event.stopPropagation();` from the switch handler, one test fails. Its name is "a click on the switch flips the state once and calls onChange once". If you change `pointerX: pointer.x` to `pointerX: -pointer.x`, three pointer tests fail. Change both back.

- [ ] **Step 17: Prove the CSS and remove the React file**

```bash
diff <(git show b287380:legacy/src/shaders/skeuomorphic-toggle/shader-toggle.css) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte | sed '1d;$d') && echo css verbatim
git rm legacy/src/shaders/skeuomorphic-toggle/shader-toggle.css
```

Expected output: `css verbatim`, then `rm 'legacy/src/shaders/skeuomorphic-toggle/shader-toggle.css'`.

`ShaderToggle.tsx` stays in `legacy/`. Its imports of the moved and deleted files point at nothing. Nothing builds `legacy/`, so leave it.

- [ ] **Step 18: Write the server render test and the export test**

On the server there is no window. The mode falls back to `dark` (`toggleMode.ts:7`). The thumb has no transform, and the switch of `ShaderToggle` has no inline size, so the CSS default applies until the browser takes over.

Create `src/lib/scenes/skeuomorphic-toggle/skeuomorphicToggle.ssr.test.ts`:

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import ModernToggle from './ModernToggle.svelte';
import ShaderToggle from './ShaderToggle.svelte';

// The server has no window and no document. The mode falls back to dark, as in React
// (toggleMode.ts:7). The thumb has no transform and the switch has no inline size, so the CSS
// default applies until the browser takes over.
describe('the toggle companions on the server', () => {
	test('ModernToggle renders its stage, switch and caption', () => {
		const { body } = render(ModernToggle);
		const markup = body.replace(/<!--[\s\S]*?-->/g, '').trimStart();

		expect(markup).toMatch(/^<div\s[^>]*class="modern-toggle[ "]/);
		expect(markup).toContain('data-mode="dark"');
		expect(markup).toContain('data-state="on"');
		expect(markup).toContain('role="switch"');
		expect(markup).toContain('aria-checked="true"');
		expect(markup).toContain('modern-toggle__thumb');
		expect(markup).toContain('Live Sync');
		expect(markup).not.toContain('transform');
	});

	test('ShaderToggle renders its canvas, switch and caption, and no fallback', () => {
		const { body } = render(ShaderToggle);
		const markup = body.replace(/<!--[\s\S]*?-->/g, '').trimStart();

		expect(markup).toMatch(/^<div\s[^>]*class="shader-toggle[ "]/);
		expect(markup).toContain('data-mode="dark"');
		expect(markup).toContain('data-state="on"');
		expect(markup).toContain('<canvas');
		expect(markup).toContain('role="switch"');
		expect(markup).toContain('Live Sync');
		expect(markup).not.toContain('shader-toggle__fallback');
		// The footprint is unknown on the server, so the switch has no inline width or height.
		expect(markup).not.toMatch(/<button[^>]*style=/);
	});

	test('both render with defaultOn false', () => {
		for (const Toggle of [ModernToggle, ShaderToggle] as Component<{ defaultOn?: boolean }>[]) {
			const { body } = render(Toggle, { props: { defaultOn: false } });

			expect(body).toContain('data-state="off"');
			expect(body).toContain('aria-checked="false"');
			expect(body).toContain('Off');
		}
	});
});
```

Create `src/lib/scenes/skeuomorphic-toggle/internalExports.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import * as root from '../../index.js';
import * as three from '../../three.js';

// ModernToggle and ShaderToggle are internal. Only SkeuomorphicToggleCollection (Task 8) uses them.
describe('the toggle companions', () => {
	test.each(['ModernToggle', 'ShaderToggle'])('%s is not exported by the root or three entry', (name) => {
		expect(name in root).toBe(false);
		expect(name in three).toBe(false);
	});
});
```

Run:

```bash
npx vitest run \
  src/lib/scenes/skeuomorphic-toggle/modernToggle.svelte.test.ts \
  src/lib/scenes/skeuomorphic-toggle/shaderToggleScene.test.ts \
  src/lib/scenes/skeuomorphic-toggle/shaderToggle.svelte.test.ts \
  src/lib/scenes/skeuomorphic-toggle/skeuomorphicToggle.ssr.test.ts \
  src/lib/scenes/skeuomorphic-toggle/internalExports.test.ts
```

Expected: `Test Files  5 passed (5)` and `Tests  76 passed (76)`. This counts 32 + 15 + 24 + 3 + 2.

- [ ] **Step 19: Add the two dev routes**

In `src/routes/dev/three/effects.ts`, add these two import lines after the line `import type { Component } from 'svelte';`:

```ts
import ModernToggle from '#lib/scenes/skeuomorphic-toggle/ModernToggle.svelte';
import ShaderToggle from '#lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte';
```

Add these two entries at the end of the object `THREE_DEV_EFFECTS`, before its closing `};`. If the last entry has no trailing comma, add one first.

```ts
	'modern-toggle': ModernToggle,
	'shader-toggle': ShaderToggle,
```

The test route now prerenders `/dev/three/modern-toggle` and `/dev/three/shader-toggle`.

- [ ] **Step 20: Add the paragraph reset to the React base CSS**

The React preview of `ModernToggle` inherits `p { margin: 0 }` from the React site. Without it, the switch of the port sits 6 pixels higher than in React. The pair still passes at 0.63 percent, but it then compares the page and not the component. Task 1 already loads `src/routes/dev/dom/react-base.css` in the `/dev/three` route. This step adds the one missing rule to that file.

Append this rule to `src/routes/dev/dom/react-base.css`:

```css

/* legacy/src/styles.css:1474-1476. ModernToggle puts its caption in a <p> and sets no margin. */
p {
  margin: 0;
}
```

Run: `grep -c "react-base.css" "src/routes/dev/three/[name]/+page.svelte"`

Expected: `1`. If the output is `0`, Task 1 is missing. Stop and tell the controller.

- [ ] **Step 21: Check the types, the compiler and the whole test suite**

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

Run: `npm test`

Expected: every file passes. This task adds 76 tests.

- [ ] **Step 22: Add the parity pairs**

The catalog entry `skeuomorphic-toggle` has the variants `skeuomorphic-toggle`, `modern`, `glass` and `shader`. The React resolver turns the category "UI Elements" into `ui-elements`, so the variant routes are `/ui-elements/skeuomorphic-toggle/modern` and `/ui-elements/skeuomorphic-toggle/shader`. Both resolve in the React reference. `legacy/src/routes.js` (`shaderRoutePath`) builds them.

The catalog defaults are `mode: "auto"`, `speed: 1`, `size: 1`, `opacity: 1`, `hue: 0`, `saturation: 1` and `brightness: 1`. They equal the component defaults, so the pairs have no `props`. Neither component calls `Math.random`. The tolerance stays at 0.02.

Add these two objects at the end of the array in `tests/parity/pairs.json`. Put a comma after the object that was last before. JSON has no trailing comma, so the last new object has none.

```json
	{
		"name": "skeuomorphic-toggle-modern",
		"reference": "/ui-elements/skeuomorphic-toggle/modern",
		"port": "/dev/three/modern-toggle",
		"selector": ".modern-toggle",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "skeuomorphic-toggle-shader",
		"reference": "/ui-elements/skeuomorphic-toggle/shader",
		"port": "/dev/three/shader-toggle",
		"selector": ".shader-toggle",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

The pairs run in the `dark` color scheme with the switch on. The frame clock does not click, hover or move a pointer. So the pairs cannot reach these states: the off state, the light mode, the spring in motion, the focus ring, and the pointer light of the shader thumb. Unit tests cover the off state, the light mode, the spring and the pointer mapping. The focus ring is CSS only and has no test.

- [ ] **Step 23: Build**

Run: `npm run build`

Expected: the build ends with `All good!` from `publint`. The folder `build/dev/three/` holds `modern-toggle.html` and `shader-toggle.html`. The output has no `css_unused_selector` warning.

If `npm run build` stops with `prerender_unseen_routes`, Task 1 or Step 19 did not add the keys. Check `THREE_DEV_EFFECTS`.

- [ ] **Step 24: Run the parity pairs**

The tool starts the two preview servers on the ports 5173 and 5174. If another helper uses a port, wait and try again. Do not stop a server that you did not start.

Run: `node tests/parity/run.mjs skeuomorphic-toggle-modern skeuomorphic-toggle-shader`

Expected output:

```
match  skeuomorphic-toggle-modern foreground 0.00% (frame 0.00%)
match  skeuomorphic-toggle-shader foreground 0.00% (frame 0.00%)
```

In the dry run, both pairs also matched without Step 20. `skeuomorphic-toggle-modern` had 0.63 percent and `skeuomorphic-toggle-shader` had 0.10 percent. The 0.63 percent was the switch 6 pixels higher. The cause of the 0.10 percent is not known. If a pair fails now, look at the three images in `tests/parity/report/` and record the cause. Do not change the tool.

Both pairs print `random calls: 0 / 0`. The frame clock sets `performance.now()` to the same value as the `requestAnimationFrame` timestamp (`frame-clock.js`, `performance.now = () => now`). So the first spring step of each component and the shader time have the same delta on both sides.

- [ ] **Step 25: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached -M --name-status
git commit -m "Port the modern and shader toggles as internal components

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected from `--name-status`:
- `R100` for `shaderToggleGlsl.ts`, and `R` with a similarity of about 80 percent for `shaderToggleScene.ts`.
- `D` for the two CSS files. Git can show a CSS file as a rename into the `.svelte` file that holds its text.
- `M` for `pairs.json`, `effects.ts` and `react-base.css`.
- `A` for the new files.

---

### Task 6: The internal GlassToggle (r149 scene)

This task ports one internal component, `GlassToggle`, and its scene module. The package does not export it. Task 8 puts it in `SkeuomorphicToggleCollection` as the `glass` variant.

| Component | React source | Public | Port file | Catalog route | Root with no props |
| --- | --- | --- | --- | --- | --- |
| `GlassToggle` | `skeuomorphic-toggle/GlassToggle.tsx:34` (178 lines) | no | `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte` | `/ui-elements/skeuomorphic-toggle/glass` | `.glass-toggle` |

The React folder has three files for this component:

| React file | Lines | Port |
| --- | --- | --- |
| `GlassToggle.tsx` | 178 | `GlassToggle.svelte` (markup and state), `glassToggle.ts` (props and defaults) |
| `glass-toggle.css` | 108 | the scoped `<style>` of `GlassToggle.svelte` |
| `glassToggleScene.ts` | 662 | `glassToggleScene.ts`, moved with `git mv` and edited, and `GlassToggleScene.svelte`, the Threlte glue |

The React file uses the bare `three` import. In the React app that is r149 (brief M4). Read these rulings before you start.

1. The scene module stays imperative (decision D3). It keeps its structure, its names and its React formatting. Step 4 shows each edit as an exact before and after. Step 5 proves that nothing else changed.
2. Threlte owns the renderer, the canvas size, the pixel ratio and the frame loop. So the module loses its `new WebGLRenderer`, its `setSize`, its `render` call and its `requestAnimationFrame` loop. Its `frame` function becomes the exported `update`. `GlassToggleScene.svelte` calls it in `useTask`. Threlte renders after the task, as React rendered at the end of `frame`.
3. The renderer configuration moves to `ThreeCanvas` props. React set `outputEncoding = sRGBEncoding`, so the port sets `colorSpace={SRGBColorSpace}`. React set `ACESFilmicToneMapping` with exposure 1, so the port sets `toneMapping={ACESFilmicToneMapping}`. Threlte keeps the exposure at 1. React made an opaque canvas with `antialias: true, alpha: false`, so `createRenderer` does the same.
4. The ACES curve is the same in r149 and r187. The function `ACESFilmicToneMapping` in `tonemapping_pars_fragment.glsl.js` has the same matrices and the same `toneMappingExposure / 0.6` factor in both versions.
5. Colors: the React helper `srgb(hex)` stays, with a new body. In r149, `ColorManagement.legacyMode` is true. So `new THREE.Color(hex)` stores the hex value divided by 255, with no conversion (r149 `Color.setHex`, `ColorManagement.js:40`). Then `convertSRGBToLinear()` converts it once. In r187, `new THREE.Color(hex)` already converts sRGB to linear. A second `convertSRGBToLinear()` converts it twice. The port computes `legacyColor(hex).convertSRGBToLinear()`. `legacyColor` reads the hex as linear, as r149 did, so the result is the r149 value. It does not depend on `ColorManagement.enabled`.
6. Lights: before r155, the renderer multiplied every light intensity by PI. The r149 source shows it at `WebGLLights.js:227`: `const scaleFactor = ( physicallyCorrectLights !== true ) ? Math.PI : 1`. The ambient and the directional light get `legacyLightIntensity` from Task 1, at creation and in `applyPalette`. The scene has no point light or spot light, so no `decay` change is needed.
7. Environment intensity: if a material has no own `envMap` and reads `scene.environment`, r187 ignores `material.envMapIntensity`. It then uses `scene.environmentIntensity` (r187 `WebGLRenderer.js:2747-2751`). r149 always used `material.envMapIntensity` (r149 `WebGLMaterials.js:528`). The glass uses 0.9 or 1.0, and the knob uses that value times 2.3 or 1.3. So `applyEnvironment` also gives the PMREM texture to `glassMaterial.envMap` and `knobMaterial.envMap`. The filament keeps the default intensity 1, so it reads `scene.environment` as before.
8. Camera: the module takes the default Threlte camera, which is a `PerspectiveCamera`, and sets its lens to React's values. A camera from `camera.set()` without `makeDefault` goes back to the default camera at the next camera change in Threlte (`context/fragments/camera.svelte.js`). So the module changes the default camera and does not replace it.
9. Canvas size: React rounded the host size and called `renderer.setSize(width, height, false)`. At a host of 1102 by 619.875 pixels, React's buffer is 1102 by 620. Threlte floors it to 1102 by 619. A probe in the dry run read both buffers. The brief measurement M2 does not apply here, because the orbital sphere did not round. If the buffer height differs from React's, `frame` restores the React buffer (Edit M). Threlte calls `setSize` only on a change of the box. So the two calls do not fight. With this edit, the pair went from 5.54% to 3.66%.
10. Button size: React measured the pill in `syncSwitchFootprint` (lines 76-82) and wrote the size into the button style. The port measures it in `GlassToggleScene.svelte` and passes it up with the callback `onfootprint`. `measureSwitch` now calls `camera.updateMatrixWorld()` first. Without that call, the projection reads the camera matrix from before `resize`. React got a correct value in a real browser, because its `ResizeObserver` ran after a rendered frame.
11. State: `useState(defaultOn)` becomes `$state` with an untracked start value, so a later `defaultOn` does not change the switch, as in React. `useToggleMode` becomes `createToggleMode` from Task 1. React pushed `resolvedMode`, `speed`, `size` and `on` into the scene with four `useEffect` calls (lines 100-120). `GlassToggleScene.svelte` does the same with four `$effect` calls. They sync an external system, which the Svelte rules allow.
12. Pointer: the pointer handlers stay on the stage `<div>` (lines 122-129 and 145). They write a `$state` pointer, and the scene component calls `setPointer`. React read the host from a ref. The port reads `event.currentTarget`, which is the same element.
13. Fallback: React caught an error from `createGlassToggleScene` and showed `.glass-toggle__fallback` (lines 66-73). In the port, the renderer is created inside the Threlte `<Canvas>`. So a `<svelte:boundary>` around `ThreeCanvas` catches the error and sets `supported` to false. React kept the empty canvas element. The port removes the canvas, and the stage background shows. No test reaches this path, because jsdom uses the stub.
14. Pause: `ThreeCanvas` pauses the scene off screen and in a hidden tab (decision D4). React never paused. After a pause, the first `delta` of `frame` is clamped to 0.05 seconds, as React clamped a slow frame. So the switch resumes its motion with no jump.
15. Time: React passed the frame timestamp to `frame(now)` and started `last` with `performance.now()`. The port calls `glass.update(performance.now())` in the task. The frame clock gives `performance.now()` and the frame timestamp the same value. `frame-clock.js` sets `now += FRAME_MS` and then calls each callback with `callback(now)`, and `performance.now = () => now`. React's `resize` does not render or step the scene, so no extra step runs before the first stepped frame. Also, with the defaults, the knob, the glow and the pointer start at their targets. So each frame of the pair draws the same image.
16. Random: the scene calls no `Math.random`. Its micro-surface noise uses its own xorshift seed (lines 239-245). Three.js calls `Math.random` for each object UUID, and r149 and r187 create a different number of objects. The dry run counted 292 calls in React and 216 in the port. So the pair uses the fixed value `0.37`, as the `orbital-sphere` pair does.
17. Geometry: r187 `CapsuleGeometry` builds other vertices and UVs than r149, which built a `LatheGeometry` of two arcs. The port keeps `THREE.CapsuleGeometry`. A copy of the r149 lathe gave a worse parity number. See the notes.
18. The React file `glass-toggle.css` and `GlassToggle.tsx` stay in `legacy/`. `glassToggleScene.ts` moves, so `legacy/.../GlassToggle.tsx` then imports a missing file. Nothing builds `legacy/`.

**Files:**
- Create: `src/lib/scenes/skeuomorphic-toggle/glassToggle.ts`, `src/lib/scenes/skeuomorphic-toggle/GlassToggleScene.svelte`, `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte`
- Modify: `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Move with `git mv`: `legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts` to `src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts`, then edit it in Step 4
- Delete: none. `GlassToggle.tsx` and `glass-toggle.css` stay in `legacy/`.
- Test: `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `src/lib/scenes/ThreeCanvas.svelte` with the props `colorSpace`, `toneMapping`, `createRenderer`, `class` and `children: Snippet<[{ paused: boolean }]>`.
  - From Task 1: `legacyLightIntensity` from `src/lib/scenes/legacyLight.ts`.
  - From Task 1: `ToggleMode`, `ToggleModePreference`, `clamp` and `createToggleMode` from `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts`.
  - From Task 1: `src/lib/test-utils/ThreeCanvasStub.svelte`, the `vi.mock` call, `THREE_DEV_EFFECTS` in `src/routes/dev/three/effects.ts`, and the route `/dev/three/[name]`.
  - From stage 2: `legacyColor` from `src/lib/scenes/legacyColor.ts`.
  - From plan 3c: `splitProps` from `src/lib/attachments/splitProps.ts`.
- Produces:
  - `src/lib/scenes/skeuomorphic-toggle/glassToggle.ts`: the types `GlassToggleOptions` and `GlassToggleProps`, and the object `GLASS_TOGGLE_DEFAULTS`.
  - `src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts`: `createGlassToggleScene(options: GlassToggleSceneOptions): GlassToggleScene`. The options are `{ renderer, scene, camera, mode, speed, on }`. The handle has `setMode`, `setSpeed`, `setSize`, `setOn`, `setPointer`, `resize`, `measureSwitch`, `update` and `dispose`.
  - `src/lib/scenes/skeuomorphic-toggle/GlassToggleScene.svelte`: internal. Props `mode`, `speed`, `size`, `on`, `pointer`, `paused` and `onfootprint`.
  - `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte`: internal. Props `GlassToggleProps`. Root `.glass-toggle` with `data-mode` and `data-state`. Task 8 imports it from this path.
  - Dev effect key `glass-toggle`.
  - One parity pair: `skeuomorphic-toggle-glass`.

- [ ] **Step 1: Check the React source and the Task 1 pieces**

The line numbers in this task are from commit `b287380`. Check that the React files have not changed since then:

```bash
git diff --quiet b287380 -- legacy/src/shaders/skeuomorphic-toggle/GlassToggle.tsx \
  legacy/src/shaders/skeuomorphic-toggle/glass-toggle.css \
  legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Check that Task 1 made the pieces that this task uses:

```bash
ls src/lib/scenes/ThreeCanvas.svelte src/lib/scenes/legacyLight.ts \
  src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts src/lib/test-utils/ThreeCanvasStub.svelte \
  src/routes/dev/three/effects.ts
```

Expected output: the five paths. If a path is missing, stop. This task runs after Task 1.

Check that the `/dev/three/[name]` page loads the React base CSS, as `/dev/dom/[name]` does:

```bash
grep -c "react-base.css" "src/routes/dev/three/[name]/+page.svelte"
```

Expected output: `1`. The caption of this component inherits `line-height: 22px` and the font smoothing from the React site. Without the base CSS, the caption sits 2 pixels higher. In a dry run before Edit M, the difference was then 10.42% instead of 5.54%. If the output is `0`, stop and ask the controller. The route belongs to Task 1.

- [ ] **Step 2: Write the failing tests**

Create `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte.test.ts`. jsdom has no WebGL, so the test replaces `ThreeCanvas` with the stub of Task 1. If the `vi.mock` call in Task 1 differs from the one below, copy the Task 1 form.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import GlassToggle from './GlassToggle.svelte';

// jsdom has no WebGL. The stub renders <div data-three-canvas> with the class and the style.
vi.mock('../ThreeCanvas.svelte', async () => ({
	default: (await import('../../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass attributes that the props type does not name.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedGlassToggle = GlassToggle as Component<any>;

let prefersDark = true;

function render(props: Record<string, unknown> = {}) {
	const component = mount(UntypedGlassToggle, { target: document.body, props });
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	return {
		component,
		root,
		button: root.querySelector('button') as HTMLButtonElement,
		caption: root.querySelector('.glass-toggle__caption') as HTMLElement
	};
}

beforeEach(() => {
	prefersDark = true;
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
	delete document.documentElement.dataset.theme;
});

describe('GlassToggle', () => {
	test('renders the React markup with the defaults', () => {
		const { component, root, button, caption } = render();

		// GlassToggle.tsx:139-176
		expect(root.classList.contains('glass-toggle')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.state).toBe('on');
		expect(root.style.getPropertyValue('--glass-toggle-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--glass-toggle-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--glass-toggle-brightness')).toBe('1');
		expect(root.style.opacity).toBe('1');

		const canvas = root.querySelector('[data-three-canvas]') as HTMLElement;
		expect(canvas).not.toBeNull();
		expect(canvas.classList.contains('glass-toggle__canvas')).toBe(true);

		expect(button.type).toBe('button');
		expect(button.classList.contains('glass-toggle__switch')).toBe(true);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		// The scene sets the size of the button. The stub draws no scene, so the CSS size stays.
		expect(button.style.width).toBe('');

		expect(caption.querySelector('span')?.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')?.textContent).toBe('On');
		expect(root.querySelector('.glass-toggle__fallback')).toBeNull();
		expect(() => unmount(component)).not.toThrow();
	});

	test('clamps the palette and the opacity, and the user style wins', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 9, opacity: 0, style: 'opacity: 0.5' });

		// GlassToggle.tsx:131-137
		expect(root.style.getPropertyValue('--glass-toggle-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--glass-toggle-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--glass-toggle-brightness')).toBe('1.65');
		expect(root.style.opacity).toBe('0.5');
	});

	test('puts the class and the other attributes on the root', () => {
		const { root } = render({ class: 'extra', id: 'glass', 'aria-describedby': 'hint' });

		expect(root.classList.contains('glass-toggle')).toBe(true);
		expect(root.classList.contains('extra')).toBe(true);
		expect(root.id).toBe('glass');
		expect(root.getAttribute('aria-describedby')).toBe('hint');
	});

	test('the button flips the switch once and calls onChange', () => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange, label: 'Wi-Fi' });

		button.click();
		flushSync();

		// GlassToggle.tsx:164-168. The click does not reach the stage handler.
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(button.getAttribute('aria-label')).toBe('Wi-Fi');
		expect(root.dataset.state).toBe('off');
		expect(caption.querySelector('b')?.textContent).toBe('Off');
	});

	test('a click on the stage flips the switch', () => {
		const onChange = vi.fn();
		const { root, button } = render({ onChange, defaultOn: false });

		expect(root.dataset.state).toBe('off');
		root.click();
		flushSync();

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(true);
		expect(button.getAttribute('aria-checked')).toBe('true');
	});

	test('a later defaultOn does not change the state', () => {
		const props = $state({ defaultOn: true });
		const component = mount(UntypedGlassToggle, { target: document.body, props });
		flushSync();
		props.defaultOn = false;
		flushSync();

		expect((document.body.firstElementChild as HTMLElement).dataset.state).toBe('on');
		unmount(component);
	});

	test('an explicit mode wins over the page and the system', () => {
		prefersDark = true;
		const { root } = render({ mode: 'light' });

		expect(root.dataset.mode).toBe('light');
	});

	test('the auto mode follows the data-theme attribute of the page', async () => {
		prefersDark = false;
		const { root } = render();
		expect(root.dataset.mode).toBe('light');

		document.documentElement.dataset.theme = 'dark';
		// The MutationObserver reports in a microtask.
		await Promise.resolve();
		flushSync();

		expect(root.dataset.mode).toBe('dark');
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte.test.ts`

Expected: the file fails, because `./GlassToggle.svelte` does not exist.

- [ ] **Step 3: Move the scene module**

```bash
git mv legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts
git diff -M --cached --stat --summary -- legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts
```

Expected output:

```
 .../shaders => src/lib/scenes}/skeuomorphic-toggle/glassToggleScene.ts    | 0
 1 file changed, 0 insertions(+), 0 deletions(-)
 rename {legacy/src/shaders => src/lib/scenes}/skeuomorphic-toggle/glassToggleScene.ts (100%)
```

- [ ] **Step 4: Port the scene module to r187 and Threlte**

Make these 13 edits in `src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts`. Keep the React formatting: two spaces and double quotes. Do not run Prettier on this file.

Edit A, lines 1-7: the imports and the options. The module now takes the Threlte renderer, scene and camera (rulings 2 and 8). The Task 1 file is `toggleMode.svelte.ts`.

Before:

```ts
import * as THREE from "three";

import type { ToggleMode } from "./toggleMode";

export type GlassToggleSceneOptions = {
  canvas: HTMLCanvasElement;
  mode: ToggleMode;
```

After:

```ts
import * as THREE from "three";

import { legacyColor } from "../legacyColor.js";
import { legacyLightIntensity } from "../legacyLight.js";
import type { ToggleMode } from "./toggleMode.svelte.js";

export type GlassToggleSceneOptions = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  mode: ToggleMode;
```

Edit B, lines 20-22: the handle gets the frame step (ruling 2).

Before:

```ts
  measureSwitch: () => { width: number; height: number };
  dispose: () => void;
};
```

After:

```ts
  measureSwitch: () => { width: number; height: number };
  /* One frame step. Threlte renders the scene after it. */
  update: (now: number) => void;
  dispose: () => void;
};
```

Edit C, lines 108-110: the r149 value of `srgb` (ruling 5). The unused React helper `hex` at lines 112-114 stays.

Before:

```ts
function srgb(hex: number) {
  return new THREE.Color(hex).convertSRGBToLinear();
}
```

After:

```ts
function srgb(hex: number) {
  return legacyColor(hex).convertSRGBToLinear();
}
```

Edit D, lines 346-361: Threlte creates the renderer and the scene (rulings 2 and 8). `ThreeCanvas` sets the output color space, the tone mapping and the pixel ratio (ruling 3). The camera gets the React lens.

Before:

```ts
export function createGlassToggleScene({
  canvas,
  mode,
  speed,
  on,
}: GlassToggleSceneOptions): GlassToggleScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  camera.position.set(0, 0.22, 9.4);
  camera.lookAt(0, 0, 0);
```

After:

```ts
export function createGlassToggleScene({
  renderer,
  scene,
  camera,
  mode,
  speed,
  on,
}: GlassToggleSceneOptions): GlassToggleScene {
  camera.fov = 26;
  camera.near = 0.1;
  camera.far = 40;
  camera.position.set(0, 0.22, 9.4);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
```

Edit E, lines 486-489: the light intensities (ruling 6).

Before:

```ts
  const ambient = new THREE.AmbientLight(srgb(0xffffff), PALETTES[mode].ambient);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(srgb(PALETTES[mode].key), PALETTES[mode].keyIntensity);
```

After:

```ts
  const ambient = new THREE.AmbientLight(srgb(0xffffff), legacyLightIntensity(PALETTES[mode].ambient));
  scene.add(ambient);

  const key = new THREE.DirectionalLight(srgb(PALETTES[mode].key), legacyLightIntensity(PALETTES[mode].keyIntensity));
```

Edit F, lines 500-503: the environment intensity of the two glass materials (ruling 7).

Before:

```ts
    environmentTarget = nextTarget;
    scene.environment = nextTarget.texture;
  }
```

After:

```ts
    environmentTarget = nextTarget;
    scene.environment = nextTarget.texture;
    /* r187 ignores envMapIntensity for a material that only reads
       scene.environment, so the two glass materials take the map directly. */
    glassMaterial.envMap = nextTarget.texture;
    knobMaterial.envMap = nextTarget.texture;
  }
```

Edit G, lines 547-549: the light intensities in `applyPalette` (ruling 6).

Before:

```ts
    ambient.intensity = palette.ambient;
    key.color = srgb(palette.key);
    key.intensity = palette.keyIntensity;
```

After:

```ts
    ambient.intensity = legacyLightIntensity(palette.ambient);
    key.color = srgb(palette.key);
    key.intensity = legacyLightIntensity(palette.keyIntensity);
```

Edit H, lines 555-557: Threlte sets the canvas size (rulings 2 and 9).

Before:

```ts
    height = Math.max(1, Math.round(nextHeight));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
```

After:

```ts
    height = Math.max(1, Math.round(nextHeight));
    camera.aspect = width / height;
```

Edit I, lines 573-574: the camera matrix is current before the projection (ruling 10).

Before:

```ts
  function measureSwitch() {
    const halfWidth = TRACK_LENGTH / 2 + TRACK_RADIUS;
```

After:

```ts
  function measureSwitch() {
    /* resize() moved the camera. A render updates its matrices, so do it here. */
    camera.updateMatrixWorld();
    const halfWidth = TRACK_LENGTH / 2 + TRACK_RADIUS;
```

Edit M, lines 585-586: the canvas buffer gets React's rounded size (ruling 9). This edit comes before Edit J in the file.

Before:

```ts
  function frame(now: number) {
    if (disposed) return;
```

After:

```ts
  function frame(now: number) {
    if (disposed) return;
    /* Threlte floors a fractional canvas size. React rounded it, so restore
       React's buffer. Threlte resizes only when the box changes. */
    if (renderer.domElement.height !== Math.floor(height * renderer.getPixelRatio())) {
      renderer.setSize(width, height, false);
    }
```

Edit J, lines 617-625: Threlte renders and runs the frame loop (ruling 2).

Before:

```ts
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);

  return {
```

After:

```ts
    camera.lookAt(0, 0, 0);
  }

  return {
```

Edit K, lines 644-647: the handle exposes the frame step. The scene belongs to Threlte, so `dispose` clears the environment that the module set on it.

Before:

```ts
    resize,
    measureSwitch,
    dispose() {
      disposed = true;
```

After:

```ts
    resize,
    measureSwitch,
    update: frame,
    dispose() {
      disposed = true;
      scene.environment = null;
```

Edit L, lines 657-660: if the canvas unmounts, Threlte disposes its renderer. The module removes its own objects from the Threlte scene.

Before:

```ts
        else material.dispose();
      });
      renderer.dispose();
    },
```

After:

```ts
        else material.dispose();
      });
      scene.remove(backdrop, rig, ambient, key);
    },
```

- [ ] **Step 5: Check that the module has only these edits**

```bash
git add src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts
git diff -M --cached --stat --summary -- legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts
git diff -M --cached -- legacy/src/shaders/skeuomorphic-toggle/glassToggleScene.ts src/lib/scenes/skeuomorphic-toggle/glassToggleScene.ts | grep -c '^@@'
```

Expected output:

```
 .../skeuomorphic-toggle/glassToggleScene.ts        | 57 +++++++++++++---------
 1 file changed, 34 insertions(+), 23 deletions(-)
 rename {legacy/src/shaders => src/lib/scenes}/skeuomorphic-toggle/glassToggleScene.ts (93%)
12
```

Git shows 12 hunks for the 13 edits. Edits G and H are 6 lines apart, so they share one hunk. Read the full diff once, and check each hunk against its edit.

- [ ] **Step 6: Write the props module**

Create `src/lib/scenes/skeuomorphic-toggle/glassToggle.ts`. It holds React lines 7-32. `GLASS_TOGGLE_DEFAULTS` is verbatim. The props type changes `className` to `class` and `style` to a string, and it adds the root attributes (decision D9).

```ts
// GlassToggle.tsx:7-32. Plan 3e Task 6 lists each edit.
import type { HTMLAttributes } from "svelte/elements";

import type { ToggleModePreference } from "./toggleMode.svelte.js";

/** The props that `splitProps` reads from `GLASS_TOGGLE_DEFAULTS`. */
export type GlassToggleOptions = {
  mode: ToggleModePreference;
  defaultOn: boolean;
  label: string;
  speed: number;
  size: number;
  opacity: number;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className` and the root attributes. */
export type GlassToggleProps = Partial<GlassToggleOptions> & {
  onChange?: (on: boolean) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof GlassToggleOptions>;

export const GLASS_TOGGLE_DEFAULTS = {
  mode: "auto" as ToggleModePreference,
  defaultOn: true,
  label: "Live Sync",
  speed: 1,
  size: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;
```

- [ ] **Step 7: Write `GlassToggleScene.svelte`**

Create `src/lib/scenes/skeuomorphic-toggle/GlassToggleScene.svelte`. It builds the module once, pushes the props into it, runs its frame step and disposes it. It renders no markup.

```svelte
<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy, untrack } from 'svelte';
	import { PerspectiveCamera } from 'three';
	import { createGlassToggleScene } from './glassToggleScene.js';
	import type { ToggleMode } from './toggleMode.svelte.js';

	type Props = {
		mode: ToggleMode;
		speed: number;
		size: number;
		on: boolean;
		pointer: { x: number; y: number };
		paused: boolean;
		onfootprint: (footprint: { width: number; height: number }) => void;
	};

	let { mode, speed, size, on, pointer, paused, onfootprint }: Props = $props();

	const { renderer, scene, camera, size: stage } = useThrelte();

	// The default Threlte camera is a PerspectiveCamera. The module sets its lens.
	if (!(camera.current instanceof PerspectiveCamera)) {
		throw new Error('GlassToggleScene needs the default PerspectiveCamera of Threlte.');
	}

	// GlassToggle.tsx:69. React built the scene once, with the start values.
	const glass = createGlassToggleScene({
		renderer,
		scene,
		camera: camera.current,
		...untrack(() => ({ mode, speed, on }))
	});

	// GlassToggle.tsx:76-92. React observed the host. Threlte measures the same box.
	$effect(() => {
		glass.resize($stage.width, $stage.height);
		onfootprint(glass.measureSwitch());
	});

	// GlassToggle.tsx:100-120: the imperative handles.
	$effect(() => {
		glass.setMode(mode);
	});

	$effect(() => {
		glass.setSpeed(speed);
	});

	$effect(() => {
		glass.setSize(size);
		onfootprint(glass.measureSwitch());
	});

	$effect(() => {
		glass.setOn(on);
	});

	// GlassToggle.tsx:122-129 and 145
	$effect(() => {
		glass.setPointer(pointer.x, pointer.y);
	});

	// glassToggleScene.ts:585-620. React passed the frame timestamp, which is performance.now().
	const { start, stop } = useTask(() => {
		glass.update(performance.now());
	});

	$effect(() => {
		if (paused) stop();
		else start();
	});

	onDestroy(() => {
		glass.dispose();
	});
</script>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/skeuomorphic-toggle/GlassToggleScene.svelte --svelte-version 5.61.1`

Expected: `issues: []`. The tool also prints suggestions about function calls inside `$effect`. Each of these effects pushes a value into the Three.js scene, which is an external system. The `onfootprint` call sets the button size in the parent, from a value that only the scene can compute. So the suggestions do not apply.

- [ ] **Step 8: Write `GlassToggle.svelte`**

Create `src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte`. The markup is React lines 139-176, element for element. The `<style>` block is `glass-toggle.css`, verbatim, with one change. The canvas is the root `<div>` of `ThreeCanvas`, which is another component. So its rule needs `:global()` on the class:

Before (`glass-toggle.css:40`):

```css
.glass-toggle__canvas {
```

After:

```css
.glass-toggle :global(.glass-toggle__canvas) {
```

The file has no dead rule. `community.css` has no rule for this component.

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import { ACESFilmicToneMapping, SRGBColorSpace, WebGLRenderer } from 'three';
	import { splitProps } from '../../attachments/splitProps.js';
	import ThreeCanvas from '../ThreeCanvas.svelte';
	import GlassToggleScene from './GlassToggleScene.svelte';
	import { GLASS_TOGGLE_DEFAULTS, type GlassToggleOptions, type GlassToggleProps } from './glassToggle.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// GlassToggle.tsx:34-48
	let { onChange, class: className, style, ...rest }: GlassToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: GlassToggleOptions = GLASS_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// GlassToggle.tsx:49-55. React read defaultOn once, as the start value of its state.
	const resolvedMode = createToggleMode(() => options.mode);
	let on = $state(untrack(() => options.defaultOn));
	let supported = $state(true);
	// The pointer and the pill size go to the scene. React called setPointer and set the
	// button size from its scene handle.
	let pointer = $state({ x: 0, y: 0 });
	let footprint = $state<{ width: number; height: number } | null>(null);

	// GlassToggle.tsx:57-63
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// GlassToggle.tsx:122-129
	// React read the host from a ref. The handler sits on the host, so currentTarget is the host.
	function handlePointerMove(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		const rect = event.currentTarget.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
		pointer = { x: clamp(x, -1, 1), y: clamp(-y, -1, 1) };
	}

	// GlassToggle.tsx:131-137. The user style comes after the custom properties, so it wins,
	// as in React.
	const stageStyle = $derived.by(() => {
		const custom =
			`--glass-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--glass-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--glass-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}`;
		return style ? `${custom}; ${style}` : custom;
	});

	// GlassToggle.tsx:102-108. React clamped speed and size before it passed them to the scene.
	const sceneSpeed = $derived(clamp(options.speed, 0, 3));
	const sceneSize = $derived(clamp(options.size, 0.35, 2.5));

	// glassToggleScene.ts:352. React drew on an opaque canvas.
	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, antialias: true, alpha: false });
</script>

<!-- GlassToggle.tsx:139-176. React put the click handler on the stage <div> too, and the
     <button> inside it is the keyboard control. -->
<div
	{...split.attrs}
	class={['glass-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
	onpointermove={handlePointerMove}
	onpointerleave={() => (pointer = { x: 0, y: 0 })}
	onclick={flip}
>
	<!-- GlassToggle.tsx:66-73. React caught a failed scene and showed the fallback text. -->
	<svelte:boundary onerror={() => (supported = false)}>
		<ThreeCanvas
			class="glass-toggle__canvas"
			colorSpace={SRGBColorSpace}
			toneMapping={ACESFilmicToneMapping}
			{createRenderer}
		>
			{#snippet children({ paused })}
				<GlassToggleScene
					mode={resolvedMode.current}
					speed={sceneSpeed}
					size={sceneSize}
					{on}
					{pointer}
					{paused}
					onfootprint={(next) => (footprint = next)}
				/>
			{/snippet}
		</ThreeCanvas>
	</svelte:boundary>
	<button
		type="button"
		class="glass-toggle__switch"
		role="switch"
		aria-checked={on}
		aria-label={options.label}
		style:width={footprint ? `${Math.round(footprint.width)}px` : undefined}
		style:height={footprint ? `${Math.round(footprint.height)}px` : undefined}
		onclick={(event) => {
			// The whole stage is clickable, so keep the button from toggling twice.
			event.stopPropagation();
			flip();
		}}
	></button>
	<p class="glass-toggle__caption">
		<span>{options.label}</span>
		<b>{on ? 'On' : 'Off'}</b>
	</p>
	{#if !supported}
		<p class="glass-toggle__fallback">This variant needs WebGL, which this browser did not provide.</p>
	{/if}
</div>

<style>
.glass-toggle,
.glass-toggle *,
.glass-toggle *::before,
.glass-toggle *::after {
  box-sizing: border-box;
}

.glass-toggle {
  --glass-toggle-hue: 0deg;
  --glass-toggle-saturation: 1;
  --glass-toggle-brightness: 1;
  --glass-toggle-stage: #eef1f6;
  --glass-toggle-caption: rgba(17, 22, 34, 0.5);
  --glass-toggle-caption-on: rgba(17, 22, 34, 0.78);
  --glass-toggle-focus: rgba(58, 120, 255, 0.45);
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: var(--glass-toggle-stage);
  color-scheme: light;
  filter: hue-rotate(var(--glass-toggle-hue)) saturate(var(--glass-toggle-saturation)) brightness(var(--glass-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.glass-toggle[data-mode="dark"] {
  --glass-toggle-stage: #08090d;
  --glass-toggle-caption: rgba(233, 238, 250, 0.46);
  --glass-toggle-caption-on: rgba(233, 238, 250, 0.82);
  --glass-toggle-focus: rgba(122, 168, 255, 0.5);
  color-scheme: dark;
}

.glass-toggle :global(.glass-toggle__canvas) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* A real control sitting exactly over the rendered pill, so the scene stays
   keyboard- and screen-reader-operable. */
.glass-toggle__switch {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 200px;
  height: 112px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  transform: translate(-50%, -50%);
  cursor: pointer;
  appearance: none;
}

.glass-toggle__switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--glass-toggle-focus);
}

.glass-toggle__caption {
  position: absolute;
  left: 50%;
  /* The control keeps 13% of the stage height, so the caption tracks the centre
     rather than the floor — otherwise it drifts away in a tall frame. */
  top: calc(50% + max(52px, 11cqh));
  transform: translateX(-50%);
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  margin: 0;
  font-size: clamp(11px, 1.9cqw, 14px);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--glass-toggle-caption);
  transition: color 0.45s ease;
  pointer-events: none;
}

.glass-toggle[data-state="on"] .glass-toggle__caption {
  color: var(--glass-toggle-caption-on);
}

.glass-toggle__caption b {
  font-weight: 500;
}

.glass-toggle__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
  color: var(--glass-toggle-caption);
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 9: Check that the style block is the React CSS**

```bash
diff legacy/src/shaders/skeuomorphic-toggle/glass-toggle.css \
  <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte | sed '1d;$d')
```

Expected output, the one change of Step 8:

```
41c41
< .glass-toggle__canvas {
---
> .glass-toggle :global(.glass-toggle__canvas) {
```

- [ ] **Step 10: Run the tests**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte.test.ts`

Expected: 8 tests pass.

- [ ] **Step 11: Add the dev effect**

`GlassToggle` is internal. It gets no line in `src/lib/three.ts`, no name in `src/lib/test-utils/threeExports.ts` and no row in `src/lib/components/three.svelte.test.ts`. It gets one dev effect, so that its parity pair has a route.

In `src/routes/dev/three/effects.ts`, add this import after the other imports:

```ts
import GlassToggle from '#lib/scenes/skeuomorphic-toggle/GlassToggle.svelte';
```

Then add this entry at the end of `THREE_DEV_EFFECTS`:

```ts
	'glass-toggle': GlassToggle,
```

- [ ] **Step 12: Add the parity pair**

The catalog entry `skeuomorphic-toggle` (`legacy/src/data/shaders.tsx:15424`) has the category `UI Elements` and the variant `glass` with the props `{ "variant": "glass" }`. `shaderRoutePath` in `legacy/src/routes.js:46-52` gives `/ui-elements/skeuomorphic-toggle/glass`. The React detail page renders `SkeuomorphicToggleCollection`, which passes the catalog control defaults to `GlassToggle` (collection lines 69-71). These defaults equal `GLASS_TOGGLE_DEFAULTS`, so the pair has no `props`. The port route renders `GlassToggle` directly. Both roots are `.glass-toggle`.

The mode is `auto` on both sides, and both resolve it to `dark`. The React page has `data-theme="dark"` on `<html>` (`legacy/index.html:2`). The port page has no `data-theme`, and the parity browser reports `prefers-color-scheme: dark`.

The pair uses 2 frames, not 120. With the defaults, every frame draws the same image (ruling 15). With the same code, 2 frames and 120 frames both gave 5.54% in the dry run. SwiftShader is slow on this scene. With 120 frames, most runs of the dry run timed out in `locator.screenshot` at 30 seconds. With 2 frames, 3 of 3 runs passed.

Put a comma after the object that was last before. Then add this object at the end of the array in `tests/parity/pairs.json`:

```json
	{
		"name": "skeuomorphic-toggle-glass",
		"reference": "/ui-elements/skeuomorphic-toggle/glass",
		"port": "/dev/three/glass-toggle",
		"selector": ".glass-toggle",
		"frames": 2,
		"random": 0.37,
		"tolerance": 0.05
	}
```

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 13: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte.test.ts`

Expected: 8 tests pass.

Run: `npm run check`

Expected: `0 ERRORS 0 WARNINGS`. svelte-check reports compiler warnings too, so this also shows that no `css_unused_selector` warning exists.

Run: `npm run build`

Expected: the build passes and `publint` prints `All good!`. The file `build/dev/three/glass-toggle.html` exists.

- [ ] **Step 14: Run the parity pair**

If other tasks run in parallel, run this step after the merge, because the parity tool uses fixed ports.

Run: `node tests/parity/run.mjs skeuomorphic-toggle-glass`

Expected: `match  skeuomorphic-toggle-glass foreground 3.66% (frame 0.07%)`. The report shows random calls `292 / 216`. These are the UUID calls of three.js (ruling 16), and a fixed random value makes them harmless. If the result is above 5%, look at the three images in `tests/parity/report/` before you change code. If the note says `capture error: locator.screenshot: Timeout`, the machine is busy. Wait for a lower load and run the pair again.

The dry run gave this difference. Both images show the dark glass pill with the blue filament, the knob on the right, and the caption `LIVE SYNC ON`. The difference image shows only:
- single pixels along the outline of the capsule and the knob, at the antialiased edge
- a small patch on the lower left of the knob. There the knob refracts the filament through the transmission buffer, and the transmission pass of r187 differs from r149.
- a few single pixels in the highlights on the left shoulder of the capsule

Side by side, the two images show no visible difference.

The parity tool does no pointer input, focus or click. So it cannot reach the off state, the knob travel, the pointer tilt, the focus ring of the button, or the light mode. It also cannot reach the WebGL fallback.

- [ ] **Step 15: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the internal glass toggle to a Threlte scene

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: AnimatedTopDock

Read these rulings before you start.

1. `AnimatedTopDock` is one component with four variants, not a collection. React renders all four from one function, with one early return per variant (`AnimatedTopDock.tsx:236-338`). So the port is one `AnimatedTopDock.svelte` with one `{#if}` block per variant, and all CSS lives in its scoped `<style>`. Plan decision D10 does not apply, except for its rule on the dynamic `import()` of the two fields. Both fields are static imports.
2. The three React modules move to `src/lib/scenes/animated-top-dock/` with `git mv`:
   - `topDockController.ts` and `retroPixelField.ts` move unchanged, as 100% renames.
   - `glassParticleField.ts` gets three edits for r187 and Threlte. Step 4 shows each one as a before and after.
3. The retro field is raw WebGL. It runs on `renderLoop` from plan 3c, with `renderOnResize: false`, because React's resize drew nothing (`AnimatedTopDock.tsx:147-150`). React's tick sized the field before each frame (`:151-153`). So a new `pixelSize` reached the drawing buffer on the next frame. `renderLoop` sizes a renderer only on a resize. The wrapper `createRetroFieldRenderer` repeats the last size before each render, and a test proves it.
4. The glass field stays an imperative module (D3). It now takes the Threlte renderer, not a canvas. It keeps its own two scenes and two cameras. The reasons:
   - The field draws three passes per frame: the backdrop into a render target, the backdrop to the canvas, then the beads without a clear. Threlte's auto render draws one scene with one camera.
   - Threlte resizes its default camera after each size change. That undoes the field-of-view rule of `glassParticleField.ts:258-260`.

   So `GlassParticleScene.svelte` turns `autoRender` off, and one `useTask` runs the whole frame: resize, pointer, render. The task stops while `ThreeCanvas` reports `paused`.
5. Size of the glass canvas. React called `renderer.setSize(round(width), round(height), false)`. At the catalog box of 1102 by 619.875 that gives a buffer of 1102 by 620. Threlte calls `setSize(1102, 619.875)`, and its buffer is 1102 by 619 (M2). The module keeps its React `setSize` call. It runs in the main stage, after Threlte's resize stage, so the buffer ends at 1102 by 620, as in React. The dry run measured 1102 by 620 in the browser. The canvas style stays the one that Threlte set, which is the box size.
6. Color. The two shaders write `gl_FragColor` with no color conversion, in r128 and in r187. So the `ThreeCanvas` default `LinearSRGBColorSpace` and `NoToneMapping` keep the React output. The clear color goes through `legacyColor`. The three bead tints are `new THREE.Color(r, g, b)` with float values, so r187 does not convert them, and they stay as written. The scene has no light.
7. Timing. Both fields take `performance.now()` as the frame time. `frame-clock.js` sets `now` before it calls each frame callback with `callback(now)`, and `performance.now` returns the same `now`. So the React timestamp and `performance.now()` agree under the parity tool. Each field renders once per stepped frame on both sides, and neither renders before the first step.
8. The glass field calls `Math.random` only through Three.js, for the `uuid` of each object. The bead layout comes from its own seeded sequence (`glassParticleField.ts:131-137`). The count of uuid calls is not the same in r128 and r187, so the glass pair uses `"random": 0.37`, as the orbital sphere does. The other three pairs make no random calls and use `"seeded"`.
9. React built the dock controller once, in an effect with no dependencies (`AnimatedTopDock.tsx:104-113`). After a variant change, React's controller stays on the old `<nav>`, which is no longer in the page. In the port, each `<nav>` has its own `{@attach dock}`. So a new variant gets a new controller. The getter reads the current options on each call, as React's `optionsRef` did.
10. React used `VARIANT_ITEMS[variant] ?? ITEMS`. For `variant="toString"` it read a function and crashed on `items[0].id`. The port looks the name up with `Object.hasOwn`. It shows the sable dock for any unknown name. React did the same for a name such as `ice`.
11. The CSS. The component's rules come from `community.css` at `b287380`:
    - The shared root group (lines 2-18), the container and font group (lines 263-270), the grain group (lines 279-290) and the caption group (lines 363-370). Each keeps only the dock selector, as plan 3d did for `ArticleHeadings`.
    - Lines 377-499 and 516-1271 verbatim. Lines 500-515 are the `ArticleHeadings` rules of the shared `@media (max-width: 600px)` block, so they stay out.
    - `.atd-glass__field` gets `:global()`, because the class goes on the `<div>` that `ThreeCanvas` renders. A scoped rule does not reach that `<div>`.
    - `.atd-glass__cta span` is dead. The glass call to action has a text node and an `<svg>`, and no `<span>` (`AnimatedTopDock.tsx:314-317`). It leaves its selector list.

    `community.css` itself is not part of the port. It stays in `legacy/` untouched, because `legacy/` is not built.
12. The component imports `../styles/fragment-mono.css`, as `ArticleHeadings.svelte` does, for the font `ThreeUI Fragment Mono`. React named `Geist` for the root and loaded it nowhere, so both sides fall back to `Helvetica Neue`. The port adds no font loader.
13. Props follow D9. The props type is `AnimatedTopDockProps`. The options type is `AnimatedTopDockOptions`. HTML attributes go to the root of every variant. React had no rest props and dropped them.

**Files:**
- Move with `git mv`: `legacy/src/shaders/animated-top-dock/topDockController.ts`, `retroPixelField.ts` and `glassParticleField.ts` to `src/lib/scenes/animated-top-dock/`
- Create: `src/lib/scenes/animated-top-dock/animatedTopDock.ts`, `src/lib/scenes/animated-top-dock/shaderField.ts`, `src/lib/scenes/animated-top-dock/GlassParticleScene.svelte`, `src/lib/components/AnimatedTopDock.svelte`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/three.test.ts`, `src/lib/components/three.svelte.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/scenes/animated-top-dock/glassParticleField.test.ts`, `src/lib/scenes/animated-top-dock/shaderField.test.ts`, `src/lib/components/animated-top-dock.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1:
    - `src/lib/scenes/ThreeCanvas.svelte`, with the props `class`, `createRenderer`, and `children` with `{ paused }`.
    - `src/lib/test-utils/ThreeCanvasStub.svelte` and its `vi.mock` call.
    - `THREE_EXPORTS`, `INTERNAL_THREE_COMPONENTS` in `src/lib/three.test.ts`, `PUBLIC_THREE_COMPONENTS` and `THREE_DEV_EFFECTS`.
    - The route `/dev/three/[name]`. Its page must load `src/routes/dev/dom/react-base.css`, as the Task 1 draft does. The dock relies on its button reset, `box-sizing` and `font: inherit`.
  - From plan 3c: `renderLoop` and `FrameRenderer` from `src/lib/attachments/renderLoop.ts`, `splitProps`, and the test helpers `installRecordingContexts`, `callsTo`, `installFakeObservers`, `installFakeAnimationFrames`, `setDocumentHidden` and `FakeResizeObserver`.
  - From stage 2: `legacyColor` from `src/lib/scenes/legacyColor.ts`.
- Produces:
  - `src/lib/components/AnimatedTopDock.svelte`: public, in `./three`. Its root `<div>` has the class `animated-top-dock-component`, then `atd-modern`, `atd-retro` or `atd-glass` for those variants, then the user `class`.
  - `src/lib/scenes/animated-top-dock/animatedTopDock.ts`: `ANIMATED_TOP_DOCK_VARIANTS`, `ANIMATED_TOP_DOCK_DEFAULTS`, and the types `AnimatedTopDockVariant`, `AnimatedTopDockOptions` and `AnimatedTopDockProps`.
  - `src/lib/scenes/animated-top-dock/shaderField.ts`: `createRetroFieldRenderer(canvas, getOptions): FrameRenderer`, `trackFieldPointer(host, pointer): () => void` and the type `FieldPointer`.
  - `src/lib/scenes/animated-top-dock/glassParticleField.ts`: `createGlassParticleField(renderer: WebGLRenderer, getOptions)`, which returns `{ resize, render, setPointer, dispose }`.
  - `src/lib/scenes/animated-top-dock/GlassParticleScene.svelte`: internal, with the props `getOptions`, `pointer` and `paused`.
  - `src/lib/three.ts`: `AnimatedTopDock` and the three types.
  - Dev effect key `animated-top-dock`.
  - Parity pairs `animated-top-dock`, `animated-top-dock-modern`, `animated-top-dock-retro` and `animated-top-dock-glass`.

- [ ] **Step 1: Check the React sources**

The line numbers in this task are from commit `b287380`. Check that the files have not changed since then:

```bash
git diff --quiet b287380 -- legacy/src/shaders/animated-top-dock legacy/src/shaders/community.css && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

- [ ] **Step 2: Move the three modules**

```bash
mkdir -p src/lib/scenes/animated-top-dock
git mv legacy/src/shaders/animated-top-dock/topDockController.ts src/lib/scenes/animated-top-dock/topDockController.ts
git mv legacy/src/shaders/animated-top-dock/retroPixelField.ts src/lib/scenes/animated-top-dock/retroPixelField.ts
git mv legacy/src/shaders/animated-top-dock/glassParticleField.ts src/lib/scenes/animated-top-dock/glassParticleField.ts
```

`AnimatedTopDock.tsx` stays in `legacy/`. Its imports then point at moved files. Nothing builds `legacy/`, so leave it.

- [ ] **Step 3: Write the failing test of the glass field**

jsdom has no WebGL. The test gives the field a renderer object that records each call. Three.js math, geometry and material classes work in jsdom.

Create `src/lib/scenes/animated-top-dock/glassParticleField.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Color, Group, Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from 'three';
import { createGlassParticleField, GLASS_PARTICLE_DEFAULTS } from './glassParticleField.js';

// jsdom has no WebGL. The field gets a renderer object that records what the field asks of it.
function fakeRenderer() {
	const calls: { name: string; args: unknown[] }[] = [];
	const record =
		(name: string) =>
		(...args: unknown[]) => {
			calls.push({ name, args });
		};
	const renderer = {
		autoClear: true,
		setClearColor: record('setClearColor'),
		setSize: record('setSize'),
		setRenderTarget: record('setRenderTarget'),
		render: (scene: Scene, camera: unknown) => {
			calls.push({ name: 'render', args: [scene, camera, renderer.autoClear] });
		},
		setPixelRatio: record('setPixelRatio'),
		dispose: record('dispose')
	};
	return { renderer: renderer as unknown as WebGLRenderer, calls };
}

describe('createGlassParticleField', () => {
	beforeEach(() => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		vi.stubGlobal('devicePixelRatio', 1);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('clears with the r128 color: the hex value used as linear RGB', () => {
		const { renderer, calls } = fakeRenderer();
		createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);

		const clear = calls.find((call) => call.name === 'setClearColor')!;
		const color = clear.args[0] as Color;
		expect([color.r, color.g, color.b]).toEqual([0x0a / 255, 0x0b / 255, 0x0f / 255]);
		expect(clear.args[1]).toBe(1);
		// Threlte owns the renderer: the field sets no pixel ratio.
		expect(calls.some((call) => call.name === 'setPixelRatio')).toBe(false);
	});

	test('sizes the canvas from the rounded box, as React did, and widens the view on a tall box', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);

		field.resize(1102, 619.875);
		expect(calls.filter((call) => call.name === 'setSize').map((call) => call.args)).toEqual([[1102, 620, false]]);
		// The same rounded size again does nothing.
		field.resize(1102.2, 620.1);
		expect(calls.filter((call) => call.name === 'setSize')).toHaveLength(1);

		field.render(1000);
		const camera = calls.filter((call) => call.name === 'render')[2].args[1] as PerspectiveCamera;
		expect(camera.aspect).toBeCloseTo(1102 / 620, 10);
		expect(camera.fov).toBe(42);

		field.resize(400, 800);
		expect(camera.fov).toBeCloseTo(42 / 0.62, 10);
	});

	test('draws the backdrop into the target, then to the canvas, then the beads without a clear', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);
		field.resize(800, 450);
		calls.length = 0;

		field.render(1000 + 1000 / 60);

		const names = calls.map((call) => call.name);
		expect(names).toEqual(['setRenderTarget', 'render', 'setRenderTarget', 'render', 'render']);
		const target = calls[0].args[0] as WebGLRenderTarget;
		expect([target.width, target.height]).toEqual([800, 450]);
		expect(calls[2].args[0]).toBeNull();
		expect(calls[1].args[0]).toBe(calls[3].args[0]);
		expect([calls[1].args[2], calls[3].args[2], calls[4].args[2]]).toEqual([true, true, false]);
		expect(renderer.autoClear).toBe(true);
	});

	test('keeps 34 beads, shows between 4 and 34 of them, and sets their uniforms from the options', () => {
		const { renderer, calls } = fakeRenderer();
		const options = { ...GLASS_PARTICLE_DEFAULTS };
		const field = createGlassParticleField(renderer, () => options);
		field.resize(800, 450);

		const beads = () => {
			const scene = calls.filter((call) => call.name === 'render').at(-1)!.args[0] as Scene;
			return (scene.children[0] as Group).children as Mesh[];
		};
		field.render(1000);
		expect(beads()).toHaveLength(34);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(22);
		const material = beads()[0].material as ShaderMaterial;
		expect(material.uniforms.uDispersion.value).toBe(0.05);
		expect(material.uniforms.uSpecular.value).toBe(0.85);
		expect(material.uniforms.uRim.value).toBe(0.5);

		options.count = 1;
		field.render(1000);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(4);
		options.count = 99;
		field.render(1000);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(34);
	});

	// Three.js calls Math.random for the uuid of each object, so the field does make random calls.
	// The bead layout does not depend on them.
	test('places the beads with its own seeded sequence, whatever Math.random returns', () => {
		const random = vi.spyOn(Math, 'random');
		const first = fakeRenderer();
		const second = fakeRenderer();
		random.mockReturnValue(0.1);
		const a = createGlassParticleField(first.renderer, () => GLASS_PARTICLE_DEFAULTS);
		random.mockReturnValue(0.9);
		const b = createGlassParticleField(second.renderer, () => GLASS_PARTICLE_DEFAULTS);
		a.render(1000);
		b.render(1000);

		const positions = (calls: { name: string; args: unknown[] }[]) => {
			const scene = calls.filter((call) => call.name === 'render').at(-1)!.args[0] as Scene;
			return (scene.children[0] as Group).children.map((bead) => bead.position.toArray());
		};
		expect(positions(first.calls)).toEqual(positions(second.calls));
		expect(positions(first.calls)[0][0]).not.toBe(0);
	});

	test('disposes its own objects and leaves the renderer to Threlte', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);
		field.render(1000);
		const target = calls.find((call) => call.name === 'setRenderTarget')!.args[0] as WebGLRenderTarget;
		const disposed = vi.fn();
		target.addEventListener('dispose', disposed);

		field.dispose();

		expect(disposed).toHaveBeenCalledTimes(1);
		expect(calls.some((call) => call.name === 'dispose')).toBe(false);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/animated-top-dock/glassParticleField.test.ts`

Expected: `Tests  6 failed (6)`. Each test fails with `TypeError: _canvas.addEventListener is not a function`. The module still imports `three128` and builds its own `WebGLRenderer` from the object that it gets.

- [ ] **Step 4: Port the glass field to r187 and Threlte**

Make these three edits in `src/lib/scenes/animated-top-dock/glassParticleField.ts`. Keep the rest of the file as it is.

Edit 1, lines 1-2. Before:

```ts
import * as THREE from "three128";
```

After:

```ts
import * as THREE from "three";
import { legacyColor } from "../legacyColor.js";
```

The port has one Three.js version, r187.

Edit 2, lines 139-142. Before:

```ts
export function createGlassParticleField(canvas: HTMLCanvasElement, getOptions: () => GlassParticleOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x0a0b0f, 1);
```

After:

```ts
export function createGlassParticleField(renderer: THREE.WebGLRenderer, getOptions: () => GlassParticleOptions) {
  renderer.setClearColor(legacyColor(0x0a0b0f), 1);
```

The reasons:
- Threlte creates the renderer. `AnimatedTopDock.svelte` passes `createRenderer` with the same `antialias: true, alpha: false`.
- Threlte sets the pixel ratio from `dpr={[1, 2]}`, the `ThreeCanvas` default. For a device pixel ratio of 1 or more, that is `Math.min(devicePixelRatio, 2)`.
- r187 converts a hex color from sRGB. `legacyColor` gives the r128 value, which used the hex value as linear RGB. The backdrop covers the canvas, so the clear color shows only before the first frame.

Edit 3, lines 316-317. Before:

```ts
    target.dispose();
    renderer.dispose();
```

After:

```ts
    target.dispose();
```

Threlte owns the renderer. It stops its frame loop, then it disposes the renderer. So the field must not dispose it.

`resize` keeps its `renderer.setSize(width, height, false)` call. Ruling 5 gives the reason.

Run: `npx vitest run --project jsdom src/lib/scenes/animated-top-dock/glassParticleField.test.ts`

Expected: `Tests  6 passed (6)`.

- [ ] **Step 5: Prove the moves**

```bash
git add legacy/src/shaders/animated-top-dock src/lib/scenes/animated-top-dock
git diff --cached -M --stat=200 -- legacy/src/shaders/animated-top-dock src/lib/scenes/animated-top-dock/glassParticleField.ts src/lib/scenes/animated-top-dock/retroPixelField.ts src/lib/scenes/animated-top-dock/topDockController.ts
git diff --cached -M -- legacy/src/shaders/animated-top-dock/glassParticleField.ts src/lib/scenes/animated-top-dock/glassParticleField.ts | grep '^[-+][^-+]'
```

Expected output:

```
 {legacy/src/shaders => src/lib/scenes}/animated-top-dock/glassParticleField.ts | 10 ++++------
 {legacy/src/shaders => src/lib/scenes}/animated-top-dock/retroPixelField.ts    |  0
 {legacy/src/shaders => src/lib/scenes}/animated-top-dock/topDockController.ts  |  0
 3 files changed, 4 insertions(+), 6 deletions(-)
-import * as THREE from "three128";
+import * as THREE from "three";
+import { legacyColor } from "../legacyColor.js";
-export function createGlassParticleField(canvas: HTMLCanvasElement, getOptions: () => GlassParticleOptions) {
-  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
-  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
-  renderer.setClearColor(0x0a0b0f, 1);
+export function createGlassParticleField(renderer: THREE.WebGLRenderer, getOptions: () => GlassParticleOptions) {
+  renderer.setClearColor(legacyColor(0x0a0b0f), 1);
-    renderer.dispose();
```

The two unchanged modules show 0 changed lines. The glass module shows only the three edits of Step 4.

- [ ] **Step 6: Write the failing test of the field helpers**

Create `src/lib/scenes/animated-top-dock/shaderField.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { FakeResizeObserver, installFakeObservers } from '../../test-utils/observers.js';
import { RETRO_PIXEL_DEFAULTS } from './retroPixelField.js';
import { createRetroFieldRenderer, trackFieldPointer, type FieldPointer } from './shaderField.js';

describe('createRetroFieldRenderer', () => {
	let contexts: RecordingContext[];

	beforeEach(() => {
		contexts = installRecordingContexts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('sizes the drawing buffer again before each render, so a new pixelSize applies at once', () => {
		const canvas = document.createElement('canvas');
		const options = { ...RETRO_PIXEL_DEFAULTS };
		const renderer = createRetroFieldRenderer(canvas, () => options);

		renderer.resize(1102, 619.875);
		expect([canvas.width, canvas.height]).toEqual([276, 155]);

		options.pixelSize = 2;
		renderer.render(1016);
		expect([canvas.width, canvas.height]).toEqual([551, 310]);
		expect(callsTo(contexts[0], 'viewport').at(-1)).toEqual([0, 0, 551, 310]);
		expect(callsTo(contexts[0], 'drawArrays')).toEqual([['TRIANGLES', 0, 3]]);
	});

	test('passes the frame time to the field clock, as React passed its frame timestamp', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const canvas = document.createElement('canvas');
		const renderer = createRetroFieldRenderer(canvas, () => RETRO_PIXEL_DEFAULTS);
		renderer.resize(400, 200);

		renderer.render(1000 + 1000 / 60);

		// retroPixelField.ts:159: clock += min(96, now - lastAt) * 0.001 * speed.
		const time = callsTo(contexts[0], 'uniform1f').find(([location]) => {
			return (location as { uniform: string }).uniform === 'uTime';
		});
		expect(time?.[1]).toBeCloseTo(1 / 60, 10);
	});

	test('disposes the field', () => {
		const canvas = document.createElement('canvas');
		const renderer = createRetroFieldRenderer(canvas, () => RETRO_PIXEL_DEFAULTS);
		renderer.dispose();
		expect(callsTo(contexts[0], 'deleteProgram')).toHaveLength(1);
	});
});

describe('trackFieldPointer', () => {
	beforeEach(() => {
		installFakeObservers();
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	function box(left: number, top: number, width: number, height: number) {
		return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height } as DOMRect;
	}

	test('maps the pointer to -1..1 with y up, from the box of the last resize', () => {
		const host = document.createElement('div');
		const rect = vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(box(100, 50, 400, 200));
		const pointer: FieldPointer = { x: 0, y: 0 };
		const stop = trackFieldPointer(host, pointer);

		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(pointer).toEqual({ x: 0.5, y: 0.5 });

		// A move of the box without a resize keeps the old box, as in React.
		rect.mockReturnValue(box(0, 0, 400, 200));
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(pointer).toEqual({ x: 0.5, y: 0.5 });

		FakeResizeObserver.instances[0].emit();
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 50 }));
		expect(pointer).toEqual({ x: 1, y: 0.5 });

		stop();
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }));
		expect(pointer).toEqual({ x: 1, y: 0.5 });
	});
});
```

Run: `npx vitest run --project jsdom src/lib/scenes/animated-top-dock/shaderField.test.ts`

Expected: `Test Files  1 failed (1)` with `Error: Failed to resolve import "./shaderField.js" from "src/lib/scenes/animated-top-dock/shaderField.test.ts". Does the file exist?`

- [ ] **Step 7: Write the field helpers**

The retro wrapper and the pointer tracker are the host half of React's `useShaderField` (`AnimatedTopDock.tsx:122-183`). `renderLoop` and `ThreeCanvas` take the other half: the frame loop, the observers and the pause.

Create `src/lib/scenes/animated-top-dock/shaderField.ts`:

```ts
// The host side of AnimatedTopDock.tsx:122-183 (useShaderField), split from the frame loop.
// renderLoop (retro) and ThreeCanvas (glass) run the loop, the observers and the pause.
import type { FrameRenderer } from "../../attachments/renderLoop.js";
import { createRetroPixelField, type RetroPixelOptions } from "./retroPixelField.js";

/**
 * The retro field as a `renderLoop` renderer. React's tick (AnimatedTopDock.tsx:151-155)
 * sized the field before each frame, from the box of the last resize. So a new `pixelSize`
 * reached the drawing buffer on the next frame, not on the next resize. `renderLoop` sizes
 * the renderer only on a resize, so this wrapper repeats the last size before each render.
 */
export function createRetroFieldRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => RetroPixelOptions,
): FrameRenderer {
  const field = createRetroPixelField(canvas, getOptions);
  let width = 0;
  let height = 0;
  return {
    resize(cssWidth, cssHeight) {
      width = cssWidth;
      height = cssHeight;
      field.resize(width, height);
    },
    render(now) {
      field.resize(width, height);
      field.render(now);
    },
    dispose() {
      field.dispose();
    },
  };
}

/** The pointer of the glass field, from -1 to 1 on both axes, with y up. */
export type FieldPointer = { x: number; y: number };

/**
 * Writes the pointer position over `host` into `pointer`, as AnimatedTopDock.tsx:146-161 did.
 * React measured the host on each resize and kept that box, so a scroll without a resize
 * leaves the old box in place. This copy keeps that behavior.
 */
export function trackFieldPointer(host: HTMLElement, pointer: FieldPointer): () => void {
  let bounds = host.getBoundingClientRect();
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
    pointer.y = -((((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2) - 1);
  };
  const resizeObserver = new ResizeObserver(() => {
    bounds = host.getBoundingClientRect();
  });
  resizeObserver.observe(host);
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  return () => {
    resizeObserver.disconnect();
    host.removeEventListener("pointermove", onPointerMove);
  };
}
```

Run: `npx vitest run --project jsdom src/lib/scenes/animated-top-dock/shaderField.test.ts`

Expected: `Tests  4 passed (4)`.

- [ ] **Step 8: Write the options module**

The variant list and the defaults move from `AnimatedTopDock.tsx:4-50` with their React text. These are the only edits:
- The props type of lines 7-29 becomes `AnimatedTopDockOptions`, with every field required, and `AnimatedTopDockProps`, with the root attributes (D9).
- `className` leaves the type. The root attributes give `class`.

Create `src/lib/scenes/animated-top-dock/animatedTopDock.ts`:

```ts
// AnimatedTopDock.tsx:4-50. Plan 3e Task 7 lists each edit.
import type { HTMLAttributes } from "svelte/elements";

export const ANIMATED_TOP_DOCK_VARIANTS = ["sable", "modern", "retro", "glass"] as const;
export type AnimatedTopDockVariant = (typeof ANIMATED_TOP_DOCK_VARIANTS)[number];

/** The props that `splitProps` reads from `ANIMATED_TOP_DOCK_DEFAULTS`. */
export type AnimatedTopDockOptions = {
  variant: AnimatedTopDockVariant;
  proximity: number;
  spring: number;
  damping: number;
  widthGrowth: number;
  heightGrowth: number;
  drop: number;
  /* retro field */
  pixelSize: number;
  speed: number;
  noise: number;
  levels: number;
  scanlines: number;
  /* glass field */
  particles: number;
  thickness: number;
  dispersion: number;
  specular: number;
  rim: number;
  drift: number;
};

/** The React props, with `class` for `className`, and the attributes of the root element. */
export type AnimatedTopDockProps = Partial<AnimatedTopDockOptions> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof AnimatedTopDockOptions>;

export const ANIMATED_TOP_DOCK_DEFAULTS = {
  variant: "sable" as AnimatedTopDockVariant,
  proximity: 122,
  spring: 0.19,
  damping: 0.7,
  widthGrowth: 17,
  heightGrowth: 16,
  drop: 3.5,
  pixelSize: 4,
  speed: 1,
  noise: 1,
  levels: 7,
  scanlines: 0.32,
  particles: 22,
  thickness: 0.115,
  dispersion: 0.05,
  specular: 0.85,
  rim: 0.5,
  drift: 1,
} as const;
```

- [ ] **Step 9: Write the failing component test**

Create `src/lib/components/animated-top-dock.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import AnimatedTopDock from './AnimatedTopDock.svelte';

// jsdom has no WebGL, so the glass variant gets the stub in place of ThreeCanvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The React box of the catalog preview, as the parity tool measures it.
const BOX = { x: 0, y: 0, left: 0, top: 0, width: 1102, height: 619.875, right: 1102, bottom: 619.875 };

describe('AnimatedTopDock', () => {
	let contexts: RecordingContext[];
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// The controller reads reduced motion and a fine pointer. jsdom has no matchMedia.
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
			...BOX,
			toJSON: () => BOX
		} as DOMRect);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function labels(root: Element) {
		return [...root.querySelectorAll('[data-dock-item]')].map((item) => item.textContent?.trim());
	}

	test('renders the sable dock with no props, with the brand button and five pressed-state links', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.className).toMatch(/^animated-top-dock-component( svelte-\w+)?$/);
		const nav = root.querySelector('nav.animated-top-dock__nav')!;
		expect(nav.getAttribute('aria-label')).toBe('Animated top dock');
		expect(nav.getAttribute('data-dock-max')).toBe('0.00');
		const logo = nav.querySelector('button.animated-top-dock__logo')!;
		expect(logo.getAttribute('aria-label')).toBe('Home');
		expect(logo.hasAttribute('aria-pressed')).toBe(false);
		expect(labels(root)).toEqual(['', 'SYSTEM', 'METHOD', 'WORK', 'ACCESS', 'NOTES']);
		const links = [...nav.querySelectorAll('.animated-top-dock__link')];
		expect(links.map((link) => link.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false', 'false']);
		// The icons are SVG elements, not HTML elements with SVG names.
		expect(links[0].querySelector('svg rect')).toBeInstanceOf(SVGElement);
		expect(logo.querySelectorAll('svg path')[2].getAttribute('stroke-width')).toBe('.7');
		expect(root.querySelector('.animated-top-dock-component__caption')?.textContent).toBe(
			'MOVE ACROSS THE DOCK · FOCUS WITH TAB'
		);
		unmount(component);
	});

	test('a click presses one item, and the logo presses the system item', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();
		const links = [...document.body.querySelectorAll<HTMLButtonElement>('.animated-top-dock__link')];

		links[2].click();
		flushSync();
		expect(links.map((link) => link.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false', 'false']);

		document.body.querySelector<HTMLButtonElement>('.animated-top-dock__logo')!.click();
		flushSync();
		expect(links[0].getAttribute('aria-pressed')).toBe('true');
		unmount(component);
	});

	test('the controller runs on the nav: Enter on an item clicks it, and a coarse pointer gives the static state', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();
		const nav = document.body.querySelector('nav')!;
		// matchMedia answers false for (hover:hover) and (pointer:fine), so measure() turns the
		// spring off, as on a touch screen (topDockController.ts:56 and :83).
		expect(nav.dataset.dockState).toBe('static');
		const links = [...nav.querySelectorAll<HTMLButtonElement>('.animated-top-dock__link')];

		const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
		links[3].dispatchEvent(event);
		flushSync();

		expect(event.defaultPrevented).toBe(true);
		expect(links[3].getAttribute('aria-pressed')).toBe('true');
		unmount(component);
	});

	test('renders the modern command bar', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'modern' } });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('animated-top-dock-component')).toBe(true);
		expect(root.classList.contains('atd-modern')).toBe(true);
		expect(root.querySelector('.atd-modern__word')?.textContent).toBe('Lumina');
		expect(root.querySelector('nav.atd-modern__dock')?.getAttribute('aria-label')).toBe('Primary');
		expect(labels(root)).toEqual(['Product', 'Solutions', 'Docs', 'Pricing', 'Changelog']);
		expect(root.querySelector('.atd-modern__item')?.getAttribute('aria-pressed')).toBe('true');
		expect(root.querySelector('.atd-modern__headline')?.textContent).toBe('Everything above the fold');

		const brand = root.querySelector<HTMLAnchorElement>('.atd-modern__brand')!;
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		brand.dispatchEvent(click);
		expect(click.defaultPrevented).toBe(true);
		unmount(component);
	});

	test('renders the retro strip, its scanline variable, and a raw WebGL field with the React context', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'retro' } });
		flushSync();

		const root = document.body.querySelector<HTMLElement>(':scope > div')!;
		expect(root.classList.contains('atd-retro')).toBe(true);
		expect(root.style.getPropertyValue('--atd-retro-scan')).toBe('0.32');
		expect(labels(root)).toEqual(['SYSTEM', 'FILES', 'NET', 'DISK', 'HELP']);
		expect(root.querySelector('.atd-retro__brand')?.textContent?.trim()).toBe('SABLE//OS');
		expect(root.querySelector('.atd-retro__cta')?.textContent).toBe('▶RUN');

		const canvas = root.querySelector<HTMLCanvasElement>('canvas.atd-retro__field')!;
		expect(contexts).toHaveLength(1);
		expect(contexts[0].canvas).toBe(canvas);
		expect(contexts[0].kind).toBe('webgl');
		expect(contexts[0].attributes).toEqual({
			antialias: false,
			alpha: false,
			depth: false,
			preserveDrawingBuffer: false
		});
		// retroPixelField.ts:149-150: the drawing buffer is the box divided by pixelSize 4.
		expect([canvas.width, canvas.height]).toEqual([276, 155]);
		// AnimatedTopDock.tsx:159-160: the first resize draws nothing.
		expect(callsTo(contexts[0], 'drawArrays')).toHaveLength(0);

		frames.step(16);
		expect(callsTo(contexts[0], 'drawArrays')).toHaveLength(1);
		unmount(component);
	});

	test('a new pixelSize reaches the retro drawing buffer on the next frame, without a resize', () => {
		const props = $state({ variant: 'retro' as const, pixelSize: 4 });
		const component = mount(AnimatedTopDock, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector<HTMLCanvasElement>('canvas')!;

		props.pixelSize = 2;
		flushSync();
		expect(canvas.width).toBe(276);
		frames.step(16);

		expect([canvas.width, canvas.height]).toEqual([551, 310]);
		expect(contexts).toHaveLength(1);
		unmount(component);
	});

	test('renders the glass rail over a ThreeCanvas host with the field class', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'glass' } });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('atd-glass')).toBe(true);
		expect(root.hasAttribute('data-dock-frame')).toBe(true);
		const field = root.firstElementChild!;
		expect(field.hasAttribute('data-three-canvas')).toBe(true);
		expect(field.getAttribute('class')).toBe('atd-glass__field');
		expect(labels(root)).toEqual(['Overview', 'Studio', 'Library', 'Motion', 'Labs']);
		expect(root.querySelector('.atd-glass__cta')?.textContent).toBe('Get the app');
		expect(root.querySelectorAll('.atd-glass__hairline')).toHaveLength(2);
		// The glass variant has no raw WebGL canvas.
		expect(contexts).toHaveLength(0);
		unmount(component);
	});

	test('an unknown variant shows the sable dock', () => {
		for (const variant of ['ice', 'toString', 'constructor', '__proto__']) {
			const component = mount(AnimatedTopDock, { target: document.body, props: { variant } as never });
			flushSync();
			expect(document.body.querySelector('nav.animated-top-dock__nav')).not.toBeNull();
			unmount(component);
			document.body.innerHTML = '';
		}
	});

	test('puts class and HTML attributes on the root, and keeps every option off it', () => {
		const component = mount(AnimatedTopDock, {
			target: document.body,
			props: { variant: 'modern', class: 'mine', id: 'dock', 'aria-label': 'Site', proximity: 90, drift: 2 }
		});
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('mine')).toBe(true);
		expect([...root.classList].slice(0, 3)).toEqual(['animated-top-dock-component', 'atd-modern', 'mine']);
		expect(root.id).toBe('dock');
		expect(root.getAttribute('aria-label')).toBe('Site');
		expect(root.hasAttribute('proximity')).toBe(false);
		expect(root.hasAttribute('drift')).toBe(false);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('a variant change gives the new nav its own controller', () => {
		const props = $state<{ variant: 'sable' | 'modern' }>({ variant: 'sable' });
		const component = mount(AnimatedTopDock, { target: document.body, props });
		flushSync();

		props.variant = 'modern';
		flushSync();

		const nav = document.body.querySelector<HTMLElement>('nav.atd-modern__dock')!;
		// The markup says idle. Only measure() of a new controller writes static.
		expect(nav.dataset.dockState).toBe('static');
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/animated-top-dock.svelte.test.ts`

Expected: `Test Files  1 failed (1)` with `Error: Failed to resolve import "./AnimatedTopDock.svelte" from "src/lib/components/animated-top-dock.svelte.test.ts". Does the file exist?`

- [ ] **Step 10: Write the glass scene**

Create `src/lib/scenes/animated-top-dock/GlassParticleScene.svelte`:

```svelte
<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { createGlassParticleField, type GlassParticleOptions } from './glassParticleField.js';
	import type { FieldPointer } from './shaderField.js';

	let {
		getOptions,
		pointer,
		paused
	}: {
		/** Read on each frame, as React read its options ref (AnimatedTopDock.tsx:210-220). */
		getOptions: () => GlassParticleOptions;
		/** Written by the host on pointer moves. Read on each frame. */
		pointer: FieldPointer;
		paused: boolean;
	} = $props();

	const { renderer, autoRender, size } = useThrelte();

	// Threlte's auto render draws one scene with one camera. The field draws the backdrop into a
	// render target, then to the canvas, then the beads on top, with its own two cameras. So the
	// field draws every frame itself, and the auto render stays off.
	autoRender.set(false);

	const field = createGlassParticleField(renderer, () => getOptions());

	// AnimatedTopDock.tsx:151-153: React's tick sized the field from the host box, then rendered
	// it with the frame time. The ThreeCanvas box is the host box. performance.now() is the frame
	// time: the parity frame clock gives the requestAnimationFrame callback the same value.
	useTask(
		() => {
			field.resize(size.current.width, size.current.height);
			field.setPointer(pointer.x, pointer.y);
			field.render(performance.now());
		},
		{ running: () => !paused }
	);

	onDestroy(() => field.dispose());
</script>
```

The scene does not turn `autoRender` back on in `onDestroy`. It lives only inside its `<Canvas>`, and the two unmount together.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/scenes/animated-top-dock/GlassParticleScene.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 11: Write the component**

Notes on the markup:
- The JSX icons become top-level snippets with the same SVG elements and attributes. A snippet that holds only SVG elements renders them in the SVG namespace. A test checks it.
- The `dockItems` helper of lines 222-234 becomes the snippet `dockItems`. The sable dock keeps its own loop, as in React.
- Where JSX put an element and text with no space between them, the port writes them on one line: `SABLE//OS`, `▶RUN` and `Get the app`. Then Svelte adds no whitespace text there.
- The inline style `{ "--atd-retro-scan": scanlines }` becomes `style:--atd-retro-scan={options.scanlines}`.
- React's `aria-hidden="true"` on the glass `<canvas>` has no place to go. `ThreeCanvas` takes no HTML attributes, and Threlte renders the `<canvas>`.

Create `src/lib/components/AnimatedTopDock.svelte`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { untrack } from 'svelte';
	import { WebGLRenderer } from 'three';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import {
		ANIMATED_TOP_DOCK_DEFAULTS,
		type AnimatedTopDockOptions,
		type AnimatedTopDockProps,
		type AnimatedTopDockVariant
	} from '../scenes/animated-top-dock/animatedTopDock.js';
	import GlassParticleScene from '../scenes/animated-top-dock/GlassParticleScene.svelte';
	import {
		createRetroFieldRenderer,
		trackFieldPointer,
		type FieldPointer
	} from '../scenes/animated-top-dock/shaderField.js';
	import { createTopDockController } from '../scenes/animated-top-dock/topDockController.js';
	import '../styles/fragment-mono.css';

	let { class: className, ...rest }: AnimatedTopDockProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: AnimatedTopDockOptions = ANIMATED_TOP_DOCK_DEFAULTS;

	type DockItem = { id: string; label: string; icon: Snippet };

	// AnimatedTopDock.tsx:54-60
	const ITEMS: readonly DockItem[] = [
		{ id: 'system', label: 'SYSTEM', icon: sableSystem },
		{ id: 'method', label: 'METHOD', icon: sableMethod },
		{ id: 'work', label: 'WORK', icon: sableWork },
		{ id: 'access', label: 'ACCESS', icon: sableAccess },
		{ id: 'notes', label: 'NOTES', icon: sableNotes }
	];

	// AnimatedTopDock.tsx:62-68
	const MODERN_ITEMS: readonly DockItem[] = [
		{ id: 'product', label: 'Product', icon: modernProduct },
		{ id: 'solutions', label: 'Solutions', icon: modernSolutions },
		{ id: 'docs', label: 'Docs', icon: modernDocs },
		{ id: 'pricing', label: 'Pricing', icon: modernPricing },
		{ id: 'changelog', label: 'Changelog', icon: modernChangelog }
	];

	// AnimatedTopDock.tsx:70-78. Every retro glyph is drawn on a 7x7 lattice of whole units, so
	// the icons stay on the same pixel grid as the dithered field behind them.
	const RETRO_ITEMS: readonly DockItem[] = [
		{ id: 'system', label: 'SYSTEM', icon: retroSystem },
		{ id: 'files', label: 'FILES', icon: retroFiles },
		{ id: 'net', label: 'NET', icon: retroNet },
		{ id: 'disk', label: 'DISK', icon: retroDisk },
		{ id: 'help', label: 'HELP', icon: retroHelp }
	];

	// AnimatedTopDock.tsx:80-86
	const GLASS_ITEMS: readonly DockItem[] = [
		{ id: 'overview', label: 'Overview', icon: glassOverview },
		{ id: 'studio', label: 'Studio', icon: glassStudio },
		{ id: 'library', label: 'Library', icon: glassLibrary },
		{ id: 'motion', label: 'Motion', icon: glassMotion },
		{ id: 'labs', label: 'Labs', icon: glassLabs }
	];

	// AnimatedTopDock.tsx:88-93
	const VARIANT_ITEMS: Record<AnimatedTopDockVariant, readonly DockItem[]> = {
		sable: ITEMS,
		modern: MODERN_ITEMS,
		retro: RETRO_ITEMS,
		glass: GLASS_ITEMS
	};

	const split = $derived(splitProps(rest, DEFAULTS));
	// AnimatedTopDock.tsx:186-188
	const options = $derived({ ...DEFAULTS, ...split.options });
	// AnimatedTopDock.tsx:189. React used `VARIANT_ITEMS[variant] ?? ITEMS`, and the last
	// return renders the sable dock for any name that is not modern, retro or glass. The port
	// looks the name up with Object.hasOwn, so a name such as `toString` shows the sable dock
	// too. React crashed there, because `VARIANT_ITEMS.toString` is a function.
	const variant = $derived<AnimatedTopDockVariant>(
		Object.hasOwn(VARIANT_ITEMS, options.variant) ? options.variant : 'sable'
	);
	const items = $derived(VARIANT_ITEMS[variant]);
	// AnimatedTopDock.tsx:190. useState reads its first value once.
	let active = $state(untrack(() => items[0].id));

	// AnimatedTopDock.tsx:104-113 and 191-199. React built the controller once, on the one <nav>
	// that the first render gave it. Here each <nav> gets its own controller, so a variant change
	// gives the new <nav> a controller too. The getter reads the current options on each call.
	function dock(nav: HTMLElement) {
		return untrack(() =>
			createTopDockController(nav, () => ({
				...options,
				axis: variant === 'glass' ? ('y' as const) : ('x' as const),
				distribute: variant === 'retro',
				lockTrack: variant === 'modern'
			}))
		);
	}

	// AnimatedTopDock.tsx:201-209. React's resize drew nothing, so renderOnResize is false.
	const retroField = renderLoop(
		createRetroFieldRenderer,
		() => ({
			pixelSize: options.pixelSize,
			noise: options.noise,
			levels: options.levels,
			speed: options.speed
		}),
		{ renderOnResize: false }
	);

	// AnimatedTopDock.tsx:210-220
	const getGlassOptions = () => ({
		count: options.particles,
		thickness: options.thickness,
		dispersion: options.dispersion,
		specular: options.specular,
		rim: options.rim,
		drift: options.drift
	});
	// The host writes the pointer and the scene reads it on each frame. No reactivity needed.
	const glassPointer: FieldPointer = { x: 0, y: 0 };
	const glassHost = (host: HTMLElement) => trackFieldPointer(host, glassPointer);
	// glassParticleField.ts:140 created its renderer with these settings.
	const createGlassRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, antialias: true, alpha: false });
</script>

<!-- AnimatedTopDock.tsx:55-59 -->
{#snippet sableSystem()}<rect x="2.25" y="2.25" width="4.5" height="4.5" rx=".8" /><rect x="9.25" y="2.25" width="4.5" height="4.5" rx=".8" /><rect x="2.25" y="9.25" width="4.5" height="4.5" rx=".8" /><rect x="9.25" y="9.25" width="4.5" height="4.5" rx=".8" />{/snippet}
{#snippet sableMethod()}<circle cx="3" cy="8" r="1.5" /><circle cx="12.5" cy="3.5" r="1.5" /><circle cx="12.5" cy="12.5" r="1.5" /><path d="M4.5 7.3 11 4.2M4.5 8.7l6.5 3.1" />{/snippet}
{#snippet sableWork()}<rect x="2" y="3" width="12" height="10" rx="1.5" /><path d="M2 6h12M5 4.5h.01M7 4.5h.01" />{/snippet}
{#snippet sableAccess()}<circle cx="5.2" cy="6.2" r="2.7" /><path d="m7.2 8.2 5.9 5.1M10.2 10.8l1.5-1.5M12 12.4l1.4-1.4" />{/snippet}
{#snippet sableNotes()}<path d="M4 2.25h5.4L12 4.85v8.9H4z" /><path d="M9.25 2.25V5h2.7M6 8h4M6 10.5h4" />{/snippet}

<!-- AnimatedTopDock.tsx:63-67 -->
{#snippet modernProduct()}<path d="M8 1.9 14.1 5v6L8 14.1 1.9 11V5z" /><path d="M1.9 5 8 8.1 14.1 5M8 8.1v6" />{/snippet}
{#snippet modernSolutions()}<path d="M8 1.9 14.4 5.6 8 9.3 1.6 5.6z" /><path d="m2.6 8 5.4 3.1L13.4 8M2.6 10.7 8 13.8l5.4-3.1" />{/snippet}
{#snippet modernDocs()}<path d="M3.4 2.4h5.4l3.8 3.8v7.4H3.4z" /><path d="M8.8 2.4v3.8h3.8M5.9 9h4.2M5.9 11.2h3" />{/snippet}
{#snippet modernPricing()}<path d="M8.6 2.2H13v4.4l-6.6 6.6a1.2 1.2 0 0 1-1.7 0L2.2 10.5a1.2 1.2 0 0 1 0-1.7z" /><circle cx="10.6" cy="4.6" r=".9" />{/snippet}
{#snippet modernChangelog()}<circle cx="8" cy="8" r="5.9" /><path d="M8 4.6V8l2.4 1.5" />{/snippet}

<!-- AnimatedTopDock.tsx:73-77 -->
{#snippet retroSystem()}<rect x="1" y="1" width="2" height="2" /><rect x="4" y="1" width="2" height="2" /><rect x="1" y="4" width="2" height="2" /><rect x="4" y="4" width="2" height="2" />{/snippet}
{#snippet retroFiles()}<rect x="1" y="0" width="4" height="1" /><rect x="1" y="1" width="1" height="5" /><rect x="5" y="1" width="1" height="5" /><rect x="1" y="6" width="5" height="1" /><rect x="2" y="2" width="3" height="1" /><rect x="2" y="4" width="3" height="1" />{/snippet}
{#snippet retroNet()}<rect x="3" y="0" width="1" height="7" /><rect x="0" y="3" width="7" height="1" /><rect x="1" y="1" width="1" height="1" /><rect x="5" y="1" width="1" height="1" /><rect x="1" y="5" width="1" height="1" /><rect x="5" y="5" width="1" height="1" />{/snippet}
{#snippet retroDisk()}<rect x="0" y="1" width="7" height="5" /><rect x="2" y="0" width="3" height="2" /><rect x="1" y="4" width="5" height="1" />{/snippet}
{#snippet retroHelp()}<rect x="2" y="0" width="3" height="1" /><rect x="4" y="1" width="2" height="2" /><rect x="3" y="3" width="2" height="1" /><rect x="3" y="4" width="1" height="1" /><rect x="3" y="6" width="1" height="1" />{/snippet}

<!-- AnimatedTopDock.tsx:81-85 -->
{#snippet glassOverview()}<circle cx="8" cy="8" r="5.8" /><path d="M2.4 8c2.4-3.5 9-3.5 11.3 0" />{/snippet}
{#snippet glassStudio()}<rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3.6" /><circle cx="8" cy="8" r="2.5" />{/snippet}
{#snippet glassLibrary()}<rect x="2.1" y="2.6" width="3" height="10.8" rx="1" /><rect x="6.4" y="2.6" width="3" height="10.8" rx="1" /><path d="m10.9 3.7 2.9 1-2.4 8.6-2.2-.8" />{/snippet}
{#snippet glassMotion()}<path d="M1.8 10.6c2.6 0 3-5.2 6.2-5.2s3.6 5.2 6.2 5.2" /><circle cx="8" cy="5.4" r=".9" />{/snippet}
{#snippet glassLabs()}<path d="M6.4 2.2v4L3 12.1a1.3 1.3 0 0 0 1.1 2h7.8a1.3 1.3 0 0 0 1.1-2L9.6 6.2v-4" /><path d="M5.6 2.2h4.8M4.9 9.6h6.2" />{/snippet}

<!-- AnimatedTopDock.tsx:95-102 -->
{#snippet brandMark()}
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<rect width="24" height="24" rx="4.5" fill="#E8E8E3" />
		<path d="M6 6h8.6L18 9.35v8.15H9.15L6 14.35V6Z" fill="#111" />
		<path d="M9 9h5.15L15 9.85V15H9.85L9 14.15V9Z" fill="#E8E8E3" />
		<path d="M12 9v6M9 12h6" stroke="#111" stroke-width=".7" />
	</svg>
{/snippet}

<!-- AnimatedTopDock.tsx:222-234 -->
{#snippet dockItems(itemClass: string, iconClass: string, viewBox: string)}
	{#each items as item (item.id)}
		<button
			class={itemClass}
			data-dock-item
			type="button"
			aria-pressed={active === item.id}
			onclick={() => (active = item.id)}
		>
			<span class={iconClass} aria-hidden="true"><svg {viewBox}>{@render item.icon()}</svg></span>
			<span>{item.label}</span>
		</button>
	{/each}
{/snippet}

{#if variant === 'modern'}
	<!-- AnimatedTopDock.tsx:236-263 -->
	<div {...split.attrs} class={['animated-top-dock-component', 'atd-modern', className]}>
		<div class="atd-modern__aurora" aria-hidden="true"></div>
		<header class="atd-modern__bar">
			<a class="atd-modern__brand" href="#top-dock" onclick={(event) => event.preventDefault()}>
				<span class="atd-modern__mark" aria-hidden="true">{@render brandMark()}</span>
				<span class="atd-modern__word">Lumina</span>
			</a>
			<nav class="atd-modern__dock" aria-label="Primary" data-dock-state="idle" data-dock-max="0.00" {@attach dock}>
				{@render dockItems('atd-modern__item', 'atd-modern__icon', '0 0 16 16')}
			</nav>
			<div class="atd-modern__actions">
				<button class="atd-modern__ghost" type="button">Sign in</button>
				<button class="atd-modern__cta" type="button">
					<span>Start building</span>
					<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" /></svg>
				</button>
			</div>
		</header>
		<div class="atd-modern__stage" aria-hidden="true">
			<p class="atd-modern__eyebrow">Interface systems</p>
			<p class="atd-modern__headline">Everything above the fold</p>
		</div>
		<p class="animated-top-dock-component__caption">LOGO LEFT · DOCK CENTRE · ACTION RIGHT</p>
	</div>
{:else if variant === 'retro'}
	<!-- AnimatedTopDock.tsx:265-297 -->
	<div
		{...split.attrs}
		class={['animated-top-dock-component', 'atd-retro', className]}
		style:--atd-retro-scan={options.scanlines}
		{@attach retroField}
	>
		<canvas class="atd-retro__field" aria-hidden="true"></canvas>
		<div class="atd-retro__vignette" aria-hidden="true"></div>
		<header class="atd-retro__bar">
			<div class="atd-retro__brand">
				<span class="atd-retro__badge" aria-hidden="true"><svg viewBox="0 0 7 7"><rect x="0" y="2" width="7" height="3" /><rect x="2" y="0" width="3" height="7" /></svg></span>SABLE//OS
			</div>
			<nav class="atd-retro__dock" aria-label="Primary" data-dock-state="idle" data-dock-max="0.00" {@attach dock}>
				{@render dockItems('atd-retro__item', 'atd-retro__icon', '0 0 7 7')}
			</nav>
			<button class="atd-retro__cta" type="button"><span aria-hidden="true">▶</span>RUN</button>
		</header>
		<p class="atd-retro__readout">
			<span>MEM 640K</span>
			<span>DITHER 8×8</span>
			<span>PAL 8</span>
		</p>
		<p class="animated-top-dock-component__caption">FITTED STRIP · ORDERED DITHER</p>
	</div>
{:else if variant === 'glass'}
	<!-- AnimatedTopDock.tsx:299-321 -->
	<div
		{...split.attrs}
		class={['animated-top-dock-component', 'atd-glass', className]}
		data-dock-frame
		{@attach glassHost}
	>
		<ThreeCanvas class="atd-glass__field" createRenderer={createGlassRenderer}>
			{#snippet children({ paused })}
				<GlassParticleScene getOptions={getGlassOptions} pointer={glassPointer} {paused} />
			{/snippet}
		</ThreeCanvas>
		<header class="atd-glass__rail">
			<a class="atd-glass__brand" href="#top-dock" onclick={(event) => event.preventDefault()}>
				<span class="atd-glass__mark" aria-hidden="true">{@render brandMark()}</span>
				<span class="atd-glass__word">Aperture</span>
			</a>
			<span class="atd-glass__hairline" aria-hidden="true"></span>
			<nav class="atd-glass__dock" aria-label="Primary" data-dock-state="idle" data-dock-max="0.00" {@attach dock}>
				{@render dockItems('atd-glass__item', 'atd-glass__icon', '0 0 16 16')}
			</nav>
			<span class="atd-glass__hairline" aria-hidden="true"></span>
			<button class="atd-glass__cta" type="button">Get the app<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8h9.2M8.8 4.2 12.6 8l-3.8 3.8" /></svg></button>
		</header>
		<p class="animated-top-dock-component__caption">VERTICAL RAIL · SCREEN-SPACE DISPERSION</p>
	</div>
{:else}
	<!-- AnimatedTopDock.tsx:323-338 -->
	<div {...split.attrs} class={['animated-top-dock-component', className]}>
		<nav class="animated-top-dock__nav" aria-label="Animated top dock" data-dock-state="idle" data-dock-max="0.00" {@attach dock}>
			<button class="animated-top-dock__item animated-top-dock__logo" data-dock-item type="button" aria-label="Home" onclick={() => (active = 'system')}>
				{@render brandMark()}
			</button>
			{#each items as item (item.id)}
				<button class="animated-top-dock__item animated-top-dock__link" data-dock-item type="button" aria-pressed={active === item.id} onclick={() => (active = item.id)}>
					<span class="animated-top-dock__icon" aria-hidden="true"><svg viewBox="0 0 16 16">{@render item.icon()}</svg></span>
					<span>{item.label}</span>
				</button>
			{/each}
		</nav>
		<p class="animated-top-dock-component__caption">MOVE ACROSS THE DOCK · FOCUS WITH TAB</p>
	</div>
{/if}

<style>
.animated-top-dock-component {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.animated-top-dock-component {
  container-type: inline-size;
  color: #ecece8;
  background: #0b0b0b;
  font-family: "Geist", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.animated-top-dock-component::after {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  content: "";
  opacity: 0.12;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
  mix-blend-mode: soft-light;
}

.animated-top-dock-component__caption {
  position: absolute;
  z-index: 6;
  color: #62625e;
  font: 400 9px/1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.1em;
}

.animated-top-dock-component {
  position: relative;
  display: grid;
  place-items: center;
  isolation: isolate;
  background:
    radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.035), transparent 34%),
    #080808;
}

.animated-top-dock__nav {
  position: absolute;
  top: clamp(24px, 5cqw, 46px);
  left: 50%;
  z-index: 10;
  display: flex;
  align-items: flex-start;
  gap: 3px;
  height: 38px;
  padding: 4px;
  overflow: visible;
  border: 1px solid #292929;
  border-radius: 11px;
  background: rgba(14, 14, 14, 0.86);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.48), inset 0 1px rgba(255, 255, 255, 0.035);
  backdrop-filter: blur(18px) saturate(75%);
  transform: translateX(-50%);
  isolation: isolate;
}

.animated-top-dock__item {
  position: relative;
  z-index: 6;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: 28px;
  min-width: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
  outline: none;
  color: #858580;
  background: rgba(21, 21, 20, 0.9);
  font: 400 10px/1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.1em;
  white-space: nowrap;
  backdrop-filter: blur(14px) saturate(70%);
  transform-origin: 50% 0;
  transition: color 0.15s, border-color 0.18s, background 0.18s, box-shadow 0.18s;
  will-change: width, height, transform;
  cursor: pointer;
}

.animated-top-dock__item[data-dock-near="true"],
.animated-top-dock__item:focus-visible {
  z-index: 7;
  color: #ecece8;
  border-color: #41413e;
  background: rgba(27, 27, 26, 0.94);
  box-shadow: 0 7px 16px rgba(0, 0, 0, 0.26);
}

.animated-top-dock__logo {
  width: 28px;
  height: 28px;
  overflow: hidden;
  background: #e8e8e3;
}

.animated-top-dock__logo svg {
  display: block;
  width: 100%;
  height: 100%;
}

.animated-top-dock__link {
  gap: 6px;
  width: 94px;
  padding: 0 9px;
}

.animated-top-dock__link[aria-pressed="true"] {
  color: #111;
  border-color: #e8e8e3;
  background: #e8e8e3;
  box-shadow: 0 7px 18px rgba(0, 0, 0, 0.28);
}

.animated-top-dock__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  opacity: 0.62;
  transition: opacity 0.16s;
}

.animated-top-dock__icon svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.animated-top-dock__item[data-dock-near="true"] .animated-top-dock__icon,
.animated-top-dock__item:focus-visible .animated-top-dock__icon {
  opacity: 1;
}

.animated-top-dock-component__caption {
  right: 18px;
  bottom: 16px;
}

@media (max-width: 600px) {
  .animated-top-dock__nav {
    top: 24px;
    gap: 2px;
    height: 36px;
  }

  .animated-top-dock__item {
    height: 26px !important;
    transform: none !important;
  }

  .animated-top-dock__logo {
    width: 26px !important;
    height: 26px !important;
  }

  .animated-top-dock__link {
    width: auto !important;
    padding: 0 7px;
    font-size: 8px;
    letter-spacing: 0.07em;
  }

  .animated-top-dock__icon {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .animated-top-dock__item {
    transform: none !important;
  }
}

/* ── Top dock variants ────────────────────────────────────────────────────
   Every dimension below is a container query unit with a clamp, because these
   bars are shown at anything from a 600 px card to a 1920 px capture frame: a
   fixed 56 px bar that reads correctly in the catalogue frame becomes a thin
   strip of small type at full width. One scale block feeds all three. */

.animated-top-dock-component.atd-modern,
.animated-top-dock-component.atd-retro,
.animated-top-dock-component.atd-glass {
  --atd-top: clamp(16px, 2.6cqw, 46px);
  --atd-bar-width: min(1460px, calc(100% - clamp(24px, 4.2cqw, 96px)));
  --atd-bar-height: clamp(48px, 3.4cqw, 68px);
  --atd-bar-pad: clamp(5px, 0.42cqw, 9px);
  --atd-bar-lead: clamp(14px, 1.15cqw, 25px);
  --atd-item-height: clamp(30px, 2.2cqw, 44px);
  --atd-item-pad: clamp(10px, 0.86cqw, 18px);
  --atd-label: clamp(12px, 0.78cqw, 17px);
  --atd-icon: clamp(13px, 0.92cqw, 19px);
  --atd-gap: clamp(5px, 0.44cqw, 9px);
  --atd-brand: clamp(13px, 0.94cqw, 20px);
  --atd-mark: clamp(22px, 1.55cqw, 33px);
  --atd-action-height: clamp(34px, 2.5cqw, 50px);
  display: block;
  overflow: hidden;
}

.atd-modern__bar,
.atd-retro__bar {
  position: absolute;
  top: var(--atd-top);
  left: 50%;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: var(--atd-bar-width);
  height: var(--atd-bar-height);
  transform: translateX(-50%);
}

/* Command bar: the bar hugs its own content — brand, dock and actions sit in
   one flow with a gap between them rather than being pushed to the far edges of
   a full-bleed strip. That only holds because the dock's track is locked to its
   rest width (lockTrack in the controller): the spring then grows its items
   outside that track instead of widening the bar and shoving the brand and the
   actions around on every pointer move. */
.atd-modern__bar {
  /* space-between is inherited rather than centred on purpose: at its natural
     width the three groups already fill the box, and in a shell too narrow for
     them the overflow then runs off the right instead of taking the brand off
     the left as well */
  width: max-content;
  max-width: var(--atd-bar-width);
  padding: var(--atd-bar-pad) var(--atd-bar-pad) var(--atd-bar-pad) var(--atd-bar-lead);
}

.atd-modern__dock {
  display: flex;
  flex: none;
  gap: clamp(2px, 0.2cqw, 5px);
  align-items: flex-start;
  /* the track is one item tall and its rest width wide, and the row is centred
     inside it, so a growing item overflows evenly on all four sides without
     moving a single neighbour in the bar */
  justify-content: center;
  height: var(--atd-item-height);
}

.atd-modern__item,
.atd-retro__item,
.atd-glass__item {
  display: inline-flex;
  flex: none;
  gap: var(--atd-gap);
  align-items: center;
  justify-content: center;
  height: var(--atd-item-height);
  padding: 0 var(--atd-item-pad);
  outline: none;
  white-space: nowrap;
  transform-origin: 50% 0;
  will-change: width, height, transform;
  cursor: pointer;
}

.atd-modern__brand,
.atd-glass__brand,
.atd-retro__brand {
  display: inline-flex;
  flex: none;
  gap: clamp(7px, 0.6cqw, 13px);
  align-items: center;
  text-decoration: none;
}

.atd-modern__mark,
.atd-glass__mark {
  display: block;
  width: var(--atd-mark);
  height: var(--atd-mark);
  overflow: hidden;
}

.atd-modern__mark svg,
.atd-glass__mark svg {
  display: block;
  width: 100%;
  height: 100%;
}

.atd-modern__word,
.atd-glass__word {
  font-size: var(--atd-brand);
  font-weight: 600;
  letter-spacing: -0.018em;
}

.atd-modern__actions {
  display: inline-flex;
  flex: none;
  gap: clamp(4px, 0.34cqw, 8px);
  align-items: center;
}

.atd-modern__ghost {
  height: var(--atd-action-height);
  padding: 0 clamp(12px, 0.95cqw, 20px);
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: 500 var(--atd-label) / 1 inherit;
  transition: color 0.16s, background 0.16s;
  cursor: pointer;
}

.atd-modern__cta,
.atd-glass__cta {
  height: var(--atd-action-height);
  border-radius: 999px;
  font: 600 var(--atd-label) / 1 inherit;
  letter-spacing: -0.01em;
  white-space: nowrap;
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s;
  cursor: pointer;
}

/* ── Modern command bar ─────────────────────────────────────────────────── */

.animated-top-dock-component.atd-modern {
  /* a ceiling rather than a width: the command bar sizes itself to its own
     cluster, and only falls back to an inset strip in a shell too narrow to
     hold it */
  --atd-bar-width: min(1240px, calc(100% - clamp(24px, 5cqw, 120px)));
  background: #07080c;
}

.atd-modern__aurora {
  position: absolute;
  inset: -24% -12% auto -12%;
  z-index: 1;
  height: 82%;
  pointer-events: none;
  background:
    radial-gradient(58% 62% at 22% 36%, rgba(78, 116, 255, 0.4), transparent 68%),
    radial-gradient(46% 56% at 78% 20%, rgba(186, 96, 255, 0.3), transparent 70%),
    radial-gradient(40% 48% at 52% 6%, rgba(56, 220, 214, 0.2), transparent 72%),
    radial-gradient(34% 40% at 50% 14%, rgba(255, 255, 255, 0.07), transparent 76%);
  filter: blur(8px);
}

.atd-modern__bar {
  gap: clamp(14px, 2.4cqw, 40px);
  border: 1px solid rgba(255, 255, 255, 0.045);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(25, 27, 36, 0.86), rgba(12, 13, 18, 0.82));
  box-shadow: 0 22px 52px -24px rgba(0, 0, 0, 0.92), inset 0 1px rgba(255, 255, 255, 0.045);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
}

.atd-modern__brand {
  color: #f2f3f7;
}

.atd-modern__mark {
  /* a full circle: the shared brand mark is a rounded square, so the disc is cut
     from it by the mark box's own clip rather than by a second svg */
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.42);
}

.atd-modern__item {
  border: 1px solid transparent;
  border-radius: 999px;
  color: #9b9fae;
  background: transparent;
  font: 500 var(--atd-label) / 1 inherit;
  letter-spacing: -0.005em;
  transition: color 0.16s, border-color 0.18s, background 0.18s, box-shadow 0.18s, backdrop-filter 0.18s;
}

/* :hover is carried alongside the proximity flag so the glass still lands when
   the spring is off — reduced motion, a coarse pointer, a narrow viewport */
.atd-modern__item[data-dock-near="true"],
.atd-modern__item:hover,
.atd-modern__item:focus-visible {
  color: #f4f5f9;
  border-color: rgba(255, 255, 255, 0.055);
  background: rgba(255, 255, 255, 0.055);
  box-shadow: 0 8px 20px -14px rgba(0, 0, 0, 0.9), inset 0 1px rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(18px) saturate(170%);
  -webkit-backdrop-filter: blur(18px) saturate(170%);
}

.atd-modern__item[aria-pressed="true"] {
  color: #0a0b10;
  border-color: transparent;
  background: linear-gradient(180deg, #ffffff, #dfe3ef);
  box-shadow: 0 10px 24px -12px rgba(120, 150, 255, 0.75), inset 0 -1px rgba(0, 0, 0, 0.14);
}

.atd-modern__icon,
.atd-glass__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--atd-icon);
  height: var(--atd-icon);
  opacity: 0.72;
  transition: opacity 0.16s;
}

.atd-modern__icon svg,
.atd-glass__icon svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.atd-modern__item[data-dock-near="true"] .atd-modern__icon,
.atd-modern__item[aria-pressed="true"] .atd-modern__icon,
.atd-glass__item[data-dock-near="true"] .atd-glass__icon,
.atd-glass__item[aria-pressed="true"] .atd-glass__icon {
  opacity: 1;
}

.atd-modern__ghost {
  color: #a7abba;
}

.atd-modern__ghost:hover {
  color: #f0f1f6;
  background: rgba(255, 255, 255, 0.06);
}

.atd-modern__cta {
  display: inline-flex;
  gap: var(--atd-gap);
  align-items: center;
  padding: 0 var(--atd-bar-pad) 0 clamp(14px, 1.1cqw, 24px);
  border: 0;
  color: #0a0b10;
  background: linear-gradient(180deg, #ffffff, #d8ddec);
  box-shadow: 0 10px 26px -14px rgba(150, 175, 255, 0.95), inset 0 -1px rgba(0, 0, 0, 0.16);
}

.atd-modern__cta svg {
  box-sizing: border-box;
  width: calc(var(--atd-action-height) - clamp(12px, 0.9cqw, 20px));
  height: calc(var(--atd-action-height) - clamp(12px, 0.9cqw, 20px));
  padding: clamp(4px, 0.3cqw, 7px);
  border-radius: 999px;
  background: rgba(10, 11, 16, 0.1);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.atd-modern__cta:hover {
  box-shadow: 0 16px 32px -14px rgba(150, 175, 255, 1), inset 0 -1px rgba(0, 0, 0, 0.16);
  transform: translateY(-1px);
}

.atd-modern__stage {
  position: absolute;
  top: 58%;
  left: 50%;
  z-index: 4;
  width: min(88cqw, 1120px);
  text-align: center;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.atd-modern__eyebrow {
  margin: 0 0 clamp(8px, 0.9cqw, 18px);
  color: #7d84a0;
  font: 400 clamp(8px, 0.62cqw, 13px) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.atd-modern__headline {
  /* background-clip: text paints only inside the element box, so at this size a
     1.0-ish line-height would cut the ascenders and descenders out of the fill.
     The padding buys the ink its own room back. */
  margin: 0;
  padding: 0.08em 0 0.14em;
  color: transparent;
  background: linear-gradient(180deg, #ffffff 16%, rgba(255, 255, 255, 0.3));
  background-clip: text;
  -webkit-background-clip: text;
  font-size: clamp(30px, 7.6cqw, 150px);
  font-weight: 400;
  line-height: 1.04;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

/* ── Retro pixel terminal ───────────────────────────────────────────────────
   The field canvas is a small drawing buffer stretched by CSS with
   nearest-neighbour sampling, so its dither pattern arrives as real square
   pixels. Every chrome edge here is square to sit on that same grid. */

.animated-top-dock-component.atd-retro {
  --atd-label: clamp(9px, 0.68cqw, 15px);
  --atd-icon: clamp(10px, 0.78cqw, 17px);
  --atd-brand: clamp(11px, 0.8cqw, 18px);
  background: #0b0819;
}

.atd-retro__field {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}

.atd-retro__vignette {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(124% 90% at 50% 34%, transparent 28%, rgba(6, 4, 16, 0.62) 100%),
    linear-gradient(180deg, rgba(6, 4, 16, 0.6) 0%, transparent 24%, transparent 62%, rgba(6, 4, 16, 0.58) 100%);
}

/* the raster runs at screen resolution, not at the field's pixel scale, so the
   line structure stays a raster instead of banding the chunky artwork */
.atd-retro::before {
  position: absolute;
  inset: 0;
  z-index: 11;
  pointer-events: none;
  content: "";
  opacity: calc(var(--atd-retro-scan, 0.32) * 1.5);
  background: repeating-linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0 1px, transparent 1px 3px);
}

/* Horizontal fit: the bar is one continuous strip and the menu cells own all of
   it. There are no gaps and no rounded ends — every cell is separated by a rule
   and runs the full height, and the controller renormalises the widths so
   opening one cell takes its room from the neighbours. */
.atd-retro__bar {
  gap: 0;
  padding: 0;
  overflow: hidden;
  border: 2px solid #f4e6c8;
  background: #1a1030;
  box-shadow: 6px 6px 0 rgba(6, 4, 16, 0.62);
}

.atd-retro__brand {
  height: 100%;
  padding: 0 clamp(12px, 1.1cqw, 26px);
  border-right: 2px solid #4b2f7e;
  color: #f9c74f;
  background: #150c28;
  font: 400 var(--atd-brand) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.12em;
}

.atd-retro__dock {
  display: flex;
  flex: 1 1 0;
  gap: 0;
  align-items: stretch;
  min-width: 0;
  height: 100%;
}

.atd-retro__badge {
  display: inline-flex;
  width: var(--atd-icon);
  height: var(--atd-icon);
}

.atd-retro__badge svg,
.atd-retro__icon svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
  shape-rendering: crispEdges;
}

.atd-retro__item {
  height: 100%;
  min-width: 0;
  padding: 0 clamp(6px, 0.5cqw, 12px);
  overflow: hidden;
  border: 0;
  border-right: 2px solid #4b2f7e;
  color: #b9a7e8;
  background: #241548;
  font: 400 var(--atd-label) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.14em;
  transition: color 0.1s steps(2), background 0.1s steps(2);
}

.atd-retro__item[data-dock-near="true"],
.atd-retro__item:focus-visible {
  color: #fff4d6;
  background: #3a2170;
}

.atd-retro__item[aria-pressed="true"] {
  color: #1a1030;
  background: #f9c74f;
}

.atd-retro__icon {
  display: inline-flex;
  flex: none;
  width: var(--atd-icon);
  height: var(--atd-icon);
}

.atd-retro__cta {
  display: inline-flex;
  flex: none;
  gap: var(--atd-gap);
  align-items: center;
  height: 100%;
  padding: 0 clamp(14px, 1.2cqw, 28px);
  border: 0;
  border-left: 2px solid #f4e6c8;
  color: #1a1030;
  background: #f47b5c;
  font: 400 var(--atd-label) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.16em;
  transition: background 0.1s steps(2), color 0.1s steps(2);
  cursor: pointer;
}

.atd-retro__cta:hover {
  color: #1a1030;
  background: #f9c74f;
}

.atd-retro__readout {
  position: absolute;
  bottom: clamp(30px, 4.2cqw, 74px);
  left: 50%;
  z-index: 8;
  display: flex;
  gap: clamp(12px, 2.4cqw, 42px);
  margin: 0;
  color: #a08fd4;
  font: 400 clamp(9px, 0.62cqw, 13px) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.2em;
  transform: translateX(-50%);
}

/* ── Liquid glass ───────────────────────────────────────────────────────────
   Vertical fit: the dock leaves the top edge for a rail down the left side. The
   proximity field runs on the y axis, so an item grows taller and leans out to
   the right instead of widening and dropping. The rail is a real
   backdrop-filter panel over the refracting Three.js bead field, so its blur
   samples the same pixels the glass shader refracts. */

.animated-top-dock-component.atd-glass {
  --atd-rail-width: clamp(158px, 12.5cqw, 250px);
  background: #08090d;
}

:global(.atd-glass__field) {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
}

/* a scrim behind the rail: the bead field is bright enough in places to swallow
   the wordmark, and the panel's own blur cannot darken what it samples */
.atd-glass::before {
  position: absolute;
  inset: 0 auto 0 0;
  z-index: 5;
  width: 42%;
  pointer-events: none;
  content: "";
  background: linear-gradient(90deg, rgba(6, 7, 11, 0.66), rgba(6, 7, 11, 0));
}

.atd-glass__rail {
  position: absolute;
  top: 50%;
  left: clamp(20px, 3.4cqw, 68px);
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: clamp(6px, 0.5cqw, 11px);
  align-items: stretch;
  width: var(--atd-rail-width);
  padding: var(--atd-bar-pad);
  border-radius: clamp(20px, 1.7cqw, 34px);
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05));
  box-shadow:
    0 30px 64px -26px rgba(0, 0, 0, 0.92),
    inset 0 1px 0 rgba(255, 255, 255, 0.44),
    inset 0 -1px 0 rgba(255, 255, 255, 0.12),
    inset 0 0 0 1px rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(26px) saturate(190%);
  -webkit-backdrop-filter: blur(26px) saturate(190%);
  transform: translateY(-50%);
}

.atd-glass__rail::before {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: "";
  border-radius: inherit;
  background: linear-gradient(168deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0) 76%, rgba(255, 255, 255, 0.14) 100%);
}

.atd-glass__brand {
  position: relative;
  padding: clamp(6px, 0.5cqw, 12px) clamp(8px, 0.7cqw, 15px);
  color: #fbfbfe;
}

.atd-glass__mark {
  border-radius: clamp(7px, 0.5cqw, 11px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(255, 255, 255, 0.3);
}

.atd-glass__hairline {
  height: 1px;
  margin: clamp(2px, 0.2cqw, 5px) clamp(6px, 0.5cqw, 12px);
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.04));
}

.atd-glass__dock {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: clamp(2px, 0.2cqw, 5px);
  align-items: stretch;
}

.atd-glass__item {
  justify-content: flex-start;
  width: 100%;
  border: 1px solid transparent;
  border-radius: clamp(12px, 1cqw, 22px);
  color: rgba(255, 255, 255, 0.66);
  background: transparent;
  font: 500 var(--atd-label) / 1 inherit;
  letter-spacing: -0.005em;
  /* the rail grows downward from each item's own top edge */
  transform-origin: 0 50%;
  transition: color 0.18s, border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.atd-glass__item[data-dock-near="true"],
.atd-glass__item:focus-visible {
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.24);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.07));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.46), 0 8px 18px -10px rgba(0, 0, 0, 0.8);
}

.atd-glass__item[aria-pressed="true"] {
  color: #0d0f16;
  border-color: rgba(255, 255, 255, 0.6);
  background: linear-gradient(180deg, #ffffff, #e6e9f4);
  box-shadow: 0 10px 24px -12px rgba(255, 255, 255, 0.5), inset 0 -1px rgba(0, 0, 0, 0.14);
}

.atd-glass__cta {
  display: inline-flex;
  gap: var(--atd-gap);
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 clamp(12px, 1cqw, 22px);
  border: 1px solid rgba(255, 255, 255, 0.55);
  color: #0d0f16;
  background: linear-gradient(180deg, #ffffff, #dfe3f0);
  box-shadow: 0 12px 30px -14px rgba(255, 255, 255, 0.6), inset 0 -1px rgba(0, 0, 0, 0.16);
}

.atd-glass__cta svg {
  width: var(--atd-icon);
  height: var(--atd-icon);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.atd-glass__cta:hover {
  box-shadow: 0 16px 34px -14px rgba(255, 255, 255, 0.75), inset 0 -1px rgba(0, 0, 0, 0.16);
  transform: translateY(-1px);
}

.atd-modern .animated-top-dock-component__caption,
.atd-glass .animated-top-dock-component__caption {
  color: rgba(255, 255, 255, 0.34);
}

.atd-retro .animated-top-dock-component__caption {
  z-index: 12;
  color: #7b6ab0;
}

@container (max-width: 900px) {
  .atd-modern__ghost {
    display: none;
  }

  .atd-modern__item span:last-child,
  .atd-retro__item span:last-child {
    display: none;
  }

  /* the bar is sized by its content now, so a shell this narrow has to give the
     content back: the call to action drops to its glyph rather than pushing the
     cluster past the bar's own max width */
  .atd-modern__cta span {
    display: none;
  }

  .atd-modern__cta {
    padding: 0 var(--atd-bar-pad);
  }

  /* the rail collapses to its icons rather than keeping a 158 px column in a
     card that is only a few hundred pixels wide */
  .animated-top-dock-component.atd-glass {
    --atd-rail-width: auto;
  }

  .atd-glass__item {
    justify-content: center;
  }

  .atd-glass__item span:last-child,
  .atd-glass__word {
    display: none;
  }

  .atd-glass__cta {
    justify-content: center;
  }
}

@media (max-width: 600px) {
  .atd-modern__word {
    display: none;
  }

  .atd-modern__item {
    height: 28px !important;
    transform: none !important;
  }

  .atd-glass__item {
    height: auto !important;
    transform: none !important;
  }

  /* the strip keeps its full-height cells on a phone; only the spring stops */
  .atd-retro__item {
    height: 100% !important;
    transform: none !important;
  }

  .atd-modern__stage {
    top: 62%;
  }

  .atd-retro__readout {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .atd-modern__item,
  .atd-retro__item,
  .atd-glass__item {
    transform: none !important;
  }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/AnimatedTopDock.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 12: Prove that the CSS is verbatim**

The `diff` compares the style block with the named line ranges of `community.css` at `HEAD`.

```bash
css() { git show HEAD:legacy/src/shaders/community.css | sed -n "$1"; }
style() { sed -n '/^<style>$/,/^<\/style>$/p' "$1" | sed '1d;$d'; }
diff <(css '2,18p;262,270p;278,290p;362,370p;376,499p;516,1271p') <(style src/lib/components/AnimatedTopDock.svelte); echo "AnimatedTopDock $?"
```

Expected output. The four shared groups keep only the dock selector. The two other edits are the `:global()` and the dead selector of ruling 11.

```
1,10c1
< .threeui-mount,
< .text-path-study,
< .article-headings-component,
< .animated-top-dock-component,
< .typography-vortex-component,
< .landscape-scene,
< .japanese-tower-landscape,
< .liquid-metal-button,
< .spark-badge,
< .threeui-background {
---
> .animated-top-dock-component {
19,21c10
< .article-headings-component,
< .animated-top-dock-component,
< .typography-vortex-component {
---
> .animated-top-dock-component {
28,30c17
< .article-headings-component::after,
< .animated-top-dock-component::after,
< .typography-vortex-component::after {
---
> .animated-top-dock-component::after {
41d27
< .typography-vortex-component__hint,
705c691
< .atd-glass__field {
---
> :global(.atd-glass__field) {
882,883c868
<   .atd-glass__word,
<   .atd-glass__cta span {
---
>   .atd-glass__word {
AnimatedTopDock 1
```

- [ ] **Step 13: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/animated-top-dock.svelte.test.ts src/lib/scenes/animated-top-dock`

Expected: `Test Files  3 passed (3)` and `Tests  20 passed (20)`.

- [ ] **Step 14: Add the shared rows**

Add one line at the end of `src/lib/three.ts`, then the type exports. The `./three` entry exports components and types only, and Task 9 checks this:

```ts
export { default as AnimatedTopDock } from './components/AnimatedTopDock.svelte';
export type {
	AnimatedTopDockOptions,
	AnimatedTopDockProps,
	AnimatedTopDockVariant
} from './scenes/animated-top-dock/animatedTopDock.js';
```

In `src/lib/test-utils/threeExports.ts`, add these two lines at the end of `THREE_EXPORTS`:

```ts
	// Task 7
	'AnimatedTopDock',
```

In `src/lib/three.test.ts`, add this line at the end of `INTERNAL_THREE_COMPONENTS`:

```ts
	'GlassParticleScene',
```

In `src/lib/components/three.svelte.test.ts`, add the import after the last component import, and the row at the end of `PUBLIC_THREE_COMPONENTS`:

```ts
import AnimatedTopDock from './AnimatedTopDock.svelte';
```

```ts
	['AnimatedTopDock', AnimatedTopDock, '.animated-top-dock-component'],
```

The row works for `variant: 'toString'` too, because the sable root has the same class.

In `src/routes/dev/three/effects.ts`, add the import after the line `import type { Component } from 'svelte';`, and the entry at the end of `THREE_DEV_EFFECTS`:

```ts
import { AnimatedTopDock } from '#lib/three.js';
```

```ts
	'animated-top-dock': AnimatedTopDock,
```

`GlassParticleScene` gets no dev effect. It needs the Threlte context of a `<Canvas>`, so it cannot render on its own.

- [ ] **Step 15: Run the tests and the type check**

Run: `npm test`

Expected: every test file passes. The count is the count before this task plus 22: 6 glass field tests, 4 helper tests, 10 component tests, and 2 rows of the shared test.

Run: `npm run check`

Expected: 0 errors and 0 warnings. The stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` is known noise. The compiler gives no `css_unused_selector` warning.

- [ ] **Step 16: Add the parity pairs**

The React routes come from `shaderRoutePath` in `legacy/src/routes.js:46-52`: the category `CSS` gives `/css`. The base route `/css/animated-top-dock` shows the default variant, `sable`, as `/buttons/circle-buttons` does for the circle buttons. The props are the catalog control defaults of each variant (`legacy/src/data/shaders.tsx:13525-13981`), merged after `variant.props`, as `ShaderDocumentation.tsx:224` does:
- The sable controls equal the component defaults, so the pair has no `props`.
- The modern controls equal the component defaults too, so the pair passes only `variant`.
- The retro controls set `proximity` 132 and `widthGrowth` 54.
- The glass controls set `proximity` 44, `heightGrowth` 20 and `drop` 11.

Add these four objects at the end of the array in `tests/parity/pairs.json`. Put a comma after the object that was last before.

```json
	{
		"name": "animated-top-dock",
		"reference": "/css/animated-top-dock",
		"port": "/dev/three/animated-top-dock",
		"selector": ".animated-top-dock-component",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "animated-top-dock-modern",
		"reference": "/css/animated-top-dock/modern",
		"port": "/dev/three/animated-top-dock",
		"selector": ".animated-top-dock-component",
		"props": {
			"variant": "modern"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "animated-top-dock-retro",
		"reference": "/css/animated-top-dock/retro",
		"port": "/dev/three/animated-top-dock",
		"selector": ".animated-top-dock-component",
		"props": {
			"variant": "retro",
			"pixelSize": 4,
			"levels": 7,
			"noise": 1,
			"scanlines": 0.32,
			"speed": 1,
			"proximity": 132,
			"widthGrowth": 54
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "animated-top-dock-glass",
		"reference": "/css/animated-top-dock/glass",
		"port": "/dev/three/animated-top-dock",
		"selector": ".animated-top-dock-component",
		"props": {
			"variant": "glass",
			"particles": 22,
			"thickness": 0.115,
			"dispersion": 0.05,
			"specular": 0.85,
			"rim": 0.5,
			"drift": 1,
			"proximity": 44,
			"heightGrowth": 20,
			"drop": 11
		},
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.05
	}
```

The glass pair uses `"random": 0.37` and `"tolerance": 0.05`, as the orbital sphere does (ruling 8).

- [ ] **Step 17: Build and run the parity pairs**

Run: `npm run build`

Expected: the build succeeds, and `publint` prints `All good!`. `ls build/dev/three` lists `animated-top-dock.html`.

Run: `node tests/parity/run.mjs animated-top-dock animated-top-dock-modern animated-top-dock-retro animated-top-dock-glass`

Expected, from the dry run of this section:

```
match  animated-top-dock foreground 0.37% (frame 0.08%)
match  animated-top-dock-modern foreground 0.07% (frame 0.07%)
match  animated-top-dock-retro foreground 0.14% (frame 0.14%)
match  animated-top-dock-glass foreground 0.24% (frame 0.24%)
```

The frame clock does not move the pointer, focus an item or press a key. It does not run CSS transitions. So the pairs show only the rest state: the spring at 0 and no item near. On the parity screen the pointer is fine, but the controller still writes `idle`, because nothing moves. The pairs do not reach the hover glass, the focus spring, reduced motion or the narrow-screen rules.

If a pair fails, look at its three report images before you change code. If the glass pair differs at the bead edges only, check the canvas height on both sides first (ruling 5).

- [ ] **Step 18: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port AnimatedTopDock with its raw WebGL and Three.js fields

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: The structure flow collection and the skeuomorphic toggle collection

This task ports two public collections. Both go in the `./three` entry. Neither one adds a scene. Each one only picks a variant component and passes it the props that React passed. Tasks 2, 5 and 6 must be merged first.

| Component | React source | Port files | Catalog id | Root with no props |
| --- | --- | --- | --- | --- |
| `StructureFlowCollection` | `legacy/src/shaders/structure-flow/StructureFlowCollection.tsx` (144 lines) | `src/lib/components/StructureFlowCollection.svelte`, `src/lib/scenes/structure-flow/collection.ts` | `structure-flow` | `.threeui-background.structure-flow` |
| `SkeuomorphicToggleCollection` | `legacy/src/shaders/skeuomorphic-toggle/SkeuomorphicToggleCollection.tsx` (87 lines) | `src/lib/components/SkeuomorphicToggleCollection.svelte`, `src/lib/scenes/skeuomorphic-toggle/collection.ts` | `skeuomorphic-toggle` | `.neuform-frame` (the packaged Neuform toggle) |

The structure flow collection has 13 variants:

| Variants | React lines | Port component | From |
| --- | --- | --- | --- |
| `structure-flow` (the default) | 142-143 | `StructureFlowBackground` | Task 2 |
| `emerald-horizon`, `dot-matrix` | 93-96, 101-104 | `EmeraldHorizonBackground`, `DotMatrixBackground` | Task 2 |
| `orbital-sphere` | 97-100 | `OrbitalSphereBackground` | stage 2 and Task 1 |
| `expanse-field`, `logic-core`, `dimensional-field`, `data-field`, `topology-field` | 105-124 | `ExpanseField`, `LogicCoreField`, `DimensionalField`, `DataField`, `TopologyField` | plan 3a |
| `nebula`, `fluid-field`, `ember-storm` | 125-136 | `NebulaBackground`, `FluidFieldBackground`, `EmberStorm` | plan 3a |
| `flux-vortex` | 137-140 | `FluxVortex` | plan 3a |

The skeuomorphic toggle collection has 4 variants:

| Variants | React lines | Port component | From |
| --- | --- | --- | --- |
| `skeuomorphic-toggle` (the default) | 82-86 | `SkeuomorphicToggle` (a Neuform iframe) | plan 3a |
| `modern` | 58-64 | `ModernToggle` | Task 5 |
| `glass` | 66-72 | `GlassToggle` | Task 6 |
| `shader` | 74-80 | `ShaderToggle` | Task 5 |

Read these rulings before you start.

1. Each collection keeps its variant record and its variant guard in `src/lib/scenes/<folder>/collection.ts`, as decision D10 says. The public `.svelte` file only picks a component with `$derived` and renders it.
2. React loaded each variant with `React.lazy` and showed an empty `threeui-background` `<div>` inside `<Suspense>` while the code loaded. The port imports every variant at once. It has no fallback and no `Suspense`.
3. An unknown variant shows the default variant, as in React. React reached the default by falling through its `if` chain. The port looks the name up with `Object.hasOwn`. So a name such as `toString` or `__proto__` also shows the default. React did the same, because its `===` checks never matched such a name.
4. The structure flow collection passes every prop except `variant` to the variant (React lines 93-144). `className` and `style` are part of the rest props in the port. So the root of the variant gets them, as in React.
5. The skeuomorphic toggle collection takes `variant`, `onChange`, `defaultOn`, `label` and `speed` out of the props, as React did (lines 50-57). The rest goes to the variant. These are the exact props of each variant:

   | Variant | Props that the variant gets | React lines |
   | --- | --- | --- |
   | `modern` | the rest, `defaultOn`, `label`, `onChange` | 58-64 |
   | `glass`, `shader` | the rest, `defaultOn`, `label`, `speed`, `onChange` | 66-80 |
   | `skeuomorphic-toggle` | the rest and `speed` | 82-86 |

   The modern toggle has no `speed`. In the port an unknown prop lands on the root element as an HTML attribute. If a `speed` reaches `ModernToggle`, its root will show `speed="2"`. The test "does not reach the modern toggle, which has no speed" guards this. The packaged toggle gets no `defaultOn`, no `label` and no `onChange`, as in React.
6. The props types use the props of each component, and not the props type of each React file. React took `DotMatrixBackgroundProps` and the other types by name. The port takes `ComponentProps<typeof Component>`, so the collection does not depend on the type names of Tasks 2, 5 and 6. This adds the HTML attributes of the root element to each variant type.
7. The Neuform variants of the structure flow collection can receive a prop that they do not read, for example `pointSize`. A React Neuform effect ignored such a prop. In the port the effect puts it on its frame root as an HTML attribute. The catalog detail page passes only the controls of the chosen variant, so a page does not trigger this. Plan 3d ruling 9 describes the same difference.
8. The collections add no scene, no `Math.random` call and no `Date.now` call. The task has no `.ts` module to move. So no step shows a `git diff -M` rename.
9. This task adds one parity pair, `skeuomorphic-toggle`, for the packaged variant. The other variants are covered by pairs of other tasks and earlier plans. Step 11 lists them.

**Files:**
- Create: `src/lib/scenes/structure-flow/collection.ts`, `src/lib/components/StructureFlowCollection.svelte`, `src/lib/scenes/skeuomorphic-toggle/collection.ts`, `src/lib/components/SkeuomorphicToggleCollection.svelte`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/components/three.svelte.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Move with `git mv`: none
- Delete: none. The two React collection files stay in `legacy/`, as every React wrapper does.
- Test: `src/lib/components/structure-flow-collection.svelte.test.ts`, `src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `ThreeCanvasStub` and the `vi.mock` call for it, `THREE_DEV_EFFECTS`, `PUBLIC_THREE_COMPONENTS`, `THREE_EXPORTS`, `src/lib/three.ts`, and the type `ToggleModePreference` from `src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts`.
  - From Task 2: `src/lib/scenes/structure-flow/StructureFlowBackground.svelte`, `src/lib/components/DotMatrixBackground.svelte` and `src/lib/components/EmeraldHorizonBackground.svelte`.
  - From Task 5: `ModernToggle.svelte` and `ShaderToggle.svelte` in `src/lib/scenes/skeuomorphic-toggle/`.
  - From Task 6: `GlassToggle.svelte` in the same folder.
  - From earlier plans: `OrbitalSphereBackground`, the 9 Neuform effects of the structure flow collection, and `SkeuomorphicToggle`, all in `src/lib/components/`. The Neuform `EFFECTS` records in `src/lib/neuform/`. The helpers `installFakeObservers`, `installFakeAnimationFrames`, `installRecordingContexts` and `stubFrameWindow` in `src/lib/test-utils/`.
- Produces:
  - `StructureFlowCollection` and `SkeuomorphicToggleCollection`, exported from `src/lib/three.ts`. Also their props types and their variant unions.
  - `STRUCTURE_FLOW_VARIANTS`, `STRUCTURE_FLOW_COMPONENTS` and `resolveStructureFlowVariant` in `src/lib/scenes/structure-flow/collection.ts`.
  - `SKEUOMORPHIC_TOGGLE_VARIANTS`, `SKEUOMORPHIC_TOGGLE_COMPONENTS`, `resolveSkeuomorphicToggleVariant` and `skeuomorphicToggleProps` in `src/lib/scenes/skeuomorphic-toggle/collection.ts`.
  - The test routes `/dev/three/structure-flow` and `/dev/three/skeuomorphic-toggle`.
  - The parity pair `skeuomorphic-toggle`.

- [ ] **Step 1: Check the React source and the pieces of the other tasks**

Run:

```bash
git branch --show-current
ls legacy/src/shaders/structure-flow/StructureFlowCollection.tsx legacy/src/shaders/skeuomorphic-toggle/SkeuomorphicToggleCollection.tsx
ls src/lib/scenes/structure-flow/StructureFlowBackground.svelte \
  src/lib/scenes/skeuomorphic-toggle/ModernToggle.svelte \
  src/lib/scenes/skeuomorphic-toggle/GlassToggle.svelte \
  src/lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte \
  src/lib/scenes/skeuomorphic-toggle/toggleMode.svelte.ts \
  src/lib/components/DotMatrixBackground.svelte \
  src/lib/components/EmeraldHorizonBackground.svelte \
  src/lib/components/OrbitalSphereBackground.svelte \
  src/lib/components/SkeuomorphicToggle.svelte \
  src/lib/test-utils/ThreeCanvasStub.svelte \
  src/routes/dev/three/effects.ts
grep -c "speed" src/lib/scenes/skeuomorphic-toggle/modernToggle.ts
grep -c "speed" src/lib/scenes/skeuomorphic-toggle/glassToggle.ts src/lib/scenes/skeuomorphic-toggle/shaderToggle.ts
```

Expected: the branch is `port/stage-3e`, and every `ls` line prints a path with no error. The `speed` count is `0` for `modernToggle.ts` and `2` for each of the other two. The props modules hold the defaults, so they show which toggle takes a `speed` prop. `ModernToggle.svelte` has a local spring parameter named `speed`, as React does, so do not count that file. If `modernToggle.ts` names `speed`, change the first `if` of `skeuomorphicToggleProps` in Step 7 to pass `speed` as well. Then delete the test "does not reach the modern toggle, which has no speed".

The tests of this task rely on the React markup of the three toggles. Each root has `data-mode` and `data-state`. Each has a `<button role="switch" aria-checked aria-label>` and a caption `<p class="<name>-toggle__caption">` with a `<span>` and a `<b>`. Each sets the CSS variable `--<name>-toggle-hue` on the root (ModernToggle.tsx:93-100 and :129-134, GlassToggle.tsx:121-128 and :145-154, ShaderToggle.tsx:136-143 and :146-155). If a component of Task 5 or 6 differs, fix that component and not this test.

- [ ] **Step 2: Write the failing test for the structure flow collection**

Create `src/lib/components/structure-flow-collection.svelte.test.ts`. The four Three.js variants run with the stub in place of `ThreeCanvas`, because jsdom has no WebGL. The nine Neuform variants stay real. Each one shows an iframe with the title of its effect page, so the test can tell them apart. `installFakeObservers` replaces the observers that the iframe frame uses.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { EFFECTS as BATCH_EFFECTS } from '../neuform/batch.js';
import { EFFECTS as CRAFT_EFFECTS } from '../neuform/craft.js';
import { EFFECTS as ISOLATED_EFFECTS } from '../neuform/isolated.js';
import {
	STRUCTURE_FLOW_COMPONENTS,
	STRUCTURE_FLOW_VARIANTS,
	resolveStructureFlowVariant,
	type StructureFlowVariant
} from '../scenes/structure-flow/collection.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import StructureFlowCollection from './StructureFlowCollection.svelte';

// jsdom has no WebGL, so the Three.js variants draw their host element and no canvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass unknown names, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedCollection = StructureFlowCollection as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedCollection, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// StructureFlowCollection.tsx:11-25. The 13 variants, in the React order.
const VARIANT_NAMES = [
	'structure-flow',
	'emerald-horizon',
	'orbital-sphere',
	'dot-matrix',
	'expanse-field',
	'logic-core',
	'dimensional-field',
	'data-field',
	'topology-field',
	'nebula',
	'fluid-field',
	'ember-storm',
	'flux-vortex'
];

// StructureFlowCollection.tsx:93-104 and :142-143. The four Three.js variants and their root.
const THREE_VARIANTS: [StructureFlowVariant, string][] = [
	['structure-flow', '.threeui-background.structure-flow'],
	['emerald-horizon', '.threeui-background.emerald-horizon'],
	['orbital-sphere', '.threeui-background.orbital-sphere'],
	['dot-matrix', '.threeui-background.dot-matrix']
];

// StructureFlowCollection.tsx:105-140. The nine Neuform variants and the title of
// the effect page that each one loads in its iframe.
const NEUFORM_VARIANTS: [StructureFlowVariant, string][] = [
	['expanse-field', ISOLATED_EFFECTS.expanse.title],
	['logic-core', ISOLATED_EFFECTS.logicCore.title],
	['dimensional-field', ISOLATED_EFFECTS.dimensional.title],
	['data-field', ISOLATED_EFFECTS.vertex9.title],
	['topology-field', ISOLATED_EFFECTS.topology.title],
	['nebula', CRAFT_EFFECTS.julianVanceNebula.title],
	['fluid-field', CRAFT_EFFECTS.fluid.title],
	['ember-storm', CRAFT_EFFECTS.emberStorm.title],
	['flux-vortex', BATCH_EFFECTS.fluxVortex.title]
];

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
	// A Three.js variant reads matchMedia. jsdom has none.
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('StructureFlowCollection variant lookup', () => {
	test('has the 13 React variants, in the React order', () => {
		expect([...STRUCTURE_FLOW_VARIANTS]).toEqual(VARIANT_NAMES);
		expect(Object.keys(STRUCTURE_FLOW_COMPONENTS)).toEqual(VARIANT_NAMES);
		expect(THREE_VARIANTS.length + NEUFORM_VARIANTS.length).toBe(13);
	});

	test.each(VARIANT_NAMES)('%s resolves to itself', (variant) => {
		expect(resolveStructureFlowVariant(variant)).toBe(variant);
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty', ''])(
		'%j falls back to structure-flow',
		(name) => {
			expect(resolveStructureFlowVariant(name)).toBe('structure-flow');
		}
	);
});

describe('StructureFlowCollection Three.js variants', () => {
	test.each(THREE_VARIANTS)('%s renders its host element and no iframe', (variant, selector) => {
		const { component, root } = render({ variant });

		expect(root.matches(selector)).toBe(true);
		expect(document.body.querySelectorAll(selector)).toHaveLength(1);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test.each(THREE_VARIANTS)('%s gets every prop but variant', (variant, selector) => {
		// StructureFlowCollection.tsx:93-140. React passed every prop except `variant`, and
		// `className` and `style` among them. The port passes the attributes of the root too.
		const { component, root } = render({ variant, class: 'probe', id: 'field', 'aria-label': 'Field' });

		expect(root.matches(selector)).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('field');
		expect(root.getAttribute('aria-label')).toBe('Field');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('shows structure-flow when variant is missing', () => {
		const { component, root } = render({});

		expect(root.matches('.threeui-background.structure-flow')).toBe(true);
		unmount(component);
	});

	test.each(['ice', 'toString', '__proto__'])('shows structure-flow for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		// StructureFlowCollection.tsx:142-143. React sent every other name to the first variant.
		expect(root.matches('.threeui-background.structure-flow')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});

describe('StructureFlowCollection Neuform variants', () => {
	test.each(NEUFORM_VARIANTS)('%s loads its effect page in an iframe', (variant, title) => {
		const { component, root } = render({ variant });
		const frame = document.body.querySelector('iframe')!;

		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(frame.title).toBe(title);
		expect(document.body.querySelector('.threeui-background')).toBeNull();
		unmount(component);
	});

	test.each(NEUFORM_VARIANTS)('%s gets every prop but variant', (variant) => {
		const { component, root } = render({ variant, hue: 30, class: 'probe', id: 'field' });
		const frame = document.body.querySelector('iframe')!;

		// The color grade is a prop of the effect. It reaches the iframe.
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('field');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});

describe('StructureFlowCollection variant change', () => {
	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'structure-flow' });
		const { component } = render(props);

		expect(document.body.querySelector('.threeui-background.structure-flow')).not.toBeNull();

		props.variant = 'dot-matrix';
		flushSync();
		expect(document.body.querySelector('.threeui-background.structure-flow')).toBeNull();
		expect(document.body.querySelector('.threeui-background.dot-matrix')).not.toBeNull();

		props.variant = 'nebula';
		flushSync();
		expect(document.body.querySelector('.threeui-background')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(CRAFT_EFFECTS.julianVanceNebula.title);

		props.variant = 'toString';
		flushSync();
		expect(document.body.querySelector('.threeui-background.structure-flow')).not.toBeNull();
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/structure-flow-collection.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "../scenes/structure-flow/collection.js"`. The module does not exist yet.

- [ ] **Step 3: Write the structure flow collection module**

Create `src/lib/scenes/structure-flow/collection.ts`. The record has the 13 variants in the React order.

```ts
// StructureFlowCollection.tsx:11-25, :27-48, :50-88 and :92-144. The variant list, the props
// of each variant, and the variant record. Static imports replace React.lazy.
import type { Component, ComponentProps } from 'svelte';
import DataField from '../../components/DataField.svelte';
import DimensionalField from '../../components/DimensionalField.svelte';
import DotMatrixBackground from '../../components/DotMatrixBackground.svelte';
import EmberStorm from '../../components/EmberStorm.svelte';
import EmeraldHorizonBackground from '../../components/EmeraldHorizonBackground.svelte';
import ExpanseField from '../../components/ExpanseField.svelte';
import FluidFieldBackground from '../../components/FluidFieldBackground.svelte';
import FluxVortex from '../../components/FluxVortex.svelte';
import LogicCoreField from '../../components/LogicCoreField.svelte';
import NebulaBackground from '../../components/NebulaBackground.svelte';
import OrbitalSphereBackground from '../../components/OrbitalSphereBackground.svelte';
import TopologyField from '../../components/TopologyField.svelte';
import type { BatchEffectComponentProps } from '../../neuform/batch.js';
import type { CraftEffectComponentProps } from '../../neuform/craft.js';
import type { IsolatedEffectComponentProps } from '../../neuform/isolated.js';
import StructureFlowBackground from './StructureFlowBackground.svelte';

// StructureFlowCollection.tsx:11-25
export const STRUCTURE_FLOW_VARIANTS = [
	'structure-flow',
	'emerald-horizon',
	'orbital-sphere',
	'dot-matrix',
	'expanse-field',
	'logic-core',
	'dimensional-field',
	'data-field',
	'topology-field',
	'nebula',
	'fluid-field',
	'ember-storm',
	'flux-vortex'
] as const;

export type StructureFlowVariant = (typeof STRUCTURE_FLOW_VARIANTS)[number];

// StructureFlowCollection.tsx:29-48. React took the props type of each variant. The port takes
// the props of each component, which adds the attributes of its root element.
type StructureVariantProps = ComponentProps<typeof StructureFlowBackground> & { variant?: 'structure-flow' };
type EmeraldVariantProps = ComponentProps<typeof EmeraldHorizonBackground> & { variant: 'emerald-horizon' };
type OrbitalVariantProps = ComponentProps<typeof OrbitalSphereBackground> & { variant: 'orbital-sphere' };
type DotMatrixVariantProps = ComponentProps<typeof DotMatrixBackground> & { variant: 'dot-matrix' };
type IsolatedVariantProps = IsolatedEffectComponentProps & {
	variant: 'expanse-field' | 'logic-core' | 'dimensional-field' | 'data-field' | 'topology-field';
};
type CraftVariantProps = CraftEffectComponentProps & {
	variant: 'nebula' | 'fluid-field' | 'ember-storm';
};
type FluxVariantProps = BatchEffectComponentProps & { variant: 'flux-vortex' };

export type StructureFlowCollectionProps =
	| StructureVariantProps
	| EmeraldVariantProps
	| OrbitalVariantProps
	| DotMatrixVariantProps
	| IsolatedVariantProps
	| CraftVariantProps
	| FluxVariantProps;

// StructureFlowCollection.tsx:50-144. Each component takes the props that React passed to it:
// every prop of the collection except `variant`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const STRUCTURE_FLOW_COMPONENTS: Record<StructureFlowVariant, Component<any>> = {
	'structure-flow': StructureFlowBackground,
	'emerald-horizon': EmeraldHorizonBackground,
	'orbital-sphere': OrbitalSphereBackground,
	'dot-matrix': DotMatrixBackground,
	'expanse-field': ExpanseField,
	'logic-core': LogicCoreField,
	'dimensional-field': DimensionalField,
	'data-field': DataField,
	'topology-field': TopologyField,
	nebula: NebulaBackground,
	'fluid-field': FluidFieldBackground,
	'ember-storm': EmberStorm,
	'flux-vortex': FluxVortex
};

/**
 * StructureFlowCollection.tsx:142-143. React sent every name that it did not know to the first
 * variant. A name such as `toString` also counts as unknown, so `Object.hasOwn` does the lookup.
 */
export function resolveStructureFlowVariant(variant: string): StructureFlowVariant {
	return Object.hasOwn(STRUCTURE_FLOW_COMPONENTS, variant) ? (variant as StructureFlowVariant) : 'structure-flow';
}
```

- [ ] **Step 4: Write `StructureFlowCollection.svelte`**

Create `src/lib/components/StructureFlowCollection.svelte`. The component keeps the variant component in a `$derived` value. A change of `variant` mounts the new component and removes the old one.

```svelte
<script lang="ts">
	import {
		STRUCTURE_FLOW_COMPONENTS,
		resolveStructureFlowVariant,
		type StructureFlowCollectionProps
	} from '../scenes/structure-flow/collection.js';

	// StructureFlowCollection.tsx:92
	let { variant = 'structure-flow', ...props }: StructureFlowCollectionProps = $props();

	// An unknown name, toString included, shows the first variant, as in React.
	const Variant = $derived(STRUCTURE_FLOW_COMPONENTS[resolveStructureFlowVariant(variant)]);
</script>

<!-- StructureFlowCollection.tsx:93-144. Every variant gets the props except `variant`. React
	showed an empty `threeui-background` <div> while the variant code loaded. The port has no
	fallback, because the imports are static. -->
<Variant {...props} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/StructureFlowCollection.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 5: Run the structure flow tests**

Run: `npx vitest run --project jsdom src/lib/components/structure-flow-collection.svelte.test.ts`

Expected: `Tests  51 passed (51)`. That is 1 list test, 13 resolve tests, 6 fallback tests, 4 host tests and 4 prop tests. It also has 1 default test, 3 unknown-name tests, 9 iframe tests, 9 prop tests for Neuform and 1 variant change test.

If a test of a Three.js variant fails, compare its root class with the React line in the table at the top of this task. If a Neuform test fails on the title, compare the `EFFECTS` key of the matching component in `src/lib/components/`.

- [ ] **Step 6: Write the failing test for the skeuomorphic toggle collection**

Create `src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts`. The packaged variant is real, and the test reads its iframe and its posted message. The glass variant gets the stub in place of `ThreeCanvas`. The shader variant asks its canvas for a WebGL context, so `installRecordingContexts` answers with a fake, as in the canvas tests of plan 3c. `afterEach` calls `vi.restoreAllMocks()` to put `getContext` back.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { EFFECTS } from '../neuform/batch.js';
import {
	SKEUOMORPHIC_TOGGLE_COMPONENTS,
	SKEUOMORPHIC_TOGGLE_VARIANTS,
	resolveSkeuomorphicToggleVariant
} from '../scenes/skeuomorphic-toggle/collection.js';
import { installRecordingContexts } from '../test-utils/contexts.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import SkeuomorphicToggleCollection from './SkeuomorphicToggleCollection.svelte';

// jsdom has no WebGL, so the glass variant draws its host element and no canvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass unknown names, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedCollection = SkeuomorphicToggleCollection as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedCollection, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// SkeuomorphicToggleCollection.tsx:58-80. The three first-party variants.
const TOGGLES: [variant: string, rootClass: string][] = [
	['modern', 'modern-toggle'],
	['glass', 'glass-toggle'],
	['shader', 'shader-toggle']
];

beforeEach(() => {
	// The shader toggle asks its canvas for a WebGL context and draws on requestAnimationFrame.
	// jsdom gives no context, so a recording fake answers. The fake frames run only on step().
	installRecordingContexts();
	installFakeObservers();
	setDocumentHidden(false);
	installFakeAnimationFrames();
	// The toggles read matchMedia in automatic mode. jsdom has none.
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	// restoreAllMocks puts back getContext. unstubAllGlobals puts back the observers, the
	// animation frames and matchMedia. Neither one does the work of the other.
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('SkeuomorphicToggleCollection variant lookup', () => {
	test('has the 4 React variants, in the React order', () => {
		const names = ['skeuomorphic-toggle', 'modern', 'glass', 'shader'];

		expect([...SKEUOMORPHIC_TOGGLE_VARIANTS]).toEqual(names);
		expect(Object.keys(SKEUOMORPHIC_TOGGLE_COMPONENTS)).toEqual(names);
	});

	test.each(['skeuomorphic-toggle', 'modern', 'glass', 'shader'])('%s resolves to itself', (variant) => {
		expect(resolveSkeuomorphicToggleVariant(variant)).toBe(variant);
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty', ''])(
		'%j falls back to skeuomorphic-toggle',
		(name) => {
			expect(resolveSkeuomorphicToggleVariant(name)).toBe('skeuomorphic-toggle');
		}
	);
});

describe('SkeuomorphicToggleCollection packaged variant', () => {
	test('is the default and loads the Neuform page in an iframe', () => {
		const { component, root } = render();

		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(EFFECTS.skeuomorphicToggle.title);
		expect(document.body.querySelector('.modern-toggle, .glass-toggle, .shader-toggle')).toBeNull();
		unmount(component);
	});

	test.each(['ice', 'toString', '__proto__'])('shows the packaged toggle for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		// SkeuomorphicToggleCollection.tsx:82-86. React sent every other name to the packaged toggle.
		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('gets the appearance props and speed, and not defaultOn, label or onChange', () => {
		const onChange = vi.fn();
		const { component, root } = render({
			speed: 2,
			size: 1.5,
			hue: 30,
			class: 'probe',
			style: 'margin: 3px',
			id: 'toggle',
			defaultOn: false,
			label: 'Sync',
			onChange
		});
		const frame = document.body.querySelector('iframe')!;
		const { postMessage } = stubFrameWindow(frame);
		frame.dispatchEvent(new Event('load'));

		// SkeuomorphicToggleCollection.tsx:82-86: `{...props}` and `speed`, and nothing else.
		expect(postMessage).toHaveBeenLastCalledWith(
			{ type: 'threeui-controls', controls: expect.objectContaining({ speed: 2, size: 1.5 }) },
			'*'
		);
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('toggle');
		for (const name of ['defaultOn', 'label', 'onChange', 'speed', 'variant']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		unmount(component);
	});
});

describe.each(TOGGLES)('SkeuomorphicToggleCollection %s variant', (variant, rootClass) => {
	test('renders its toggle and no iframe', () => {
		const { component, root } = render({ variant });

		expect(root.classList.contains(rootClass)).toBe(true);
		expect(document.body.querySelectorAll(`.${rootClass}`)).toHaveLength(1);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('starts on, with the default label', () => {
		const { component, root } = render({ variant });
		const control = root.querySelector('button[role="switch"]')!;

		expect(root.dataset.state).toBe('on');
		expect(control.getAttribute('aria-checked')).toBe('true');
		expect(control.getAttribute('aria-label')).toBe('Live Sync');
		const caption = root.querySelector(`.${rootClass}__caption`)!;
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
		unmount(component);
	});

	test('gets defaultOn, label, mode and the grade, and passes the root attributes through', () => {
		const { component, root } = render({
			variant,
			defaultOn: false,
			label: 'Sync',
			mode: 'light',
			hue: 40,
			opacity: 0.5,
			class: 'probe',
			style: 'margin: 3px',
			id: 'toggle'
		});

		expect(root.dataset.state).toBe('off');
		expect(root.dataset.mode).toBe('light');
		expect(root.querySelector('button[role="switch"]')!.getAttribute('aria-label')).toBe('Sync');
		expect(root.style.getPropertyValue(`--${variant}-toggle-hue`)).toBe('40deg');
		expect(root.style.opacity).toBe('0.5');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('toggle');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('calls onChange once for each click on the switch', () => {
		const onChange = vi.fn();
		const { component, root } = render({ variant, onChange });
		const control = root.querySelector<HTMLButtonElement>('button[role="switch"]')!;

		control.click();
		flushSync();
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(root.dataset.state).toBe('off');

		control.click();
		flushSync();
		expect(onChange).toHaveBeenCalledTimes(2);
		expect(onChange).toHaveBeenLastCalledWith(true);
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection speed', () => {
	test('does not reach the modern toggle, which has no speed', () => {
		// SkeuomorphicToggleCollection.tsx:58-80. React passed speed to glass, shader and the
		// packaged toggle only. A prop that the modern toggle does not read would land on its root.
		const { component, root } = render({ variant: 'modern', speed: 2 });

		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test.each(['glass', 'shader'])('is read by the %s toggle and does not land on its root', (variant) => {
		const { component, root } = render({ variant, speed: 2 });

		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection size', () => {
	test('reaches the modern toggle as its scale', () => {
		const { component, root } = render({ variant: 'modern', size: 2 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('2');
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection variant change', () => {
	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'modern' });
		const { component } = render(props);

		expect(document.body.querySelector('.modern-toggle')).not.toBeNull();

		props.variant = 'shader';
		flushSync();
		expect(document.body.querySelector('.modern-toggle')).toBeNull();
		expect(document.body.querySelector('.shader-toggle')).not.toBeNull();

		props.variant = 'toString';
		flushSync();
		expect(document.body.querySelector('.shader-toggle')).toBeNull();
		expect(document.body.querySelector('.neuform-frame')).not.toBeNull();
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "../scenes/skeuomorphic-toggle/collection.js"`.

- [ ] **Step 7: Write the skeuomorphic toggle collection module**

Create `src/lib/scenes/skeuomorphic-toggle/collection.ts`. The function `skeuomorphicToggleProps` holds the three rows of ruling 5.

```ts
// SkeuomorphicToggleCollection.tsx:5-10, :12, :14-28, :30-46 and :50-87. The variant list, the props
// type, the variant record and the props that each variant gets. Static imports replace React.lazy.
import type { Component } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import SkeuomorphicToggle from '../../components/SkeuomorphicToggle.svelte';
import GlassToggle from './GlassToggle.svelte';
import ModernToggle from './ModernToggle.svelte';
import ShaderToggle from './ShaderToggle.svelte';
import type { ToggleModePreference } from './toggleMode.svelte.js';

// SkeuomorphicToggleCollection.tsx:5-10
export const SKEUOMORPHIC_TOGGLE_VARIANTS = ['skeuomorphic-toggle', 'modern', 'glass', 'shader'] as const;

// SkeuomorphicToggleCollection.tsx:12
export type SkeuomorphicToggleVariant = (typeof SKEUOMORPHIC_TOGGLE_VARIANTS)[number];

// SkeuomorphicToggleCollection.tsx:14-28
export type SkeuomorphicToggleCollectionOptions = {
	variant?: SkeuomorphicToggleVariant;
	mode?: ToggleModePreference;
	defaultOn?: boolean;
	label?: string;
	speed?: number;
	size?: number;
	opacity?: number;
	hue?: number;
	saturation?: number;
	brightness?: number;
	onChange?: (on: boolean) => void;
};

/** The options of the collection, and the attributes of the root element. `class` and `style` are among them. */
export type SkeuomorphicToggleCollectionProps = SkeuomorphicToggleCollectionOptions &
	Omit<HTMLAttributes<HTMLDivElement>, keyof SkeuomorphicToggleCollectionOptions>;

// SkeuomorphicToggleCollection.tsx:30-46 and :58-86
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SKEUOMORPHIC_TOGGLE_COMPONENTS: Record<SkeuomorphicToggleVariant, Component<any>> = {
	'skeuomorphic-toggle': SkeuomorphicToggle,
	modern: ModernToggle,
	glass: GlassToggle,
	shader: ShaderToggle
};

/**
 * SkeuomorphicToggleCollection.tsx:82-86. React sent every name that it did not know to the
 * packaged toggle. A name such as `toString` also counts as unknown, so `Object.hasOwn` does the lookup.
 */
export function resolveSkeuomorphicToggleVariant(variant: string): SkeuomorphicToggleVariant {
	return Object.hasOwn(SKEUOMORPHIC_TOGGLE_COMPONENTS, variant)
		? (variant as SkeuomorphicToggleVariant)
		: 'skeuomorphic-toggle';
}

/** The options that React took out of the rest props. Each variant gets some of them again. */
export type SkeuomorphicToggleNamedProps = Pick<
	SkeuomorphicToggleCollectionOptions,
	'defaultOn' | 'label' | 'speed' | 'onChange'
>;

/**
 * The props that `variant` gets. `rest` holds every prop except `variant`, `onChange`,
 * `defaultOn`, `label` and `speed`. It has the mode, the size and the color grade, the
 * attributes of the root element, `class`, `style` and the attachments.
 * - SkeuomorphicToggleCollection.tsx:58-64: the modern toggle gets no `speed`.
 * - SkeuomorphicToggleCollection.tsx:66-72 and :74-80: glass and shader get all four.
 * - SkeuomorphicToggleCollection.tsx:82-86: the packaged toggle gets only `speed`.
 */
export function skeuomorphicToggleProps(
	variant: SkeuomorphicToggleVariant,
	named: SkeuomorphicToggleNamedProps,
	rest: object
): Record<PropertyKey, unknown> {
	const { defaultOn, label, speed, onChange } = named;
	if (variant === 'modern') return { ...rest, defaultOn, label, onChange };
	if (variant === 'glass' || variant === 'shader') return { ...rest, defaultOn, label, speed, onChange };
	return { ...rest, speed };
}
```

- [ ] **Step 8: Write `SkeuomorphicToggleCollection.svelte`**

Create `src/lib/components/SkeuomorphicToggleCollection.svelte`. The named props `defaultOn`, `label`, `speed` and `onChange` go to `skeuomorphicToggleProps` with the rest props. The rest props hold the attributes of the root element, `class`, `style` and attachments.

```svelte
<script lang="ts">
	import {
		SKEUOMORPHIC_TOGGLE_COMPONENTS,
		resolveSkeuomorphicToggleVariant,
		skeuomorphicToggleProps,
		type SkeuomorphicToggleCollectionProps
	} from '../scenes/skeuomorphic-toggle/collection.js';

	// SkeuomorphicToggleCollection.tsx:50-57
	let {
		variant = 'skeuomorphic-toggle',
		onChange,
		defaultOn,
		label,
		speed,
		...props
	}: SkeuomorphicToggleCollectionProps = $props();

	// An unknown name, toString included, shows the packaged toggle, as in React.
	const safeVariant = $derived(resolveSkeuomorphicToggleVariant(variant));
	const Variant = $derived(SKEUOMORPHIC_TOGGLE_COMPONENTS[safeVariant]);
	const variantProps = $derived(skeuomorphicToggleProps(safeVariant, { defaultOn, label, speed, onChange }, props));
</script>

<!-- SkeuomorphicToggleCollection.tsx:58-86. React showed an empty `threeui-background` <div>
	while the variant code loaded. The port has no fallback, because the imports are static. -->
<Variant {...variantProps} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/SkeuomorphicToggleCollection.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 9: Run the skeuomorphic toggle tests, and prove that a prop test can fail**

Run: `npx vitest run --project jsdom src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts`

Expected: `Tests  33 passed (33)`. That is 1 list test, 4 resolve tests, 6 fallback tests and 5 packaged tests. It also has 12 tests for the three toggles, 3 speed tests, 1 size test and 1 variant change test.

A green run proves little until a wrong change turns it red. Give the modern toggle a `speed` for a moment:

```bash
perl -pi -e "s/'modern'\) return \{ \.\.\.rest, defaultOn, label, onChange \};/'modern') return { ...rest, defaultOn, label, speed, onChange };/" src/lib/scenes/skeuomorphic-toggle/collection.ts
npx vitest run --project jsdom src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts
```

Expected: `Tests  1 failed | 32 passed (33)`. The failed test is `does not reach the modern toggle, which has no speed`. Then put the line back. Both commands match only the line of the modern toggle, because the pattern starts with `'modern')`. A pattern without it also matches the glass and shader line and removes their `speed`. The `grep` must print `1`, the glass and shader line:

```bash
perl -pi -e "s/'modern'\) return \{ \.\.\.rest, defaultOn, label, speed, onChange \};/'modern') return { ...rest, defaultOn, label, onChange };/" src/lib/scenes/skeuomorphic-toggle/collection.ts
grep -cF "return { ...rest, defaultOn, label, speed, onChange }" src/lib/scenes/skeuomorphic-toggle/collection.ts
npx vitest run --project jsdom src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts
```

Expected: `Tests  33 passed (33)`.

- [ ] **Step 10: Add the shared rows**

At the end of `src/lib/three.ts`, add:

```ts
export { default as StructureFlowCollection } from './components/StructureFlowCollection.svelte';
export type { StructureFlowCollectionProps, StructureFlowVariant } from './scenes/structure-flow/collection.js';
export { default as SkeuomorphicToggleCollection } from './components/SkeuomorphicToggleCollection.svelte';
export type {
	SkeuomorphicToggleCollectionProps,
	SkeuomorphicToggleVariant
} from './scenes/skeuomorphic-toggle/collection.js';
```

The file exports no variant list and no helper. Only components reach the run-time exports of `./three`. Task 9 checks this.

In `src/lib/test-utils/threeExports.ts`, add the two names at the end of the array `THREE_EXPORTS`, after the names of the earlier tasks:

```ts
	// Task 8
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
```

In `src/lib/components/three.svelte.test.ts`, add the two imports next to the other component imports:

```ts
import SkeuomorphicToggleCollection from './SkeuomorphicToggleCollection.svelte';
import StructureFlowCollection from './StructureFlowCollection.svelte';
```

Add these two rows at the end of `PUBLIC_THREE_COMPONENTS`. With no props, and with the variant `toString`, each collection shows its default variant. So the root is the root of that variant.

```ts
	['StructureFlowCollection', StructureFlowCollection, '.threeui-background.structure-flow'],
	['SkeuomorphicToggleCollection', SkeuomorphicToggleCollection, '.neuform-frame'],
```

In `src/routes/dev/three/effects.ts`, add `StructureFlowCollection` and `SkeuomorphicToggleCollection` to the import from `'#lib/three.js'`. If the file has no such import line, add `import { SkeuomorphicToggleCollection, StructureFlowCollection } from '#lib/three.js';`. Then add these two entries at the end of `THREE_DEV_EFFECTS`. The keys are the catalog ids.

```ts
	'structure-flow': StructureFlowCollection,
	'skeuomorphic-toggle': SkeuomorphicToggleCollection,
```

The collections have no internal component, so `INTERNAL_THREE_COMPONENTS` in `src/lib/three.test.ts` gets no new name.

- [ ] **Step 11: Add the parity pair**

The React catalog entry is `skeuomorphic-toggle` in `legacy/src/data/shaders.tsx` (line 15424), in the category `UI Elements`. `shaderRoutePath` in `legacy/src/routes.js` makes `/ui-elements/skeuomorphic-toggle` and `/ui-elements/skeuomorphic-toggle/<variant id>`. The detail page shows the first variant, `skeuomorphic-toggle`, and gives it `{ ...variant.props, ...control defaults }`. The variant props are empty. The control defaults are `mode: "auto"`, `speed: 1`, `size: 1`, `opacity: 1`, `hue: 0`, `saturation: 1` and `brightness: 1`. These equal the defaults of the packaged toggle, so the pair has no `props`.

The automatic mode gives `dark` on both sides. The React site stores the theme `dark` by default (`legacy/src/theme.ts`, `readStoredTheme`). The parity browser asks for the dark color scheme, and the port page has no `data-theme`.

The React root is an `<iframe>`, and the port root is the `.neuform-frame` `<div>` around it. So the pair uses `portSelector`, with the same `settle` as the other Neuform pairs.

Append this object to the array in `tests/parity/pairs.json`. Put a comma after the object that was last before.

```json
	{
		"name": "skeuomorphic-toggle",
		"reference": "/ui-elements/skeuomorphic-toggle",
		"port": "/dev/three/skeuomorphic-toggle",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

Task 2 adds the `structure-flow` pair with the port route `/dev/three/structure-flow-background`, which renders the internal component directly. Change that route so that the pair runs through the collection. In `tests/parity/pairs.json`, in the object whose `name` is `structure-flow`, replace this line:

```json
		"port": "/dev/three/structure-flow-background",
```

with this line:

```json
		"port": "/dev/three/structure-flow",
```

The collection renders the same root, `.threeui-background.structure-flow`, for its default variant.

These variants of the two collections have their own catalog routes. Each one has a pair that this task does not add:

| Catalog route | Pair | Where it comes from |
| --- | --- | --- |
| `/three-js/structure-flow` | `structure-flow` | Task 2. Decision D7 gives it the structure flow pair. |
| `/three-js/emerald-horizon`, `/three-js/dot-matrix` | `emerald-horizon`, `dot-matrix` | Task 2 |
| `/three-js/orbital-sphere` | `orbital-sphere` | stage 2 |
| `/three-js/expanse-field`, `logic-core`, `dimensional-field`, `data-field`, `topology-field`, `nebula`, `fluid-field`, `ember-storm`, `flux-vortex` | the pair of the same name | plan 3a |
| `/ui-elements/skeuomorphic-toggle/modern`, `/shader` | `skeuomorphic-toggle-modern`, `skeuomorphic-toggle-shader` | Task 5, its ruling 15 |
| `/ui-elements/skeuomorphic-toggle/glass` | `skeuomorphic-toggle-glass` | Task 6. See the notes below. |

The pair of the packaged variant is the only one of this task that runs through a collection. All other pairs render the variant component directly. So the unit tests of this task are the only check of the lookup of the 16 other variants.

The frame clock controls `requestAnimationFrame`, `performance.now`, `Date.now` and `Math.random`. It does not hover, focus or press. So this pair does not reach a click on the packaged toggle or its hover state. The packaged toggle draws in an iframe, and the tool steps the clock of the iframe too.

- [ ] **Step 12: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/components/structure-flow-collection.svelte.test.ts src/lib/components/skeuomorphic-toggle-collection.svelte.test.ts src/lib/components/three.svelte.test.ts src/lib/three.test.ts`

Expected: all tests pass. The two new files pass 51 and 33 tests. The shared test `three.svelte.test.ts` passes 4 more tests than before this task, because it has 2 more rows and runs 2 tests for each row. The `three.test.ts` file passes with no new test.

Run: `npm run check`

Expected: no error and no warning names a file of this task. The compiler gives no `css_unused_selector` warning. The known stack trace about `legacy/vite.config.js` comes first. Ignore it.

Run: `npm run build`

Expected: the build passes and `publint` prints `All good!`. The files `build/dev/three/structure-flow.html` and `build/dev/three/skeuomorphic-toggle.html` exist. The root entry test in `src/lib/three.test.ts` still passes, so no collection pulls `three` into the root entry.

- [ ] **Step 13: Run the parity pair**

The parity tool uses the fixed ports 5173 and 5174. If another task runs its pairs at the same time, wait for it. Do not stop a server that you did not start.

Run: `node tests/parity/run.mjs skeuomorphic-toggle structure-flow`

Expected: `match  skeuomorphic-toggle foreground 0.00%`, and `match  structure-flow` at about 0.01%. The structure flow note says that the random calls differ and the guard is off for this pair. Read `tests/parity/report/results.json` and check that the random calls of the `skeuomorphic-toggle` pair are equal on both sides (145 and 145 in the dry run). If the pair fails, read its note in `tests/parity/report/` before you change code. A fail of the seed guard or of the mount count points to a Neuform page that rebuilt itself. Run the pair again.

- [ ] **Step 14: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the structure flow and skeuomorphic toggle collections

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Server render, exports, aliases, package, and results

This is the last task of plan 3e. It adds no component and changes no scene. It adds one server render test, one stronger export test and one results document. It also decides whether `three128` stays in `package.json`. The other checks only run and record.

**Files:**
- Create: `src/lib/components/three.ssr.test.ts`, `docs/superpowers/specs/2026-12-18-stage-3e-results.md`
- Modify: `src/lib/three.test.ts`. If Step 2 removes `three128`, also `package.json` and `package-lock.json`.
- Move with `git mv`: none
- Delete: none
- Test: `src/lib/components/three.ssr.test.ts`, `src/lib/three.test.ts`

**Interfaces:**
- Consumes:
  - From Tasks 1 to 8: the 8 public components in `src/lib/three.ts`, and `THREE_EXPORTS` in `src/lib/test-utils/threeExports.ts`. Also the keys of `THREE_DEV_EFFECTS` in `src/routes/dev/three/effects.ts`, the test index in `src/routes/+page.svelte`, and the parity pairs in `tests/parity/pairs.json`.
  - From Task 1: the test `src/lib/three.test.ts`. Its group `root entry imports` already proves, with mocks, that the root entry loads neither `three` nor `@threlte/core`. This task does not repeat that proof in the source. Step 8 repeats it once on the built package.
  - From Task 8: `STRUCTURE_FLOW_VARIANTS` and `SKEUOMORPHIC_TOGGLE_VARIANTS`, with their `collection.ts` modules.
- Produces: the server render test, the exact export test, the results document, and the decision about `three128`.

The server render test iterates `THREE_EXPORTS`, and not `PUBLIC_THREE_COMPONENTS`. That constant is local to the jsdom test file `three.svelte.test.ts`. If a second test file imports it, that file runs the whole jsdom suite again. Both lists name the same components, and the test in Step 4 proves it for `THREE_EXPORTS`.

- [ ] **Step 1: Check that Tasks 1 to 8 are merged**

Run:

```bash
git branch --show-current
git log --oneline b287380..HEAD | wc -l
grep -c "^export { default as" src/lib/three.ts
grep -c "^	'" src/lib/test-utils/threeExports.ts
node -e "console.log(JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')).length)"
```

Expected: the branch is `port/stage-3e`. The log count is at least 8, one commit for each of the tasks 1 to 8. Both counts of exports print `8`: `OrbitalSphereBackground`, `DotMatrixBackground`, `EmeraldHorizonBackground`, `WarpFieldBackground`, `Gallery`, `AnimatedTopDock`, `StructureFlowCollection` and `SkeuomorphicToggleCollection`. The pair count is 118 plus the pairs that the tasks added.

If a count differs, a task is not merged or lost a line in a merge. Fix that before you go on.

Write the pair count into your notes. Then list the new pairs. You need them in Step 9 and Step 10:

```bash
git diff b287380 HEAD -- tests/parity/pairs.json | grep '^+.*"name"'
```

- [ ] **Step 2: Check which files still import `three128` and `three165`**

The spec says the two aliases stay as development dependencies until the last scene that uses them is ported. Run:

```bash
grep -rn "three128\|three165" src tests vite.config.ts
grep -rlE "from [\"']three128[\"']" legacy/src | sort
grep -rlE "from [\"']three165[\"']|three165/" legacy/src | sort
grep -rlE "from [\"']three[\"']" legacy/src | sort
```

Expected:
- The first command prints nothing. No file of the port imports an alias.
- The second command prints 4 files: `dot-matrix/DotMatrixBackground.tsx`, `emerald-horizon/EmeraldHorizonBackground.tsx`, `orbital-sphere/orbitalSphereRenderer.ts` and `structure-flow/structureFlowRenderer.ts`. Tasks 3 and 7 moved `warpFieldRenderer.ts` and `glassParticleField.ts` out of `legacy/` with `git mv`. Stage 2 and Tasks 2, 3 and 7 ported all six scenes. So no unported scene uses `three128`.
- The third command prints `bookshelf/bookshelfRenderer.js` and the four vendored files in `bookshelf/three165/`. Plan 3f ports the bookshelf, so `three165` stays.
- The fourth command prints `gallery/Gallery.tsx` and `temple-night/templeNightRenderer.js`. Task 6 moved `glassToggleScene.ts` out of `legacy/`. The bare `three` is the package that the React app pins, and the port uses `three` ^0.187. The temple night imports no alias. It needs no alias in plan 3f.

If the first command prints nothing, remove the alias that no scene uses. Do not remove `three165`.

```bash
npm uninstall three128
grep -c "three128" package.json
grep -c "three165" package.json
git diff --stat package.json package-lock.json
```

Expected: `npm uninstall` exits with code 0. The first `grep` prints `0`, and the second prints `1`. The diff shows one removed line in `package.json` and the removed `node_modules/three128` entry in `package-lock.json`.

If the first command of this step printed a file, do not run `npm uninstall`. Write the file into your notes, and keep both aliases.

`legacy/vite.config.js` still lists `three128` in `optimizeDeps`. Nothing builds or checks `legacy/`, so leave that file.

- [ ] **Step 3: Write the server render test**

Create `src/lib/components/three.ssr.test.ts`. The SSR project runs it in Node, without a window. Each public component renders its root element on the server. `ThreeCanvas` mounts its canvas only in the browser, and a Neuform frame mounts its iframe only in the browser. So the server markup has no `<canvas` and no `<iframe` for any default variant.

The test checks the root tag and one root class of each component. The values come from the React source:

- `OrbitalSphereBackground.tsx:10`, `DotMatrixBackground.tsx:18`, `EmeraldHorizonBackground.tsx:20` and `WarpFieldBackground.tsx:8`: a `<div>` with the classes `threeui-background` and the name of the scene.
- `Gallery.tsx:184-187`: a `<div>` with the classes `threeui-background gallery`.
- `AnimatedTopDock.tsx:323-324`: the default variant is `sable`. It renders a `<div>` with the class `animated-top-dock-component` and no canvas.
- `StructureFlowCollection.tsx:142-143`: the default variant is `structure-flow`.
- `SkeuomorphicToggleCollection.tsx:82-86`: the default variant is the packaged toggle, which is a Neuform frame.

The two collections also render every variant on the server. This matters for the site, because prerender renders the catalog pages of all 17 variants. The test also renders `toString` as a variant name.

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import {
	SKEUOMORPHIC_TOGGLE_VARIANTS,
	type SkeuomorphicToggleVariant
} from '../scenes/skeuomorphic-toggle/collection.js';
import { STRUCTURE_FLOW_VARIANTS, type StructureFlowVariant } from '../scenes/structure-flow/collection.js';
import { THREE_EXPORTS, type ThreeExport } from '../test-utils/threeExports.js';
import * as three from '../three.js';

// The root element that each public component renders with no props, from its React source.
// A collection renders its default variant. The Three.js scene is not in the markup, because
// ThreeCanvas mounts its canvas only in the browser.
const SERVER_ROOTS: Record<ThreeExport, [tag: string, rootClass: string]> = {
	// OrbitalSphereBackground.tsx:10
	OrbitalSphereBackground: ['div', 'orbital-sphere'],
	// DotMatrixBackground.tsx:18
	DotMatrixBackground: ['div', 'dot-matrix'],
	// EmeraldHorizonBackground.tsx:20
	EmeraldHorizonBackground: ['div', 'emerald-horizon'],
	// WarpFieldBackground.tsx:8
	WarpFieldBackground: ['div', 'warp-field'],
	// Gallery.tsx:184-187
	Gallery: ['div', 'gallery'],
	// AnimatedTopDock.tsx:323-324. The default variant is sable, which has no canvas.
	AnimatedTopDock: ['div', 'animated-top-dock-component'],
	// StructureFlowCollection.tsx:142-143 and StructureFlowBackground.tsx:19
	StructureFlowCollection: ['div', 'structure-flow'],
	// SkeuomorphicToggleCollection.tsx:82-86. The packaged toggle is a Neuform frame.
	SkeuomorphicToggleCollection: ['div', 'neuform-frame']
};

// The root class of each variant, from the React source of the variant.
const STRUCTURE_FLOW_ROOTS: Record<StructureFlowVariant, string> = {
	'structure-flow': 'structure-flow',
	'emerald-horizon': 'emerald-horizon',
	'orbital-sphere': 'orbital-sphere',
	'dot-matrix': 'dot-matrix',
	'expanse-field': 'neuform-frame',
	'logic-core': 'neuform-frame',
	'dimensional-field': 'neuform-frame',
	'data-field': 'neuform-frame',
	'topology-field': 'neuform-frame',
	nebula: 'neuform-frame',
	'fluid-field': 'neuform-frame',
	'ember-storm': 'neuform-frame',
	'flux-vortex': 'neuform-frame'
};

const TOGGLE_ROOTS: Record<SkeuomorphicToggleVariant, string> = {
	'skeuomorphic-toggle': 'neuform-frame',
	modern: 'modern-toggle',
	glass: 'glass-toggle',
	shader: 'shader-toggle'
};

/** The markup of a render, without the comments that Svelte adds. */
function markupOf(Effect: Component<never>, props: Record<string, unknown> = {}) {
	const { body } = render(Effect as Component<Record<string, unknown>>, { props });
	return body.replace(/<!--[\s\S]*?-->/g, '').trimStart();
}

function rootPattern(tag: string, rootClass: string) {
	return new RegExp(`^<${tag}\\s[^>]*class="(?:[^"]*\\s)?${rootClass}(?:\\s[^"]*)?"`);
}

describe('Three.js components on the server', () => {
	test('lists 8 names', () => {
		expect(new Set(THREE_EXPORTS).size).toBe(8);
	});

	test.each(THREE_EXPORTS)('%s renders its root element without a window', (name) => {
		const markup = markupOf((three as unknown as Record<string, Component<never>>)[name]);
		const [tag, rootClass] = SERVER_ROOTS[name];

		expect(markup).toMatch(rootPattern(tag, rootClass));
		// The canvas and the iframe exist only in the browser.
		expect(markup).not.toContain('<canvas');
		expect(markup).not.toContain('<iframe');
	});
});

describe('StructureFlowCollection on the server', () => {
	test.each(STRUCTURE_FLOW_VARIANTS)('renders the variant %s', (variant) => {
		const markup = markupOf(three.StructureFlowCollection as unknown as Component<never>, { variant });

		expect(markup).toMatch(rootPattern('div', STRUCTURE_FLOW_ROOTS[variant]));
		expect(markup).not.toContain('<canvas');
		expect(markup).not.toContain('<iframe');
	});

	test('renders the first variant for toString', () => {
		const markup = markupOf(three.StructureFlowCollection as unknown as Component<never>, { variant: 'toString' });

		expect(markup).toMatch(rootPattern('div', 'structure-flow'));
	});
});

describe('SkeuomorphicToggleCollection on the server', () => {
	test.each(SKEUOMORPHIC_TOGGLE_VARIANTS)('renders the variant %s', (variant) => {
		const markup = markupOf(three.SkeuomorphicToggleCollection as unknown as Component<never>, { variant });

		expect(markup).toMatch(rootPattern('div', TOGGLE_ROOTS[variant]));
		expect(markup).not.toContain('<iframe');
	});

	test('renders the packaged toggle for toString', () => {
		const markup = markupOf(three.SkeuomorphicToggleCollection as unknown as Component<never>, {
			variant: 'toString'
		});

		expect(markup).toMatch(rootPattern('div', 'neuform-frame'));
	});
});
```

- [ ] **Step 4: Write the exact export test**

In `src/lib/three.test.ts`, add this constant before the line `describe('three entry', () => {`:

```ts
// The public run-time exports of the ./three entry. Plan 3e ends with these 8.
const PUBLIC_THREE_NAMES = [
	'OrbitalSphereBackground',
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
	'WarpFieldBackground',
	'Gallery',
	'AnimatedTopDock',
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
];

```

Add these two tests inside that `describe`, after the test `the root entry exports no Three.js component`:

```ts
	// The 7 components of plan 3e, and OrbitalSphereBackground from stage 2.
	test('lists the 7 components of plan 3e and OrbitalSphereBackground', () => {
		// A task that forgets to add its name to THREE_EXPORTS leaves a shorter list.
		expect([...THREE_EXPORTS].sort()).toEqual([...PUBLIC_THREE_NAMES].sort());
	});

	test('exports exactly those 8 components as values', () => {
		// A type leaves no trace at run time. Any other name is a component or a helper that leaked.
		expect(Object.keys(three).sort()).toEqual([...PUBLIC_THREE_NAMES].sort());
	});
```

If a task did not add its name to `THREE_EXPORTS`, the first test fails. If `three.ts` exports an internal component, a constant or a function, the second test fails.

- [ ] **Step 5: Run the new tests, and prove that the export test can fail**

Run: `npx vitest run --project ssr src/lib/components/three.ssr.test.ts`

Expected: `Tests  28 passed (28)`. That is 1 name-count test, 8 root tests, 14 structure flow tests and 5 skeuomorphic toggle tests.

Run: `npx vitest run --project jsdom src/lib/three.test.ts`

Expected: `Tests  7 passed (7)`. Task 1 wrote 5 of them. If Task 1 or a later task added tests to this file, the count is higher by that number.

If a server test fails on the root check, compare the component root with the React line in Step 3. If it fails with `window is not defined` or `document is not defined`, the named component reads the browser while it renders. Move that read into an attachment or an effect.

A green run proves little until a wrong change turns it red. Add a leaked constant for a moment:

```bash
echo "export const LEAK = 1;" >> src/lib/three.ts
npx vitest run --project jsdom src/lib/three.test.ts
git checkout src/lib/three.ts
```

Expected: `Tests  1 failed | 6 passed (7)`. The failed test is `exports exactly those 8 components as values`. The `git checkout` prints `Updated 1 path from the index`.

- [ ] **Step 6: Run the full test set**

Run: `npm test`

Expected: all tests pass in both projects. This task adds 30 tests: 28 server tests and 2 export tests. Write the count before this task and the count after it into the results in Step 10. To get the count before, read the line `Tests` of this run and subtract 30.

- [ ] **Step 7: Check the types, and build the site and the package**

Run: `npm run check`

Expected: 0 errors and 0 warnings. The known stack trace about `legacy/vite.config.js` comes first. Ignore it. Svelte gives `css_unused_selector` as a compiler warning, so the check lists any dead CSS selector.

Run: `npm run build`

Expected: the build passes. The prerender step writes the site, and `publint` prints `All good!`. This is the prerender build and the package check in one command.

- [ ] **Step 8: Check the built site and the built package**

Run:

```bash
ls build/dev/three | wc -l
grep -cE "^\s+'?[a-z0-9-]+'?: [A-Z]" src/routes/dev/three/effects.ts
grep -o 'href="/dev/three/[a-z0-9-]*"' build/index.html | wc -l
grep -c "dev/orbital-sphere" src/routes/+page.svelte
ls dist/scenes/gallery/assets
grep -rl 'file:///' build dist | wc -l
du -sh dist/scenes
find dist/scenes -type f | wc -l
```

Expected:
- The first three counts are equal. This proves that prerender built a page for every key of `THREE_DEV_EFFECTS`, and that the test index links to each one.
- The fourth count is `0`. Task 1 removed the old link to the orbital sphere page.
- `ls` prints five lines, `gallery-1.webp` to `gallery-5.webp`. `svelte-package` copies the files as they are. The package ships the Gallery textures.
- The last `grep` count is `0`. No built page and no package file holds a `file:///` URL.
- Write the size and the file count of `dist/scenes` into the results.

Now check the root entry of the built package. The script follows every relative import from one entry file of `dist` and lists the packages that it reaches. It lives outside the repository. The second run is the control. It proves that the script can see `three` and `@threlte/core`.

```bash
cat > "${TMPDIR:-/tmp}/entry-imports.mjs" <<'EOF'
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

// Follow every relative import from one entry file of dist. List the packages that the walk reaches.
const entry = normalize(process.argv[2]);
const seen = new Set();
const packages = new Set();
const queue = [entry];
while (queue.length) {
	const file = queue.pop();
	if (seen.has(file)) continue;
	seen.add(file);
	if (!existsSync(file)) throw new Error(`missing file: ${file}`);
	if (!/\.(js|svelte)$/.test(file)) continue;
	for (const match of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*['"]([^'"]+)['"]/g)) {
		// A ?raw or ?url suffix names a file that Vite loads as text or as a URL.
		const target = match[1].replace(/\?(raw|url)$/, '');
		if (target.startsWith('.')) queue.push(normalize(join(dirname(file), target)));
		else packages.add(target);
	}
}
const heavy = [...packages].filter((name) => name === 'three' || name.startsWith('three/') || name.startsWith('@threlte/'));
console.log(`${entry}: ${seen.size} files, three or threlte imports: ${heavy.length} (${heavy.join(', ')})`);
EOF
node "${TMPDIR:-/tmp}/entry-imports.mjs" dist/index.js
node "${TMPDIR:-/tmp}/entry-imports.mjs" dist/three.js
```

Expected: the first run prints `three or threlte imports: 0`. The second run prints `three or threlte imports: 2 (three, @threlte/core)`. The file counts depend on the code. Write both lines into the results.

- [ ] **Step 9: Run the full parity set**

Run: `uptime`

Write the three load averages into the results. A parity run on a loaded machine times out. The full run of plan 3d took more than 30 minutes, and the tool that started it stopped the command. So run the set in batches of at most 30 pairs, one command for each batch. The ports 5173 and 5174 are fixed. If another process uses them, wait. Do not stop a server that you did not start.

```bash
npm run build
node -e "const p=JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8'));for(let i=0;i<p.length;i+=30)console.log(p.slice(i,i+30).map(x=>x.name).join(' '))"
```

The `node` command prints one line of pair names for each batch. Run each line as `node tests/parity/run.mjs <names of the line>`. After each batch, copy `tests/parity/report` to a folder outside the repository, for example `../parity-3e/batch-1`, because the next run removes it. A batch that prints errors saying that the browser closed is not valid. Run that batch again.

Expected:
- Every pair of this plan prints `match`, or `known` for a difference that a task recorded in its notes. The pairs are the lines of the `git diff` command in Step 1.
- The older pairs print what the stage 3d results recorded. These are the verdicts of the 118 pairs:
  - 109 `match`.
  - 1 `known`: `wireframe-forms`.
  - 1 `review`: `orbital-sphere`.
  - 2 `fail`: `amber-halftone` and `sketchbook`.
  - 5 unverified: `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`.
- Task 1 gave `orbital-sphere` the r128 blend factors and a floored viewport. Its difference moved from 12.99% to 5.52% in the integration run. Write the new number.

If a pair fails, prints `review`, or times out, run it 2 more times with `node tests/parity/run.mjs <name>`. Record every run. If a pair of this plan fails, read its three report images, and write what the difference looks like and whether you can see it. The spec target for Three.js scenes is no visible difference, and not zero pixels. Check these causes first:
- The seed guard. If the two sides of a `"random": "seeded"` pair make a different number of `Math.random` calls, the pair fails. Three.js takes 4 calls for each object UUID. A pair with a constant `random` value does not check the sequence. A seeded pair with `"randomGuard": false` (Task 1) writes the count difference into its note and keeps its pixel result. `structure-flow` of Task 2 uses it.
- A pair with a CSS animation or transition. The frame clock does not control CSS.
- The color. Check the color space and the blend factors of the scene, as the notes of its task say.

Do not change the tool, a tolerance, a guard or a pair. If a pair never takes a screenshot, record it as "unverified (timeout)", and never as a pass.

- [ ] **Step 10: Write the results**

Create `docs/superpowers/specs/2026-12-18-stage-3e-results.md`, with the sections of `docs/superpowers/specs/2026-12-17-stage-3d-results.md`. Fill them with measured values. Do not write a claim without a number or a file that shows it. Name the run and the commit behind each number. Write in plain English, with short sentences and no semicolons.

- A first paragraph: the branch and the commit of the full parity run. Say that this task adds only tests and this file. If Step 2 ran, also name the alias change. If the controller rewrites the commit trailer, say that the commit hash will change.
- Summary: the number of pairs in the full set, and the number of pairs that this plan added. A table of verdicts for all pairs and for the pairs of this plan: match, known, review, fail, and unverified (timeout). The load average. How many batches the run took, and any batch that ran again.
- Other checks: the output of each command of Steps 1 to 8. Give the test counts before and after this task, the check result and the `publint` result. Give the three page counts, the `file:///` count, the sizes, and the two lines of the root entry check.
- Pairs of this plan: one row for each pair. The columns are pair, verdict, foreground ratio, random calls on each side, and note. Say for each pair whether its random value is `seeded` or a constant, and why. If a pair of this plan failed in a run, add a subsection with its runs. Also say whether its component has a CSS animation or transition.
- Scene decisions. These come from the notes of Tasks 1 to 7:
  - D3: the scenes that stayed imperative (`warpFieldRenderer.ts`, `glassToggleScene.ts`, `glassParticleField.ts`) and the scenes that became declarative.
  - D7: the color space of each scene, the lights that use `legacyLightIntensity`, and the scenes that use `R128_ADDITIVE_BLENDING`. For the structure flow, give the two numbers that Task 2 measured, with and without the shim, and the choice. If the shim won there, say that this deviates from the spec rule.
  - D8: the number of `useTask` runs before the first stepped frame for each scene, and the random-call counts of each pair.
- Controller rulings: each ruling from the ledger of this plan, `.superpowers/sdd/2026-12-18-stage-3e-threlte-scenes/progress.md`, with the condition that makes it wrong. If the file does not exist, ask the controller for the rulings.
- Regressions: each older pair whose verdict changed since the stage 3d results. For `orbital-sphere`, give the stage 3d number (12.99%) and the new number.
- Decisions: for each decision D1 to D14 of this plan, the test or the measurement that shows its effect. If parity does not show a decision, name the unit test. Cover the alias decision with the output of Step 2. Cover D11 with the `ls dist/scenes/gallery/assets` output and the `file:///` count. Cover D2 with the two lines of the root entry check and the test `exports exactly those 8 components as values`.
- Differences from React: each difference that a task accepted in its notes, with the test that covers each. Add the differences of the collections from Task 8: no fallback `<div>`, and props that a Neuform variant does not read.
- Bundle: the size and file count of `dist/scenes`. The largest moved module, from `find src/lib/scenes -type f ! -name '*.test.ts' -exec wc -c {} + | sort -n | tail -4`. How the five Gallery textures ship. The cost of the static imports of the two collections. A collection adds all its variant code to the bundle of an app that uses one variant.
- Open items, each with the condition that brings it back. Include the stage 3d open items that are still open. Add the aliases: if plan 3f ports the bookshelf, remove `three165` from `package.json`.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the server render and export tests for the Three.js components, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Stop here. Report the results file to the owner. Plan 3f starts after the owner reads it.
