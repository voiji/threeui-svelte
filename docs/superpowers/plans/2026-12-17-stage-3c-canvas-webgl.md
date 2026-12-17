# Stage 3c: Canvas and Raw WebGL Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the 10 canvas and raw WebGL exports. This includes the internal canvas components that their collections need.

**Architecture:** Each component is a root `<div>` with a `<canvas>`, driven by the shared `renderLoop` attachment. The React wrappers keep their drawing code inside a `useEffect`. The port moves that code, without changes to its logic, into a renderer module in `src/lib/renderers/<folder>/` with three methods: `resize`, `render` and `dispose`. `renderLoop` does the frame loop, the size observer and the off-screen pause, which every React wrapper repeated. Task 1 adds a renderer that draws nothing, a `renderOnResize` option, a fake canvas context for tests, and a shared test route. Tasks 2 to 7 each port one group. Task 8 checks the whole plan.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read Section 2, "Canvas and raw WebGL components", "Public API rules" and "Svelte rules for all code", before you start. The inventory, section 2, lists every component of this plan: `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The stage 3b results are in `docs/superpowers/specs/2026-12-17-stage-3b-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3c`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- `browser` comes from `$app/env`. This SvelteKit version has no `$app/environment`.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../attachments/renderLoop.js'` or `'../renderers/crt/crtRenderer.js'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value. This includes values that only the markup uses, such as a background color or a filter.
- `$effect` only syncs with an external system.
- An attachment must not read reactive state during setup. Read such values with `untrack`. Pass renderer options to `renderLoop` as the getter `() => options`, never as `options`.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too.
- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`. Decision 6 names the other difference.
- Move the renderer code. Do not rewrite it. Shader modules and existing renderer modules move with `git mv`. Renderer code inside a `.tsx` file is copied verbatim into a `.ts` file. Decision 2 lists the only edits that are allowed. Each task shows each edit as an exact before and after, and a `diff` step proves that nothing else changed.
- Keep the React formatting of moved code, long lines too. Do not run Prettier on moved code.
- The React wrappers stay in `legacy/` until the port deletes that folder. After a move, some of their imports point at files that no longer exist. Nothing builds or checks `legacy/`, so leave them.
- The repository has no Prettier configuration. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format files that you did not create.
- `npm run check` prints a stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before its result. It is known noise. Ignore it.
- If a step adds entries at the end of an array or an object, and the last entry has no trailing comma, add one first. In `tests/parity/pairs.json`, put a comma after the object that was last before.
- Nothing in this plan imports `three`. Every component goes in the root entry.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. They hold the owner's local tool configuration. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

The owner approves these before execution starts. Each line names the cost of a wrong decision.

1. One port folder for each React folder: `src/lib/renderers/<folder>/`. It holds the renderer module, the shader module, and the internal Svelte components that no export names. Public components stay in `src/lib/components/`. If wrong, files move. Nothing outside this plan imports them.
2. The renderer code moves out of the React `useEffect` into `create<Name>Renderer(canvas, getOptions)`, which returns `resize`, `render` and `dispose`. These are the only edits:
   - Delete the frame loop and the observers.
   - `optionsRef.current` becomes `getOptions()`.
   - The host is `canvas.parentElement`. If a component has two canvases, the renderer finds the second one in the host. This applies to the bell field and the energy orb.
   - `resize` takes the host width and height from `renderLoop`. If the renderer already has variables named `width` and `height`, the parameters get other names.
   - `render` loses the line that asks for the next frame.
   - An existing renderer module gets the same signature. This applies to the CRT, the predictive arc and the data pixel arc.
   - Pointer listeners and the reduced-motion code that React added in the effect stay in the renderer. The renderer adds them at creation and removes them in `dispose`.

   If wrong, the visual parity pairs show the difference, and the `diff` step of each task shows the edit.
3. If the canvas gives no context and React returned early, the renderer returns `NOOP_RENDERER`. Nothing draws and nothing throws. If React threw, the port throws too. This applies to the CRT. The predictive arc and the data pixel arc returned `null` in React, so they now return `NOOP_RENDERER` and get an empty `dispose`. If wrong, a browser without WebGL shows an error in place of an empty box.
4. `renderLoop` gets the option `renderOnResize`, default `true`. Seven components pass `false`: ribbon field, stream convergence, bell field, liquid form, typography vortex, energy orb, and the laser variants. Their React `resize` drew nothing, or the renderer drew inside its own `resize`. An extra frame changes the bell field embers and the pointer easing, and the random-call count that parity compares. If wrong, a resize shows the old frame until the next animation frame, about 16 ms.
5. The port accepts these differences from the React frame loops. Each task lists the ones that apply to it.
   - `renderLoop` restarts after the page is shown again. Some React loops stayed stopped until the next scroll.
   - If the page is hidden at mount, `renderLoop` still draws the first frame. The seven components that pass `renderOnResize: false` (decision 4) are the exception. They draw their first frame after the page is shown.
   - `renderLoop` reads the last intersection entry. React read the first.
   - With `NOOP_RENDERER`, the loop still runs, and each frame does nothing.
   - Under reduced motion, the laser variants draw every frame, but the image stays the same. React stopped its loop and drew once per change.

   If wrong, a later plan changes `renderLoop` once for all components.
6. An unknown variant shows the default, looked up with `Object.hasOwn`, so `toString` counts as unknown. This is the plan 3b rule. Two components change behavior:
   - The CRT threw a `TypeError` in React for a name such as `toString`. The port shows the terminal screen, with the class `crt-terminal`.
   - React `LaserCollection` drew the atmospheric blade for any name other than `matrix-field`. The port shows the default, `MatrixField`.
   - Only the collection guards the laser name. The internal `LaserVariants` keeps the React lookup `in VARIANT_INDEX`, because its code moves verbatim. Nothing outside the collection uses it.
   - A shared test mounts every public component with `toString` as its variant and mode.

   If wrong, the two lookups go back to the React behavior.
7. The typography vortex root has no `threeui-background` class, as in React. The shared test and its parity pair use the class `typography-vortex-component`. The Fragment Mono font moves into `src/lib/styles/fonts/`, with the `@font-face` rule in `src/lib/styles/fragment-mono.css`. Stage 5 lists the font license. If wrong, the font fails to load and the vortex draws with a fallback face.
8. The export `PredictiveArcCanvas` is the 8-variant collection, as in React. Its 4-variant core keeps the React name `PredictiveArcCore`, and it is internal. The React canvas function `PredictiveArcRenderer` becomes the internal `PredictiveArcBackground`, so that no file name differs from `predictiveArcRenderer.ts` only in letter case. If wrong, internal files get new names. No public name changes.
9. The collections import their variants statically. React loaded them lazily and showed an empty fallback `<div>` while the code loaded. The port has no fallback. If wrong, a collection adds its variant code to the bundle of an app that uses only one variant.
10. Parity pairs: 19 new pairs, listed in the table below. These get no pair:
    - `crt-terminal`, because it equals the `crt` pair.
    - `prism-aperture`, because the catalog has no such laser variant.
    - The Neuform variants of the collections that already have a pair from plan 3a: `flow-field`, `cloud-field`, `void-field`, `halftone-flow` and `amber-halftone`.

    The parity tool does not move the pointer, so pointer code has only unit tests. The `bell-field` pair waits 500 ms, because its first strike runs on a real timer that the frame clock does not control. No run measured whether 500 ms is enough. All pairs use the tolerance 0.02 of the earlier plans. If wrong, a pair fails, and its task records the cause.

## The 10 components

| Task | Public export | Internal components | New parity pairs |
| --- | --- | --- | --- |
| 2 | `RibbonFieldBackground`, `StreamConvergenceBackground`, `BellFieldBackground`, `PortalFieldCollection` | none | `ribbon-field`, `stream-convergence`, `bell-field`, `portal-field` |
| 3 | `LiquidFormBackground`, `CrtBackground` | none | `liquid-form`, `crt`, `crt-cinematic`, `crt-blue-screen`, `crt-nintendo` |
| 4 | `TypographyVortexCanvas` | none | `typography-vortex` |
| 5 | `GlobeCollection` | `EnergyOrb` | `energy-orb` |
| 6 | `LaserCollection` | `LaserVariants` | `matrix-field`, `matrix-field-atmospheric-blade`, `matrix-field-vanishing-array`, `matrix-field-halftone-relay` |
| 7 | `PredictiveArcCanvas` | `PredictiveArcCore`, `PredictiveArcBackground`, `DataPixelArcCanvas` | `predictive-arc`, `predictive-arc-data-pixel`, `predictive-arc-signal-particles`, `predictive-arc-override-grid` |

## Order of execution

Task 1 comes first. Tasks 2 to 6 do not depend on each other. Task 7 needs `RibbonFieldBackground` from Task 2. Task 8 comes last.

Tasks 2 to 7 each add lines at the end of these shared files:

- `src/lib/index.ts`
- `src/lib/components/canvases.svelte.test.ts`
- `src/routes/dev/canvas/effects.ts`
- `tests/parity/pairs.json`

If tasks run in parallel, the lines conflict on merge. All of them are additions, so a merge keeps both sides.

Each task runs its parity pairs in its last steps. The parity tool uses the fixed ports 5173 and 5174. If tasks run in parallel, run the parity steps one at a time after the merges.

---

### Task 1: Shared pieces for the canvas components

**Files:**
- Modify: `src/lib/attachments/renderLoop.ts`
- Modify: `src/lib/attachments/renderLoop.svelte.test.ts`
- Create: `src/lib/test-utils/contexts.ts`
- Test: `src/lib/test-utils/contexts.test.ts`
- Create: `src/routes/dev/canvas/effects.ts`, `src/routes/dev/canvas/[name]/+page.ts`, `src/routes/dev/canvas/[name]/+page.svelte`
- Test: `src/lib/components/canvases.svelte.test.ts`

The route `/dev/condensation` and its parity pair stay as they are. This task adds no parity pair.

**Interfaces:**
- Consumes: `renderLoop`, `FrameRenderer` and `RendererFactory` from `src/lib/attachments/renderLoop.ts`. `installFakeObservers`, `installFakeAnimationFrames`, `setDocumentHidden` and `FakeResizeObserver` from `src/lib/test-utils/observers.ts`. `DevStage.svelte` from `src/routes/dev/`. `CondensationBackground` from `#lib`.
- Produces, for every later task (Task 1):
  - `NOOP_RENDERER: FrameRenderer`, exported from `src/lib/attachments/renderLoop.ts`. It is frozen. Its three methods do nothing.
  - `renderLoop(create, getOptions, { renderOnResize?: boolean })`. The default `true` keeps the current behavior: each resize renders one frame. If the React `resize` of a wrapper did not render, its component passes `{ renderOnResize: false }` (plan decision 4).
  - `src/lib/test-utils/contexts.ts` exports `installRecordingContexts(): RecordingContext[]`, `type RecordingContext` and `callsTo(context: RecordingContext, name: string): unknown[][]`.
    - `type RecordingContext = { kind: string; attributes: unknown; canvas: HTMLCanvasElement; calls: { name: string; args: unknown[] }[]; sets: { name: string; value: unknown }[] }`.
    - The array holds the context objects themselves. So `contexts[0]` is the object that `getContext` returned, and `contexts[0].calls` is its call log.
    - `kind` is the name that the code asked for: `'2d'`, `'webgl'` or `'experimental-webgl'`. Any other name gives `null`.
    - If one canvas asks twice for the same kind, it gets the same context. `'webgl'` and `'experimental-webgl'` count as one kind. If it asks for another kind, it gets `null`.
    - Each method call goes to `calls`. Each property write goes to `sets`, and a later read returns the written value.
    - A property that the code did not write returns the browser default for the common 2D state, for example `globalAlpha` is `1`. `canvas` is the real canvas. `drawingBufferWidth` and `drawingBufferHeight` are the canvas size.
    - A name in upper case, such as `gl.TRIANGLES`, returns its name as a string.
    - Method results: `getShaderParameter` and `getProgramParameter` return `true`. `checkFramebufferStatus` returns `'FRAMEBUFFER_COMPLETE'`, which equals `gl.FRAMEBUFFER_COMPLETE`. `getError` returns `'NO_ERROR'`. The info logs return `''`.
    - More method results: `getUniformLocation(program, name)` returns `{ uniform: name }`. `getAttribLocation` returns `0`. `measureText(text)` returns `{ width: text.length * 8 }`.
    - `getImageData(x, y, w, h)` and `createImageData(w, h)` return `{ width, height, data }`, with a zeroed `Uint8ClampedArray` of `w * h * 4`. `createImageData(imageData)` uses the size of `imageData`.
    - Every other `create*` method returns a new object with `addColorStop` and `setTransform`. So gradients and patterns work. `getExtension(name)` returns `{ extension: name }`. `getParameter` returns `null`. Other methods return `undefined`.
    - A test calls `vi.restoreAllMocks()` in `afterEach` to put back the real `getContext`.
  - `src/routes/dev/canvas/effects.ts` exports `CANVAS_DEV_EFFECTS: Record<string, Component<any>>`, with one entry, `condensation`. Later tasks add one entry for each public component, by catalog id, and one for each internal component, by a kebab-case name.
  - The route `/dev/canvas/[name]` renders `CANVAS_DEV_EFFECTS[name]` inside `DevStage`, with the JSON in `?props=` as its props.
  - `src/lib/components/canvases.svelte.test.ts` holds `PUBLIC_CANVAS_COMPONENTS: [name: string, component: Component<any>, rootClass: string][]`, with one row, `CondensationBackground`. Later tasks add their imports and rows.
  - The shared test stubs `matchMedia` with `matches: false`. If a renderer reads reduced motion, it gets the normal motion path.

- [ ] **Step 1: Write the failing tests for `NOOP_RENDERER`**

In `src/lib/attachments/renderLoop.svelte.test.ts`, change the import of `renderLoop`.

Before:

```ts
import { renderLoop, type FrameRenderer } from './renderLoop.js';
```

After:

```ts
import { NOOP_RENDERER, renderLoop, type FrameRenderer } from './renderLoop.js';
```

Add these tests at the end of the `describe('renderLoop')` block, before its closing `});`:

```ts
	test('runs a factory that returns NOOP_RENDERER without errors', () => {
		const host = makeHost();
		let cleanup: (() => void) | undefined;

		expect(() => {
			cleanup = renderLoop(() => NOOP_RENDERER, () => ({}))(host) as () => void;
			frames.step(16);
			FakeResizeObserver.instances[0].emit();
			cleanup();
		}).not.toThrow();
		expect(cleanup).toBeTypeOf('function');
		expect(frames.pending).toBe(0);
	});

	test('NOOP_RENDERER has the three renderer methods and cannot be changed', () => {
		expect(Object.keys(NOOP_RENDERER)).toEqual(['resize', 'render', 'dispose']);
		expect(Object.isFrozen(NOOP_RENDERER)).toBe(true);
	});

	test('with renderOnResize false, a resize sizes the renderer and draws nothing', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}), { renderOnResize: false })(makeHost(300, 150));

		expect(renderer.resize).toHaveBeenCalledWith(300, 150);
		expect(renderer.render).not.toHaveBeenCalled();

		FakeResizeObserver.instances[0].emit();
		expect(renderer.resize).toHaveBeenCalledTimes(2);
		expect(renderer.render).not.toHaveBeenCalled();

		frames.step(16);
		expect(renderer.render).toHaveBeenCalledTimes(1);
		expect(renderer.render).toHaveBeenLastCalledWith(16);
	});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npx vitest run --project jsdom src/lib/attachments/renderLoop.svelte.test.ts`

Expected: `Tests  3 failed | 7 passed (10)`. The first new test fails with `TypeError: Cannot read properties of undefined (reading 'resize')`. The second fails with `TypeError: Cannot convert undefined or null to object`. The third fails because `render` was called once at mount.

- [ ] **Step 3: Add `NOOP_RENDERER` and the `renderOnResize` option**

In `src/lib/attachments/renderLoop.ts`, add the constant between the `FrameRenderer` type and the `RendererFactory` type.

Before:

```ts
export type FrameRenderer = {
	resize(width: number, height: number): void;
	render(now: number): void;
	dispose(): void;
};

export type RendererFactory<O> = (
```

After:

```ts
export type FrameRenderer = {
	resize(width: number, height: number): void;
	render(now: number): void;
	dispose(): void;
};

/**
 * A renderer that draws nothing. A factory returns it when the canvas gives no context,
 * so the component renders nothing and throws nothing, as the React wrappers did.
 */
export const NOOP_RENDERER: FrameRenderer = Object.freeze({
	resize() {},
	render() {},
	dispose() {}
});

export type RendererFactory<O> = (
```

Then give `renderLoop` a third parameter. In seven React wrappers, the wrapper `resize` drew nothing, or the renderer drew inside its own `resize`. Their renderers use `Math.random` or a time step per frame, so an extra frame changes the image and the random-call count that parity compares.

Before:

```ts
export function renderLoop<O>(
	create: RendererFactory<O>,
	getOptions: () => O
): Attachment<HTMLElement> {
```

After:

```ts
export type RenderLoopOptions = {
	/** If false, a resize only sizes the renderer, as in the React wrappers whose resize drew nothing. */
	renderOnResize?: boolean;
};

export function renderLoop<O>(
	create: RendererFactory<O>,
	getOptions: () => O,
	{ renderOnResize = true }: RenderLoopOptions = {}
): Attachment<HTMLElement> {
```

Before:

```ts
				renderer.resize(bounds.width, bounds.height);
				renderer.render(performance.now());
```

After:

```ts
				renderer.resize(bounds.width, bounds.height);
				if (renderOnResize) renderer.render(performance.now());
```

Also add one line to the JSDoc of `renderLoop`, after "Pass options as a getter: the renderer reads the current value on each frame.":

```ts
 * Each resize renders one frame, unless `renderOnResize` is false.
```

`renderLoop` does not change in any other way.

- [ ] **Step 4: Run the tests to see them pass**

Run: `npx vitest run --project jsdom src/lib/attachments/renderLoop.svelte.test.ts`

Expected: `Tests  10 passed (10)`.

- [ ] **Step 5: Write the tests for the recording contexts**

Create `src/lib/test-utils/contexts.test.ts`:

```ts
import { afterEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from './contexts.js';

// The fake stands in for a real context, so the tests use it through the DOM types.
function context2d(canvas = document.createElement('canvas')) {
	return canvas.getContext('2d') as CanvasRenderingContext2D;
}

function contextGl(canvas = document.createElement('canvas'), kind = 'webgl') {
	return canvas.getContext(kind) as WebGLRenderingContext;
}

describe('installRecordingContexts', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('gives a 2D context that records calls and property writes', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('2d', { alpha: false })!;

		context.fillStyle = '#123456';
		context.fillRect(0, 0, 10, 20);

		expect(contexts).toHaveLength(1);
		const recorded = contexts[0];
		expect(recorded.kind).toBe('2d');
		expect(recorded.attributes).toEqual({ alpha: false });
		expect(recorded.canvas).toBe(canvas);
		expect(recorded.sets).toEqual([{ name: 'fillStyle', value: '#123456' }]);
		expect(recorded.calls).toEqual([{ name: 'fillRect', args: [0, 0, 10, 20] }]);
		expect(context.fillStyle).toBe('#123456');
		expect(context.canvas).toBe(canvas);
	});

	test('returns the same context when one canvas asks twice for the same kind', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');

		expect(canvas.getContext('2d')).toBe(canvas.getContext('2d'));
		expect(contextGl(document.createElement('canvas'))).not.toBe(context2d(canvas));
		expect(contexts).toHaveLength(2);
	});

	test('returns null for another kind on the same canvas, and for kinds it does not fake', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		canvas.getContext('2d');

		expect(canvas.getContext('webgl')).toBeNull();
		expect(document.createElement('canvas').getContext('webgl2')).toBeNull();
		expect(document.createElement('canvas').getContext('toString')).toBeNull();
		expect(contexts).toHaveLength(1);
	});

	test('treats webgl and experimental-webgl as one context', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		const gl = contextGl(canvas, 'experimental-webgl');

		expect(contexts[0].kind).toBe('experimental-webgl');
		expect(canvas.getContext('webgl')).toBe(gl);
		expect(contexts).toHaveLength(1);
	});

	test.each(['webgl', 'experimental-webgl'])('answers the WebGL setup calls of a renderer on %s', (kind) => {
		installRecordingContexts();
		const gl = contextGl(document.createElement('canvas'), kind);

		const shader = gl.createShader(gl.VERTEX_SHADER)!;
		const program = gl.createProgram()!;

		expect(gl.VERTEX_SHADER).toBe('VERTEX_SHADER');
		expect(gl.TRIANGLES).toBe('TRIANGLES');
		expect(shader).not.toBe(gl.createShader(gl.FRAGMENT_SHADER));
		expect(gl.getShaderParameter(shader, gl.COMPILE_STATUS)).toBe(true);
		expect(gl.getProgramParameter(program, gl.LINK_STATUS)).toBe(true);
		expect(gl.checkFramebufferStatus(gl.FRAMEBUFFER)).toBe(gl.FRAMEBUFFER_COMPLETE);
		expect(gl.getShaderInfoLog(shader)).toBe('');
		expect(gl.getUniformLocation(program, 'u_time')).toEqual({ uniform: 'u_time' });
		expect(gl.getAttribLocation(program, 'position')).toBe(0);
	});

	test('answers the 2D calls whose results a renderer reads', () => {
		installRecordingContexts();
		const context = context2d();

		const gradient = context.createLinearGradient(0, 0, 0, 10);
		gradient.addColorStop(0, '#000');
		const image = context.getImageData(0, 0, 3, 2);
		const blank = context.createImageData(4, 1);

		expect(context.measureText('MMM').width).toBe(24);
		expect(gradient).not.toBe(context.createRadialGradient(0, 0, 0, 0, 0, 1));
		expect(image.data).toEqual(new Uint8ClampedArray(3 * 2 * 4));
		expect(blank.data).toHaveLength(4 * 1 * 4);
		expect(context.createImageData(image).data).toHaveLength(3 * 2 * 4);
	});

	test('reads a property that the code did not write as the browser default', () => {
		installRecordingContexts();
		const context = context2d();

		expect(context.globalAlpha).toBe(1);
		expect(context.globalCompositeOperation).toBe('source-over');
		expect(context.font).toBe('10px sans-serif');
	});

	test('is not thenable, so await and expect treat it as a plain object', async () => {
		const contexts = installRecordingContexts();
		const context = context2d();

		expect(await Promise.resolve(context)).toBe(context);
		expect(contexts[0]).toBe(context);
	});

	test('vi.restoreAllMocks puts back the original getContext', () => {
		const original = HTMLCanvasElement.prototype.getContext;
		installRecordingContexts();

		vi.restoreAllMocks();

		expect(HTMLCanvasElement.prototype.getContext).toBe(original);
	});
});

describe('callsTo', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('returns the argument lists of each call to one method, in order', () => {
		const contexts = installRecordingContexts();
		const gl = contextGl();

		gl.uniform1f({} as WebGLUniformLocation, 1);
		gl.viewport(0, 0, 4, 4);
		gl.uniform1f({} as WebGLUniformLocation, 2);
		const recorded: RecordingContext = contexts[0];

		expect(callsTo(recorded, 'uniform1f')).toEqual([
			[{}, 1],
			[{}, 2]
		]);
		expect(callsTo(recorded, 'drawArrays')).toEqual([]);
	});
});
```

- [ ] **Step 6: Run the tests to see them fail**

Run: `npx vitest run --project jsdom src/lib/test-utils/contexts.test.ts`

Expected: `Test Files  1 failed (1)` and `Tests  no tests`, with `Error: Failed to resolve import "./contexts.js" from "src/lib/test-utils/contexts.test.ts". Does the file exist?`

- [ ] **Step 7: Create the recording contexts**

Create `src/lib/test-utils/contexts.ts`:

```ts
import { vi } from 'vitest';

/**
 * A fake 2D or WebGL context. It records each method call in `calls` and each property
 * write in `sets`. The other fields are the values that `getContext` received.
 */
export type RecordingContext = {
	kind: string;
	attributes: unknown;
	canvas: HTMLCanvasElement;
	calls: { name: string; args: unknown[] }[];
	sets: { name: string; value: unknown }[];
};

// The context kinds that the fake supports. Both WebGL names give the same WebGL 1 context.
const KINDS: Record<string, string> = {
	'2d': '2d',
	webgl: 'webgl',
	'experimental-webgl': 'webgl'
};

// Values that a property read returns before the code writes the property.
const INITIAL_VALUES: Record<string, unknown> = {
	globalAlpha: 1,
	globalCompositeOperation: 'source-over',
	fillStyle: '#000000',
	strokeStyle: '#000000',
	lineWidth: 1,
	lineCap: 'butt',
	lineJoin: 'miter',
	miterLimit: 10,
	lineDashOffset: 0,
	font: '10px sans-serif',
	textAlign: 'start',
	textBaseline: 'alphabetic',
	direction: 'inherit',
	shadowBlur: 0,
	shadowColor: 'rgba(0, 0, 0, 0)',
	shadowOffsetX: 0,
	shadowOffsetY: 0,
	imageSmoothingEnabled: true,
	filter: 'none'
};

// Keys that a test framework or `await` reads to find out what an object is.
// The fake must not answer them with a method.
const NOT_METHODS = new Set(['then', 'toJSON', 'asymmetricMatch', '$$typeof', 'nodeType', 'constructor']);

const WEBGL_CONSTANT = /^[A-Z][A-Z0-9_]*$/;

function pixels(width: number, height: number) {
	return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

/** The value that a method of the fake returns. Each value keeps a renderer on its normal path. */
function answer(record: RecordingContext, name: string, args: unknown[]): unknown {
	switch (name) {
		case 'getShaderParameter':
		case 'getProgramParameter':
			return true;
		case 'checkFramebufferStatus':
			return 'FRAMEBUFFER_COMPLETE';
		case 'getError':
			return 'NO_ERROR';
		case 'getShaderInfoLog':
		case 'getProgramInfoLog':
			return '';
		case 'getUniformLocation':
			return { uniform: args[1] };
		case 'getAttribLocation':
			return 0;
		case 'getContextAttributes':
			return record.attributes ?? {};
		case 'isContextLost':
			return false;
		case 'getSupportedExtensions':
		case 'getLineDash':
			return [];
		case 'getExtension':
			return { extension: args[0] };
		case 'getParameter':
			return null;
		case 'measureText':
			return { width: String(args[0]).length * 8 };
		case 'getImageData':
			return pixels(Number(args[2]), Number(args[3]));
		case 'createImageData': {
			const [first, second] = args;
			if (typeof first === 'object' && first !== null) {
				const source = first as { width: number; height: number };
				return pixels(source.width, source.height);
			}
			return pixels(Number(first), Number(second));
		}
	}
	if (name.startsWith('create')) {
		// Gradients and patterns: the code calls addColorStop or setTransform on them.
		const stops: [offset: number, color: string][] = [];
		return {
			created: name,
			args,
			stops,
			addColorStop(offset: number, color: string) {
				stops.push([offset, color]);
			},
			setTransform() {}
		};
	}
	return undefined;
}

function createRecordingContext(
	canvas: HTMLCanvasElement,
	kind: string,
	attributes: unknown
): RecordingContext {
	const record: RecordingContext = { kind, attributes, canvas, calls: [], sets: [] };
	const values = new Map<string, unknown>();
	const methods = new Map<string, (...args: unknown[]) => unknown>();

	return new Proxy(record, {
		get(target, key) {
			if (typeof key === 'symbol' || NOT_METHODS.has(key)) return undefined;
			if (Object.hasOwn(target, key)) return target[key as keyof RecordingContext];
			if (values.has(key)) return values.get(key);
			if (Object.hasOwn(INITIAL_VALUES, key)) return INITIAL_VALUES[key];
			if (key === 'drawingBufferWidth') return canvas.width;
			if (key === 'drawingBufferHeight') return canvas.height;
			if (WEBGL_CONSTANT.test(key)) return key;
			let method = methods.get(key);
			if (!method) {
				method = (...args: unknown[]) => {
					target.calls.push({ name: key, args });
					return answer(target, key, args);
				};
				methods.set(key, method);
			}
			return method;
		},
		set(target, key, value) {
			if (typeof key === 'symbol') return false;
			target.sets.push({ name: key, value });
			values.set(key, value);
			return true;
		}
	});
}

/**
 * Replaces `HTMLCanvasElement.prototype.getContext` with a spy that returns recording contexts
 * for '2d', 'webgl' and 'experimental-webgl'. `kind` is the name that the code asked for.
 * As in a browser, a second call with the same kind on one canvas returns the same context,
 * and a call with another kind returns null. Other kinds, such as 'webgl2', return null.
 * Returns the array that each new context is pushed to. Undo it with `vi.restoreAllMocks()`.
 */
export function installRecordingContexts(): RecordingContext[] {
	const contexts: RecordingContext[] = [];
	const byCanvas = new WeakMap<HTMLCanvasElement, RecordingContext>();

	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
		this: HTMLCanvasElement,
		contextId: string,
		attributes?: unknown
	) {
		const kind = Object.hasOwn(KINDS, contextId) ? KINDS[contextId] : undefined;
		const existing = byCanvas.get(this);
		if (existing) return (KINDS[existing.kind] === kind ? existing : null) as unknown as RenderingContext;
		if (!kind) return null;
		const context = createRecordingContext(this, contextId, attributes);
		byCanvas.set(this, context);
		contexts.push(context);
		return context as unknown as RenderingContext;
	});

	return contexts;
}

/** The argument lists of every call to `name` on `context`, in call order. */
export function callsTo(context: RecordingContext, name: string): unknown[][] {
	return context.calls.filter((call) => call.name === name).map((call) => call.args);
}
```

The package does not ship this file. `package.json` has `"!dist/test-utils"` in `files`.

- [ ] **Step 8: Run the tests to see them pass**

Run: `npx vitest run --project jsdom src/lib/test-utils/contexts.test.ts`

Expected: `Tests  11 passed (11)`.

- [ ] **Step 9: Create the shared component test**

Create `src/lib/components/canvases.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import CondensationBackground from './CondensationBackground.svelte';

// Every public canvas and raw WebGL component, with the class that its root <div> has with no
// props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_CANVAS_COMPONENTS: [name: string, component: Component<any>, rootClass: string][] = [
	['CondensationBackground', CondensationBackground, 'condensation']
];

describe('public canvas components', () => {
	let contexts: RecordingContext[];
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// Some renderers read reduced motion. jsdom has no matchMedia.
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
		// restoreAllMocks puts back getContext. unstubAllGlobals puts back the observers,
		// the animation frames and matchMedia. Neither one does the work of the other.
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(PUBLIC_CANVAS_COMPONENTS)(
		'%s mounts with no props, renders frames, and unmounts',
		(_name, Effect, rootClass) => {
			const component = mount(Effect, { target: document.body, props: {} });
			// mount() does not run attachments. flushSync() runs them.
			flushSync();
			frames.step(16);
			frames.step(32);

			const root = document.body.querySelector(':scope > div');
			expect(root).not.toBeNull();
			expect(root!.classList.contains(rootClass)).toBe(true);
			expect(root!.querySelector('canvas, iframe')).not.toBeNull();
			// A canvas component asked for a context. An iframe variant asks for none.
			if (root!.querySelector('canvas')) expect(contexts.length).toBeGreaterThan(0);
			expect(() => unmount(component)).not.toThrow();
		}
	);

	// Plan decision 6: an unknown name, even an Object.prototype member, shows the default.
	// Each row's rootClass is the class of its default variant, so the same check applies.
	test.each(PUBLIC_CANVAS_COMPONENTS)(
		'%s shows its default for toString as variant and mode',
		(_name, Effect, rootClass) => {
			const props = { variant: 'toString', mode: 'toString' };
			const component = mount(Effect, { target: document.body, props });
			flushSync();
			frames.step(16);

			const root = document.body.querySelector(':scope > div');
			expect(root).not.toBeNull();
			expect(root!.classList.contains(rootClass)).toBe(true);
			expect(root!.querySelector('canvas, iframe')).not.toBeNull();
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
```

The test checks only `rootClass`. Some roots of plan 3c have no `threeui-background` class, for example the typography vortex root.

- [ ] **Step 10: Run the shared test**

Run: `npx vitest run --project jsdom src/lib/components/canvases.svelte.test.ts`

Expected: `Tests  2 passed (2)`, for `CondensationBackground`. The real condensation renderer runs on the fake. Without `installRecordingContexts`, this test fails with `Error: Condensation requires Canvas 2D`.

- [ ] **Step 11: Create the test route**

Create `src/routes/dev/canvas/effects.ts`:

```ts
import type { Component } from 'svelte';
import { CondensationBackground } from '#lib';

/**
 * Every canvas and raw WebGL component of stage 3c, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CANVAS_DEV_EFFECTS: Record<string, Component<any>> = {
	condensation: CondensationBackground
};
```

Create `src/routes/dev/canvas/[name]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';
import { CANVAS_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(CANVAS_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(CANVAS_DEV_EFFECTS, params.name)) {
		error(404, `Unknown canvas component: ${params.name}`);
	}
	return { name: params.name };
};
```

Create `src/routes/dev/canvas/[name]/+page.svelte`:

```svelte
<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { CANVAS_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Effect = $derived(CANVAS_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
```

Run: `npx @sveltejs/mcp svelte-autofixer "src/routes/dev/canvas/[name]/+page.svelte" --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 12: Run all checks**

Run: `npm test`

Expected: `Test Files  34 passed (34)` and `Tests  587 passed (587)`. This task adds 16 tests: 3 in `renderLoop`, 11 in `contexts`, and 2 in `canvases`.

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

Run: `npm run build`

Expected: the build passes and `publint` prints `All good!`. Both `build/dev/canvas/condensation.html` and `build/dev/condensation.html` exist.

- [ ] **Step 13: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the no-op renderer, recording canvas contexts, and the canvas test route

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

---

### Task 2: Ribbon field, stream convergence, bell field, and the portal field collection

This task ports three raw WebGL backgrounds and the collection that shows two of them. The three backgrounds keep their WebGL code inside a React `useEffect`. So each one gets a renderer module, as `condensation` has.

| Export | React source | Catalog id | Root class |
| --- | --- | --- | --- |
| `RibbonFieldBackground` | `ribbon-field/RibbonFieldBackground.tsx:8` | `ribbon-field` | `ribbon-field` |
| `StreamConvergenceBackground` | `stream-convergence/StreamConvergenceBackground.tsx:8` | `stream-convergence` | `stream-convergence` |
| `BellFieldBackground` | `bell-field/BellFieldBackground.tsx:9` | `bell-field` | `bell-field` |
| `PortalFieldCollection` | `portal-field/PortalFieldCollection.tsx:64` | `portal-field` | the root of the shown variant |

Read these rulings before you start.

1. Moved code. The React lines of each `useEffect` body move into a factory. Only the edits in Step 9 change them. The Step 9 script lists every edit as an exact before and after. A `diff` then proves that nothing else changed.
2. Two canvases. The root of `BellFieldBackground` holds two canvases. `renderLoop` calls `host.querySelector('canvas')`, which finds the first one. The first canvas is the WebGL canvas, as in React (`modeRef`). The renderer reads the second canvas, for the embers, with `host.querySelectorAll("canvas")[1]`.
3. Shadowed names. The React bell field resize code writes to outer variables that are named `width` and `height`. So its `resize` parameters are `boundsWidth` and `boundsHeight`. The ribbon field and the stream convergence use `width` and `height`.
4. Unused host. After the edits, the stream convergence reads `host` nowhere. So Step 9 drops its `host` line.
5. Options types. React typed each option as optional. The renderer always gets the defaults merged with the props. So each `<Name>Options` type makes every field mandatory. `Partial<...>` in the component props keeps the props optional.
6. Missing context. If `getContext` or `createProgram` returns `null`, React returned early and drew nothing. The factory returns `NOOP_RENDERER` in the same cases.
7. Collection. React rendered a `<div class="threeui-background portal-field">` while a lazy variant loaded. The port imports every variant at once, so it has no fallback. An unknown variant shows the portal field, as React did. The lookup uses `Object.hasOwn`.
8. Catalog defaults. The catalog control defaults of the three backgrounds equal their component defaults. So their parity pairs have no `props`.
9. `community.css` has no rule for `.ribbon-field`, `.stream-convergence` or `.bell-field`. So the components have no `<style>` block.
10. The shader modules move with `git mv`. The React wrappers in `legacy/` then import files that no longer exist. Nothing builds `legacy/`, so leave them.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/ribbon-field/ribbonFieldShaders.ts` to `src/lib/renderers/ribbon-field/ribbonFieldShaders.ts`
  - `legacy/src/shaders/stream-convergence/streamConvergenceShaders.ts` to `src/lib/renderers/stream-convergence/streamConvergenceShaders.ts`
  - `legacy/src/shaders/bell-field/bellFieldShaders.ts` to `src/lib/renderers/bell-field/bellFieldShaders.ts`
- Create: `src/lib/renderers/ribbon-field/ribbonFieldRenderer.ts`, `src/lib/renderers/stream-convergence/streamConvergenceRenderer.ts`, `src/lib/renderers/bell-field/bellFieldRenderer.ts`, `src/lib/renderers/portal-field/collection.ts`
- Create: `src/lib/components/RibbonFieldBackground.svelte`, `src/lib/components/StreamConvergenceBackground.svelte`, `src/lib/components/BellFieldBackground.svelte`, `src/lib/components/PortalFieldCollection.svelte`
- Modify: `src/lib/index.ts`, `src/routes/dev/canvas/effects.ts`, `src/lib/components/canvases.svelte.test.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/ribbon-field/ribbonFieldRenderer.test.ts`, `src/lib/renderers/stream-convergence/streamConvergenceRenderer.test.ts`, `src/lib/renderers/bell-field/bellFieldRenderer.test.ts`, `src/lib/components/webgl-fields.svelte.test.ts`

**Interfaces:**
- Consumes: `renderLoop` takes a third argument from Task 1: the ribbon field, stream convergence and bell field components pass `{ renderOnResize: false }` (plan decision 4).
  - From `src/lib/attachments/renderLoop.ts`: `renderLoop`, `FrameRenderer` and, from Task 1, `NOOP_RENDERER`.
  - From `src/lib/attachments/splitProps.ts`: `splitProps`.
  - From Task 1, `src/lib/test-utils/contexts.ts`: `installRecordingContexts`, `callsTo` and `RecordingContext`.
  - From `src/lib/test-utils/observers.ts`: `installFakeObservers`, `installFakeAnimationFrames` and `setDocumentHidden`.
  - From Task 1: `CANVAS_DEV_EFFECTS` in `src/routes/dev/canvas/effects.ts`, `PUBLIC_CANVAS_COMPONENTS` in `src/lib/components/canvases.svelte.test.ts`, and the route `/dev/canvas/[name]`.
  - From stages 3a and 3b: `PortalField` (`src/lib/neuform/effects/PortalField.svelte`), `FlowField`, `CloudField`, `batch.EFFECTS` and `isolated.EFFECTS`.
- Produces:
  - From `src/lib/renderers/ribbon-field/ribbonFieldRenderer.ts`: `RIBBON_FIELD_DEFAULTS`, the type `RibbonFieldOptions` and `createRibbonFieldRenderer`. Task 7 imports the first two by these names.
  - The same three names with the prefix `STREAM_CONVERGENCE` or `BELL_FIELD` from the other two renderer modules.
  - From `src/lib/renderers/portal-field/collection.ts`: the types `PortalFieldVariant` and `PortalFieldCollectionProps`.
  - The four public components. Task 7 imports `src/lib/components/RibbonFieldBackground.svelte`.
  - Four lines and four types at the end of `src/lib/index.ts`. Four entries in `CANVAS_DEV_EFFECTS`. Four rows in `PUBLIC_CANVAS_COMPONENTS`. Four parity pairs.

- [ ] **Step 1: Check the start state**

Run:

```bash
git rev-parse --abbrev-ref HEAD
grep -n "NOOP_RENDERER" src/lib/attachments/renderLoop.ts
ls src/lib/test-utils/contexts.ts src/routes/dev/canvas/effects.ts src/lib/components/canvases.svelte.test.ts
git diff --quiet 5f054aa -- legacy/src/shaders/ribbon-field legacy/src/shaders/stream-convergence legacy/src/shaders/bell-field legacy/src/shaders/portal-field && echo unchanged
```

Expected output: `port/stage-3c`, a line that exports `NOOP_RENDERER`, the two paths of the first `ls` and the third, then `unchanged`. If a path is missing, Task 1 did not finish. Stop and run Task 1 first. If the last line is missing, a React file changed after commit `5f054aa`. Stop and find the new line numbers.

- [ ] **Step 2: Move the shader modules**

Run:

```bash
mkdir -p src/lib/renderers/ribbon-field src/lib/renderers/stream-convergence src/lib/renderers/bell-field src/lib/renderers/portal-field
git mv legacy/src/shaders/ribbon-field/ribbonFieldShaders.ts src/lib/renderers/ribbon-field/ribbonFieldShaders.ts
git mv legacy/src/shaders/stream-convergence/streamConvergenceShaders.ts src/lib/renderers/stream-convergence/streamConvergenceShaders.ts
git mv legacy/src/shaders/bell-field/bellFieldShaders.ts src/lib/renderers/bell-field/bellFieldShaders.ts
git status --short | grep -c '^R'
```

Expected output: `3`.

- [ ] **Step 3: Write the failing ribbon field renderer test**

Create `src/lib/renderers/ribbon-field/ribbonFieldRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	RIBBON_FIELD_DEFAULTS,
	createRibbonFieldRenderer,
	type RibbonFieldOptions
} from './ribbonFieldRenderer.js';

let contexts: RecordingContext[];
let now = 0;

beforeEach(() => {
	contexts = installRecordingContexts();
	now = 1000;
	vi.spyOn(performance, 'now').mockImplementation(() => now);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<RibbonFieldOptions> = {}) {
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
	// jsdom has no layout. The pointer handler reads this box.
	host.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
	let options: RibbonFieldOptions = { ...RIBBON_FIELD_DEFAULTS, ...overrides };
	const renderer = createRibbonFieldRenderer(canvas, () => options);
	return {
		host,
		canvas,
		renderer,
		gl: contexts[0],
		setOptions(next: Partial<RibbonFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

// The last value that the renderer wrote to a uniform, by uniform name.
function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createRibbonFieldRenderer', () => {
	test('asks for a transparent WebGL context without antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ alpha: true, antialias: false, premultipliedAlpha: false });
	});

	test('draws one full-screen quad of two triangles', () => {
		const { gl, renderer } = setup();

		renderer.render(now);

		const [, data] = callsTo(gl, 'bufferData')[0] as [string, Float32Array];
		expect(Array.from(data)).toEqual([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLES', 0, 6]]);
	});

	test('sizes the canvas from the box and the pixel ratio, with the ratio capped at 2', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, gl, renderer } = setup();

		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		expect(lastUniform(gl, 'uniform2f', 'resolution')).toEqual([400, 200]);
	});

	test('rounds the canvas size down, and never makes it smaller than one pixel', () => {
		vi.stubGlobal('devicePixelRatio', 1.5);
		const { canvas, renderer } = setup();

		renderer.resize(101, 51);
		expect([canvas.width, canvas.height]).toEqual([151, 76]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the start of the renderer and the speed option', () => {
		const { gl, renderer, setOptions } = setup({ speed: 2 });

		renderer.render(3000);
		expect(lastUniform(gl, 'uniform1f', 'time')).toEqual([4]);

		// The renderer reads the options again on every frame.
		setOptions({ speed: 0.5 });
		renderer.render(3000);
		expect(lastUniform(gl, 'uniform1f', 'time')).toEqual([1]);
	});

	test('starts the pointer at its resting place', () => {
		const { gl, renderer } = setup();

		renderer.render(now);

		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);
	});

	test('moves the pointer toward the target, one smoothing step each frame', () => {
		const { gl, host, renderer } = setup({ smoothing: 0.5 });

		// Box: left 10, top 20, 200 by 100. The point is at 0.5 and 0.5 of the box, y from the bottom.
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);

		const [x, y] = lastUniform(gl, 'uniform2f', 'pointer') as [number, number];
		expect(x).toBeCloseTo(0.72 + (0.5 - 0.72) * 0.5, 10);
		expect(y).toBeCloseTo(0.42 + (0.5 - 0.42) * 0.5, 10);
	});

	test('reads the pointer amount and the smoothing from the current options', () => {
		const { gl, host, renderer, setOptions } = setup({ smoothing: 1 });

		setOptions({ pointerAmount: 0 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);

		setOptions({ pointerAmount: 2 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		const [x, y] = lastUniform(gl, 'uniform2f', 'pointer') as [number, number];
		expect(x).toBeCloseTo(0.72 + (0.5 - 0.72) * 2, 10);
		expect(y).toBeCloseTo(0.42 + (0.5 - 0.42) * 2, 10);
	});

	test('listens for pointer moves with the passive option', () => {
		const add = vi.spyOn(HTMLDivElement.prototype, 'addEventListener');

		setup();

		expect(add).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: true });
	});

	test('dispose deletes the GL objects and removes the pointer listener', () => {
		const { gl, host, renderer } = setup({ smoothing: 1 });
		const remove = vi.spyOn(host, 'removeEventListener');

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);
	});

	test('returns the no-op renderer when the browser gives no WebGL context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		expect(createRibbonFieldRenderer(canvas, () => ({ ...RIBBON_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/ribbon-field`

Expected: the file fails with `Failed to resolve import "./ribbonFieldRenderer.js"`.

- [ ] **Step 4: Write the ribbon field renderer module**

Create `src/lib/renderers/ribbon-field/ribbonFieldRenderer.ts`. It comes from `RibbonFieldBackground.tsx` lines 4 to 6 and 11 to 19. The long lines are the React lines. Do not format them.

```ts
import { NOOP_RENDERER, type FrameRenderer } from '../../attachments/renderLoop.js';
import { RIBBON_FIELD_FRAGMENT_SHADER, RIBBON_FIELD_VERTEX_SHADER } from './ribbonFieldShaders.js';

// RibbonFieldBackground.tsx:4, without `className`. Each option is required, because `getOptions()` returns the defaults merged with the props.
export type RibbonFieldOptions = { speed: number; pointerAmount: number; smoothing: number; brightness: number; opacity: number; hue: number; saturation: number };
// RibbonFieldBackground.tsx:5
export const RIBBON_FIELD_DEFAULTS = { speed: 1, pointerAmount: 1, smoothing: 0.035, brightness: 1, opacity: 1, hue: 0, saturation: 1 } as const;
// RibbonFieldBackground.tsx:6
function compile(gl: WebGLRenderingContext, type: number, source: string) { const shader = gl.createShader(type); if (!shader) throw new Error("Unable to create Axiom shader"); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Axiom shader compilation failed"); return shader; }

// RibbonFieldBackground.tsx:11-19, the body of the `useEffect`, with the edits of the plan.
export function createRibbonFieldRenderer(canvas: HTMLCanvasElement, getOptions: () => RibbonFieldOptions): FrameRenderer {
    const host = canvas.parentElement as HTMLElement; const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false }); if (!gl) return NOOP_RENDERER;
    const vertex = compile(gl, gl.VERTEX_SHADER, RIBBON_FIELD_VERTEX_SHADER), fragment = compile(gl, gl.FRAGMENT_SHADER, RIBBON_FIELD_FRAGMENT_SHADER), program = gl.createProgram(); if (!program) return NOOP_RENDERER; gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Axiom program link failed"); gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW); const position = gl.getAttribLocation(program, "position"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution"), time = gl.getUniformLocation(program, "time"), pointerUniform = gl.getUniformLocation(program, "pointer"); let mouseX = 0.72, mouseY = 0.42, targetX = 0.72, targetY = 0.42; const startedAt = performance.now();
    const pointer = (event: PointerEvent) => { const options = getOptions(); const bounds = host.getBoundingClientRect(); targetX = 0.72 + (((event.clientX - bounds.left) / Math.max(bounds.width, 1)) - 0.72) * options.pointerAmount; targetY = 0.42 + ((1 - (event.clientY - bounds.top) / Math.max(bounds.height, 1)) - 0.42) * options.pointerAmount; };
    const resize = (width: number, height: number) => { const ratio = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.floor(width * ratio)); canvas.height = Math.max(1, Math.floor(height * ratio)); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(resolution, canvas.width, canvas.height); };
    const render = (now: number) => { const options = getOptions(); mouseX += (targetX - mouseX) * options.smoothing; mouseY += (targetY - mouseY) * options.smoothing; gl.uniform1f(time, (now - startedAt) * 0.001 * options.speed); gl.uniform2f(pointerUniform, mouseX, mouseY); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    host.addEventListener("pointermove", pointer, { passive: true });
    const dispose = () => { host.removeEventListener("pointermove", pointer); gl.deleteBuffer(buffer); gl.deleteShader(vertex); gl.deleteShader(fragment); gl.deleteProgram(program); };
    return { resize, render, dispose };
}
```

Run: `npx vitest run --project jsdom src/lib/renderers/ribbon-field`

Expected: `Tests  11 passed (11)`.

- [ ] **Step 5: Write the failing stream convergence renderer test**

Create `src/lib/renderers/stream-convergence/streamConvergenceRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { STREAM_CONVERGENCE_FRAGMENT_SHADER } from './streamConvergenceShaders.js';
import {
	STREAM_CONVERGENCE_DEFAULTS,
	createStreamConvergenceRenderer,
	type StreamConvergenceOptions
} from './streamConvergenceRenderer.js';

let contexts: RecordingContext[];

beforeEach(() => {
	contexts = installRecordingContexts();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<StreamConvergenceOptions> = {}) {
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
	let options: StreamConvergenceOptions = { ...STREAM_CONVERGENCE_DEFAULTS, ...overrides };
	const renderer = createStreamConvergenceRenderer(canvas, () => options);
	return {
		canvas,
		renderer,
		gl: contexts[0],
		setOptions(next: Partial<StreamConvergenceOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createStreamConvergenceRenderer', () => {
	test('asks for a transparent WebGL context without antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ alpha: true, antialias: false });
	});

	test('puts a precision line in front of the fragment shader', () => {
		const { gl } = setup();

		const sources = callsTo(gl, 'shaderSource').map(([, source]) => source);
		expect(sources).toHaveLength(2);
		expect(sources[1]).toBe(`precision highp float;\n${STREAM_CONVERGENCE_FRAGMENT_SHADER}`);
	});

	test('sizes the canvas from the box, with the pixel ratio capped at 2 and the size rounded', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, gl, renderer } = setup();

		renderer.resize(200, 100);
		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		expect(lastUniform(gl, 'uniform2f', 'u_resolution')).toEqual([400, 200]);

		vi.stubGlobal('devicePixelRatio', 1.5);
		renderer.resize(101, 51);
		// Math.round(151.5) is 152. The ribbon field rounds down instead.
		expect([canvas.width, canvas.height]).toEqual([152, 77]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time and fidelity uniforms from the current options', () => {
		const { gl, renderer, setOptions } = setup({ speed: 2, fidelity: 0.25 });

		renderer.render(1000);
		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([0.6]);
		expect(lastUniform(gl, 'uniform1f', 'u_interactive_fidelity')).toEqual([0.25]);

		setOptions({ speed: 1, fidelity: 1 });
		renderer.render(1000);
		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([0.3]);
		expect(lastUniform(gl, 'uniform1f', 'u_interactive_fidelity')).toEqual([1]);
		expect(callsTo(gl, 'drawArrays')).toEqual([
			['TRIANGLES', 0, 6],
			['TRIANGLES', 0, 6]
		]);
	});

	test('dispose deletes the GL objects', () => {
		const { gl, renderer } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
	});

	test('returns the no-op renderer when the browser gives no WebGL context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const canvas = document.createElement('canvas');

		expect(createStreamConvergenceRenderer(canvas, () => ({ ...STREAM_CONVERGENCE_DEFAULTS }))).toBe(NOOP_RENDERER);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/stream-convergence`

Expected: the file fails with `Failed to resolve import "./streamConvergenceRenderer.js"`.

- [ ] **Step 6: Write the stream convergence renderer module**

Create `src/lib/renderers/stream-convergence/streamConvergenceRenderer.ts`. It comes from `StreamConvergenceBackground.tsx` lines 4 to 6 and 11 to 19. The module has no `host` line, because nothing reads it. The long lines are the React lines. Do not format them.

```ts
import { NOOP_RENDERER, type FrameRenderer } from '../../attachments/renderLoop.js';
import { STREAM_CONVERGENCE_FRAGMENT_SHADER, STREAM_CONVERGENCE_VERTEX_SHADER } from './streamConvergenceShaders.js';

// StreamConvergenceBackground.tsx:4, without `className`. Each option is required, because `getOptions()` returns the defaults merged with the props.
export type StreamConvergenceOptions = { speed: number; fidelity: number; scale: number; brightness: number; opacity: number; hue: number; saturation: number };
// StreamConvergenceBackground.tsx:5
export const STREAM_CONVERGENCE_DEFAULTS = { speed: 1, fidelity: 0.5, scale: 1, brightness: 1, opacity: 1, hue: 0, saturation: 1 } as const;
// StreamConvergenceBackground.tsx:6
function compile(gl: WebGLRenderingContext, type: number, source: string) { const shader = gl.createShader(type); if (!shader) throw new Error("Unable to create Stream Convergence shader"); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Stream Convergence shader compilation failed"); return shader; }

// StreamConvergenceBackground.tsx:11-19, the body of the `useEffect`, with the edits of the plan.
export function createStreamConvergenceRenderer(canvas: HTMLCanvasElement, getOptions: () => StreamConvergenceOptions): FrameRenderer {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false }); if (!gl) return NOOP_RENDERER;
    const vertex = compile(gl, gl.VERTEX_SHADER, STREAM_CONVERGENCE_VERTEX_SHADER), fragment = compile(gl, gl.FRAGMENT_SHADER, `precision highp float;\n${STREAM_CONVERGENCE_FRAGMENT_SHADER}`), program = gl.createProgram(); if (!program) return NOOP_RENDERER;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Stream Convergence program link failed"); gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW); const position = gl.getAttribLocation(program, "position"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(program, "u_time"), uResolution = gl.getUniformLocation(program, "u_resolution"), uFidelity = gl.getUniformLocation(program, "u_interactive_fidelity");
    const resize = (width: number, height: number) => { const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr)); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uResolution, canvas.width, canvas.height); };
    const render = (now: number) => { const options = getOptions(); gl.uniform1f(uTime, now * 0.0003 * options.speed); gl.uniform1f(uFidelity, options.fidelity); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    const dispose = () => { gl.deleteBuffer(buffer); gl.deleteShader(vertex); gl.deleteShader(fragment); gl.deleteProgram(program); };
    return { resize, render, dispose };
}
```

Run: `npx vitest run --project jsdom src/lib/renderers/stream-convergence`

Expected: `Tests  6 passed (6)`.

- [ ] **Step 7: Write the failing bell field renderer test**

Create `src/lib/renderers/bell-field/bellFieldRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { BELL_FIELD_DEFAULTS, createBellFieldRenderer, type BellFieldOptions } from './bellFieldRenderer.js';

let contexts: RecordingContext[];
let now = 0;

beforeEach(() => {
	contexts = installRecordingContexts();
	now = 1000;
	vi.spyOn(performance, 'now').mockImplementation(() => now);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<BellFieldOptions> = {}) {
	const host = document.createElement('div');
	// The first canvas holds WebGL. The second holds the embers. This is the markup of the component.
	const canvas = document.createElement('canvas');
	const emberCanvas = document.createElement('canvas');
	host.append(canvas, emberCanvas);
	document.body.append(host);
	host.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
	let options: BellFieldOptions = { ...BELL_FIELD_DEFAULTS, ...overrides };
	const renderer = createBellFieldRenderer(canvas, () => options);
	return {
		host,
		canvas,
		emberCanvas,
		renderer,
		gl: contexts[0],
		embers: contexts[1],
		setOptions(next: Partial<BellFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createBellFieldRenderer', () => {
	test('draws the field with WebGL on the first canvas and the embers with 2D on the second', () => {
		const { canvas, emberCanvas, gl, embers } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.canvas).toBe(canvas);
		expect(embers.kind).toBe('2d');
		expect(embers.canvas).toBe(emberCanvas);
	});

	test('returns the no-op renderer when the host has no second canvas', () => {
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		expect(createBellFieldRenderer(canvas, () => ({ ...BELL_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});

	test('returns the no-op renderer when the browser gives no context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas, document.createElement('canvas'));

		expect(createBellFieldRenderer(canvas, () => ({ ...BELL_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});

	test('sizes both canvases and scales the ember context by the capped pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, emberCanvas, gl, embers, renderer } = setup();

		renderer.resize(200.4, 100.4);

		expect([canvas.width, canvas.height]).toEqual([401, 201]);
		expect([emberCanvas.width, emberCanvas.height]).toEqual([401, 201]);
		expect(callsTo(embers, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 401, 201]);
		expect(lastUniform(gl, 'uniform2f', 'u_resolution')).toEqual([401, 201]);
	});

	test('never makes a canvas smaller than one pixel', () => {
		const { canvas, renderer } = setup();

		renderer.resize(0, 0);

		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the start of the renderer and the speed option', () => {
		const { gl, renderer } = setup({ speed: 2 });

		renderer.resize(200, 100);
		renderer.render(3000);

		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([4]);
	});

	test('starts the mouse in the middle of the box, in device pixels', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { gl, renderer } = setup();

		renderer.resize(200, 100);
		renderer.render(now);

		expect(lastUniform(gl, 'uniform2f', 'u_mouse')).toEqual([200, 100]);
	});

	test('moves the mouse 4 percent toward the target, and reads the pointer amount from the options', () => {
		const { gl, host, renderer, setOptions } = setup();
		renderer.resize(200, 100);

		// The box starts at 10 and 20. The point is 50 left of the middle, and level with it.
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 60, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'u_mouse')).toEqual([98, 50]);

		setOptions({ pointerAmount: 2 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 60, clientY: 70 }));
		renderer.render(now);
		// The target is now 0. The mouse moves 4 percent of 98 toward it.
		const [x, y] = lastUniform(gl, 'uniform2f', 'u_mouse') as [number, number];
		expect(x).toBeCloseTo(98 + (0 - 98) * 0.04, 10);
		expect(y).toBe(50);
	});

	test('a strike rings from 0 to 1 over the strike duration, and a strike that never happened gives 1', () => {
		const { gl, host, renderer, setOptions } = setup({ strikeDuration: 2000 });
		renderer.resize(200, 100);

		renderer.render(now);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([1]);

		now = 5000;
		host.dispatchEvent(new PointerEvent('pointerdown'));
		renderer.render(6000);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		setOptions({ strikeDuration: 500 });
		renderer.render(6000);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([1]);
	});

	test('strikes by itself after 1.7 s, then every 8.2 s, and dispose stops the timers', () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
		const { gl, renderer } = setup({ strikeDuration: 2000 });
		renderer.resize(200, 100);
		expect(vi.getTimerCount()).toBe(2);

		now = 1700;
		vi.advanceTimersByTime(1700);
		renderer.render(2700);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		now = 8200;
		vi.advanceTimersByTime(6500);
		renderer.render(9200);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		renderer.dispose();
		expect(vi.getTimerCount()).toBe(0);
	});

	test('draws one ember arc for each ember in the amount, up to 58', () => {
		const { embers, renderer, setOptions } = setup({ emberAmount: 0.5 });
		renderer.resize(200, 100);

		renderer.render(now);
		expect(callsTo(embers, 'clearRect').at(-1)).toEqual([0, 0, 200, 100]);
		expect(callsTo(embers, 'arc')).toHaveLength(29);

		setOptions({ emberAmount: 0 });
		renderer.render(now);
		expect(callsTo(embers, 'arc')).toHaveLength(29);

		setOptions({ emberAmount: 3 });
		renderer.render(now);
		expect(callsTo(embers, 'arc')).toHaveLength(29 + 58);
	});

	test('moves each ember up by its speed times the speed option, and colors cold and hot embers apart', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.1);
		const { embers, renderer, setOptions } = setup({ emberAmount: 1 / 58 });
		random.mockRestore();
		renderer.resize(200, 100);

		renderer.render(now);
		// The ember starts at 0.1 of the box, which is (20, 10). Its rise is 0.10 + 0.1 * 0.26 = 0.126.
		const [x, y, radius] = callsTo(embers, 'arc')[0] as [number, number, number];
		expect(y).toBeCloseTo(10 - 0.126, 10);
		expect(radius).toBeCloseTo(0.4 + 0.1 * 1.4, 10);
		expect(x).toBeGreaterThan(19);
		expect(x).toBeLessThan(21);
		const fill = embers.sets.filter((set) => set.name === 'fillStyle').at(-1)!.value as string;
		expect(fill.startsWith('rgba(231, 193, 101, ')).toBe(true);

		setOptions({ speed: 2 });
		renderer.render(now);
		expect((callsTo(embers, 'arc')[1] as number[])[1]).toBeCloseTo(10 - 0.126 - 0.252, 10);
	});

	test('colors the cold embers green', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
		const { embers, renderer } = setup({ emberAmount: 1 / 58 });
		random.mockRestore();
		renderer.resize(200, 100);

		renderer.render(now);

		const fill = embers.sets.filter((set) => set.name === 'fillStyle').at(-1)!.value as string;
		expect(fill.startsWith('rgba(143, 203, 185, ')).toBe(true);
	});

	test('dispose deletes the GL objects and removes both pointer listeners', () => {
		const { gl, host, renderer } = setup();
		renderer.resize(200, 100);
		const remove = vi.spyOn(host, 'removeEventListener');

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		expect(remove).toHaveBeenCalledWith('pointerdown', expect.any(Function));
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/bell-field`

Expected: the file fails with `Failed to resolve import "./bellFieldRenderer.js"`.

- [ ] **Step 8: Write the bell field renderer module**

Create `src/lib/renderers/bell-field/bellFieldRenderer.ts`. It comes from `BellFieldBackground.tsx` lines 4 to 7 and 12 to 25. The ember canvas is the second canvas in the host. The resize parameters are `boundsWidth` and `boundsHeight`. The long lines are the React lines. Do not format them.

```ts
import { NOOP_RENDERER, type FrameRenderer } from '../../attachments/renderLoop.js';
import { BELL_FIELD_FRAGMENT_SHADER, BELL_FIELD_VERTEX_SHADER } from './bellFieldShaders.js';

// BellFieldBackground.tsx:4, without `className`. Each option is required, because `getOptions()` returns the defaults merged with the props.
export type BellFieldOptions = { speed: number; pointerAmount: number; strikeDuration: number; emberAmount: number; brightness: number; opacity: number; hue: number; saturation: number };
// BellFieldBackground.tsx:5
export const BELL_FIELD_DEFAULTS = { speed: 1, pointerAmount: 1, strikeDuration: 2400, emberAmount: 1, brightness: 1, opacity: 1, hue: 0, saturation: 1 } as const;
// BellFieldBackground.tsx:6
type Ember = { x: number; y: number; r: number; vy: number; vx: number; ph: number; sp: number; hot: boolean };
// BellFieldBackground.tsx:7
function compile(gl: WebGLRenderingContext, type: number, source: string) { const shader = gl.createShader(type); if (!shader) throw new Error("Unable to create Bell Field shader"); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Bell Field shader compilation failed"); return shader; }

// BellFieldBackground.tsx:12-25, the body of the `useEffect`, with the edits of the plan.
export function createBellFieldRenderer(canvas: HTMLCanvasElement, getOptions: () => BellFieldOptions): FrameRenderer {
    const host = canvas.parentElement as HTMLElement, emberCanvas = host.querySelectorAll("canvas")[1] as HTMLCanvasElement | undefined; if (!emberCanvas) return NOOP_RENDERER; const gl = canvas.getContext("webgl"), emberContext = emberCanvas.getContext("2d"); if (!gl || !emberContext) return NOOP_RENDERER;
    const vertex = compile(gl, gl.VERTEX_SHADER, BELL_FIELD_VERTEX_SHADER), fragment = compile(gl, gl.FRAGMENT_SHADER, BELL_FIELD_FRAGMENT_SHADER), program = gl.createProgram(); if (!program) return NOOP_RENDERER; gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Bell Field program link failed"); gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); const position = gl.getAttribLocation(program, "position"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "u_resolution"), time = gl.getUniformLocation(program, "u_time"), mouseUniform = gl.getUniformLocation(program, "u_mouse"), strikeUniform = gl.getUniformLocation(program, "u_strike"); let width = 1, height = 1, dpr = 1, mouseX = 0.5, mouseY = 0.5, targetX = 0.5, targetY = 0.5, initialized = false, lastStrikeMs = -1e9; const startedAt = performance.now();
    const embers: Ember[] = Array.from({ length: 58 }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.4, vy: -(0.10 + Math.random() * 0.26), vx: (Math.random() - 0.5) * 0.08, ph: Math.random() * Math.PI * 2, sp: 0.5 + Math.random() * 1.4, hot: Math.random() < 0.36 }));
    const resize = (boundsWidth: number, boundsHeight: number) => { width = Math.max(1, boundsWidth); height = Math.max(1, boundsHeight); dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr)); emberCanvas.width = canvas.width; emberCanvas.height = canvas.height; emberContext.setTransform(dpr, 0, 0, dpr, 0, 0); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(resolution, canvas.width, canvas.height); if (!initialized) { mouseX = targetX = width * 0.5; mouseY = targetY = height * 0.5; initialized = true; } embers.forEach((ember) => { if (ember.x <= 1) ember.x *= width; if (ember.y <= 1) ember.y *= height; }); };
    const pointer = (event: PointerEvent) => { const bounds = host.getBoundingClientRect(), amount = getOptions().pointerAmount; targetX = width * 0.5 + (event.clientX - bounds.left - width * 0.5) * amount; targetY = height * 0.5 + (event.clientY - bounds.top - height * 0.5) * amount; };
    const strike = () => { lastStrikeMs = performance.now(); };
    const firstStrike = window.setTimeout(strike, 1700), strikeTimer = window.setInterval(strike, 8200);
    const render = (now: number) => { const options = getOptions(), t = now * 0.001 * options.speed; mouseX += (targetX - mouseX) * 0.04; mouseY += (targetY - mouseY) * 0.04; gl.uniform1f(time, (now - startedAt) * 0.001 * options.speed); gl.uniform1f(strikeUniform, Math.min(1, Math.max(0, (now - lastStrikeMs) / options.strikeDuration))); gl.uniform2f(mouseUniform, mouseX * dpr, mouseY * dpr); gl.drawArrays(gl.TRIANGLES, 0, 6);
      emberContext.clearRect(0, 0, width, height); const count = Math.max(0, Math.min(58, Math.round(58 * options.emberAmount))); for (let index = 0; index < count; index += 1) { const ember = embers[index]; ember.y += ember.vy * options.speed; ember.x += (ember.vx + Math.sin(t * ember.sp * 0.5 + ember.ph) * 0.13) * options.speed; if (ember.y < -4) { ember.y = height + 4; ember.x = Math.random() * width; } if (ember.x < -4) ember.x = width + 4; if (ember.x > width + 4) ember.x = -4; const twinkle = 0.5 + 0.5 * Math.sin(t * ember.sp + ember.ph); emberContext.beginPath(); emberContext.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2); emberContext.fillStyle = ember.hot ? `rgba(231, 193, 101, ${0.06 + twinkle * 0.34})` : `rgba(143, 203, 185, ${0.04 + twinkle * 0.24})`; emberContext.fill(); }
    };
    host.addEventListener("pointermove", pointer, { passive: true }); host.addEventListener("pointerdown", strike);
    const dispose = () => { window.clearTimeout(firstStrike); window.clearInterval(strikeTimer); host.removeEventListener("pointermove", pointer); host.removeEventListener("pointerdown", strike); gl.deleteBuffer(buffer); gl.deleteShader(vertex); gl.deleteShader(fragment); gl.deleteProgram(program); };
    return { resize, render, dispose };
}
```

Run: `npx vitest run --project jsdom src/lib/renderers/bell-field`

Expected: `Tests  14 passed (14)`.

- [ ] **Step 9: Check that the moved lines changed only by the allowed edits**

The script below lists each allowed edit as a pair of exact strings, before and after. It applies them to the React lines. If a before string does not occur as often as listed, it stops. It prints the edited lines. Then `diff` compares them with the module.

Create the script outside the repository:

```bash
cat > /tmp/edit-react-lines.py <<'PY'
# Prints the lines of a React wrapper after the edits that plan 3c Task 2 allows.
# Usage, from the repository root: python3 edit-react-lines.py <folder>
OBS = 'const resizeObserver = new ResizeObserver(resize), intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; if (visible && !frame) frame = requestAnimationFrame(render); if (!visible && frame) cancelAnimationFrame(frame), frame = 0; }); resizeObserver.observe(host); intersection.observe(host); '
LOOP = ' resize(); frame = requestAnimationFrame(render);'
HOST = ('const host = hostRef.current, canvas = canvasRef.current; if (!host || !canvas) return undefined; ', 'const host = canvas.parentElement as HTMLElement; ')
NO_GL = ('if (!gl) return undefined;', 'if (!gl) return NOOP_RENDERER;')
NO_PROGRAM = ('if (!program) return undefined;', 'if (!program) return NOOP_RENDERER;')
DRAW = ('gl.drawArrays(gl.TRIANGLES, 0, 6); frame = visible && !document.hidden ? requestAnimationFrame(render) : 0; };', 'gl.drawArrays(gl.TRIANGLES, 0, 6); };')
OPTIONS = ('const options = optionsRef.current;', 'const options = getOptions();')
STOP = 'return () => { if (frame) cancelAnimationFrame(frame); resizeObserver.disconnect(); intersection.disconnect(); '

# Each pair is (before, after) or (before, after, count). The count is the number of times that
# `before` occurs in the block. Without a count, it occurs once.
CHECKS = [
    ('ribbon-field', 'RibbonFieldBackground.tsx', 'ribbonFieldRenderer.ts', (11, 19), (5, 6), [
        HOST, NO_GL, NO_PROGRAM,
        ('targetY = 0.42, frame = 0, visible = true; const startedAt', 'targetY = 0.42; const startedAt'),
        ('const pointer = (event: PointerEvent) => { const bounds', 'const pointer = (event: PointerEvent) => { const options = getOptions(); const bounds'),
        ('optionsRef.current.pointerAmount', 'options.pointerAmount', 2),
        ('const resize = () => { const bounds = host.getBoundingClientRect(), ratio =', 'const resize = (width: number, height: number) => { const ratio ='),
        ('bounds.width * ratio', 'width * ratio'),
        ('bounds.height * ratio', 'height * ratio'),
        OPTIONS, DRAW,
        (OBS, ''), (LOOP, ''),
        (STOP, 'const dispose = () => { '),
    ]),
    ('stream-convergence', 'StreamConvergenceBackground.tsx', 'streamConvergenceRenderer.ts', (11, 19), (5, 6), [
        HOST[:1] + ('',), NO_GL, NO_PROGRAM,
        ('"u_interactive_fidelity"); let frame = 0, visible = true;', '"u_interactive_fidelity");'),
        ('const resize = () => { const bounds = host.getBoundingClientRect(), dpr =', 'const resize = (width: number, height: number) => { const dpr ='),
        ('bounds.width * dpr', 'width * dpr'),
        ('bounds.height * dpr', 'height * dpr'),
        OPTIONS, DRAW,
        ('    ' + OBS + LOOP.lstrip() + '\n', ''),
        (STOP, 'const dispose = () => { '),
    ]),
    ('bell-field', 'BellFieldBackground.tsx', 'bellFieldRenderer.ts', (12, 25), (5, 6, 7), [
        ('const host = hostRef.current, canvas = modeRef.current, emberCanvas = emberRef.current; if (!host || !canvas || !emberCanvas) return undefined; ',
         'const host = canvas.parentElement as HTMLElement, emberCanvas = host.querySelectorAll("canvas")[1] as HTMLCanvasElement | undefined; if (!emberCanvas) return NOOP_RENDERER; '),
        ('if (!gl || !emberContext) return undefined;', 'if (!gl || !emberContext) return NOOP_RENDERER;'),
        NO_PROGRAM,
        ('targetY = 0.5, frame = 0, visible = true, initialized = false', 'targetY = 0.5, initialized = false'),
        ('const resize = () => { const bounds = host.getBoundingClientRect(); width = Math.max(1, bounds.width); height = Math.max(1, bounds.height);',
         'const resize = (boundsWidth: number, boundsHeight: number) => { width = Math.max(1, boundsWidth); height = Math.max(1, boundsHeight);'),
        ('amount = optionsRef.current.pointerAmount;', 'amount = getOptions().pointerAmount;'),
        ('const options = optionsRef.current, t =', 'const options = getOptions(), t ='),
        ('      frame = visible && !document.hidden ? requestAnimationFrame(render) : 0; };', '    };'),
        (OBS, ''), (LOOP, ''),
        ('return () => { if (frame) cancelAnimationFrame(frame); window.clearTimeout(firstStrike); window.clearInterval(strikeTimer); resizeObserver.disconnect(); intersection.disconnect(); ',
         'const dispose = () => { window.clearTimeout(firstStrike); window.clearInterval(strikeTimer); '),
    ]),
]


import sys
folder = sys.argv[1]
for name, tsx, module, (first, last), kept, edits in CHECKS:
    if name != folder:
        continue
    react = open(f'legacy/src/shaders/{name}/{tsx}', encoding='utf8').read().split('\n')
    block = '\n'.join(react[first - 1:last])
    for before, after, *count in edits:
        want = count[0] if count else 1
        found = block.count(before)
        if found != want:
            sys.exit(f'{name}: expected {want} of {before[:60]!r}, found {found}')
        block = block.replace(before, after)
    print(block)
    print('    return { resize, render, dispose };')
    print('}')
PY
```

Run:

```bash
for entry in ribbon-field:ribbonFieldRenderer stream-convergence:streamConvergenceRenderer bell-field:bellFieldRenderer; do
	folder=${entry%%:*}
	module=src/lib/renderers/$folder/${entry##*:}.ts
	start=$(grep -n '^export function create' "$module" | cut -d: -f1)
	diff <(python3 /tmp/edit-react-lines.py "$folder") <(tail -n +$((start + 1)) "$module") && echo "$folder verbatim"
done
grep -c -x -F -f <(sed -n '5p;6p' legacy/src/shaders/ribbon-field/RibbonFieldBackground.tsx) src/lib/renderers/ribbon-field/ribbonFieldRenderer.ts
grep -c -x -F -f <(sed -n '5p;6p' legacy/src/shaders/stream-convergence/StreamConvergenceBackground.tsx) src/lib/renderers/stream-convergence/streamConvergenceRenderer.ts
grep -c -x -F -f <(sed -n '5p;6p;7p' legacy/src/shaders/bell-field/BellFieldBackground.tsx) src/lib/renderers/bell-field/bellFieldRenderer.ts
```

Expected output, with no diff lines:

```
ribbon-field verbatim
stream-convergence verbatim
bell-field verbatim
2
2
3
```

The three counts show that the defaults, the `compile` helper and the `Ember` type are copied without a change. If the script stops with `expected N of`, the React file is not the one that this plan describes. Stop and check Step 1.

- [ ] **Step 10: Write the failing component test**

The test runs the real renderers on recording contexts. A prop change must change what the renderer draws.

Create `src/lib/components/webgl-fields.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import * as isolated from '../neuform/isolated.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BellFieldBackground from './BellFieldBackground.svelte';
import PortalFieldCollection from './PortalFieldCollection.svelte';
import RibbonFieldBackground from './RibbonFieldBackground.svelte';
import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';

// These tests run the real renderers on recording contexts. A prop change must show up in what the renderer draws.
let contexts: RecordingContext[];
let frames: ReturnType<typeof installFakeAnimationFrames>;

beforeEach(() => {
	contexts = installRecordingContexts();
	installFakeObservers();
	setDocumentHidden(false);
	frames = installFakeAnimationFrames();
	vi.spyOn(performance, 'now').mockReturnValue(1000);
	// jsdom has no matchMedia. A batch effect in automatic mode reads it.
	vi.stubGlobal('matchMedia', () => ({
		matches: true,
		addEventListener() {},
		removeEventListener() {}
	}));
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

// mount() does not run attachments. flushSync() runs them.
function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	return { component, root };
}

function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('RibbonFieldBackground', () => {
	test('puts the root classes, the user class and the HTML attributes on the root', () => {
		const { component, root } = render(RibbonFieldBackground, {
			class: 'hero',
			id: 'bg',
			'aria-label': 'Ribbons',
			speed: 2
		});

		expect([...root.classList]).toEqual(['threeui-background', 'ribbon-field', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Ribbons');
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.querySelectorAll('canvas')).toHaveLength(1);
		unmount(component);
	});

	test('puts the opacity and the color grade on the canvas, as React did', () => {
		const { component, root } = render(RibbonFieldBackground, {
			opacity: 0.5,
			hue: 30,
			saturation: 1.5,
			brightness: 0.8
		});
		const canvas = root.querySelector('canvas')!;

		expect(canvas.style.opacity).toBe('0.5');
		expect(canvas.style.filter).toBe('hue-rotate(30deg) saturate(1.5) brightness(0.8)');
		expect(root.style.opacity).toBe('');
		unmount(component);
	});

	test('draws with the default speed, and a new speed reaches the same renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(RibbonFieldBackground, { target: document.body, props });
		flushSync();

		frames.step(3000);
		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'time')).toBe(4);

		props.speed = 3;
		flushSync();
		frames.step(3000);
		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'time')).toBe(6);
		unmount(component);
	});

	test('gets the style of the grade again when a prop changes', () => {
		const props = $state({ hue: 10 });
		const component = mount(RibbonFieldBackground, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector('canvas')!;

		props.hue = 90;
		flushSync();

		expect(canvas.style.filter).toBe('hue-rotate(90deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('deletes its GL objects when it unmounts', () => {
		const { component } = render(RibbonFieldBackground);

		unmount(component);

		expect(callsTo(contexts[0], 'deleteProgram')).toHaveLength(1);
	});
});

describe('StreamConvergenceBackground', () => {
	test('puts the root classes, the user class and the HTML attributes on the root', () => {
		const { component, root } = render(StreamConvergenceBackground, { class: 'hero', id: 'bg', fidelity: 1 });

		expect([...root.classList]).toEqual(['threeui-background', 'stream-convergence', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.hasAttribute('fidelity')).toBe(false);
		unmount(component);
	});

	test('puts the opacity, the color grade and the scale on the canvas', () => {
		const { component, root } = render(StreamConvergenceBackground, {
			opacity: 0.4,
			hue: -20,
			scale: 1.25
		});
		const canvas = root.querySelector('canvas')!;

		expect(canvas.style.opacity).toBe('0.4');
		expect(canvas.style.filter).toBe('hue-rotate(-20deg) saturate(1) brightness(1)');
		expect(canvas.style.transform).toBe('scale(1.25)');
		unmount(component);
	});

	test('passes the defaults merged with the props, and keeps one renderer when a prop changes', () => {
		const props = $state({ speed: 2, fidelity: 0.25 });
		const component = mount(StreamConvergenceBackground, { target: document.body, props });
		flushSync();

		frames.step(1000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(0.6);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(0.25);

		props.speed = 1;
		props.fidelity = 1;
		flushSync();
		frames.step(1000);

		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'u_time')).toBe(0.3);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(1);
		unmount(component);
	});
});

describe('BellFieldBackground', () => {
	test('has the field canvas first and the ember canvas second', () => {
		const { component, root } = render(BellFieldBackground);
		const [field, embers] = root.querySelectorAll('canvas');

		expect(field.style.zIndex).toBe('0');
		expect(field.style.pointerEvents).toBe('');
		expect(embers.style.zIndex).toBe('1');
		expect(embers.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('draws the field with WebGL on the first canvas and the embers with 2D on the second', () => {
		const { component, root } = render(BellFieldBackground);
		const [field, embers] = root.querySelectorAll('canvas');

		expect(contexts.map((context) => [context.kind, context.canvas])).toEqual([
			['webgl', field],
			['2d', embers]
		]);
		unmount(component);
	});

	test('puts the background, the opacity and the color grade on the root', () => {
		const { component, root } = render(BellFieldBackground, {
			class: 'hero',
			id: 'bg',
			opacity: 0.6,
			hue: 15,
			saturation: 0.5,
			brightness: 1.2
		});

		expect([...root.classList]).toEqual(['threeui-background', 'bell-field', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.style.opacity).toBe('0.6');
		expect(root.style.filter).toBe('hue-rotate(15deg) saturate(0.5) brightness(1.2)');
		// jsdom writes the color #08100f as rgb().
		expect(root.style.background).toBe('rgb(8, 16, 15)');
		expect(root.querySelector('canvas')!.style.opacity).toBe('');
		unmount(component);
	});

	test('keeps one renderer when a prop changes, and draws embers by the new amount', () => {
		const props = $state({ speed: 2, emberAmount: 0 });
		const component = mount(BellFieldBackground, { target: document.body, props });
		flushSync();

		frames.step(3000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(4);
		const arcs = () => callsTo(contexts[1], 'arc').length;
		const before = arcs();

		props.emberAmount = 1;
		flushSync();
		frames.step(3000);

		expect(contexts).toHaveLength(2);
		expect(arcs() - before).toBe(58);
		unmount(component);
	});
});

describe('PortalFieldCollection', () => {
	test('shows the portal field by default', () => {
		const { component, root } = render(PortalFieldCollection);

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.portalField.title);
		unmount(component);
	});

	test.each([
		['portal-field', batch.EFFECTS.portalField.title],
		['flow-field', batch.EFFECTS.flowField.title],
		['cloud-field', isolated.EFFECTS.cloud.title]
	])('%s shows its Neuform effect, with the props of the effect and without the variant', (variant, title) => {
		const { component, root } = render(PortalFieldCollection, { variant, hue: 20, class: 'probe' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('bell-field shows the bell field and gives it the props without the variant', () => {
		const { component, root } = render(PortalFieldCollection, { variant: 'bell-field', speed: 2, class: 'probe' });

		expect(root.classList.contains('bell-field')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		expect(document.body.querySelector('iframe')).toBeNull();
		frames.step(3000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(4);
		unmount(component);
	});

	test('stream-convergence shows the stream convergence and gives it the props without the variant', () => {
		const { component, root } = render(PortalFieldCollection, {
			variant: 'stream-convergence',
			fidelity: 0.25,
			class: 'probe'
		});

		expect(root.classList.contains('stream-convergence')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		frames.step(1000);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(0.25);
		unmount(component);
	});

	test.each(['ice', 'toString', 'constructor'])('shows the portal field for the unknown variant %s', (variant) => {
		const { component, root } = render(PortalFieldCollection, { variant });

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.portalField.title);
		unmount(component);
	});

	test('changes the shown variant when the variant prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'bell-field' });
		const component = mount(PortalFieldCollection, { target: document.body, props });
		flushSync();
		expect(document.body.querySelector('.bell-field')).not.toBeNull();

		props.variant = 'flow-field';
		flushSync();

		expect(document.body.querySelector('.bell-field')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(batch.EFFECTS.flowField.title);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/webgl-fields`

Expected: the file fails with `Failed to resolve import "./BellFieldBackground.svelte"`.

- [ ] **Step 11: Write RibbonFieldBackground**

The canvas style comes from `RibbonFieldBackground.tsx:21`. Both style values are on the canvas, as in React.

Create `src/lib/components/RibbonFieldBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		RIBBON_FIELD_DEFAULTS,
		createRibbonFieldRenderer,
		type RibbonFieldOptions
	} from '../renderers/ribbon-field/ribbonFieldRenderer.js';
	import '../styles/background.css';

	type Props = Partial<RibbonFieldOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof RibbonFieldOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, RIBBON_FIELD_DEFAULTS));
	const options = $derived({ ...RIBBON_FIELD_DEFAULTS, ...split.options });
	// RibbonFieldBackground.tsx:21, the canvas style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'ribbon-field', className]}
	{@attach renderLoop(createRibbonFieldRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:opacity={options.opacity} style:filter></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/RibbonFieldBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 12: Write StreamConvergenceBackground**

The canvas style comes from `StreamConvergenceBackground.tsx:21`. It adds a scale.

Create `src/lib/components/StreamConvergenceBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		STREAM_CONVERGENCE_DEFAULTS,
		createStreamConvergenceRenderer,
		type StreamConvergenceOptions
	} from '../renderers/stream-convergence/streamConvergenceRenderer.js';
	import '../styles/background.css';

	type Props = Partial<StreamConvergenceOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof StreamConvergenceOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, STREAM_CONVERGENCE_DEFAULTS));
	const options = $derived({ ...STREAM_CONVERGENCE_DEFAULTS, ...split.options });
	// StreamConvergenceBackground.tsx:21, the canvas style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
	const transform = $derived(`scale(${options.scale})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'stream-convergence', className]}
	{@attach renderLoop(createStreamConvergenceRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:opacity={options.opacity} style:filter style:transform></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/StreamConvergenceBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 13: Write BellFieldBackground**

The style is on the root, as in `BellFieldBackground.tsx:27`. The first canvas has `z-index: 0`. The second has `z-index: 1` and `pointer-events: none`. The order of the canvases matters, because `renderLoop` takes the first one.

Create `src/lib/components/BellFieldBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		BELL_FIELD_DEFAULTS,
		createBellFieldRenderer,
		type BellFieldOptions
	} from '../renderers/bell-field/bellFieldRenderer.js';
	import '../styles/background.css';

	type Props = Partial<BellFieldOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof BellFieldOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, BELL_FIELD_DEFAULTS));
	const options = $derived({ ...BELL_FIELD_DEFAULTS, ...split.options });
	// BellFieldBackground.tsx:27, the root style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<!-- renderLoop draws the field on the first canvas. The renderer finds the second canvas, for the embers, in the host. -->
<div
	{...split.attrs}
	class={['threeui-background', 'bell-field', className]}
	style:background="#08100f"
	style:opacity={options.opacity}
	style:filter
	{@attach renderLoop(createBellFieldRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:z-index="0"></canvas>
	<canvas style:z-index="1" style:pointer-events="none"></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/BellFieldBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 14: Write the collection**

The types come from `PortalFieldCollection.tsx:8-40`. The record and the fallback come from lines 42-87. React took `variant` out of the props for every variant. The port does the same, with the rest props.

Create `src/lib/renderers/portal-field/collection.ts`:

```ts
import type { ComponentProps } from 'svelte';
import type BellFieldBackground from '../../components/BellFieldBackground.svelte';
import type StreamConvergenceBackground from '../../components/StreamConvergenceBackground.svelte';
import type { BatchEffectComponentProps } from '../../neuform/batch.js';
import type { IsolatedEffectComponentProps } from '../../neuform/isolated.js';

// From PortalFieldCollection.tsx:8-40, with the props of the Svelte components.
export type PortalFieldVariant =
	| 'portal-field'
	| 'flow-field'
	| 'cloud-field'
	| 'bell-field'
	| 'stream-convergence';

type PortalVariantProps = Omit<BatchEffectComponentProps, 'variant'> & {
	variant?: 'portal-field';
};

type FlowVariantProps = Omit<BatchEffectComponentProps, 'variant'> & {
	variant: 'flow-field';
};

type CloudVariantProps = IsolatedEffectComponentProps & {
	variant: 'cloud-field';
};

type BellVariantProps = ComponentProps<typeof BellFieldBackground> & {
	variant: 'bell-field';
};

type StreamVariantProps = ComponentProps<typeof StreamConvergenceBackground> & {
	variant: 'stream-convergence';
};

export type PortalFieldCollectionProps =
	| PortalVariantProps
	| FlowVariantProps
	| CloudVariantProps
	| BellVariantProps
	| StreamVariantProps;
```

Create `src/lib/components/PortalFieldCollection.svelte`:

```svelte
<script lang="ts" module>
	import type { Component } from 'svelte';
	import PortalField from '../neuform/effects/PortalField.svelte';
	import type {
		PortalFieldCollectionProps,
		PortalFieldVariant
	} from '../renderers/portal-field/collection.js';
	import BellFieldBackground from './BellFieldBackground.svelte';
	import CloudField from './CloudField.svelte';
	import FlowField from './FlowField.svelte';
	import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';

	// Static imports replace React.lazy and Suspense. The variants differ in their props, so the record is loose.
	const VARIANT_COMPONENTS: Record<PortalFieldVariant, Component<any>> = {
		'portal-field': PortalField,
		'flow-field': FlowField,
		'cloud-field': CloudField,
		'bell-field': BellFieldBackground,
		'stream-convergence': StreamConvergenceBackground
	};
</script>

<script lang="ts">
	// React took `variant` out of the props before it rendered the variant. The port does the same.
	let { variant = 'portal-field', ...rest }: PortalFieldCollectionProps = $props();

	// PortalFieldCollection.tsx:85-86: React rendered the portal field for every other value.
	const Variant = $derived(
		Object.hasOwn(VARIANT_COMPONENTS, variant)
			? VARIANT_COMPONENTS[variant]
			: VARIANT_COMPONENTS['portal-field']
	);
</script>

<Variant {...rest} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/PortalFieldCollection.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 15: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/webgl-fields src/lib/renderers`

Expected: `Test Files  4 passed (4)` and `Tests  53 passed (53)`.

- [ ] **Step 16: Export, register, and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as RibbonFieldBackground } from './components/RibbonFieldBackground.svelte';
export { default as StreamConvergenceBackground } from './components/StreamConvergenceBackground.svelte';
export { default as BellFieldBackground } from './components/BellFieldBackground.svelte';
export { default as PortalFieldCollection } from './components/PortalFieldCollection.svelte';
export type { RibbonFieldOptions } from './renderers/ribbon-field/ribbonFieldRenderer.js';
export type { StreamConvergenceOptions } from './renderers/stream-convergence/streamConvergenceRenderer.js';
export type { BellFieldOptions } from './renderers/bell-field/bellFieldRenderer.js';
export type { PortalFieldVariant } from './renderers/portal-field/collection.js';
```

Do not export `PortalField`. It stays internal.

Read `src/routes/dev/canvas/effects.ts` from Task 1. Add `RibbonFieldBackground`, `StreamConvergenceBackground`, `BellFieldBackground` and `PortalFieldCollection` to its import from `#lib`. Add these entries at the end of `CANVAS_DEV_EFFECTS`. If the last entry has no trailing comma, add one.

```ts
	'ribbon-field': RibbonFieldBackground,
	'stream-convergence': StreamConvergenceBackground,
	'bell-field': BellFieldBackground,
	'portal-field': PortalFieldCollection,
```

Read `src/lib/components/canvases.svelte.test.ts` from Task 1. Add these four imports after its last component import:

```ts
import BellFieldBackground from './BellFieldBackground.svelte';
import PortalFieldCollection from './PortalFieldCollection.svelte';
import RibbonFieldBackground from './RibbonFieldBackground.svelte';
import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';
```

Add these four rows at the end of `PUBLIC_CANVAS_COMPONENTS`. The default variant of the collection is a Neuform effect, whose root has the class `neuform-frame` and holds an `<iframe>`.

```ts
	['RibbonFieldBackground', RibbonFieldBackground, 'ribbon-field'],
	['StreamConvergenceBackground', StreamConvergenceBackground, 'stream-convergence'],
	['BellFieldBackground', BellFieldBackground, 'bell-field'],
	['PortalFieldCollection', PortalFieldCollection, 'neuform-frame'],
```

Run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: all tests pass, and `npm run check` reports 0 errors and 0 warnings.

- [ ] **Step 17: Add the parity pairs and run them**

Each pair copies the shape of the `condensation` pair. The routes resolve in the React catalog, because `resolveShaderSelection` in `legacy/src/routes.js` maps a `variantOf` id to its parent. `ribbon-field` belongs to `predictive-arc`, and the other two belong to `portal-field`. All of them are in the category `Backgrounds`.

The catalog defaults of the three backgrounds equal the component defaults, so those pairs have no `props`. The `portal-field` pair is new. Stage 3a left it out, because `PortalField` was an internal effect then. It follows the `flow-field` pair, which has the same eight controls. The pairs `flow-field` and `cloud-field` exist already, so this step adds no second pair for them.

The `bell-field` pair has `settle: 500`. The bell field starts its first strike with a real `setTimeout` of 1700 ms, and the frame clock does not fake timers. A shorter settle time keeps the shot before that strike.

Append the four pairs with a script. It keeps the tab format of the file.

```bash
node --input-type=module - <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'tests/parity/pairs.json';
const pairs = JSON.parse(readFileSync(file, 'utf8'));
const shape = { frames: 120, random: 'seeded', tolerance: 0.02 };
const canvas = (name, extra = {}) => ({
	name,
	reference: `/backgrounds/${name}`,
	port: `/dev/canvas/${name}`,
	selector: `.threeui-background.${name}`,
	...extra,
	...shape
});

pairs.push(
	canvas('ribbon-field'),
	canvas('stream-convergence'),
	canvas('bell-field', { settle: 500 }),
	{
		name: 'portal-field',
		reference: '/backgrounds/portal-field',
		port: '/dev/canvas/portal-field',
		selector: 'iframe',
		portSelector: '.neuform-frame',
		props: { speed: 1, size: 1, length: 1, density: 1, opacity: 1, hue: 0, saturation: 1, brightness: 1 },
		settle: 3000,
		...shape
	}
);

writeFileSync(file, JSON.stringify(pairs, null, '\t') + '\n');
JS
```

Run:

```bash
node -e "const p = JSON.parse(require('fs').readFileSync('tests/parity/pairs.json', 'utf8')); console.log(p.length, p.slice(-4).map((pair) => pair.name).join(' '))"
git diff --stat -- tests/parity/pairs.json
npm run parity -- ribbon-field stream-convergence bell-field portal-field
```

Expected: the first command prints the old pair count plus 4, then `ribbon-field stream-convergence bell-field portal-field`. The diff shows only added lines. Each pair prints `match`.

The parity tool does not move the pointer. So the pointer code of the ribbon field and the bell field has no parity cover. The unit tests cover it.

If `bell-field` prints `random calls differ`, record the two counts for Task 8, and do not change the pair. If another pair fails, follow the cause list in plan 3a, Task 3, Step 8. For the two canvas pairs, compare the canvas size first. The React canvas size comes from `getBoundingClientRect()`, and the port uses the same box.

- [ ] **Step 18: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the ribbon field, stream convergence, bell field and portal field collection

The three backgrounds move their WebGL code out of the React effect into renderer modules.
The bell field renderer finds its ember canvas in the host. The collection imports every variant.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Liquid form and the CRT background

This task ports `LiquidFormBackground` and `CrtBackground`. Each one is a raw WebGL renderer that moves out of React into a renderer module. The shared frame loop is `renderLoop`. The CRT also draws text screens in 2D and uploads them as a WebGL texture.

| Export | React source | Catalog id | Root class | Context |
| --- | --- | --- | --- | --- |
| `LiquidFormBackground` | `liquid-form/LiquidFormBackground.tsx:27` | `liquid-form` | `liquid-form` | WebGL, one ray-march pass |
| `CrtBackground` | `crt/CrtBackground.tsx:8` and `crt/crtRenderer.ts:24` | `crt` | `crt` | WebGL and a 2D screen canvas |

Read these rulings before you start.

1. Line numbers come from commit `5f054aa`. Step 1 checks that the React files have not changed since then.
2. Liquid form. The renderer code sits inside the `useEffect` of the wrapper (lines 33 to 80). Step 3 copies it into a factory. Each edit is one of the allowed edits of plan decision 2. Step 4 proves it with a `diff`.
3. The liquid form renderer does not read the host element. Only the deleted observer lines and the deleted `getBoundingClientRect()` line used `host`. So the factory has no `host` constant.
4. CRT. `crtRenderer.ts` already holds the renderer. Step 8 changes its signature to `createCrtRenderer(canvas, getOptions)` and its `resize` to take the host size. It drops `host` for the reason in ruling 3.
5. The CRT keeps two variables named `width` and `height` for the screen size. So its `resize` parameters are named `boundsWidth` and `boundsHeight`. The name `width` hides the screen variable inside `resize`.
6. If the variant changes, the render code of the CRT calls `resize()` itself. It now calls `resize(cssWidth, cssHeight)`. Those two variables hold the last host size that `renderLoop` passed.
7. Missing context. If `getContext` gave `null`, React liquid form returned early with no loop. The factory returns `NOOP_RENDERER` (plan decision 3). React CRT threw `CRT requires WebGL`. The port keeps that throw.
8. Unknown CRT variant (decision 3 of plan 3b, applied here). React did not fall back for names that exist on `Object.prototype`. The test `CRT_STYLES[options.variant] ? ... : "terminal"` is true for `toString`, because `CRT_STYLES.toString` is a function. Then `applyStyle` reads `style.curve[0]` on that function and throws a `TypeError`. A name such as `bogus` fell back to the terminal screen. Step 8 adds `resolveCrtVariant`, which uses `Object.hasOwn`. The renderer, `crtStyle` and the component all call it, so the fact lives in one place.
9. The root class of the CRT component uses the resolved variant. For an unknown name, React wrote `crt-<name>`. The port writes `crt-terminal`. No stylesheet has a rule for these classes.
10. The catalog defaults of both components equal the component defaults. So the parity pairs for the default routes have no `props`. The three CRT variant routes pass `variant` only.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/liquid-form/liquidFormShaders.ts` to `src/lib/renderers/liquid-form/liquidFormShaders.ts`
  - `legacy/src/shaders/crt/crtRenderer.ts` to `src/lib/renderers/crt/crtRenderer.ts`
  - `legacy/src/shaders/crt/crtScreens.ts` to `src/lib/renderers/crt/crtScreens.ts`
  - `legacy/src/shaders/crt/crtShaders.ts` to `src/lib/renderers/crt/crtShaders.ts`
- Create: `src/lib/renderers/liquid-form/liquidFormRenderer.ts`
- Create: `src/lib/components/LiquidFormBackground.svelte`, `src/lib/components/CrtBackground.svelte`
- Modify: `src/lib/renderers/crt/crtRenderer.ts` (after the move), `src/lib/index.ts`, `src/routes/dev/canvas/effects.ts`, `src/lib/components/canvases.svelte.test.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/liquid-form/liquidFormRenderer.test.ts`, `src/lib/renderers/crt/crtRenderer.test.ts`, `src/lib/components/LiquidFormBackground.svelte.test.ts`, `src/lib/components/CrtBackground.svelte.test.ts`

**Interfaces:**
- Consumes: `renderLoop` takes a third argument from Task 1: the liquid form component pass `{ renderOnResize: false }` (plan decision 4).
  - From `src/lib/attachments/renderLoop.ts`: `renderLoop`, the type `FrameRenderer`, and `NOOP_RENDERER` (Task 1).
  - From `src/lib/attachments/splitProps.ts`: `splitProps`.
  - From `src/lib/test-utils/contexts.ts` (Task 1): `installRecordingContexts`, `callsTo`, and the type `RecordingContext`.
  - From `src/lib/test-utils/observers.ts`: `installFakeObservers`, `installFakeAnimationFrames`, `setDocumentHidden`.
  - The shared files of Task 1: `CANVAS_DEV_EFFECTS` in `src/routes/dev/canvas/effects.ts`, and `PUBLIC_CANVAS_COMPONENTS` in `src/lib/components/canvases.svelte.test.ts`.
  - From `src/lib/styles/background.css`: the `.threeui-background` rules.
- Produces:
  - From `liquidFormRenderer.ts`: `LIQUID_FORM_DEFAULTS`, the type `LiquidFormOptions`, and `createLiquidFormRenderer(canvas, getOptions): FrameRenderer`.
  - From `crtRenderer.ts`: `CRT_VARIANTS`, `CRT_DEFAULTS`, the type `CrtOptions`, `resolveCrtVariant(variant: string): CrtVariant`, `crtStyle`, and `createCrtRenderer(canvas, getOptions): FrameRenderer`.
  - The components `LiquidFormBackground` and `CrtBackground`, exported from the package root, with the root classes in the table above.
  - The dev route entries `liquid-form` and `crt`, and five parity pairs.

- [ ] **Step 1: Check the React sources and move the modules**

The line numbers in this task come from commit `5f054aa`. Check that the two React folders have not changed since then:

```bash
git diff --quiet 5f054aa HEAD -- legacy/src/shaders/crt legacy/src/shaders/liquid-form && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Move the shader modules and the CRT modules. They move without changes. Step 8 edits `crtRenderer.ts` after the move.

```bash
mkdir -p src/lib/renderers/liquid-form src/lib/renderers/crt
git mv legacy/src/shaders/liquid-form/liquidFormShaders.ts src/lib/renderers/liquid-form/liquidFormShaders.ts
git mv legacy/src/shaders/crt/crtRenderer.ts src/lib/renderers/crt/crtRenderer.ts
git mv legacy/src/shaders/crt/crtScreens.ts src/lib/renderers/crt/crtScreens.ts
git mv legacy/src/shaders/crt/crtShaders.ts src/lib/renderers/crt/crtShaders.ts
```

Check that the three untouched modules are identical to the React files:

```bash
for f in crtScreens crtShaders; do git show 5f054aa:legacy/src/shaders/crt/$f.ts | diff - src/lib/renderers/crt/$f.ts && echo "$f same"; done
git show 5f054aa:legacy/src/shaders/liquid-form/liquidFormShaders.ts | diff - src/lib/renderers/liquid-form/liquidFormShaders.ts && echo "liquidFormShaders same"
```

Expected output: `crtScreens same`, `crtShaders same`, `liquidFormShaders same`, with no diff lines.

- [ ] **Step 2: Write the failing liquid form renderer test**

Create `src/lib/renderers/liquid-form/liquidFormRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	LIQUID_FORM_DEFAULTS,
	createLiquidFormRenderer,
	type LiquidFormOptions
} from './liquidFormRenderer.js';

let contexts: RecordingContext[];
let canvas: HTMLCanvasElement;

function create(options: Partial<LiquidFormOptions> = {}) {
	const current: LiquidFormOptions = { ...LIQUID_FORM_DEFAULTS, ...options };
	const renderer = createLiquidFormRenderer(canvas, () => current);
	return { renderer, current, gl: contexts[0] };
}

function uniformCalls(gl: RecordingContext, method: string, name: string) {
	return callsTo(gl, method).filter((args) => (args[0] as { uniform: string }).uniform === name);
}

describe('createLiquidFormRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		canvas = document.createElement('canvas');
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for a WebGL context without alpha or antialiasing', () => {
		create();

		expect(contexts).toHaveLength(1);
		expect(contexts[0].kind).toBe('webgl');
		expect(contexts[0].attributes).toEqual({
			alpha: false,
			antialias: false,
			powerPreference: 'high-performance'
		});
	});

	test('returns the no-op renderer when the browser gives no context', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

		expect(createLiquidFormRenderer(canvas, () => LIQUID_FORM_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas with the device pixel ratio, capped at 1.5', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { renderer, gl } = create();

		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([300, 150]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 300, 150]);
	});

	test('uses the exact size at pixel ratio 1 and never makes a zero-size canvas', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();

		renderer.resize(200, 100);
		expect([canvas.width, canvas.height]).toEqual([200, 100]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the options speed and the start time', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, gl } = create({ speed: 2 });

		renderer.render(3000);

		expect(uniformCalls(gl, 'uniform1f', 'u_time')[0][1]).toBeCloseTo(4);
	});

	test('sets every option uniform and draws one strip', () => {
		const { renderer, gl } = create({
			morph: 0.5,
			noiseScale: 1.5,
			mouseAmount: 0.3,
			metal: 0.7,
			camera: 4
		});
		renderer.resize(200, 100);

		renderer.render(0);

		expect(uniformCalls(gl, 'uniform2f', 'u_res')[0].slice(1)).toEqual([200, 100]);
		expect(uniformCalls(gl, 'uniform1f', 'u_morph')[0][1]).toBe(0.5);
		expect(uniformCalls(gl, 'uniform1f', 'u_noise_scale')[0][1]).toBe(1.5);
		expect(uniformCalls(gl, 'uniform1f', 'u_mouse_amount')[0][1]).toBe(0.3);
		expect(uniformCalls(gl, 'uniform1f', 'u_metal')[0][1]).toBe(0.7);
		expect(uniformCalls(gl, 'uniform1f', 'u_camera')[0][1]).toBe(4);
		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLE_STRIP', 0, 4]]);
	});

	test('reads the options again on every frame', () => {
		const { renderer, current, gl } = create();

		renderer.render(0);
		current.morph = 1.8;
		renderer.render(16);

		expect(uniformCalls(gl, 'uniform1f', 'u_morph').map((args) => args[1])).toEqual([1, 1.8]);
	});

	test('moves the mouse uniform toward the pointer by 5 percent each frame', () => {
		const { renderer, gl } = create();
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 200,
			height: 100
		} as DOMRect);

		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 150, clientY: 25 }));
		renderer.render(0);
		renderer.render(16);

		const [first, second] = uniformCalls(gl, 'uniform2f', 'u_mouse');
		expect(first[1]).toBeCloseTo(0.025);
		expect(first[2]).toBeCloseTo(0.025);
		expect(second[1]).toBeCloseTo(0.025 + (0.5 - 0.025) * 0.05);
	});

	test('dispose removes the pointer listener and deletes the GL objects', () => {
		const remove = vi.spyOn(canvas, 'removeEventListener');
		const { renderer, gl } = create();
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 200,
			height: 100
		} as DOMRect);

		renderer.dispose();
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 150, clientY: 25 }));
		renderer.render(0);

		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		expect(uniformCalls(gl, 'uniform2f', 'u_mouse')[0].slice(1)).toEqual([0, 0]);
		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/liquid-form`

Expected: FAIL. The module `./liquidFormRenderer.js` does not exist yet.

- [ ] **Step 3: Create the liquid form renderer**

The module holds three blocks of React code, copied from `LiquidFormBackground.tsx`:

- Line 16 (`LIQUID_FORM_DEFAULTS`) and lines 18 to 25 (`compile`), without changes.
- Lines 36 to 79, the body of the `useEffect` without its first three lines (the `host` and `canvas` null checks). Each line is changed only as the list below says. The body keeps its 4-space React indentation.
- The type `LiquidFormBackgroundProps` (lines 4 to 14) becomes `LiquidFormOptions`. It loses `className`, and each `?` goes, because the merged options are complete.

These are all the edits, as exact before and after:

| React line | Before | After |
| --- | --- | --- |
| 2 | `import { VELOX_FRAGMENT_SHADER, VELOX_VERTEX_SHADER } from "./liquidFormShaders";` | `import { VELOX_FRAGMENT_SHADER, VELOX_VERTEX_SHADER } from "./liquidFormShaders.js";` |
| 27 | `export function LiquidFormBackground({ className = "", ...props }: LiquidFormBackgroundProps) {` | `export function createLiquidFormRenderer(canvas: HTMLCanvasElement, getOptions: () => LiquidFormOptions): FrameRenderer {` |
| 37 | `if (!gl) return undefined;` | `if (!gl) return NOOP_RENDERER;` |
| 41 | `if (!program) return undefined;` | `if (!program) return NOOP_RENDERER;` |
| 55 | `let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0, frame = 0, visible = true;` | `let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;` |
| 57 and 58 | `const resize = () => {` and `const bounds = host.getBoundingClientRect();` | `const resize = (width: number, height: number) => {` (one line) |
| 60 | `Math.round(bounds.width * pixelRatio)` and `Math.round(bounds.height * pixelRatio)` | `Math.round(width * pixelRatio)` and `Math.round(height * pixelRatio)` |
| 69 | `const options = optionsRef.current;` | `const options = getOptions();` |
| 74 | `frame = visible && !document.hidden ? requestAnimationFrame(render) : 0;` | deleted |
| 76 to 78 | The `ResizeObserver`, the `IntersectionObserver`, and the line with `observe`, `addEventListener`, `resize()` and `requestAnimationFrame` | `canvas.addEventListener("pointermove", pointer, { passive: true });` |
| 79 | `return () => { if (frame) cancelAnimationFrame(frame); resizeObserver.disconnect(); intersection.disconnect(); canvas.removeEventListener(...); gl.deleteBuffer(buffer); ... };` | `return { resize, render, dispose() { canvas.removeEventListener("pointermove", pointer); gl.deleteBuffer(buffer); gl.deleteShader(vertex); gl.deleteShader(fragment); gl.deleteProgram(program); }, };` |

Lines 28 to 35 and 80 to 83 of the React file have no counterpart in this module. They hold the refs, the effect frame and the markup. Create `src/lib/renderers/liquid-form/liquidFormRenderer.ts`:

```ts
import { NOOP_RENDERER, type FrameRenderer } from '../../attachments/renderLoop.js';
import { VELOX_FRAGMENT_SHADER, VELOX_VERTEX_SHADER } from "./liquidFormShaders.js";

export type LiquidFormOptions = {
  speed: number;
  morph: number;
  noiseScale: number;
  mouseAmount: number;
  metal: number;
  camera: number;
  tintHue: number;
  tintAmount: number;
};

export const LIQUID_FORM_DEFAULTS = { speed: 1, morph: 1, noiseScale: 1, mouseAmount: 0.15, metal: 1, camera: 5.5, tintHue: 220, tintAmount: 0 } as const;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create Velox shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Velox shader compilation failed");
  return shader;
}

export function createLiquidFormRenderer(canvas: HTMLCanvasElement, getOptions: () => LiquidFormOptions): FrameRenderer {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return NOOP_RENDERER;
    const vertex = compile(gl, gl.VERTEX_SHADER, VELOX_VERTEX_SHADER);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, VELOX_FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!program) return NOOP_RENDERER;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Velox program link failed");
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_res"), time: gl.getUniformLocation(program, "u_time"), mouse: gl.getUniformLocation(program, "u_mouse"),
      morph: gl.getUniformLocation(program, "u_morph"), noiseScale: gl.getUniformLocation(program, "u_noise_scale"), mouseAmount: gl.getUniformLocation(program, "u_mouse_amount"),
      metal: gl.getUniformLocation(program, "u_metal"), camera: gl.getUniformLocation(program, "u_camera"),
    };
    let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;
    const startedAt = performance.now();
    const resize = (width: number, height: number) => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * pixelRatio)); canvas.height = Math.max(1, Math.round(height * pixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const pointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
      targetY = -(((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1);
    };
    const render = (now: number) => {
      const options = getOptions();
      mouseX += (targetX - mouseX) * 0.05; mouseY += (targetY - mouseY) * 0.05;
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height); gl.uniform1f(uniforms.time, (now - startedAt) * 0.001 * options.speed); gl.uniform2f(uniforms.mouse, mouseX, mouseY);
      gl.uniform1f(uniforms.morph, options.morph); gl.uniform1f(uniforms.noiseScale, options.noiseScale); gl.uniform1f(uniforms.mouseAmount, options.mouseAmount); gl.uniform1f(uniforms.metal, options.metal); gl.uniform1f(uniforms.camera, options.camera);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    canvas.addEventListener("pointermove", pointer, { passive: true });
    return {
      resize,
      render,
      dispose() { canvas.removeEventListener("pointermove", pointer); gl.deleteBuffer(buffer); gl.deleteShader(vertex); gl.deleteShader(fragment); gl.deleteProgram(program); },
    };
}
```

Run: `npx vitest run --project jsdom src/lib/renderers/liquid-form`

Expected: PASS, 9 tests.

- [ ] **Step 4: Check that the moved code is the React code**

This command compares the React lines 18 to 25 and 36 to 79 with the new module, after the edits above:

```bash
diff <(git show 5f054aa:legacy/src/shaders/liquid-form/LiquidFormBackground.tsx | sed -n '18,25p;36,79p') <(sed -n '17,24p;27,$p' src/lib/renderers/liquid-form/liquidFormRenderer.ts) | cut -c1-110
```

Expected output, and nothing else:

```text
10c10
<     if (!gl) return undefined;
---
>     if (!gl) return NOOP_RENDERER;
14c14
<     if (!program) return undefined;
---
>     if (!program) return NOOP_RENDERER;
28c28
<     let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0, frame = 0, visible = true;
---
>     let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;
30,31c30
<     const resize = () => {
<       const bounds = host.getBoundingClientRect();
---
>     const resize = (width: number, height: number) => {
33c32
<       canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio)); canvas.height = Math.max(1, Math.ro
---
>       canvas.width = Math.max(1, Math.round(width * pixelRatio)); canvas.height = Math.max(1, Math.round(hei
42c41
<       const options = optionsRef.current;
---
>       const options = getOptions();
47d45
<       frame = visible && !document.hidden ? requestAnimationFrame(render) : 0;
49,52c47,53
<     const resizeObserver = new ResizeObserver(resize);
<     const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; if
<     resizeObserver.observe(host); intersection.observe(host); canvas.addEventListener("pointermove", pointer
<     return () => { if (frame) cancelAnimationFrame(frame); resizeObserver.disconnect(); intersection.disconn
---
>     canvas.addEventListener("pointermove", pointer, { passive: true });
>     return {
>       resize,
>       render,
>       dispose() { canvas.removeEventListener("pointermove", pointer); gl.deleteBuffer(buffer); gl.deleteShad
>     };
> }
```

If any other line differs, the copy is not verbatim. Fix the module, not the expected output.

- [ ] **Step 5: Write the failing liquid form component test**

Create `src/lib/components/LiquidFormBackground.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/liquid-form/liquidFormRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/liquid-form/liquidFormRenderer.js')>();
	return {
		...actual,
		createLiquidFormRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import LiquidFormBackground from './LiquidFormBackground.svelte';

describe('LiquidFormBackground', () => {
	beforeEach(() => {
		created.length = 0;
		installFakeObservers();
		setDocumentHidden(false);
		installFakeAnimationFrames();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(LiquidFormBackground, { target: document.body, props: { speed: 2 } });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({
			speed: 2,
			morph: 1,
			noiseScale: 1,
			mouseAmount: 0.15,
			metal: 1,
			camera: 5.5,
			tintHue: 220,
			tintAmount: 0
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ morph: 1 });
		const component = mount(LiquidFormBackground, { target: document.body, props });
		flushSync();

		props.morph = 1.6;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().morph).toBe(1.6);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Form', metal: 0.5 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Form');
		expect(root.hasAttribute('metal')).toBe(false);
		unmount(component);
	});

	test('merges the class prop with the root classes', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(['threeui-background', 'liquid-form', 'hero']);
		expect(root.querySelector(':scope > canvas')).not.toBeNull();
		unmount(component);
	});

	test('leaves the canvas filter off when the tint amount is 0', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { tintHue: 100 }
		});

		expect(document.body.querySelector('canvas')!.style.filter).toBe('');
		unmount(component);
	});

	test('sets the canvas filter from the tint amount and hue', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { tintAmount: 0.5, tintHue: 220 }
		});

		expect(document.body.querySelector('canvas')!.style.filter).toBe(
			'sepia(0.5) saturate(3.5) hue-rotate(185deg)'
		);
		unmount(component);
	});

	test('changes the canvas filter when the tint props change', () => {
		const props = $state({ tintAmount: 0.2, tintHue: 35 });
		const component = mount(LiquidFormBackground, { target: document.body, props });
		const canvas = document.body.querySelector('canvas')!;
		expect(canvas.style.filter).toBe('sepia(0.2) saturate(2) hue-rotate(0deg)');

		props.tintAmount = 0;
		flushSync();

		expect(canvas.style.filter).toBe('');
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/LiquidFormBackground`

Expected: FAIL. The component file does not exist yet.

- [ ] **Step 6: Create the liquid form component**

The React filter value moves into a `$derived`. React put the filter on the canvas, not on the root, so the port does too. The test `tintAmount > 0` and the string are the React text.

Create `src/lib/components/LiquidFormBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		LIQUID_FORM_DEFAULTS,
		createLiquidFormRenderer,
		type LiquidFormOptions
	} from '../renderers/liquid-form/liquidFormRenderer.js';
	import '../styles/background.css';

	type Props = Partial<LiquidFormOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof LiquidFormOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, LIQUID_FORM_DEFAULTS));
	const options = $derived<LiquidFormOptions>({ ...LIQUID_FORM_DEFAULTS, ...split.options });
	const tintFilter = $derived(
		options.tintAmount > 0
			? ` sepia(${options.tintAmount}) saturate(${1 + options.tintAmount * 5}) hue-rotate(${options.tintHue - 35}deg)`
			: ''
	);
	const filter = $derived(tintFilter.trim() || undefined);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'liquid-form', className]}
	{@attach renderLoop(createLiquidFormRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:filter></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/LiquidFormBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Run: `npx vitest run --project jsdom src/lib/components/LiquidFormBackground`

Expected: PASS, 7 tests.

- [ ] **Step 7: Write the failing CRT renderer test**

The painters of the three other screens need a full 2D context, for example gradients. So this test replaces `CRT_SCREENS` with spies. The painters have their own behavior in the React file, and this task does not change them.

Create `src/lib/renderers/crt/crtRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	CRT_DEFAULTS,
	CRT_VARIANTS,
	createCrtRenderer,
	crtStyle,
	resolveCrtVariant,
	type CrtOptions
} from './crtRenderer.js';
import { CRT_SCREENS, CRT_STYLES } from './crtScreens.js';

// The painters of the other screens need a full 2D context. They have their own file.
vi.mock('./crtScreens.js', async (importOriginal) => {
	const actual = await importOriginal<typeof import('./crtScreens.js')>();
	return {
		...actual,
		CRT_SCREENS: { cinematic: vi.fn(), 'blue-screen': vi.fn(), nintendo: vi.fn() }
	};
});

let contexts: RecordingContext[];
let canvas: HTMLCanvasElement;

function create(options: Partial<CrtOptions> = {}) {
	const current: CrtOptions = { ...CRT_DEFAULTS, ...options };
	const renderer = createCrtRenderer(canvas, () => current);
	// The renderer asks for the WebGL context first and the 2D screen context second.
	const [gl, screen] = contexts.slice(-2);
	return { renderer, current, gl, screen };
}

function uniformCalls(gl: RecordingContext, method: string, name: string) {
	return callsTo(gl, method).filter((args) => (args[0] as { uniform: string }).uniform === name);
}

describe('resolveCrtVariant', () => {
	test('keeps each known variant', () => {
		for (const variant of CRT_VARIANTS) expect(resolveCrtVariant(variant)).toBe(variant);
	});

	test('maps an unknown name to terminal, inherited names included', () => {
		for (const name of ['bogus', '', 'toString', 'constructor', '__proto__', 'hasOwnProperty']) {
			expect(resolveCrtVariant(name)).toBe('terminal');
		}
	});

	test('crtStyle gives the terminal style for an unknown name', () => {
		expect(crtStyle('toString' as never)).toBe(CRT_STYLES.terminal);
		expect(crtStyle('nintendo')).toBe(CRT_STYLES.nintendo);
	});
});

describe('createCrtRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		canvas = document.createElement('canvas');
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for a WebGL context and a 2D context for the screen', () => {
		create();

		expect(contexts.map((context) => context.kind)).toEqual(['webgl', '2d']);
		expect(contexts[0].attributes).toEqual({
			antialias: false,
			alpha: false,
			depth: false,
			premultipliedAlpha: false
		});
	});

	test('throws when the browser gives no WebGL context, as the React version did', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

		expect(() => createCrtRenderer(canvas, () => CRT_DEFAULTS)).toThrow('CRT requires WebGL');
	});

	test('applies the terminal style to the shader when it is created', () => {
		const { gl } = create();

		expect(uniformCalls(gl, 'uniform2f', 'uCurve')[0].slice(1)).toEqual([0.115, 0.165]);
		expect(uniformCalls(gl, 'uniform1f', 'uGain')[0][1]).toBe(1.34);
	});

	test('sizes the canvas and the screen from the host size and pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, gl, screen } = create();

		renderer.resize(1000, 500);

		expect([canvas.width, canvas.height]).toEqual([1920, 960]);
		expect([screen.canvas.width, screen.canvas.height]).toEqual([1920, 960]);
		expect(uniformCalls(gl, 'uniform2f', 'uRes').at(-1)!.slice(1)).toEqual([1920, 960]);
		expect(uniformCalls(gl, 'uniform1f', 'uScan').at(-1)![1]).toBe(220);
		expect(uniformCalls(gl, 'uniform1f', 'uTriad').at(-1)![1]).toBeCloseTo(6.144);
	});

	test('keeps the backing store at 640 pixels wide or more', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();

		renderer.resize(100, 50);

		expect([canvas.width, canvas.height]).toEqual([640, 320]);
	});

	test('scales the backing store down above 2.4 million pixels', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer } = create();

		renderer.resize(2000, 2000);

		expect([canvas.width, canvas.height]).toEqual([1549, 1549]);
		expect(canvas.width * canvas.height).toBeLessThanOrEqual(2_400_000);
	});

	test('uploads the screen as a texture and draws one triangle', () => {
		const { renderer, gl, screen } = create({ motion: 0.5 });
		renderer.resize(1000, 500);

		renderer.render(100);

		expect(callsTo(gl, 'texImage2D').at(-1)).toEqual([
			'TEXTURE_2D',
			0,
			'RGBA',
			'RGBA',
			'UNSIGNED_BYTE',
			screen.canvas
		]);
		expect(uniformCalls(gl, 'uniform1f', 'uMotion').at(-1)![1]).toBe(0.5);
		expect(callsTo(gl, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 3]);
	});

	test('sets the time uniform from the options speed and the start time', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, gl } = create({ speed: 2 });
		renderer.resize(1000, 500);

		renderer.render(3000);

		expect(uniformCalls(gl, 'uniform1f', 'uTime').at(-1)![1]).toBeCloseTo(4);
	});

	test('types the terminal text faster with a higher type speed', () => {
		const slow = create({ typeSpeed: 1 });
		slow.renderer.resize(1000, 500);
		slow.renderer.render(100);
		const fast = create({ typeSpeed: 3 });
		fast.renderer.resize(1000, 500);
		fast.renderer.render(100);

		// Each glyph is drawn twice: a halo pass and a core pass. One frame types floor(4.4 * typeSpeed) glyphs.
		const glyphs = (screen: RecordingContext) =>
			callsTo(screen, 'fillText').reduce((total, args) => total + String(args[0]).length, 0) / 2;
		expect(glyphs(slow.screen)).toBe(4);
		expect(glyphs(fast.screen)).toBe(13);
	});

	test('switches to the nintendo screen and style when the variant option changes', () => {
		const { renderer, current, gl, screen } = create();
		renderer.resize(1000, 500);
		renderer.render(0);

		current.variant = 'nintendo';
		renderer.render(16);

		expect([screen.canvas.width, screen.canvas.height]).toEqual([320, 180]);
		expect(CRT_SCREENS.nintendo).toHaveBeenCalledTimes(1);
		expect(vi.mocked(CRT_SCREENS.nintendo).mock.calls[0].slice(1, 3)).toEqual([320, 180]);
		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.07, 0.1]);
		expect(callsTo(gl, 'texParameteri').at(-1)).toEqual(['TEXTURE_2D', 'TEXTURE_MAG_FILTER', 'NEAREST']);
	});

	test('shows the terminal style for the unknown variant toString', () => {
		const { renderer, gl } = create({ variant: 'toString' as never });
		renderer.resize(1000, 500);

		expect(() => renderer.render(0)).not.toThrow();

		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.115, 0.165]);
		expect(callsTo(gl, 'drawArrays')).toHaveLength(1);
	});

	test('falls back to terminal when the variant changes to toString', () => {
		const { renderer, current, gl } = create({ variant: 'nintendo' });
		renderer.resize(1000, 500);
		renderer.render(0);

		current.variant = 'toString' as never;
		renderer.render(16);

		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.115, 0.165]);
	});

	test('dispose deletes every GL object', () => {
		const { renderer, gl } = create();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteTexture')).toHaveLength(1);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/crt`

Expected: FAIL. `resolveCrtVariant` is not exported yet, and `createCrtRenderer` has the old signature.

- [ ] **Step 8: Change the signature and the variant lookup of the CRT renderer**

Make these six edits in `src/lib/renderers/crt/crtRenderer.ts`. Each `old` text is a unique piece of one line. Replace it and keep the rest of the line.

Edit 1, the imports (lines 1 and 2). The first line is new. The extension `.js` is the rule for imports inside `src/lib`.

Old:

```ts
import { CRT_SCREENS, CRT_STYLES, type CrtStyle, type CrtVariant } from "./crtScreens";
import { CRT_FRAGMENT_SHADER, CRT_VERTEX_SHADER } from "./crtShaders";
```

New:

```ts
import type { FrameRenderer } from "../../attachments/renderLoop.js";
import { CRT_SCREENS, CRT_STYLES, type CrtStyle, type CrtVariant } from "./crtScreens.js";
import { CRT_FRAGMENT_SHADER, CRT_VERTEX_SHADER } from "./crtShaders.js";
```

Edit 2, the variant lookup (line 7). The fix for `toString` lives here. A known name is an own key of `CRT_STYLES`. Every other name is unknown.

Old:

```ts
export const crtStyle = (variant: CrtVariant): CrtStyle => CRT_STYLES[variant] ?? CRT_STYLES.terminal;
```

New:

```ts
export const resolveCrtVariant = (variant: string): CrtVariant => Object.hasOwn(CRT_STYLES, variant) ? (variant as CrtVariant) : "terminal";
export const crtStyle = (variant: CrtVariant): CrtStyle => CRT_STYLES[resolveCrtVariant(variant)];
```

Edit 3, the signature (line 24). There is no `host` parameter, because the only reader of `host` was the `getBoundingClientRect()` call that edit 4 removes.

Old:

```ts
export function createCrtRenderer(host: HTMLElement, canvas: HTMLCanvasElement, getOptions: () => CrtOptions) {
```

New:

```ts
export function createCrtRenderer(canvas: HTMLCanvasElement, getOptions: () => CrtOptions): FrameRenderer {
```

Edit 4, the start of `resize` (line 42). The rest of the line stays.

Old:

```ts
const resize = () => { const bounds = host.getBoundingClientRect(); cssWidth = Math.max(1, bounds.width); cssHeight = Math.max(1, bounds.height);
```

New:

```ts
const resize = (boundsWidth: number, boundsHeight: number) => { cssWidth = Math.max(1, boundsWidth); cssHeight = Math.max(1, boundsHeight);
```

Edit 5, the variant choice in `render` (line 52). The start of the line, up to the semicolon, changes.

Old:

```ts
const options = getOptions(), requested = CRT_STYLES[options.variant] ? options.variant : "terminal";
```

New:

```ts
const options = getOptions(), requested = resolveCrtVariant(options.variant);
```

Edit 6, the call to `resize` at the end of line 53. The text before it stays.

Old:

```ts
lastTextAt = 0; resize(); }
```

New:

```ts
lastTextAt = 0; resize(cssWidth, cssHeight); }
```

The throws `CRT requires WebGL`, `CRT text canvas unavailable`, `Unable to create CRT program` and the others stay, as in React. Edit 6 matches the text once, at the end of line 53. If the editor finds two matches, the match is wrong.

Run: `npx vitest run --project jsdom src/lib/renderers/crt`

Expected: PASS, 16 tests.

- [ ] **Step 9: Check that the CRT module changed only as intended**

```bash
git show 5f054aa:legacy/src/shaders/crt/crtRenderer.ts | diff - src/lib/renderers/crt/crtRenderer.ts | cut -c1-100
```

Expected output, and nothing else:

```text
1,2c1,3
< import { CRT_SCREENS, CRT_STYLES, type CrtStyle, type CrtVariant } from "./crtScreens";
< import { CRT_FRAGMENT_SHADER, CRT_VERTEX_SHADER } from "./crtShaders";
---
> import type { FrameRenderer } from "../../attachments/renderLoop.js";
> import { CRT_SCREENS, CRT_STYLES, type CrtStyle, type CrtVariant } from "./crtScreens.js";
> import { CRT_FRAGMENT_SHADER, CRT_VERTEX_SHADER } from "./crtShaders.js";
7c8,9
< export const crtStyle = (variant: CrtVariant): CrtStyle => CRT_STYLES[variant] ?? CRT_STYLES.termi
---
> export const resolveCrtVariant = (variant: string): CrtVariant => Object.hasOwn(CRT_STYLES, varian
> export const crtStyle = (variant: CrtVariant): CrtStyle => CRT_STYLES[resolveCrtVariant(variant)];
24c26
< export function createCrtRenderer(host: HTMLElement, canvas: HTMLCanvasElement, getOptions: () => 
---
> export function createCrtRenderer(canvas: HTMLCanvasElement, getOptions: () => CrtOptions): FrameR
42c44
<   const resize = () => { const bounds = host.getBoundingClientRect(); cssWidth = Math.max(1, bound
---
>   const resize = (boundsWidth: number, boundsHeight: number) => { cssWidth = Math.max(1, boundsWid
52,53c54,55
<       const options = getOptions(), requested = CRT_STYLES[options.variant] ? options.variant : "t
<       if (requested !== variant) { variant = requested; style = crtStyle(variant); applyStyle(); t
---
>       const options = getOptions(), requested = resolveCrtVariant(options.variant);
>       if (requested !== variant) { variant = requested; style = crtStyle(variant); applyStyle(); t
```

- [ ] **Step 10: Write the failing CRT component test**

Create `src/lib/components/CrtBackground.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/crt/crtRenderer.js', async (importOriginal) => {
	const actual = await importOriginal<typeof import('../renderers/crt/crtRenderer.js')>();
	return {
		...actual,
		createCrtRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import CrtBackground from './CrtBackground.svelte';

describe('CrtBackground', () => {
	beforeEach(() => {
		created.length = 0;
		installFakeObservers();
		setDocumentHidden(false);
		installFakeAnimationFrames();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(CrtBackground, {
			target: document.body,
			props: { variant: 'nintendo', speed: 2 }
		});
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({
			variant: 'nintendo',
			speed: 2,
			typeSpeed: 1,
			motion: 1,
			brightness: 1,
			opacity: 1,
			hue: 0,
			saturation: 1
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ variant: 'terminal' as const, motion: 1 });
		const component = mount(CrtBackground, { target: document.body, props });
		flushSync();

		props.motion = 1.7;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().motion).toBe(1.7);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(CrtBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Screen', typeSpeed: 2 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Screen');
		expect(root.hasAttribute('typeSpeed')).toBe(false);
		unmount(component);
	});

	test('gives the root the default classes, in the React order, and the user class last', () => {
		const component = mount(CrtBackground, { target: document.body, props: { class: 'hero' } });
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(['threeui-background', 'crt', 'crt-terminal', 'hero']);
		expect(root.querySelector(':scope > canvas')).not.toBeNull();
		unmount(component);
	});

	test('sets the root background from the variant and the grade from the props', () => {
		const component = mount(CrtBackground, {
			target: document.body,
			props: { variant: 'blue-screen', opacity: 0.6, hue: 40, saturation: 1.5, brightness: 0.8 }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toContain('crt-blue-screen');
		expect(root.style.background).toBe('rgb(5, 10, 36)');
		expect(root.style.opacity).toBe('0.6');
		expect(root.style.filter).toBe('hue-rotate(40deg) saturate(1.5) brightness(0.8)');
		unmount(component);
	});

	test('changes the root class and background when the variant changes', () => {
		const props = $state<{ variant: 'terminal' | 'nintendo' }>({ variant: 'terminal' });
		const component = mount(CrtBackground, { target: document.body, props });
		const root = document.body.querySelector('div')!;
		expect(root.style.background).toBe('rgb(3, 16, 10)');

		props.variant = 'nintendo';
		flushSync();

		expect([...root.classList]).toContain('crt-nintendo');
		expect(root.style.background).toBe('rgb(10, 16, 48)');
		expect(created).toHaveLength(1);
		unmount(component);
	});

	test.each(['bogus', 'toString', 'constructor', '__proto__'])(
		'shows the terminal look for the unknown variant %s',
		(name) => {
			const component = mount(CrtBackground, {
				target: document.body,
				props: { variant: name as never }
			});
			const root = document.body.querySelector('div')!;

			expect([...root.classList]).toContain('crt-terminal');
			expect(root.style.background).toBe('rgb(3, 16, 10)');
			unmount(component);
		}
	);
});
```

Run: `npx vitest run --project jsdom src/lib/components/CrtBackground`

Expected: FAIL. The component file does not exist yet.

- [ ] **Step 11: Create the CRT component**

The root carries the React inline style: the background from the variant style, the opacity, and the grade filter. The classes keep the React order. The variant name in the class is the resolved one (ruling 9).

Create `src/lib/components/CrtBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		CRT_DEFAULTS,
		createCrtRenderer,
		crtStyle,
		resolveCrtVariant,
		type CrtOptions
	} from '../renderers/crt/crtRenderer.js';
	import '../styles/background.css';

	type Props = Partial<CrtOptions> & Omit<HTMLAttributes<HTMLDivElement>, keyof CrtOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, CRT_DEFAULTS));
	const options = $derived({ ...CRT_DEFAULTS, ...split.options });
	const variant = $derived(resolveCrtVariant(options.variant));
	const background = $derived(crtStyle(variant).background);
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'crt', `crt-${variant}`, className]}
	style:background
	style:opacity={options.opacity}
	style:filter
	{@attach renderLoop(createCrtRenderer, () => options)}
>
	<canvas></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/CrtBackground.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Run: `npx vitest run --project jsdom src/lib/components/CrtBackground`

Expected: PASS, 10 tests.

- [ ] **Step 12: Add the dev route entries**

In `src/routes/dev/canvas/effects.ts`, add `CrtBackground` and `LiquidFormBackground` to the import list from `'#lib'`, in alphabetical position. Add these two entries at the end of the `CANVAS_DEV_EFFECTS` object. If the last entry has no trailing comma, add one first.

```ts
	'liquid-form': LiquidFormBackground,
	crt: CrtBackground,
```

The route `/dev/canvas/liquid-form` and `/dev/canvas/crt` now render the components. The `props` query for `crt` can carry `{"variant":"cinematic"}`.

- [ ] **Step 13: Add the shared test rows**

In `src/lib/components/canvases.svelte.test.ts`, add these two imports after the last component import:

```ts
import LiquidFormBackground from './LiquidFormBackground.svelte';
import CrtBackground from './CrtBackground.svelte';
```

Add these two rows at the end of `PUBLIC_CANVAS_COMPONENTS`, before its closing `];`:

```ts
	['LiquidFormBackground', LiquidFormBackground, 'liquid-form'],
	['CrtBackground', CrtBackground, 'crt'],
```

If the last row has no trailing comma, add one first.

Run: `npx vitest run --project jsdom src/lib/components/canvases`

Expected: PASS. The shared test mounts both components on recording contexts, with no props, and unmounts them without an error.

- [ ] **Step 14: Export the components**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as LiquidFormBackground } from './components/LiquidFormBackground.svelte';
export type { LiquidFormOptions } from './renderers/liquid-form/liquidFormRenderer.js';
export { default as CrtBackground } from './components/CrtBackground.svelte';
export { CRT_VARIANTS } from './renderers/crt/crtRenderer.js';
export type { CrtOptions } from './renderers/crt/crtRenderer.js';
export type { CrtVariant } from './renderers/crt/crtScreens.js';
```

The React file `CrtBackground.tsx` exported `CRT_VARIANTS` and the type `CrtVariant`. A Svelte component cannot re-export them, so the package root does.

- [ ] **Step 15: Add the parity pairs**

Both React routes resolve. The resolver `shaderRoutePath` in `legacy/src/routes.js` builds `/backgrounds/<catalog id>` for the category Backgrounds, and `/backgrounds/<id>/<variant>` for a variant that the catalog entry lists.

| Pair | Reference route | Port route |
| --- | --- | --- |
| `liquid-form` | `/backgrounds/liquid-form` | `/dev/canvas/liquid-form` |
| `crt` | `/backgrounds/crt` | `/dev/canvas/crt` |
| `crt-cinematic` | `/backgrounds/crt/cinematic` | `/dev/canvas/crt`, `variant: cinematic` |
| `crt-blue-screen` | `/backgrounds/crt/blue-screen` | `/dev/canvas/crt`, `variant: blue-screen` |
| `crt-nintendo` | `/backgrounds/crt/nintendo` | `/dev/canvas/crt`, `variant: nintendo` |

The three variant pairs reach screen painters that the terminal pair does not use. In the catalog, the control defaults of each variant equal the component defaults. So `props` holds only `variant`.

Add these objects at the end of the array in `tests/parity/pairs.json`, after the last pair. Add a comma after that pair first.

```json
	{
		"name": "liquid-form",
		"reference": "/backgrounds/liquid-form",
		"port": "/dev/canvas/liquid-form",
		"selector": ".threeui-background.liquid-form",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "crt",
		"reference": "/backgrounds/crt",
		"port": "/dev/canvas/crt",
		"selector": ".threeui-background.crt",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "crt-cinematic",
		"reference": "/backgrounds/crt/cinematic",
		"port": "/dev/canvas/crt",
		"selector": ".threeui-background.crt",
		"props": { "variant": "cinematic" },
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "crt-blue-screen",
		"reference": "/backgrounds/crt/blue-screen",
		"port": "/dev/canvas/crt",
		"selector": ".threeui-background.crt",
		"props": { "variant": "blue-screen" },
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "crt-nintendo",
		"reference": "/backgrounds/crt/nintendo",
		"port": "/dev/canvas/crt",
		"selector": ".threeui-background.crt",
		"props": { "variant": "nintendo" },
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

The liquid form reads the pointer. The parity tool does not move the pointer, so both pages render with the camera at rest. This is correct for the comparison. It does not cover the pointer path. The renderer test `moves the mouse uniform toward the pointer by 5 percent each frame` covers it.

- [ ] **Step 16: Run the checks**

Run: `npm run check`

Expected: no error that names a file of this task. Ignore the known `legacy/vite.config.js` stack trace.

Run: `npx vitest run`

Expected: all tests pass, including the 9, 16, 7 and 10 new tests and the two shared rows.

Run: `node tests/parity/run.mjs liquid-form crt crt-cinematic crt-blue-screen crt-nintendo`

Expected: each pair prints `match`. If a pair does not print `match`, follow the cause list in plan 3a, Task 3, Step 8. The likely causes are a different canvas size from `resize`, or a different number of `render` calls before the capture. The CRT terminal types a fixed number of glyphs per call, so an extra call shows as more text.

- [ ] **Step 17: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the liquid form and CRT backgrounds, and fix the CRT fallback for inherited variant names

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The typography vortex

The React component draws on a 2D canvas, with a second hidden canvas as a pixel layer. It adds four pointer listeners, reads reduced motion once, and writes four `data-` attributes on its root. This task moves the renderer into `src/lib/renderers/typography-vortex/`, and wraps it in `TypographyVortexCanvas.svelte`.

The React wrapper has no work outside the renderer, with three exceptions. It renders a `<span>` hint after the canvas. It sets four static `data-` attributes and `data-mode`. It relies on `community.css` for the font. The wrapper does no font loading and no reduced-motion reading.

**Files:**
- Move (`git mv`): `legacy/src/shaders/typography-vortex/typographyVortexRenderer.ts` to `src/lib/renderers/typography-vortex/typographyVortexRenderer.ts`
- Create: `src/lib/components/TypographyVortexCanvas.svelte`
- Create: `src/lib/styles/fragment-mono.css`
- Create: `src/lib/styles/fonts/fragment-mono.woff2` (a copy of `legacy/src/shaders/fonts/fragment-mono.woff2`)
- Modify: `src/lib/index.ts`, `src/routes/dev/canvas/effects.ts`, `src/lib/components/canvases.svelte.test.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/typography-vortex/typographyVortexRenderer.test.ts`, `src/lib/components/TypographyVortexCanvas.svelte.test.ts`

**Interfaces:**
- Consumes (Task 1): `NOOP_RENDERER` and `FrameRenderer` from `src/lib/attachments/renderLoop.ts`. `renderLoop` takes a third argument from Task 1: the typography vortex component passes `{ renderOnResize: false }` (plan decision 4). `installRecordingContexts`, `callsTo` and `RecordingContext` from `src/lib/test-utils/contexts.ts`. `CANVAS_DEV_EFFECTS` from `src/routes/dev/canvas/effects.ts`. `PUBLIC_CANVAS_COMPONENTS` from `src/lib/components/canvases.svelte.test.ts`.
- Produces: the public component `TypographyVortexCanvas`. The public types `TypographyVortexOptions` and `TypographyVortexMode`. The factory `createTypographyVortexRenderer(canvas, getOptions): FrameRenderer` and the constant `TYPOGRAPHY_VORTEX_DEFAULTS`. The stylesheet `src/lib/styles/fragment-mono.css`, which any later component that uses the font must import.

- [ ] **Step 1: Copy the font and add its stylesheet**

React declares the font in `community.css` (lines 255 to 261), and the file sits in `legacy/src/shaders/fonts/`. The port has neither. The renderer draws its rings with `"ThreeUI Fragment Mono"`, and the hint uses it too. The `@font-face` rule goes in its own stylesheet, as `background.css` does for the base class.

```bash
mkdir -p src/lib/styles/fonts
cp legacy/src/shaders/fonts/fragment-mono.woff2 src/lib/styles/fonts/fragment-mono.woff2
cmp legacy/src/shaders/fonts/fragment-mono.woff2 src/lib/styles/fonts/fragment-mono.woff2 && echo font identical
```

Expected output: `font identical`.

Create `src/lib/styles/fragment-mono.css`. The rule is `community.css` lines 255 to 261, with tab indentation:

```css
@font-face {
	font-family: "ThreeUI Fragment Mono";
	font-style: normal;
	font-weight: 400;
	font-display: swap;
	src: url("./fonts/fragment-mono.woff2") format("woff2");
}
```

- [ ] **Step 2: Write the failing renderer test**

Create `src/lib/renderers/typography-vortex/typographyVortexRenderer.test.ts`. The test runs the real renderer on recording contexts. The speed test uses the first ring. On a 300 pixel wide host, that ring has radius 26, so its speed is `(0.05 + 40 / 86) * 0.35`. The first `rotate` call on the layer context is that ring.

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	TYPOGRAPHY_VORTEX_DEFAULTS,
	createTypographyVortexRenderer,
	type TypographyVortexOptions
} from './typographyVortexRenderer.js';

let contexts: RecordingContext[];

beforeEach(() => {
	contexts = installRecordingContexts();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function stubMotion(reduced: boolean) {
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced, media: query }));
}

/** A host of 300 by 150 pixels at the page origin, with a canvas, and a renderer on it. */
function mountRenderer(options: Partial<TypographyVortexOptions> = {}, reduced = false) {
	stubMotion(reduced);
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	host.getBoundingClientRect = () =>
		({ width: 300, height: 150, top: 0, left: 0, right: 300, bottom: 150, x: 0, y: 0, toJSON() {} }) as DOMRect;
	document.body.append(host);

	let current: TypographyVortexOptions = { ...TYPOGRAPHY_VORTEX_DEFAULTS, ...options };
	const renderer = createTypographyVortexRenderer(canvas, () => current);
	renderer.resize(300, 150);

	return {
		host,
		canvas,
		renderer,
		setOptions(next: Partial<TypographyVortexOptions>) {
			current = { ...current, ...next };
		},
		main: () => contexts.find((context) => context.canvas === canvas)!,
		layer: () =>
			contexts.find((context) => (context.attributes as { willReadFrequently?: boolean } | undefined)?.willReadFrequently)!
	};
}

function pointer(host: HTMLElement, type: string, x: number, y: number) {
	host.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
}

function renderFrames(renderer: { render(now: number): void }, from: number, count: number) {
	for (let index = 0; index < count; index += 1) renderer.render(from + index * 16);
}

describe('createTypographyVortexRenderer', () => {
	test('opens the main context and a layer context that is read often', () => {
		const { main, layer } = mountRenderer();

		expect(main().kind).toBe('2d');
		expect(layer().kind).toBe('2d');
		expect(layer().attributes).toEqual({ willReadFrequently: true });
		expect(layer().canvas).not.toBe(main().canvas);
	});

	test('returns the no-op renderer, and does not throw, when there is no 2d context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		stubMotion(false);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		const renderer = createTypographyVortexRenderer(canvas, () => TYPOGRAPHY_VORTEX_DEFAULTS);

		expect(renderer).toBe(NOOP_RENDERER);
		expect(() => {
			renderer.resize(300, 150);
			renderer.render(0);
			renderer.dispose();
		}).not.toThrow();
	});

	describe('resize', () => {
		test('sizes both canvases by the device pixel ratio and sets the context transform', () => {
			vi.stubGlobal('devicePixelRatio', 1.5);
			const { canvas, renderer, main, layer } = mountRenderer();

			renderer.resize(300, 150);

			expect(canvas.width).toBe(450);
			expect(canvas.height).toBe(225);
			expect(layer().canvas.width).toBe(450);
			expect(layer().canvas.height).toBe(225);
			expect(callsTo(main(), 'setTransform').at(-1)).toEqual([1.5, 0, 0, 1.5, 0, 0]);
			expect(callsTo(layer(), 'setTransform').at(-1)).toEqual([1.5, 0, 0, 1.5, 0, 0]);
		});

		test('caps the device pixel ratio at 2', () => {
			vi.stubGlobal('devicePixelRatio', 3);
			const { canvas, renderer } = mountRenderer();

			renderer.resize(300, 150);

			expect(canvas.width).toBe(600);
			expect(canvas.height).toBe(300);
		});

		test('keeps a size of at least one pixel', () => {
			vi.stubGlobal('devicePixelRatio', 1);
			const { canvas, renderer } = mountRenderer();

			renderer.resize(0, 0);

			expect(canvas.width).toBe(1);
			expect(canvas.height).toBe(1);
		});
	});

	describe('render', () => {
		test('fills the background by mode', () => {
			const dark = mountRenderer({ mode: 'dark' });
			dark.renderer.render(0);
			expect(dark.main().sets).toContainEqual({ name: 'fillStyle', value: '#151515' });
			expect(dark.main().sets).not.toContainEqual({ name: 'fillStyle', value: '#eef1f6' });

			const light = mountRenderer({ mode: 'light' });
			light.renderer.render(0);
			expect(light.main().sets).toContainEqual({ name: 'fillStyle', value: '#eef1f6' });
			expect(light.main().sets).not.toContainEqual({ name: 'fillStyle', value: '#151515' });
		});

		test('treats an unknown mode as dark', () => {
			const { renderer, main } = mountRenderer({ mode: 'sepia' as never });

			renderer.render(0);

			expect(main().sets).toContainEqual({ name: 'fillStyle', value: '#151515' });
		});

		test('draws the ring text in the ink of the mode', () => {
			const dark = mountRenderer({ mode: 'dark' });
			dark.renderer.render(0);
			const darkInk = contexts.some((context) =>
				context.sets.some(
					(set) => set.name === 'fillStyle' && String(set.value).startsWith('rgba(211,211,206,')
				)
			);
			expect(darkInk).toBe(true);

			contexts.length = 0;
			const light = mountRenderer({ mode: 'light' });
			light.renderer.render(0);
			const lightInk = contexts.some((context) =>
				context.sets.some(
					(set) => set.name === 'fillStyle' && String(set.value).startsWith('rgba(42,44,52,')
				)
			);
			expect(lightInk).toBe(true);
		});

		test('turns the rings by speed: one more unit of speed adds the first ring speed per second', () => {
			// The first ring has radius 26 on a 300 pixel host, so its speed is (0.05 + 40 / 86) * 0.35.
			const ringSpeed = (0.05 + 40 / (26 + 60)) * 0.35;
			const rotationAt = (speed: number) => {
				contexts.length = 0;
				const { renderer, layer } = mountRenderer({ speed });
				renderer.render(1000);
				return callsTo(layer(), 'rotate')[0][0] as number;
			};

			expect(rotationAt(2) - rotationAt(1)).toBeCloseTo(ringSpeed, 2);
		});

		test('builds the rings once, and again when the phrase changes', () => {
			const { renderer, setOptions } = mountRenderer();

			renderer.render(0);
			const afterFirst = contexts.length;
			renderer.render(16);
			expect(contexts.length).toBe(afterFirst);

			setOptions({ speed: 2 });
			renderer.render(32);
			expect(contexts.length).toBe(afterFirst);

			setOptions({ phrase: 'ORBIT ' });
			renderer.render(48);
			expect(contexts.length).toBeGreaterThan(afterFirst);
		});

		test('builds the rings again after a resize', () => {
			const { renderer } = mountRenderer();
			renderer.render(0);
			const afterFirst = contexts.length;

			renderer.resize(400, 200);
			renderer.render(16);

			expect(contexts.length).toBeGreaterThan(afterFirst);
		});

		test('masks the left edge for ambient dust unless motion is reduced', () => {
			const motion = mountRenderer();
			motion.renderer.render(0);
			expect(callsTo(motion.layer(), 'createLinearGradient')).toHaveLength(1);

			contexts.length = 0;
			const reduced = mountRenderer({}, true);
			reduced.renderer.render(0);
			expect(callsTo(reduced.layer(), 'createLinearGradient')).toHaveLength(0);
		});
	});

	describe('pointer', () => {
		test('moves the dissolve mask to the pointer, relative to the host', () => {
			const { host, renderer, layer } = mountRenderer();

			pointer(host, 'pointermove', 100, 50);
			renderFrames(renderer, 100, 4);

			const gradients = callsTo(layer(), 'createRadialGradient');
			expect(gradients.length).toBeGreaterThan(0);
			expect(gradients.at(-1)!.slice(0, 2)).toEqual([100, 50]);
		});

		test('clamps the pointer to the host bounds', () => {
			const { host, renderer, layer } = mountRenderer();

			pointer(host, 'pointermove', 900, -40);
			renderFrames(renderer, 100, 4);

			expect(callsTo(layer(), 'createRadialGradient').at(-1)!.slice(0, 2)).toEqual([300, 0]);
		});

		test('reports the dissolve state every fifth frame: ambient, active, recovering', () => {
			const { host, renderer } = mountRenderer();

			renderFrames(renderer, 0, 5);
			expect(host.dataset.dissolveState).toBe('ambient');

			pointer(host, 'pointerenter', 100, 50);
			renderFrames(renderer, 100, 5);
			expect(host.dataset.dissolveState).toBe('active');
			expect(Number(host.dataset.dissolveStrength)).toBeGreaterThan(0.02);

			pointer(host, 'pointerleave', 100, 50);
			renderFrames(renderer, 200, 5);
			expect(host.dataset.dissolveState).toBe('recovering');
		});

		test('does not dissolve when motion is reduced', () => {
			const { host, renderer, layer } = mountRenderer({}, true);

			pointer(host, 'pointermove', 100, 50);
			renderFrames(renderer, 100, 5);

			expect(host.dataset.dissolveState).toBe('reduced');
			expect(host.dataset.dissolveStrength).toBe('0.00');
			expect(callsTo(layer(), 'createRadialGradient')).toHaveLength(0);
		});
	});

	describe('suction', () => {
		test('starts on pointer down, draws the sink at the pointer, and ends after the duration', () => {
			const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer, main } = mountRenderer({ suctionDuration: 920 });

			pointer(host, 'pointerdown', 100, 50);
			expect(host.dataset.suctionState).toBe('active');

			renderFrames(renderer, 1500, 5);
			expect(host.dataset.dissolveState).toBe('suction');
			expect(host.dataset.suctionState).toBe('active');
			// Progress is (1500 - 1000) / 920, so the sink ring has radius 5 + progress * 22.
			const sink = callsTo(main(), 'arc').find((args) => args[0] === 100 && args[1] === 50);
			expect(sink).toBeDefined();
			expect(sink![2] as number).toBeCloseTo(5 + (500 / 920) * 22, 1);

			renderFrames(renderer, 2500, 5);
			expect(host.dataset.suctionState).toBe('idle');
			expect(host.dataset.dissolveState).not.toBe('suction');
			now.mockRestore();
		});

		test('uses the suction duration option for the end of the suction', () => {
			vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer } = mountRenderer({ suctionDuration: 300 });

			pointer(host, 'pointerdown', 100, 50);
			renderFrames(renderer, 1400, 5);

			expect(host.dataset.suctionState).toBe('idle');
		});

		test('does not draw a suction sink when motion is reduced', () => {
			vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer, main } = mountRenderer({}, true);

			pointer(host, 'pointerdown', 100, 50);
			renderFrames(renderer, 1500, 5);

			expect(host.dataset.dissolveState).toBe('reduced');
			expect(callsTo(main(), 'arc').filter((args) => args[0] === 100 && args[1] === 50)).toHaveLength(0);
		});
	});

	describe('dispose', () => {
		test('removes the pointer listeners', () => {
			const { host, renderer } = mountRenderer();

			renderer.dispose();
			pointer(host, 'pointerdown', 100, 50);

			expect(host.dataset.suctionState).toBeUndefined();
		});

		test('adds no listener to the document, and no frame or observer of its own', () => {
			const addDocument = vi.spyOn(document, 'addEventListener');
			const requestFrame = vi.fn();
			vi.stubGlobal('requestAnimationFrame', requestFrame);
			vi.stubGlobal('ResizeObserver', vi.fn());
			vi.stubGlobal('IntersectionObserver', vi.fn());

			const { renderer } = mountRenderer();
			renderer.render(0);
			renderer.dispose();

			expect(addDocument).not.toHaveBeenCalled();
			expect(requestFrame).not.toHaveBeenCalled();
			expect(ResizeObserver).not.toHaveBeenCalled();
			expect(IntersectionObserver).not.toHaveBeenCalled();
		});
	});
});
```

- [ ] **Step 3: Run the test and see it fail**

```bash
npx vitest run --project jsdom src/lib/renderers/typography-vortex
```

Expected: the run fails with `Failed to resolve import "./typographyVortexRenderer.js"`, because the module is not in the port yet.

- [ ] **Step 4: Move the renderer**

```bash
mkdir -p src/lib/renderers/typography-vortex
git mv legacy/src/shaders/typography-vortex/typographyVortexRenderer.ts src/lib/renderers/typography-vortex/typographyVortexRenderer.ts
```

The wrapper `legacy/src/shaders/typography-vortex/TypographyVortexCanvas.tsx` stays in `legacy/` as the record, as in plan 3b.

- [ ] **Step 5: Apply the nine edits to the moved renderer**

These are the only changes to the module. Apply them in order, with the Edit tool. Each "Before" text occurs exactly once in the file. Do not run Prettier on the file. Every other line stays as React had it, including the long lines.

**Edit 1: Add the import of the frame types.** The renderer needs `NOOP_RENDERER` and `FrameRenderer` from Task 1. This line is new.

Before:

```ts
export type TypographyVortexMode = "dark" | "light";

```

After:

```ts
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";

export type TypographyVortexMode = "dark" | "light";

```

**Edit 2: Add the defaults.** Lines 16 to 25 of `TypographyVortexCanvas.tsx` move here, verbatim, and gain `export`. The options type already exists in this module, at lines 3 to 12 of the renderer.

Before:

```ts
  suctionDuration: number;
};

function resolveMode
```

After:

```ts
  suctionDuration: number;
};

export const TYPOGRAPHY_VORTEX_DEFAULTS = {
  mode: "dark" as const,
  phrase: "SABLE / SYSTEMS IN MOTION / ",
  speed: 1,
  ringGrowth: 1.21,
  opacity: 1,
  dissolveRadius: 1,
  particleAmount: 1,
  suctionDuration: 920,
} as const;

function resolveMode
```

**Edit 3: Change the signature.** The `host` parameter goes away. The host is the parent of the canvas, which is the root `<div>` of the component. The function returns a `FrameRenderer`.

Before:

```ts
export function createTypographyVortexRenderer(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  getOptions: () => TypographyVortexOptions,
) {
  const context
```

After:

```ts
export function createTypographyVortexRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => TypographyVortexOptions,
): FrameRenderer {
  const host = canvas.parentElement as HTMLElement;
  const context
```

**Edit 4: Return the no-op renderer.**

If a context was missing, React returned an empty cleanup function (renderer line 72). Plan decision 3 says the port returns `NOOP_RENDERER`.

Before:

```ts
if (!context || !layerContext) return () => undefined;
```

After:

```ts
if (!context || !layerContext) return NOOP_RENDERER;
```

**Edit 5: Delete the frame and visibility variables.** Renderer lines 88 and 89. `renderLoop` owns the loop. The name `stateFrame` on line 87 is the dataset counter and stays.

Before:

```ts
  let stateFrame = 0;
  let frame = 0;
  let visible = true;

```

After:

```ts
  let stateFrame = 0;

```

**Edit 6: Change `resize` to take the size.** Renderer lines 156 to 159. The parameters cannot be named `width` and `height`, because the renderer keeps its own `width` and `height` variables in the closure. A parameter with that name will hide them. The two parameters are `nextWidth` and `nextHeight`. The `getBoundingClientRect()` line goes away, because nothing else in `resize` reads `bounds`.

Before:

```ts
  const resize = () => {
    const bounds = host.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);

```

After:

```ts
  const resize = (nextWidth: number, nextHeight: number) => {
    width = Math.max(1, nextWidth);
    height = Math.max(1, nextHeight);

```

**Edit 7: Delete the `animate` function.** Renderer lines 424 to 427. `renderLoop` schedules the frames, and it pauses them on a hidden document.

Delete these four lines, and keep no blank line in their place.

```ts
  const animate = (time: number) => {
    draw(time);
    frame = visible && !document.hidden ? requestAnimationFrame(animate) : 0;
  };
```

**Edit 8: Delete the visibility handler and the observers.** Renderer lines 449 to 460. `renderLoop` owns the `ResizeObserver`, the `IntersectionObserver` and the `visibilitychange` listener.

Before:

```ts
  const onVisibility = () => {
    if (!document.hidden && visible && !frame) frame = requestAnimationFrame(animate);
  };
  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(animate);
    if (!visible && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });

```

After:

```ts

```

**Edit 9: Return the `FrameRenderer`.** Renderer lines 466 to 480. The four pointer listeners stay, and so do their four removals. The `visibilitychange` listener, the observers, the first `resize()` call and the first frame request go away. The old `draw` function becomes `render`.

Before:

```ts
  document.addEventListener("visibilitychange", onVisibility);
  resizeObserver.observe(host);
  intersectionObserver.observe(host);
  resize();
  frame = requestAnimationFrame(animate);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    host.removeEventListener("pointerenter", locatePointer);
    host.removeEventListener("pointermove", locatePointer);
    host.removeEventListener("pointerleave", onPointerLeave);
    host.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
```

After:

```ts

  return {
    resize,
    render: draw,
    dispose() {
      host.removeEventListener("pointerenter", locatePointer);
      host.removeEventListener("pointermove", locatePointer);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
    },
  };
}
```


- [ ] **Step 6: Run the renderer test and see it pass**

```bash
npx vitest run --project jsdom src/lib/renderers/typography-vortex
```

Expected: `Tests  21 passed (21)`.

- [ ] **Step 7: Check that the module differs from React only by the nine edits**

The reference commit `3e8c4cf` holds the original, because the `git mv` removed the file from `legacy/` in the working tree.

```bash
git show 3e8c4cf:legacy/src/shaders/typography-vortex/typographyVortexRenderer.ts > /tmp/vortex-react.ts
diff /tmp/vortex-react.ts src/lib/renderers/typography-vortex/typographyVortexRenderer.ts
rm /tmp/vortex-react.ts
```

Expected output, exactly (the line numbers are those of the React file and the port file):

```text
0a1,2
> import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
> 
13a16,26
> export const TYPOGRAPHY_VORTEX_DEFAULTS = {
>   mode: "dark" as const,
>   phrase: "SABLE / SYSTEMS IN MOTION / ",
>   speed: 1,
>   ringGrowth: 1.21,
>   opacity: 1,
>   dissolveRadius: 1,
>   particleAmount: 1,
>   suctionDuration: 920,
> } as const;
> 
65d77
<   host: HTMLElement,
68c80,81
< ) {
---
> ): FrameRenderer {
>   const host = canvas.parentElement as HTMLElement;
72c85
<   if (!context || !layerContext) return () => undefined;
---
>   if (!context || !layerContext) return NOOP_RENDERER;
88,89d100
<   let frame = 0;
<   let visible = true;
156,159c167,169
<   const resize = () => {
<     const bounds = host.getBoundingClientRect();
<     width = Math.max(1, bounds.width);
<     height = Math.max(1, bounds.height);
---
>   const resize = (nextWidth: number, nextHeight: number) => {
>     width = Math.max(1, nextWidth);
>     height = Math.max(1, nextHeight);
424,427d433
<   const animate = (time: number) => {
<     draw(time);
<     frame = visible && !document.hidden ? requestAnimationFrame(animate) : 0;
<   };
449,460d454
<   const onVisibility = () => {
<     if (!document.hidden && visible && !frame) frame = requestAnimationFrame(animate);
<   };
<   const resizeObserver = new ResizeObserver(resize);
<   const intersectionObserver = new IntersectionObserver(([entry]) => {
<     visible = entry?.isIntersecting ?? true;
<     if (visible && !frame && !document.hidden) frame = requestAnimationFrame(animate);
<     if (!visible && frame) {
<       cancelAnimationFrame(frame);
<       frame = 0;
<     }
<   });
466,470d459
<   document.addEventListener("visibilitychange", onVisibility);
<   resizeObserver.observe(host);
<   intersectionObserver.observe(host);
<   resize();
<   frame = requestAnimationFrame(animate);
472,480c461,469
<   return () => {
<     if (frame) cancelAnimationFrame(frame);
<     resizeObserver.disconnect();
<     intersectionObserver.disconnect();
<     host.removeEventListener("pointerenter", locatePointer);
<     host.removeEventListener("pointermove", locatePointer);
<     host.removeEventListener("pointerleave", onPointerLeave);
<     host.removeEventListener("pointerdown", onPointerDown);
<     document.removeEventListener("visibilitychange", onVisibility);
---
>   return {
>     resize,
>     render: draw,
>     dispose() {
>       host.removeEventListener("pointerenter", locatePointer);
>       host.removeEventListener("pointermove", locatePointer);
>       host.removeEventListener("pointerleave", onPointerLeave);
>       host.removeEventListener("pointerdown", onPointerDown);
>     },
```

If any other line differs, undo that change. Then check that the wrapper defaults match the moved constant:

```bash
diff <(git show 3e8c4cf:legacy/src/shaders/typography-vortex/TypographyVortexCanvas.tsx | sed -n '16,25p') <(sed -n '16,25p' src/lib/renderers/typography-vortex/typographyVortexRenderer.ts) && echo defaults verbatim
```

Expected output: `defaults verbatim`.

- [ ] **Step 8: Write the failing component test**

Create `src/lib/components/TypographyVortexCanvas.svelte.test.ts`. The spy wraps the real renderer, so the test runs the real code on a recording context. One test guards a Svelte detail. A prop change must keep the state that the renderer writes to the root. The root has a spread of attributes, and a prop change must not reset `data-dissolve-state`.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

// The spy wraps the real renderer, so that the component runs the real code on a recording context.
vi.mock('../renderers/typography-vortex/typographyVortexRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/typography-vortex/typographyVortexRenderer.js')>();
	return {
		...actual,
		createTypographyVortexRenderer: vi.fn(
			(canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				return actual.createTypographyVortexRenderer(canvas, getOptions as never);
			}
		)
	};
});

import TypographyVortexCanvas from './TypographyVortexCanvas.svelte';

describe('TypographyVortexCanvas', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		created.length = 0;
		installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { speed: 2, mode: 'light' }
		});
		flushSync();

		expect(created[0].getOptions()).toEqual({
			mode: 'light',
			phrase: 'SABLE / SYSTEMS IN MOTION / ',
			speed: 2,
			ringGrowth: 1.21,
			opacity: 1,
			dissolveRadius: 1,
			particleAmount: 1,
			suctionDuration: 920
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().speed).toBe(3);
		unmount(component);
	});

	test('renders the root, the canvas and the hint as React did', () => {
		const component = mount(TypographyVortexCanvas, { target: document.body });
		const root = document.body.querySelector('div')!;
		const canvas = root.querySelector('canvas')!;

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['typography-vortex-component', 'typography-vortex-component--dark'])
		);
		expect(root.dataset).toMatchObject({
			mode: 'dark',
			dissolveState: 'ambient',
			suctionState: 'idle',
			particles: '0',
			dissolveStrength: '0.00'
		});
		expect(canvas.getAttribute('aria-label')).toBe('Interactive typography vortex');
		expect(root.querySelector('.typography-vortex-component__hint')!.textContent).toBe(
			'MOVE / DISSOLVE · CLICK / SUCTION'
		);
		unmount(component);
	});

	test('puts the mode in the class and in data-mode, and follows a mode change', () => {
		const props = $state<{ mode: 'dark' | 'light' }>({ mode: 'light' });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		const root = document.body.querySelector('div')!;

		expect(root.classList.contains('typography-vortex-component--light')).toBe(true);
		expect(root.dataset.mode).toBe('light');

		props.mode = 'dark';
		flushSync();

		expect(root.classList.contains('typography-vortex-component--light')).toBe(false);
		expect(root.classList.contains('typography-vortex-component--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		unmount(component);
	});

	test('puts the class prop after the root classes', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect(root.className).toMatch(
			/^typography-vortex-component typography-vortex-component--dark hero(\s|$)/
		);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { id: 'vortex', 'aria-label': 'Vortex', phrase: 'ORBIT ', suctionDuration: 500 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('vortex');
		expect(root.getAttribute('aria-label')).toBe('Vortex');
		expect(root.hasAttribute('phrase')).toBe(false);
		expect(root.hasAttribute('suctionduration')).toBe(false);
		unmount(component);
	});

	test('keeps the state that the renderer writes to the root when a prop changes', () => {
		const props = $state<{ mode: 'dark' | 'light' }>({ mode: 'dark' });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector('div')!;

		root.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0 }));
		for (let index = 1; index <= 5; index += 1) frames.step(index * 16);
		expect(root.dataset.dissolveState).toBe('active');

		props.mode = 'light';
		flushSync();

		expect(root.dataset.mode).toBe('light');
		expect(root.dataset.dissolveState).toBe('active');
		unmount(component);
	});

	test('stops listening to the pointer when it unmounts', () => {
		const component = mount(TypographyVortexCanvas, { target: document.body });
		flushSync();
		const root = document.body.querySelector('div')!;

		unmount(component);
		root.dispatchEvent(new MouseEvent('pointerdown', { clientX: 0, clientY: 0 }));

		expect(root.dataset.suctionState).toBe('idle');
	});
});
```

- [ ] **Step 9: Run the test and see it fail**

```bash
npx vitest run --project jsdom src/lib/components/TypographyVortexCanvas
```

Expected: the run fails with `Failed to resolve import "./TypographyVortexCanvas.svelte"`.

- [ ] **Step 10: Write the component**

Create `src/lib/components/TypographyVortexCanvas.svelte`.

The root keeps the React classes and no others. React did not use `threeui-background`, because `community.css` lists `.typography-vortex-component` in the shared root rule (lines 6 to 16). So the component does not import `background.css`. It copies the root rules instead. The `<style>` block holds every `community.css` rule for `.typography-vortex-component*`, in the source order, split as React split them:

| Rule | `community.css` lines |
| --- | --- |
| root size and overflow, from the shared rule | 2 to 16 |
| light background | 146 to 148 |
| light hint colour | 150 to 152 |
| container, colour, background, font | 264 to 270 |
| noise layer `::after` | 281 to 292 |
| position, isolation, touch action, cursor | 348 to 353 |
| canvas | 355 to 361 |
| hint, shared part | 363 to 370 |
| hint position | 372 to 375 |

No selector needs `:global()`. The root, the canvas and the hint are all in the markup of this component. The class `typography-vortex-component--light` is built in a template string, and Svelte keeps its rules. Step 11 checks that.

The data attributes `data-dissolve-state`, `data-suction-state`, `data-particles` and `data-dissolve-strength` are static strings. The renderer changes them through `host.dataset`. Only `data-mode` depends on a prop.

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		TYPOGRAPHY_VORTEX_DEFAULTS,
		createTypographyVortexRenderer,
		type TypographyVortexOptions
	} from '../renderers/typography-vortex/typographyVortexRenderer.js';
	import '../styles/fragment-mono.css';

	type Props = Partial<TypographyVortexOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof TypographyVortexOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, TYPOGRAPHY_VORTEX_DEFAULTS));
	const options: TypographyVortexOptions = $derived({
		...TYPOGRAPHY_VORTEX_DEFAULTS,
		...split.options
	});
</script>

<div
	{...split.attrs}
	class={[
		'typography-vortex-component',
		`typography-vortex-component--${options.mode}`,
		className
	]}
	data-mode={options.mode}
	data-dissolve-state="ambient"
	data-suction-state="idle"
	data-particles="0"
	data-dissolve-strength="0.00"
	{@attach renderLoop(createTypographyVortexRenderer, () => options, { renderOnResize: false })}
>
	<canvas aria-label="Interactive typography vortex"></canvas>
	<span class="typography-vortex-component__hint">MOVE / DISSOLVE · CLICK / SUCTION</span>
</div>

<style>
	.typography-vortex-component {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
	}

	.typography-vortex-component.typography-vortex-component--light {
		background: #eef1f6;
	}

	.typography-vortex-component--light .typography-vortex-component__hint {
		color: rgba(28, 30, 38, 0.55);
	}

	.typography-vortex-component {
		container-type: inline-size;
		color: #ecece8;
		background: #0b0b0b;
		font-family: 'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
	}

	.typography-vortex-component::after {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
		content: '';
		opacity: 0.12;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
		mix-blend-mode: soft-light;
	}

	.typography-vortex-component {
		position: relative;
		isolation: isolate;
		touch-action: none;
		cursor: crosshair;
	}

	.typography-vortex-component canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}

	.typography-vortex-component__hint {
		position: absolute;
		z-index: 6;
		color: #62625e;
		font: 400 9px/1 'ThreeUI Fragment Mono', ui-monospace, monospace;
		letter-spacing: 0.1em;
	}

	.typography-vortex-component__hint {
		right: 18px;
		bottom: 16px;
	}
</style>
```

- [ ] **Step 11: Check the component with the Svelte autofixer and the compiler**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/TypographyVortexCanvas.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []`.

Then check that the compiler keeps the light-mode rules and raises no warning:

```bash
node --input-type=module -e "
import { compile } from 'svelte/compiler';
import fs from 'node:fs';
const result = compile(fs.readFileSync('src/lib/components/TypographyVortexCanvas.svelte', 'utf8'), { filename: 'TypographyVortexCanvas.svelte', generate: 'client', css: 'external' });
console.log(result.css.code.includes('typography-vortex-component--light'), result.warnings.map((warning) => warning.code));
" < /dev/null
```

Expected output: `true []`.

- [ ] **Step 12: Run the component test and see it pass**

```bash
npx vitest run --project jsdom src/lib/components/TypographyVortexCanvas
```

Expected: `Tests  8 passed (8)`.

- [ ] **Step 13: Export the component and its types**

Append these two lines to the end of `src/lib/index.ts`, after the lines of the earlier tasks:

```ts
export { default as TypographyVortexCanvas } from './components/TypographyVortexCanvas.svelte';
export type {
	TypographyVortexMode,
	TypographyVortexOptions
} from './renderers/typography-vortex/typographyVortexRenderer.js';
```

- [ ] **Step 14: Add the component to the dev route**

In `src/routes/dev/canvas/effects.ts`, add `TypographyVortexCanvas` to the import from `#lib`, in alphabetical order with the other names. Add this entry to `CANVAS_DEV_EFFECTS`, after the last entry of the earlier tasks:

```ts
	'typography-vortex': TypographyVortexCanvas,
```

The key is the catalog id (`legacy/src/data/shaders.tsx`, line 3927). The route `/dev/canvas/typography-vortex` now renders the component in `DevStage`.

- [ ] **Step 15: Add the shared test row**

In `src/lib/components/canvases.svelte.test.ts`, add the import next to the other component imports:

```ts
import TypographyVortexCanvas from './TypographyVortexCanvas.svelte';
```

Add this row at the end of `PUBLIC_CANVAS_COMPONENTS`:

```ts
	['TypographyVortexCanvas', TypographyVortexCanvas, 'typography-vortex-component'],
```

At creation, the renderer calls `window.matchMedia`, as React did. jsdom has no `matchMedia`. If the `beforeEach` of that file does not stub it yet, add this line to the `beforeEach`:

```ts
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
```

The recording context must also answer method calls on the objects that `createLinearGradient` and `createRadialGradient` return, because the renderer calls `addColorStop` on them. Run the shared test to check both:

```bash
npx vitest run --project jsdom src/lib/components/canvases.svelte.test.ts
```

Expected: all rows pass, including `TypographyVortexCanvas`. If the row fails with `matchMedia is not a function`, add the stub above. If it fails with `addColorStop is not a function`, fix `src/lib/test-utils/contexts.ts` from Task 1 so that a `create*` result answers every method call.

- [ ] **Step 16: Add the parity pair**

The reference route is `/text-animation/typography-vortex`. The catalog category is `Text Animation` (`legacy/src/data/shaders.tsx`, line 3943), and `categoryRouteSegment` in `legacy/src/routes.js` turns it into `text-animation`. The pairs for `threeui-intro` and `particle-wordmark` in the same category use the same prefix.

The root has no `threeui-background` class, so the selector is the root class alone. The catalog control defaults equal the component defaults, so the pair has no `props`. They are `mode` dark, `speed` 1, `ringGrowth` 1.21, `opacity` 1, `dissolveRadius` 1, `particleAmount` 1 and `suctionDuration` 920.

Append this object to the array in `tests/parity/pairs.json`, after the last pair, with a comma after the previous object:

```json
	{
		"name": "typography-vortex",
		"reference": "/text-animation/typography-vortex",
		"port": "/dev/canvas/typography-vortex",
		"selector": ".typography-vortex-component",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Check that the file is still valid JSON:

```bash
node -e "const pairs = JSON.parse(require('fs').readFileSync('tests/parity/pairs.json', 'utf8')); console.log(pairs.find((pair) => pair.name === 'typography-vortex').port)"
```

Expected output: `/dev/canvas/typography-vortex`.

- [ ] **Step 17: Run the checks**

```bash
npx vitest run --project jsdom src/lib/renderers/typography-vortex src/lib/components/TypographyVortexCanvas src/lib/components/canvases.svelte.test.ts
npm run check
```

Expected: every test passes, and `svelte-check found 0 errors and 0 warnings`.

Then look at the component. Run `npm run dev`, open `http://localhost:5173/dev/canvas/typography-vortex`, and check four things. The rings turn. The mouse dissolves the glyphs under the pointer and sheds dust. A click pulls the dust into the click point. The hint `MOVE / DISSOLVE · CLICK / SUCTION` sits at the bottom right. Stop the server with Ctrl+C.

- [ ] **Step 18: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the typography vortex canvas to Svelte

Move the Canvas 2D renderer into renderers/typography-vortex with the allowed
edits only, and wrap it in TypographyVortexCanvas. Port the Fragment Mono font
rule, the community.css rules, a recording-context renderer test, a component
test, the dev route entry and the parity pair.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The energy orb and the globe collection

This task ports `GlobeCollection`, the public component, and `EnergyOrb`, the internal component that is its one variant. The package does not export `EnergyOrb`, so it goes in `src/lib/renderers/energy-orb/` (plan decision 1).

| Component | React source | Catalog id | Root class | Public |
| --- | --- | --- | --- | --- |
| `GlobeCollection` | `globe/GlobeCollection.tsx:6` | `energy-orb` | `energy-orb` | yes |
| `EnergyOrb` | `energy-orb/EnergyOrb.tsx:71` | none | `energy-orb` | no |

Read these rulings before you start.

1. Two canvases. `renderLoop` gives the renderer the first `<canvas>` in the host. In the React markup, the first canvas is the star canvas (`EnergyOrb.tsx:248`). So the factory parameter is `starCanvas`. The renderer finds the shader canvas by its class `energy-orb__shader`. React lines 79-82 become three new lines. Step 4 shows the exact edit.
2. The resize parameters. The React effect has its own `let width` and `let height` (lines 130-131), and `drawStars` reads them. If the parameters have the names `width` and `height`, lines 139-140 set the parameters. Then the star field stays at 1 by 1 pixel. So the parameters are `cssWidth` and `cssHeight`, as in `condensationRenderer.ts`. The renderer test "draws one star for each 4200 square pixels" fails with the other names.
3. The options type. The React props type has optional fields. The renderer reads every field without a check, as React did with `{ ...ENERGY_ORB_DEFAULTS, ...props }`. So the getter returns `ResolvedEnergyOrbOptions`, which is `Required<EnergyOrbOptions>`. The props type itself stays verbatim.
4. Reduced motion. The renderer reads `prefers-reduced-motion` at the same place as React (line 128) and follows its `change` event (lines 215-217, 228). Under reduced motion, the stars stand still and do not twinkle (lines 170, 176). The orb shader still moves, because line 192 does not read `reducedMotion`. React kept its frame loop running. So the port adds no pause and no static frame.
5. No pointer. The catalog text says "pointer-responsive", but `EnergyOrb.tsx` adds no pointer listener. The port adds none.
6. The collection. React ignored `variant` and always rendered `EnergyOrb`. The port keeps a `Record<GlobeVariant, Component>` with one entry, and every unknown name falls back to `EnergyOrb` (plan decision 6). React showed a fallback `<div>` with the root classes while the lazy chunk loaded. The port has no fallback, because the import is static.

**Files:**
- Move with `git mv`: `legacy/src/shaders/energy-orb/energyOrbShaders.ts` to `src/lib/renderers/energy-orb/energyOrbShaders.ts`
- Create: `src/lib/renderers/energy-orb/energyOrbRenderer.ts`, `src/lib/renderers/energy-orb/EnergyOrb.svelte`, `src/lib/renderers/globe/collection.ts`, `src/lib/components/GlobeCollection.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/canvases.svelte.test.ts`, `src/routes/dev/canvas/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/energy-orb/energyOrbRenderer.test.ts`, `src/lib/components/globe.svelte.test.ts`

**Interfaces:**
- Consumes from Task 1:
  - `NOOP_RENDERER` in `src/lib/attachments/renderLoop.ts`
  - `installRecordingContexts`, `callsTo` and `RecordingContext` in `src/lib/test-utils/contexts.ts`
  - `CANVAS_DEV_EFFECTS` in `src/routes/dev/canvas/effects.ts`, and the route `/dev/canvas/[name]`
  - `PUBLIC_CANVAS_COMPONENTS` in `src/lib/components/canvases.svelte.test.ts`
  - the third `renderLoop` argument: the energy orb component passes `{ renderOnResize: false }` (plan decision 4)
- Consumes from earlier stages: `renderLoop`, `FrameRenderer`, `splitProps`, `installFakeObservers`, `installFakeAnimationFrames`, `setDocumentHidden` and `src/lib/styles/background.css`.
- Produces:
  - From `src/lib/renderers/energy-orb/energyOrbRenderer.ts`: `ENERGY_ORB_DEFAULTS`, the types `EnergyOrbOptions` and `ResolvedEnergyOrbOptions`, and `createEnergyOrbRenderer(starCanvas: HTMLCanvasElement, getOptions: () => ResolvedEnergyOrbOptions): FrameRenderer`.
  - The internal component `src/lib/renderers/energy-orb/EnergyOrb.svelte`, root class `energy-orb`.
  - From `src/lib/renderers/globe/collection.ts`: the types `GlobeVariant` and `GlobeCollectionProps`.
  - The public component `GlobeCollection`, root class `energy-orb`. The package exports it, `EnergyOrbOptions` and `GlobeVariant`.

- [ ] **Step 1: Check the React sources and move the shader module**

The line numbers in this task are from commit `3d10af9`. Check that the React files have not changed since then:

```bash
git diff --quiet 3d10af9 -- legacy/src/shaders/energy-orb legacy/src/shaders/globe && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Move the shader module. Its content does not change.

```bash
mkdir -p src/lib/renderers/energy-orb src/lib/renderers/globe
git mv legacy/src/shaders/energy-orb/energyOrbShaders.ts src/lib/renderers/energy-orb/energyOrbShaders.ts
git status --short -- src/lib/renderers/energy-orb legacy/src/shaders/energy-orb
```

Expected output:

```
R  legacy/src/shaders/energy-orb/energyOrbShaders.ts -> src/lib/renderers/energy-orb/energyOrbShaders.ts
```

`legacy/src/shaders/energy-orb/EnergyOrb.tsx` stays in `legacy/` as the record. Its import of `./energyOrbShaders` now points at nothing. Nothing builds `legacy/`, so leave it.

- [ ] **Step 2: Write the failing renderer test**

Create `src/lib/renderers/energy-orb/energyOrbRenderer.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	ENERGY_ORB_DEFAULTS,
	createEnergyOrbRenderer,
	type ResolvedEnergyOrbOptions
} from './energyOrbRenderer.js';

type Media = EventTarget & { matches: boolean };

let contexts: RecordingContext[];
let media: Media;

function makeHost() {
	const host = document.createElement('div');
	const starCanvas = document.createElement('canvas');
	starCanvas.className = 'energy-orb__stars';
	const shaderCanvas = document.createElement('canvas');
	shaderCanvas.className = 'energy-orb__shader';
	host.append(starCanvas, shaderCanvas);
	document.body.append(host);
	return { host, starCanvas, shaderCanvas };
}

function setup(props: Partial<ResolvedEnergyOrbOptions> = {}) {
	const { starCanvas, shaderCanvas } = makeHost();
	let options: ResolvedEnergyOrbOptions = { ...ENERGY_ORB_DEFAULTS, ...props };
	const renderer = createEnergyOrbRenderer(starCanvas, () => options);
	const stars = contexts.find((context) => context.kind === '2d')!;
	const gl = contexts.find((context) => context.kind === 'webgl')!;
	const setOptions = (next: Partial<ResolvedEnergyOrbOptions>) => {
		options = { ...options, ...next };
	};
	return { renderer, stars, gl, starCanvas, shaderCanvas, setOptions };
}

/** The value of the last `uniform1f` call for the uniform `name`. */
function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('createEnergyOrbRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		media = Object.assign(new EventTarget(), { matches: false });
		vi.stubGlobal('matchMedia', vi.fn(() => media));
		vi.stubGlobal('devicePixelRatio', 1);
		// startedAt is performance.now() when the renderer is created.
		vi.spyOn(performance, 'now').mockReturnValue(1000);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('draws the stars in 2D on the first canvas and the orb in WebGL on the shader canvas', () => {
		const { stars, gl, starCanvas, shaderCanvas } = setup();

		expect(stars.canvas).toBe(starCanvas);
		expect(stars.attributes).toEqual({ alpha: true });
		expect(gl.canvas).toBe(shaderCanvas);
		expect(gl.attributes).toEqual({ alpha: true, premultipliedAlpha: false, antialias: true });
		expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
	});

	test('sizes both canvases for the device pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, gl, starCanvas, shaderCanvas } = setup();

		renderer.resize(840, 500);

		// The WebGL canvas caps the ratio at 2, the star canvas at 1.5.
		expect([shaderCanvas.width, shaderCanvas.height]).toEqual([1680, 1000]);
		expect([starCanvas.width, starCanvas.height]).toEqual([1260, 750]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 1680, 1000]);
		expect(callsTo(gl, 'uniform2f').at(-1)).toEqual([{ uniform: 'uR' }, 1680, 1000]);
	});

	test('draws one star for each 4200 square pixels, times the density, at most 180', () => {
		const { renderer, stars, setOptions } = setup();
		renderer.resize(840, 500);

		renderer.render(2000);
		expect(callsTo(stars, 'arc')).toHaveLength(100);

		setOptions({ starDensity: 2 });
		renderer.render(2016);
		expect(callsTo(stars, 'arc')).toHaveLength(280);

		setOptions({ starDensity: 0 });
		renderer.render(2032);
		expect(callsTo(stars, 'arc')).toHaveLength(280);
		expect(callsTo(stars, 'clearRect').at(-1)).toEqual([0, 0, 840, 500]);
	});

	test('sets the shader uniforms from the current options on each frame', () => {
		const { renderer, gl, setOptions } = setup({ speed: 1.5 });
		renderer.resize(840, 500);

		renderer.render(3000);
		expect(lastUniform(gl, 'uT')).toBe(3);
		expect(lastUniform(gl, 'uHue')).toBe(0);

		setOptions({ hue: 90, smokeScale: 0, smokeStrength: -1, glow: 2 });
		renderer.render(3000);
		expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
		expect(lastUniform(gl, 'uSmokeScale')).toBe(0.01);
		expect(lastUniform(gl, 'uSmokeStrength')).toBe(0);
		expect(lastUniform(gl, 'uGlow')).toBe(2);
		expect(callsTo(gl, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 3]);
	});

	test('under reduced motion, the stars stand still and the orb still moves', () => {
		media.matches = true;
		const { renderer, stars, gl } = setup();
		renderer.resize(840, 500);

		renderer.render(2000);
		const first = callsTo(stars, 'arc');
		const firstTime = lastUniform(gl, 'uT');
		renderer.render(9000);
		const second = callsTo(stars, 'arc').slice(first.length);

		expect(second).toEqual(first);
		expect(lastUniform(gl, 'uT')).not.toBe(firstTime);
	});

	test('follows a change of the reduced motion setting', () => {
		const { renderer, stars } = setup();
		renderer.resize(840, 500);

		media.dispatchEvent(Object.assign(new Event('change'), { matches: true }));
		renderer.render(2000);
		const first = callsTo(stars, 'arc');
		renderer.render(9000);

		expect(callsTo(stars, 'arc').slice(first.length)).toEqual(first);
	});

	test('dispose deletes the GL objects and removes the motion listener', () => {
		const remove = vi.spyOn(media, 'removeEventListener');
		const { renderer, gl } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
	});

	test('returns the no-op renderer when a context is missing', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const { starCanvas } = makeHost();

		expect(createEnergyOrbRenderer(starCanvas, () => ENERGY_ORB_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('returns the no-op renderer when the host has no shader canvas', () => {
		const host = document.createElement('div');
		const starCanvas = document.createElement('canvas');
		host.append(starCanvas);

		expect(createEnergyOrbRenderer(starCanvas, () => ENERGY_ORB_DEFAULTS)).toBe(NOOP_RENDERER);
		expect(contexts).toHaveLength(0);
	});
});
```

- [ ] **Step 3: Run the renderer test and see it fail**

Run:

```bash
npx vitest run --project jsdom src/lib/renderers/energy-orb
```

Expected: the suite fails with `Failed to resolve import "./energyOrbRenderer.js" from "src/lib/renderers/energy-orb/energyOrbRenderer.test.ts"`.

- [ ] **Step 4: Create the renderer module from the React effect**

Create `src/lib/renderers/energy-orb/energyOrbRenderer.ts` with the content below. It comes from `EnergyOrb.tsx` in these blocks:

- Lines 1-2 of the module are new. They import `NOOP_RENDERER` and `FrameRenderer`, and they are React line 2 with the `.js` extension.
- Lines 4-68 are React lines 4-69. The type is renamed from `EnergyOrbProps` to `EnergyOrbOptions`, and line 18 (`className?: string;`) is left out.
- Lines 70-79 are new: the resolved options type (ruling 3), the factory head, and the shader canvas lookup (ruling 1). They replace React lines 78-82.
- Lines 81-200 are React lines 84-228, one indent level (2 spaces) less, with the edits that the next list names.
- Lines 202-212 are new: the returned `FrameRenderer`. The `dispose` body is React lines 237-241, verbatim.

The edits inside lines 81-200, each as React line, before, and after:

| React line | Before | After |
| --- | --- | --- |
| 86 | `if (!starContext \|\| !gl) return undefined;` | `if (!starContext \|\| !gl) return NOOP_RENDERER;` |
| 94 | `return undefined;` | `return NOOP_RENDERER;` |
| 133-134 | `let frame = 0;` and `let visible = true;` | deleted (loop code) |
| 137 | `const resize = () => {` | `const resize = (cssWidth: number, cssHeight: number) => {` |
| 138 | `const bounds = host.getBoundingClientRect();` | deleted |
| 139 | `width = Math.max(1, bounds.width);` | `width = Math.max(1, cssWidth);` |
| 140 | `height = Math.max(1, bounds.height);` | `height = Math.max(1, cssHeight);` |
| 161 | `const options = optionsRef.current;` | `const options = getOptions();` |
| 188 | `frame = 0;` | deleted (loop code) |
| 189 | `const options = optionsRef.current;` | `const options = getOptions();` |
| 201 | `if (visible && !document.hidden) frame = requestAnimationFrame(render);` | deleted (loop code) |
| 204-214 | `start`, `stop` and `onVisibilityChange` | deleted (loop code) |
| 219-227 | the two observers, `observe`, and the `visibilitychange` listener | deleted (loop code) |
| 229-236 | `resize(); start();`, the cleanup head, `stop()`, the two `disconnect()` calls and the `visibilitychange` removal | deleted (loop code) |

React lines 215-217 (`onMotionChange`) and 228 (`motionQuery.addEventListener`) stay, in the same order (plan decision 2). The two `throw` statements (React lines 41 and 102) stay (plan decision 3).

```ts
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
import { NXA_ENERGY_ORB_CONFIGURABLE_FRAGMENT_SHADER, NXA_ENERGY_ORB_VERTEX_SHADER } from "./energyOrbShaders.js";

export type EnergyOrbOptions = {
  speed?: number;
  scale?: number;
  smokeScale?: number;
  smokeStrength?: number;
  smokeSpeed?: number;
  hue?: number;
  saturation?: number;
  glow?: number;
  starDensity?: number;
  starSpeed?: number;
  starSize?: number;
  brightness?: number;
  opacity?: number;
};

export const ENERGY_ORB_DEFAULTS = {
  speed: 1,
  scale: 1,
  smokeScale: 1,
  smokeStrength: 1,
  smokeSpeed: 1,
  hue: 0,
  saturation: 1,
  glow: 1,
  starDensity: 1,
  starSpeed: 1,
  starSize: 1,
  brightness: 1,
  opacity: 1,
} as const;

type Star = { x: number; y: number; depth: number; phase: number; drift: number; size: number };

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create energy-orb shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Energy orb shader compilation failed";
    console.error(message);
    throw new Error(message);
  }
  return shader;
}

function seeded(index: number, salt: number) {
  return Math.abs(Math.sin(index * 91.173 + salt * 17.719) * 43758.5453) % 1;
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => ({
    x: seeded(index, 1),
    y: seeded(index, 2),
    depth: 0.25 + seeded(index, 3) * 0.75,
    phase: seeded(index, 4) * Math.PI * 2,
    drift: 0.35 + seeded(index, 5) * 0.65,
    size: 0.45 + seeded(index, 6) * 1.15,
  }));
}

function fract(value: number) {
  return value - Math.floor(value);
}

/** The options after the merge with ENERGY_ORB_DEFAULTS: every key has a value. */
export type ResolvedEnergyOrbOptions = Required<EnergyOrbOptions>;

export function createEnergyOrbRenderer(
  starCanvas: HTMLCanvasElement,
  getOptions: () => ResolvedEnergyOrbOptions,
): FrameRenderer {
  const host = starCanvas.parentElement as HTMLElement;
  const canvas = host.querySelector<HTMLCanvasElement>("canvas.energy-orb__shader");
  if (!canvas) return NOOP_RENDERER;

  const starContext = starCanvas.getContext("2d", { alpha: true });
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!starContext || !gl) return NOOP_RENDERER;

  const vertex = compile(gl, gl.VERTEX_SHADER, NXA_ENERGY_ORB_VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, NXA_ENERGY_ORB_CONFIGURABLE_FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return NOOP_RENDERER;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "Energy orb program link failed";
    console.error(message);
    throw new Error(message);
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    time: gl.getUniformLocation(program, "uT"),
    resolution: gl.getUniformLocation(program, "uR"),
    smokeScale: gl.getUniformLocation(program, "uSmokeScale"),
    smokeStrength: gl.getUniformLocation(program, "uSmokeStrength"),
    smokeSpeed: gl.getUniformLocation(program, "uSmokeSpeed"),
    hue: gl.getUniformLocation(program, "uHue"),
    saturation: gl.getUniformLocation(program, "uSaturation"),
    glow: gl.getUniformLocation(program, "uGlow"),
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const stars = createStars(180);
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  let width = 1;
  let height = 1;
  let starDpr = 1;
  const startedAt = performance.now();

  const resize = (cssWidth: number, cssHeight: number) => {
    width = Math.max(1, cssWidth);
    height = Math.max(1, cssHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bufferWidth = Math.max(1, Math.round(width * dpr));
    const bufferHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }
    gl.viewport(0, 0, bufferWidth, bufferHeight);
    gl.uniform2f(uniforms.resolution, bufferWidth, bufferHeight);

    starDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const starWidth = Math.max(1, Math.round(width * starDpr));
    const starHeight = Math.max(1, Math.round(height * starDpr));
    if (starCanvas.width !== starWidth || starCanvas.height !== starHeight) {
      starCanvas.width = starWidth;
      starCanvas.height = starHeight;
    }
  };

  const drawStars = (elapsed: number) => {
    const options = getOptions();
    starContext.setTransform(1, 0, 0, 1, 0, 0);
    starContext.clearRect(0, 0, starCanvas.width, starCanvas.height);
    const density = Math.max(0, options.starDensity);
    const count = Math.min(stars.length, Math.round((width * height / 4_200) * density));
    if (!count) return;

    starContext.setTransform(starDpr, 0, 0, starDpr, 0, 0);
    starContext.globalCompositeOperation = "screen";
    const particleTime = reducedMotion ? 0 : elapsed * Math.max(0, options.starSpeed);
    const colorHue = fract((252 + options.hue) / 360) * 360;
    for (let index = 0; index < count; index += 1) {
      const star = stars[index];
      const x = fract(star.x + particleTime * 0.0022 * star.drift) * width;
      const y = fract(star.y - particleTime * 0.0008 * star.depth + 1) * height;
      const twinkle = reducedMotion ? 0.78 : 0.58 + Math.sin(particleTime * (0.8 + star.depth) + star.phase) * 0.24;
      const alpha = Math.max(0.08, twinkle * (0.22 + star.depth * 0.48));
      const radius = Math.max(0.35, star.size * star.depth * Math.max(0.25, options.starSize));
      starContext.fillStyle = `hsla(${colorHue}, 84%, ${72 + star.depth * 20}%, ${alpha})`;
      starContext.beginPath();
      starContext.arc(x, y, radius, 0, Math.PI * 2);
      starContext.fill();
    }
    starContext.globalCompositeOperation = "source-over";
  };

  const render = (now: number) => {
    const options = getOptions();
    const elapsed = (now - startedAt) * 0.001;
    drawStars(elapsed);
    gl.uniform1f(uniforms.time, elapsed * options.speed);
    gl.uniform1f(uniforms.smokeScale, Math.max(0.01, options.smokeScale));
    gl.uniform1f(uniforms.smokeStrength, Math.max(0, options.smokeStrength));
    gl.uniform1f(uniforms.smokeSpeed, Math.max(0, options.smokeSpeed));
    gl.uniform1f(uniforms.hue, options.hue * Math.PI / 180);
    gl.uniform1f(uniforms.saturation, Math.max(0, options.saturation));
    gl.uniform1f(uniforms.glow, Math.max(0, options.glow));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const onMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
  };

  motionQuery.addEventListener("change", onMotionChange);

  return {
    resize,
    render,
    dispose() {
      motionQuery.removeEventListener("change", onMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
    },
  };
}
```

- [ ] **Step 5: Compare the module with the React lines**

Run:

```bash
L=legacy/src/shaders/energy-orb/EnergyOrb.tsx
N=src/lib/renderers/energy-orb/energyOrbRenderer.ts
echo "== types and helpers"; diff <(sed -n '4,69p' $L) <(sed -n '4,68p' $N)
echo "== effect body"; diff <(sed -n '79,242p' $L | sed 's/^  //') <(sed -n '77,212p' $N)
```

Expected output, exactly:

```
== types and helpers
1c1
< export type EnergyOrbProps = {
---
> export type EnergyOrbOptions = {
15d14
<   className?: string;
== effect body
1,4c1,3
<   const host = hostRef.current;
<   const starCanvas = starCanvasRef.current;
<   const canvas = canvasRef.current;
<   if (!host || !starCanvas || !canvas) return undefined;
---
>   const host = starCanvas.parentElement as HTMLElement;
>   const canvas = host.querySelector<HTMLCanvasElement>("canvas.energy-orb__shader");
>   if (!canvas) return NOOP_RENDERER;
8c7
<   if (!starContext || !gl) return undefined;
---
>   if (!starContext || !gl) return NOOP_RENDERER;
16c15
<     return undefined;
---
>     return NOOP_RENDERER;
55,56d53
<   let frame = 0;
<   let visible = true;
59,62c56,58
<   const resize = () => {
<     const bounds = host.getBoundingClientRect();
<     width = Math.max(1, bounds.width);
<     height = Math.max(1, bounds.height);
---
>   const resize = (cssWidth: number, cssHeight: number) => {
>     width = Math.max(1, cssWidth);
>     height = Math.max(1, cssHeight);
83c79
<     const options = optionsRef.current;
---
>     const options = getOptions();
110,111c106
<     frame = 0;
<     const options = optionsRef.current;
---
>     const options = getOptions();
123d117
<     if (visible && !document.hidden) frame = requestAnimationFrame(render);
126,136d119
<   const start = () => {
<     if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
<   };
<   const stop = () => {
<     if (frame) cancelAnimationFrame(frame);
<     frame = 0;
<   };
<   const onVisibilityChange = () => {
<     if (document.hidden) stop();
<     else start();
<   };
141,149d123
<   const resizeObserver = new ResizeObserver(resize);
<   const intersection = new IntersectionObserver(([entry]) => {
<     visible = entry?.isIntersecting ?? true;
<     if (visible) start();
<     else stop();
<   });
<   resizeObserver.observe(host);
<   intersection.observe(host);
<   document.addEventListener("visibilitychange", onVisibilityChange);
151,152d124
<   resize();
<   start();
154,163c126,135
<   return () => {
<     stop();
<     resizeObserver.disconnect();
<     intersection.disconnect();
<     document.removeEventListener("visibilitychange", onVisibilityChange);
<     motionQuery.removeEventListener("change", onMotionChange);
<     gl.deleteBuffer(buffer);
<     gl.deleteShader(vertex);
<     gl.deleteShader(fragment);
<     gl.deleteProgram(program);
---
>   return {
>     resize,
>     render,
>     dispose() {
>       motionQuery.removeEventListener("change", onMotionChange);
>       gl.deleteBuffer(buffer);
>       gl.deleteShader(vertex);
>       gl.deleteShader(fragment);
>       gl.deleteProgram(program);
>     },
```

If the output has any other line, the module is not a verbatim move. Fix the module, then run the step again.

- [ ] **Step 6: Run the renderer test and see it pass**

Run:

```bash
npx vitest run --project jsdom src/lib/renderers/energy-orb
```

Expected: `Tests  9 passed (9)`.

- [ ] **Step 7: Write the failing component test**

Create `src/lib/components/globe.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import EnergyOrb from '../renderers/energy-orb/EnergyOrb.svelte';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import GlobeCollection from './GlobeCollection.svelte';

let contexts: RecordingContext[];
let frames: ReturnType<typeof installFakeAnimationFrames>;

function render(Effect: Component<any>, props: Record<string, unknown>) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	// The energy orb renders no frame on resize (plan decision 4). The first frame draws it.
	frames.step(16);
	const root = document.body.querySelector<HTMLElement>('.energy-orb')!;
	const [stars, shader] = root.querySelectorAll('canvas');
	return { component, root, stars, shader };
}

function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('EnergyOrb and GlobeCollection', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// jsdom has no matchMedia. The renderer reads reduced motion from it.
		vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('EnergyOrb renders the React markup, with HTML attributes on the root', () => {
		const { component, root, stars, shader } = render(EnergyOrb, { class: 'hero', id: 'orb', hue: 30 });

		expect([...root.classList]).toEqual(['threeui-background', 'energy-orb', 'hero']);
		expect(root.style.background).toBe('rgb(5, 3, 14)');
		expect(root.id).toBe('orb');
		expect(root.hasAttribute('hue')).toBe(false);
		expect(stars.className).toBe('energy-orb__stars');
		expect(stars.getAttribute('aria-hidden')).toBe('true');
		expect(stars.style.zIndex).toBe('0');
		expect(stars.style.pointerEvents).toBe('none');
		expect(shader.className).toBe('energy-orb__shader');
		expect(shader.getAttribute('aria-hidden')).toBe('true');
		expect(shader.style.zIndex).toBe('1');
		expect(shader.style.opacity).toBe('1');
		expect(shader.style.filter).toBe('brightness(1)');
		expect(shader.style.transform).toBe('scale(1)');
		expect(shader.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('EnergyOrb puts opacity, brightness and scale on the shader canvas', () => {
		const { component, root, shader } = render(EnergyOrb, { opacity: 0.5, brightness: 1.4, scale: 1.2 });

		expect(shader.style.opacity).toBe('0.5');
		expect(shader.style.filter).toBe('brightness(1.4)');
		expect(shader.style.transform).toBe('scale(1.2)');
		expect(root.style.opacity).toBe('');
		unmount(component);
	});

	test('EnergyOrb gives a prop change to the renderer without a new renderer', () => {
		const props = $state<Record<string, unknown>>({ hue: 0, scale: 1 });
		const { component, shader } = render(EnergyOrb, props);
		const gl = contexts.find((context) => context.kind === 'webgl')!;
		expect(gl.canvas).toBe(shader);
		expect(lastUniform(gl, 'uHue')).toBe(0);

		props.hue = 90;
		props.scale = 1.5;
		flushSync();
		frames.step(32);

		expect(contexts).toHaveLength(2);
		expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
		expect(shader.style.transform).toBe('scale(1.5)');
		unmount(component);
	});

	test('EnergyOrb disposes the renderer on unmount', () => {
		const { component } = render(EnergyOrb, {});
		const gl = contexts.find((context) => context.kind === 'webgl')!;

		unmount(component);

		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(frames.pending).toBe(0);
	});

	test.each([undefined, 'energy-orb', 'toString', 'nope'])(
		'GlobeCollection shows the energy orb for the variant %s',
		(variant) => {
			const { component, root, stars, shader } = render(GlobeCollection, { variant, class: 'hero', hue: 90 });
			const gl = contexts.find((context) => context.kind === 'webgl')!;

			expect([...root.classList]).toEqual(['threeui-background', 'energy-orb', 'hero']);
			expect(root.hasAttribute('variant')).toBe(false);
			expect(stars.className).toBe('energy-orb__stars');
			expect(gl.canvas).toBe(shader);
			expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
			unmount(component);
		}
	);
});
```

Run:

```bash
npx vitest run --project jsdom src/lib/components/globe.svelte.test.ts
```

Expected: the suite fails with `Failed to resolve import "../renderers/energy-orb/EnergyOrb.svelte"`.

- [ ] **Step 8: Create the internal EnergyOrb component**

Create `src/lib/renderers/energy-orb/EnergyOrb.svelte`. The markup is `EnergyOrb.tsx:246-251`. The root keeps the classes `threeui-background energy-orb` and `background: #05030e`. Each canvas keeps its class, `aria-hidden`, and its inline styles. `community.css` has no rule for `energy-orb`, so the component has no `<style>` block.

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		ENERGY_ORB_DEFAULTS,
		createEnergyOrbRenderer,
		type EnergyOrbOptions
	} from './energyOrbRenderer.js';
	import '../../styles/background.css';

	type Props = EnergyOrbOptions & Omit<HTMLAttributes<HTMLDivElement>, keyof EnergyOrbOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, ENERGY_ORB_DEFAULTS));
	const options = $derived({ ...ENERGY_ORB_DEFAULTS, ...split.options });
	// EnergyOrb.tsx:249 sets these on the shader canvas.
	const shaderFilter = $derived(`brightness(${options.brightness})`);
	const shaderTransform = $derived(`scale(${options.scale})`);
</script>

<!-- renderLoop hands the first canvas, the star canvas, to the renderer. The renderer finds the shader canvas by its class. -->
<div
	{...split.attrs}
	class={['threeui-background', 'energy-orb', className]}
	style:background="#05030e"
	{@attach renderLoop(createEnergyOrbRenderer, () => options, { renderOnResize: false })}
>
	<canvas class="energy-orb__stars" aria-hidden="true" style:z-index="0" style:pointer-events="none"></canvas>
	<canvas
		class="energy-orb__shader"
		aria-hidden="true"
		style:z-index="1"
		style:opacity={options.opacity}
		style:filter={shaderFilter}
		style:transform={shaderTransform}
		style:pointer-events="none"
	></canvas>
</div>
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/renderers/energy-orb/EnergyOrb.svelte --svelte-version 5.61.1
```

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 9: Create the collection types and GlobeCollection**

Create `src/lib/renderers/globe/collection.ts`:

```ts
import type { ComponentProps } from 'svelte';
import type EnergyOrb from '../energy-orb/EnergyOrb.svelte';

// From GlobeCollection.tsx:3-4, with the props of the Svelte component.
export type GlobeVariant = 'energy-orb';

export type GlobeCollectionProps = ComponentProps<typeof EnergyOrb> & { variant?: GlobeVariant };
```

Create `src/lib/components/GlobeCollection.svelte`:

```svelte
<script lang="ts">
	import type { Component } from 'svelte';
	import EnergyOrb from '../renderers/energy-orb/EnergyOrb.svelte';
	import type { GlobeCollectionProps, GlobeVariant } from '../renderers/globe/collection.js';

	// A static import replaces React.lazy. The Suspense fallback <div> is gone, because nothing loads late.
	const VARIANTS: Record<GlobeVariant, Component<any>> = {
		'energy-orb': EnergyOrb
	};

	let { variant = 'energy-orb', ...rest }: GlobeCollectionProps = $props();

	// React ignored the variant and always rendered EnergyOrb. An unknown name falls back to it.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : EnergyOrb
	);
</script>

<Variant {...rest} />
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/GlobeCollection.svelte --svelte-version 5.61.1
```

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 10: Run the component tests and see them pass**

Run:

```bash
npx vitest run --project jsdom src/lib/components/globe.svelte.test.ts src/lib/renderers/energy-orb
```

Expected: `Test Files  2 passed (2)` and `Tests  17 passed (17)`.

- [ ] **Step 11: Add the parity pair**

The catalog entry `energy-orb` (`legacy/src/data/shaders.tsx:2099`) has the category `Backgrounds`. `shaderRoutePath` in `legacy/src/routes.js:46` gives `/backgrounds/energy-orb`, and `resolveAppRoute` resolves it to that entry. The catalog control defaults (`shaders.tsx:2169-2287`) equal `ENERGY_ORB_DEFAULTS`, so the pair has no `props`. The one variant route, `/backgrounds/energy-orb/energy-orb`, renders the same component with the same props, so it gets no pair. The renderer calls no `Math.random`, so the two random counts are both 0.

In `tests/parity/pairs.json`, add this object as the last element of the array. Put a comma after the object that was last before.

```json
	{
		"name": "energy-orb",
		"reference": "/backgrounds/energy-orb",
		"port": "/dev/canvas/energy-orb",
		"selector": ".threeui-background.energy-orb",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Check that the file still parses and holds the pair once:

```bash
node -e "const p = require('./tests/parity/pairs.json'); console.log(p.filter((x) => x.name === 'energy-orb').length)"
```

Expected output: `1`.

- [ ] **Step 12: Add the shared rows**

At the end of `src/lib/index.ts`, add these three lines:

```ts
export { default as GlobeCollection } from './components/GlobeCollection.svelte';
export type { EnergyOrbOptions } from './renderers/energy-orb/energyOrbRenderer.js';
export type { GlobeVariant } from './renderers/globe/collection.js';
```

In `src/lib/components/canvases.svelte.test.ts`, add this import after the last component import. If the file has no component import yet, add it after the last import line.

```ts
import GlobeCollection from './GlobeCollection.svelte';
```

Then add this row as the last element of `PUBLIC_CANVAS_COMPONENTS`:

```ts
	['GlobeCollection', GlobeCollection, 'energy-orb'],
```

In `src/routes/dev/canvas/effects.ts`, add `GlobeCollection` to the named import from `'#lib'`. If the file has no named import from `'#lib'` yet, add `import { GlobeCollection } from '#lib';` at the top. Add this import after the `'#lib'` import:

```ts
import EnergyOrb from '#lib/renderers/energy-orb/EnergyOrb.svelte';
```

Then add these two entries as the last entries of `CANVAS_DEV_EFFECTS`. The catalog id `energy-orb` belongs to the public component, so the internal component gets the key `internal-energy-orb`.

```ts
	'energy-orb': GlobeCollection,
	'internal-energy-orb': EnergyOrb,
```

If the entry before them has no trailing comma, add one.

- [ ] **Step 13: Run the checks**

Run:

```bash
npx vitest run --project jsdom src/lib/components/canvases.svelte.test.ts src/lib/components/globe.svelte.test.ts src/lib/renderers/energy-orb
```

Expected: every test passes. The `GlobeCollection` rows of the shared test pass too.

Run:

```bash
npm run check
```

Expected: `0 ERRORS`. The stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before the result is known noise.

Open `/dev/canvas/energy-orb` and `/dev/canvas/internal-energy-orb` in `npm run dev`. Each page shows a violet orb with a star field on a dark violet background.

- [ ] **Step 14: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port GlobeCollection and its internal EnergyOrb

Move energyOrbShaders.ts and the EnergyOrb effect into a renderer for renderLoop.
GlobeCollection keeps one static variant, and an unknown name shows the energy orb.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: one commit. `git status --short` lists only the five untracked tool folders.

---

### Task 6: The laser variants and the laser collection

This task ports one export, `LaserCollection`, and one internal component, `LaserVariants`. The React folder is `legacy/src/shaders/laser/`.

| Component | React source | Public | Port file | Catalog id | Root class with no props |
| --- | --- | --- | --- | --- | --- |
| `LaserCollection` | `laser/LaserCollection.tsx:22` | yes | `src/lib/components/LaserCollection.svelte` | `matrix-field` | `neuform-frame` (the `MatrixField` frame) |
| `LaserVariants` | `laser/LaserVariants.tsx:61` | no | `src/lib/renderers/laser/LaserVariants.svelte` | none | `laser-variant` |

Read these rulings before you start.

1. One renderer serves the four WebGL variants. The variants share one shader program. They differ only in the uniform `u_variant`, which `VARIANT_INDEX` sets to 0, 1, 2 or 3. The fragment shader picks the scene function from that value. So `LaserVariants` is one component, and a change of variant changes one uniform on the next frame.
2. The default variant `matrix-field` is the Neuform batch effect `MatrixField` from plan 3a, in `src/lib/neuform/effects/MatrixField.svelte`. It is an iframe, not a canvas. With no props, the collection root is the frame root, with the class `neuform-frame`.
3. React gave `MatrixField` every prop except `variant`. React gave `LaserVariants` every prop and the variant. The port does the same.
4. An unknown variant shows `MatrixField`, the default variant. This follows plan 3b decision 3 and plan decision 6. React sent every name other than `matrix-field` to `LaserVariants`, which drew `atmospheric-blade`. Plan decision 6 names this difference.
5. The renderer code moves out of the React `useEffect` into `src/lib/renderers/laser/laserVariantsRenderer.ts`. Step 3 builds it from `sed -n` line ranges, so that each kept line stays byte for byte the same. The kept lines keep their React indentation of four spaces. Step 4 shows each edit as a `diff`.
6. The React loop code goes. `renderLoop` replaces `schedule`, `syncAnimation`, the two observers, the `visibilitychange` listener and the first `resize()` call. The React ref `redrawRef` and the second `useEffect` (lines 236-238) go too. The renderer reads the options with `getOptions()` on each frame, so it needs no redraw on a prop change.
7. The reduced motion code stays in the renderer (plan decision 2). The query, `reducedMotion`, the change listener and the `if (reducedMotion) draw(...)` lines in the pointer handlers stay. The change listener keeps only `reducedMotion = event.matches`, because `syncAnimation` is loop code.
8. React returned early in two places: with no WebGL context (line 79) and with no program (line 87). Both return `NOOP_RENDERER` (plan decision 3). The two `throw` statements stay.
9. React merged the user `style` after `background: "#020305"`, so a user background won. A `style:background` directive wins over the `style` attribute in Svelte. So the component puts the background in front of the `style` prop as a string, as `CharacterCarousel.svelte` does with `pointer-events`.
10. `community.css` has no rule for `laser-variant`. The shared `.threeui-background` rules come from `src/lib/styles/background.css`. The component has no `<style>` block.

**Files:**
- Move with `git mv`: `legacy/src/shaders/laser/laserShaders.ts` to `src/lib/renderers/laser/laserShaders.ts`
- Create: `src/lib/renderers/laser/laserVariantsRenderer.ts`, `src/lib/renderers/laser/collection.ts`, `src/lib/renderers/laser/LaserVariants.svelte`, `src/lib/components/LaserCollection.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/canvases.svelte.test.ts`, `src/routes/dev/canvas/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/laser/laserVariantsRenderer.test.ts`, `src/lib/components/laser.svelte.test.ts`

**Interfaces:**
- Consumes: `renderLoop` takes a third argument from Task 1: the laser variants component pass `{ renderOnResize: false }` (plan decision 4).
  - From Task 1: `NOOP_RENDERER` from `src/lib/attachments/renderLoop.ts`, and `installRecordingContexts`, `callsTo` and `RecordingContext` from `src/lib/test-utils/contexts.ts`. Also `CANVAS_DEV_EFFECTS` in `src/routes/dev/canvas/effects.ts`, `PUBLIC_CANVAS_COMPONENTS` in `src/lib/components/canvases.svelte.test.ts`, and the route `/dev/canvas/[name]`.
  - From stage 2: `renderLoop`, `FrameRenderer`, `splitProps`, `src/lib/styles/background.css`, and `installFakeObservers`, `installFakeAnimationFrames` and `setDocumentHidden` from `src/lib/test-utils/observers.ts`.
  - From plan 3a: `MatrixField` in `src/lib/neuform/effects/MatrixField.svelte`, and `BatchEffectComponentProps`, `EFFECTS` and `buildFocusedDocument` from `src/lib/neuform/batch.ts`.
- Produces:
  - `src/lib/renderers/laser/laserShaders.ts`: `LASER_VERTEX_SHADER`, `LASER_FRAGMENT_SHADER` (moved, unchanged).
  - `src/lib/renderers/laser/laserVariantsRenderer.ts`: `createLaserVariantsRenderer(canvas: HTMLCanvasElement, getOptions: () => LaserVariantsOptions): FrameRenderer`, `LASER_VARIANT_DEFAULTS`, `clamp`, and the types `ThreeUILaserVariant`, `LaserVariantsProps` and `LaserVariantsOptions`.
  - `src/lib/renderers/laser/collection.ts`: the types `LaserVariant` and `LaserCollectionProps`.
  - `src/lib/renderers/laser/LaserVariants.svelte`: internal. Root classes `threeui-background laser-variant`.
  - `src/lib/components/LaserCollection.svelte`: public, exported from `src/lib/index.ts` with the types `LaserVariant` and `LaserCollectionProps`.
  - Dev effect keys `matrix-field` (`LaserCollection`) and `laser-variants` (`LaserVariants`).
  - Parity pairs `matrix-field`, `matrix-field-atmospheric-blade`, `matrix-field-vanishing-array` and `matrix-field-halftone-relay`.

- [ ] **Step 1: Check the React sources and move the shader module**

The line numbers in this task are from commit `5f054aa`. Check that the laser folder has not changed since then:

```bash
git diff --quiet 5f054aa -- legacy/src/shaders/laser && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Move the shader module. It has no imports, so it needs no edit.

```bash
mkdir -p src/lib/renderers/laser
git mv legacy/src/shaders/laser/laserShaders.ts src/lib/renderers/laser/laserShaders.ts
git show 5f054aa:legacy/src/shaders/laser/laserShaders.ts | diff - src/lib/renderers/laser/laserShaders.ts && echo shaders verbatim
```

Expected output: `shaders verbatim`.

- [ ] **Step 2: Write the failing renderer test**

Create `src/lib/renderers/laser/laserVariantsRenderer.test.ts`. It runs the real renderer on a recording context. jsdom has no `matchMedia` and no `PointerEvent`, so the test stubs the motion query and sends `MouseEvent` objects with the pointer event names.

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import { LASER_FRAGMENT_SHADER, LASER_VERTEX_SHADER } from './laserShaders.js';
import {
	LASER_VARIANT_DEFAULTS,
	createLaserVariantsRenderer,
	type LaserVariantsOptions,
	type ThreeUILaserVariant
} from './laserVariantsRenderer.js';

type MotionListener = (event: { matches: boolean }) => void;

let contexts: RecordingContext[];
let host: HTMLDivElement;
let canvas: HTMLCanvasElement;
let reducedMotion: boolean;
let motionListeners: Set<MotionListener>;

// jsdom has no matchMedia. The renderer reads prefers-reduced-motion through it.
function stubMotionQuery() {
	vi.stubGlobal('matchMedia', () => ({
		get matches() {
			return reducedMotion;
		},
		addEventListener: (_type: string, listener: MotionListener) => motionListeners.add(listener),
		removeEventListener: (_type: string, listener: MotionListener) =>
			motionListeners.delete(listener)
	}));
}

function create(overrides: Partial<LaserVariantsOptions> = {}) {
	const options: LaserVariantsOptions = { ...LASER_VARIANT_DEFAULTS, ...overrides };
	const renderer = createLaserVariantsRenderer(canvas, () => options);
	return { renderer, options, context: contexts[0] };
}

/** The values of the last uniform1f or uniform2f call for the uniform `name`. */
function uniform(context: RecordingContext, name: string): unknown[] {
	const calls = [...callsTo(context, 'uniform1f'), ...callsTo(context, 'uniform2f')].filter(
		(args) => (args[0] as { uniform: string }).uniform === name
	);
	return calls.at(-1)!.slice(1);
}

function movePointer(clientX: number, clientY: number) {
	// jsdom has no PointerEvent. The handler reads only clientX and clientY.
	host.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
}

beforeEach(() => {
	contexts = installRecordingContexts();
	reducedMotion = false;
	motionListeners = new Set();
	stubMotionQuery();
	host = document.createElement('div');
	host.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
	canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('createLaserVariantsRenderer', () => {
	test('asks for the WebGL context with the React attributes', () => {
		const { context } = create();

		expect(context.kind).toBe('webgl');
		expect(context.attributes).toEqual({
			alpha: false,
			antialias: false,
			powerPreference: 'high-performance',
			premultipliedAlpha: false
		});
	});

	test('returns NOOP_RENDERER when WebGL is missing', () => {
		vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);

		expect(createLaserVariantsRenderer(canvas, () => LASER_VARIANT_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('compiles the two laser shaders and draws two triangles', () => {
		const { renderer, context } = create();
		renderer.render(16);

		expect(callsTo(context, 'shaderSource').map((args) => args[1])).toEqual([
			LASER_VERTEX_SHADER,
			LASER_FRAGMENT_SHADER
		]);
		expect(callsTo(context, 'linkProgram')).toHaveLength(1);
		expect(callsTo(context, 'vertexAttribPointer')).toEqual([[0, 2, 'FLOAT', false, 0, 0]]);
		expect(callsTo(context, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 6]);
	});

	test('resize caps the pixel ratio at 1.5 and sets the viewport', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, context } = create();
		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([300, 150]);
		expect(callsTo(context, 'viewport').at(-1)).toEqual([0, 0, 300, 150]);
		// resize draws at once, as in React, so the resolution follows the new size.
		expect(uniform(context, 'u_resolution')).toEqual([300, 150]);
	});

	test('resize keeps the canvas at least one pixel in each direction', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();
		renderer.resize(0, 0.2);

		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('render sets the time from the start and the clamped speed', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, options, context } = create({ speed: 2 });

		renderer.render(3000);
		expect(uniform(context, 'u_time')).toEqual([4]);

		options.speed = 9;
		renderer.render(3000);
		expect(uniform(context, 'u_time')).toEqual([6]);
	});

	test('render clamps the shape and color options', () => {
		const { renderer, context } = create({
			size: 9,
			length: 0,
			density: 9,
			hue: 400,
			saturation: -1,
			brightness: 0
		});
		renderer.render(16);

		expect(uniform(context, 'u_size')).toEqual([2.5]);
		expect(uniform(context, 'u_length')).toEqual([0.35]);
		expect(uniform(context, 'u_density')).toEqual([2.5]);
		expect(uniform(context, 'u_hue')).toEqual([180]);
		expect(uniform(context, 'u_saturation')).toEqual([0]);
		expect(uniform(context, 'u_brightness')).toEqual([0.35]);
	});

	test.each([
		['atmospheric-blade', 0],
		['vanishing-array', 1],
		['prism-aperture', 2],
		['halftone-relay', 3],
		['ice', 0]
	])('the variant %s sets u_variant to %i', (variant, index) => {
		const { renderer, context } = create({ variant: variant as ThreeUILaserVariant });
		renderer.render(16);

		expect(uniform(context, 'u_variant')).toEqual([index]);
	});

	test('reads a changed option on the next frame', () => {
		const { renderer, options, context } = create();
		renderer.render(16);
		options.variant = 'halftone-relay';
		options.size = 2;
		renderer.render(32);

		expect(uniform(context, 'u_variant')).toEqual([3]);
		expect(uniform(context, 'u_size')).toEqual([2]);
	});

	test('reduced motion holds the time at 2.75', () => {
		reducedMotion = true;
		const { renderer, context } = create({ speed: 3 });
		renderer.render(5000);

		expect(uniform(context, 'u_time')).toEqual([2.75]);
	});

	test('follows a change of the motion preference', () => {
		vi.spyOn(performance, 'now').mockReturnValue(0);
		const { renderer, context } = create();
		renderer.render(1000);
		expect(uniform(context, 'u_time')).toEqual([1]);

		for (const listener of motionListeners) listener({ matches: true });
		renderer.render(2000);
		expect(uniform(context, 'u_time')).toEqual([2.75]);
	});

	test('eases the pointer toward the pointer position', () => {
		const { renderer, context } = create();
		movePointer(150, 25);
		renderer.render(16);

		const [x, y] = uniform(context, 'u_pointer') as number[];
		expect(x).toBeCloseTo(0.5 * 0.055);
		expect(y).toBeCloseTo(0.5 * 0.055);
	});

	test('under reduced motion, a pointer move draws the full pointer position at once', () => {
		reducedMotion = true;
		const { context } = create();
		movePointer(150, 25);

		expect(uniform(context, 'u_pointer')).toEqual([0.5, 0.5]);
	});

	test('pointer leave sends the pointer back to the center', () => {
		reducedMotion = true;
		const { context } = create();
		movePointer(150, 25);
		host.dispatchEvent(new MouseEvent('pointerleave'));

		expect(uniform(context, 'u_pointer')).toEqual([0, 0]);
	});

	test('dispose deletes the GL objects and removes the listeners', () => {
		reducedMotion = true;
		const { renderer, context } = create();
		renderer.dispose();

		expect(callsTo(context, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(context, 'deleteShader')).toHaveLength(2);
		expect(callsTo(context, 'deleteProgram')).toHaveLength(1);
		expect(motionListeners.size).toBe(0);

		// Under reduced motion each pointer event draws. After dispose, nothing draws.
		const draws = callsTo(context, 'drawArrays').length;
		movePointer(150, 25);
		host.dispatchEvent(new MouseEvent('pointerleave'));
		expect(callsTo(context, 'drawArrays')).toHaveLength(draws);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/laser`

Expected: the file fails, because `./laserVariantsRenderer.js` does not exist.

- [ ] **Step 3: Build the renderer module from the React lines**

Run this command from the repository root. It copies the kept React lines with `sed -n` and writes the edited lines from the text in the command.

```bash
F=legacy/src/shaders/laser/LaserVariants.tsx
L() { sed -n "$1p" "$F"; }
{
	cat <<'TS'
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
import { LASER_FRAGMENT_SHADER, LASER_VERTEX_SHADER } from "./laserShaders.js";

TS
	L 5,20; L 23
	cat <<'TS'

export type LaserVariantsOptions = Required<LaserVariantsProps>;

TS
	L 25,59
	cat <<'TS'

export function createLaserVariantsRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => LaserVariantsOptions,
): FrameRenderer {
    const host = canvas.parentElement as HTMLElement;
TS
	L 72,78
	echo '    if (!gl) return NOOP_RENDERER;'
	L 80,86
	echo '      return NOOP_RENDERER;'
	L 88,126; L 129,135
	echo '      const options = getOptions();'
	L 137,154; L 161,161; L 163,163; L 165,166
	echo '    const resize = (width: number, height: number) => {'
	L 180,180
	echo '      canvas.width = Math.max(1, Math.round(width * pixelRatio));'
	echo '      canvas.height = Math.max(1, Math.round(height * pixelRatio));'
	L 183,201; L 203,204; L 213,214; L 216,216; L 219,219
	echo '    const dispose = () => {'
	L 224,225; L 227,227; L 229,233
	cat <<'TS'

    return { resize, render, dispose };
}

export { clamp };
TS
} > src/lib/renderers/laser/laserVariantsRenderer.ts
```

The command copies these ranges of `LaserVariants.tsx`:

- 5-20 and 23: the variant type and the props type, without `className` (21) and `style` (22).
- 25-59: `LASER_VARIANT_DEFAULTS`, `VARIANT_INDEX`, `clamp` and `compileShader`.
- 72-78, 80-86, 88-126: the context, the shaders, the program, the buffer, the uniforms and the motion query.
- 129-135, 137-154: the pointer state, `startedAt` and `draw`.
- 161, 163, 165-166: `render`, without `frame = 0;` (162) and `schedule();` (164).
- 180, 183-201, 203-204: `resize`, the pointer handlers and the motion handler, without `syncAnimation();` (202).
- 213-214, 216, 219, 224-225, 227, 229-233: the listeners and the cleanup, without the observer, visibility and `redrawRef` lines.

The result is this file:

```ts
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
import { LASER_FRAGMENT_SHADER, LASER_VERTEX_SHADER } from "./laserShaders.js";

export type ThreeUILaserVariant =
  | "atmospheric-blade"
  | "vanishing-array"
  | "prism-aperture"
  | "halftone-relay";

export type LaserVariantsProps = {
  variant?: ThreeUILaserVariant;
  speed?: number;
  size?: number;
  length?: number;
  density?: number;
  opacity?: number;
  hue?: number;
  saturation?: number;
  brightness?: number;
};

export type LaserVariantsOptions = Required<LaserVariantsProps>;

export const LASER_VARIANT_DEFAULTS = {
  variant: "atmospheric-blade" as ThreeUILaserVariant,
  speed: 1,
  size: 1,
  length: 1,
  density: 1,
  opacity: 1,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const;

const VARIANT_INDEX: Record<ThreeUILaserVariant, number> = {
  "atmospheric-blade": 0,
  "vanishing-array": 1,
  "prism-aperture": 2,
  "halftone-relay": 3,
};

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create Laser shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Laser shader compilation failed";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

export function createLaserVariantsRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => LaserVariantsOptions,
): FrameRenderer {
    const host = canvas.parentElement as HTMLElement;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
      premultipliedAlpha: false,
    });
    if (!gl) return NOOP_RENDERER;

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, LASER_VERTEX_SHADER);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, LASER_FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return NOOP_RENDERER;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program) ?? "Laser program link failed";
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      throw new Error(message);
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      time: gl.getUniformLocation(program, "u_time"),
      variant: gl.getUniformLocation(program, "u_variant"),
      size: gl.getUniformLocation(program, "u_size"),
      length: gl.getUniformLocation(program, "u_length"),
      density: gl.getUniformLocation(program, "u_density"),
      hue: gl.getUniformLocation(program, "u_hue"),
      saturation: gl.getUniformLocation(program, "u_saturation"),
      brightness: gl.getUniformLocation(program, "u_brightness"),
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let targetX = 0;
    let targetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    const startedAt = performance.now();

    const draw = (now: number) => {
      const options = getOptions();
      const variant = options.variant in VARIANT_INDEX ? options.variant : LASER_VARIANT_DEFAULTS.variant;
      pointerX += (targetX - pointerX) * (reducedMotion ? 1 : 0.055);
      pointerY += (targetY - pointerY) * (reducedMotion ? 1 : 0.055);

      gl.useProgram(program);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.pointer, pointerX, pointerY);
      gl.uniform1f(uniforms.time, reducedMotion ? 2.75 : (now - startedAt) * 0.001 * clamp(options.speed, 0, 3));
      gl.uniform1f(uniforms.variant, VARIANT_INDEX[variant]);
      gl.uniform1f(uniforms.size, clamp(options.size, 0.35, 2.5));
      gl.uniform1f(uniforms.length, clamp(options.length, 0.35, 2.5));
      gl.uniform1f(uniforms.density, clamp(options.density, 0.25, 2.5));
      gl.uniform1f(uniforms.hue, clamp(options.hue, -180, 180));
      gl.uniform1f(uniforms.saturation, clamp(options.saturation, 0, 2));
      gl.uniform1f(uniforms.brightness, clamp(options.brightness, 0.35, 1.65));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    function render(now: number) {
      draw(now);
    }

    const resize = (width: number, height: number) => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    };

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
      targetY = -(((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1);
      if (reducedMotion) draw(performance.now());
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (reducedMotion) draw(performance.now());
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
    };

    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    const dispose = () => {
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
      motionQuery.removeEventListener("change", handleMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteProgram(program);
    };

    return { resize, render, dispose };
}

export { clamp };
```

- [ ] **Step 4: Run the renderer test and compare the module with React**

Run: `npx vitest run --project jsdom src/lib/renderers/laser`

Expected: 19 tests pass.

Compare the function and the types with the React lines:

```bash
diff <(sed -n '5,233p' legacy/src/shaders/laser/LaserVariants.tsx) <(sed -n '4,187p' src/lib/renderers/laser/laserVariantsRenderer.ts)
```

Expected output: exactly these lines. Each hunk is one allowed edit or one deleted block of loop code. No other line differs.

```diff
17,18d16
<   className?: string;
<   style?: CSSProperties;
20a19,20
> export type LaserVariantsOptions = Required<LaserVariantsProps>;
> 
57,62c57,61
< export function LaserVariants({ className = "", style, ...props }: LaserVariantsProps) {
<   const hostRef = useRef<HTMLDivElement>(null);
<   const canvasRef = useRef<HTMLCanvasElement>(null);
<   const redrawRef = useRef<() => void>(() => undefined);
<   const optionsRef = useRef({ ...LASER_VARIANT_DEFAULTS, ...props });
<   optionsRef.current = { ...LASER_VARIANT_DEFAULTS, ...props };
---
> export function createLaserVariantsRenderer(
>   canvas: HTMLCanvasElement,
>   getOptions: () => LaserVariantsOptions,
> ): FrameRenderer {
>     const host = canvas.parentElement as HTMLElement;
64,68d62
<   useEffect(() => {
<     const host = hostRef.current;
<     const canvas = canvasRef.current;
<     if (!host || !canvas) return undefined;
< 
75c69
<     if (!gl) return undefined;
---
>     if (!gl) return NOOP_RENDERER;
83c77
<       return undefined;
---
>       return NOOP_RENDERER;
123,124d116
<     let frame = 0;
<     let visible = true;
132c124
<       const options = optionsRef.current;
---
>       const options = getOptions();
151,156d142
<     const schedule = () => {
<       if (!reducedMotion && visible && !document.hidden && !frame) {
<         frame = window.requestAnimationFrame(render);
<       }
<     };
< 
158d143
<       frame = 0;
160d144
<       schedule();
163,175c147
<     const syncAnimation = () => {
<       if (reducedMotion || !visible || document.hidden) {
<         if (frame) window.cancelAnimationFrame(frame);
<         frame = 0;
<         draw(performance.now());
<         return;
<       }
<       schedule();
<     };
<     redrawRef.current = () => draw(performance.now());
< 
<     const resize = () => {
<       const bounds = host.getBoundingClientRect();
---
>     const resize = (width: number, height: number) => {
177,178c149,150
<       canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
<       canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
---
>       canvas.width = Math.max(1, Math.round(width * pixelRatio));
>       canvas.height = Math.max(1, Math.round(height * pixelRatio));
198d169
<       syncAnimation();
201,208d171
<     const resizeObserver = new ResizeObserver(resize);
<     const intersectionObserver = new IntersectionObserver(([entry]) => {
<       visible = entry?.isIntersecting ?? true;
<       syncAnimation();
<     });
< 
<     resizeObserver.observe(host);
<     intersectionObserver.observe(host);
211d173
<     document.addEventListener("visibilitychange", syncAnimation);
213,214d174
<     resize();
<     syncAnimation();
216,219c176
<     return () => {
<       if (frame) window.cancelAnimationFrame(frame);
<       resizeObserver.disconnect();
<       intersectionObserver.disconnect();
---
>     const dispose = () => {
222d178
<       document.removeEventListener("visibilitychange", syncAnimation);
224d179
<       redrawRef.current = () => undefined;
```

The two import lines (module lines 1-2) and the lines after line 187 are new. Line 2 is React line 3 with the `.js` extension. Lines 188-192 return the renderer and export `clamp`, which the component needs for the canvas opacity.

- [ ] **Step 5: Write the collection types**

Create `src/lib/renderers/laser/collection.ts`. It holds the types of `LaserCollection.tsx:6-10`. React used `NeuformBatchEffectProps`. The port uses `BatchEffectComponentProps`, which adds the attributes of the root element, `class` included.

```ts
// LaserCollection.tsx:3-10. The props type adds the attributes of the root element.
import type { BatchEffectComponentProps } from "../../neuform/batch.js";
import type { ThreeUILaserVariant } from "./laserVariantsRenderer.js";

export type LaserVariant = "matrix-field" | ThreeUILaserVariant;

export type LaserCollectionProps = Omit<BatchEffectComponentProps, "mode" | "gap" | "strokeWidth"> & {
  variant?: LaserVariant;
};
```

- [ ] **Step 6: Write the failing component tests**

Create `src/lib/components/laser.svelte.test.ts`. It mocks the renderer factory, as `CondensationBackground.svelte.test.ts` does, so it can read the options that each component passes. `MatrixField` stays real, so the collection tests read its iframe.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import * as batch from '../neuform/batch.js';
import LaserVariants from '../renderers/laser/LaserVariants.svelte';
import type { LaserVariant } from '../renderers/laser/collection.js';
import {
	LASER_VARIANT_DEFAULTS,
	type ThreeUILaserVariant
} from '../renderers/laser/laserVariantsRenderer.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import LaserCollection from './LaserCollection.svelte';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/laser/laserVariantsRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/laser/laserVariantsRenderer.js')>();
	return {
		...actual,
		createLaserVariantsRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

beforeEach(() => {
	created.length = 0;
	installFakeObservers();
	setDocumentHidden(false);
	installFakeAnimationFrames();
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('LaserVariants', () => {
	test('passes the defaults merged with the props to the renderer', () => {
		const { component } = render(LaserVariants, { variant: 'prism-aperture', speed: 2 });

		expect(created[0].getOptions()).toEqual({
			...LASER_VARIANT_DEFAULTS,
			variant: 'prism-aperture',
			speed: 2
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<{ variant: ThreeUILaserVariant; size: number }>({
			variant: 'vanishing-array',
			size: 1
		});
		const component = mount(LaserVariants, { target: document.body, props });
		flushSync();

		props.variant = 'halftone-relay';
		props.size = 2;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toMatchObject({ variant: 'halftone-relay', size: 2 });
		unmount(component);
	});

	test('has the React classes and background on its root', () => {
		const { component, root } = render(LaserVariants, { class: 'hero' });

		expect([...root.classList]).toEqual(['threeui-background', 'laser-variant', 'hero']);
		// jsdom normalizes the style. #020305 is rgb(2, 3, 5).
		expect(root.style.background).toBe('rgb(2, 3, 5)');
		unmount(component);
	});

	test('puts the user style after the background, so it wins', () => {
		const { component, root } = render(LaserVariants, { style: 'background: red' });

		expect(root.style.background).toBe('red');
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps the options off it', () => {
		const { component, root } = render(LaserVariants, {
			id: 'laser',
			'aria-label': 'Laser',
			variant: 'halftone-relay',
			speed: 2
		});

		expect(root.id).toBe('laser');
		expect(root.getAttribute('aria-label')).toBe('Laser');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('hides the canvas from pointers and assistive technology', () => {
		const { component, root } = render(LaserVariants);
		const canvas = root.querySelector('canvas')!;

		expect(canvas.getAttribute('aria-hidden')).toBe('true');
		expect(canvas.style.pointerEvents).toBe('none');
		expect(canvas.style.opacity).toBe('1');
		unmount(component);
	});

	test('clamps the canvas opacity, and follows a change', () => {
		const props = $state({ opacity: 0 });
		const component = mount(LaserVariants, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector('canvas')!;
		expect(canvas.style.opacity).toBe('0.05');

		props.opacity = 0.5;
		flushSync();
		expect(canvas.style.opacity).toBe('0.5');
		expect(created).toHaveLength(1);
		unmount(component);
	});
});

describe('LaserCollection', () => {
	test('shows the matrix field by default, with no laser renderer', () => {
		const { component, root } = render(LaserCollection, { size: 1.4, hue: 20, class: 'probe' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(batch.EFFECTS.matrixField.title);
		// MatrixField does not get the variant. The batch host keeps its own default, 'cube'.
		expect(frame.getAttribute('srcdoc')).toBe(
			batch.buildFocusedDocument(batch.EFFECTS.matrixField, {
				variant: 'cube',
				mode: 'dark',
				speed: 1,
				size: 1.4,
				gap: 2,
				length: 1,
				density: 1,
				strokeWidth: 1,
				opacity: 1
			})
		);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect([...root.classList]).toEqual(expect.arrayContaining(['neuform-frame', 'probe']));
		expect(created).toHaveLength(0);
		unmount(component);
	});

	test.each(['atmospheric-blade', 'vanishing-array', 'prism-aperture', 'halftone-relay'])(
		'%s shows LaserVariants with the variant and the other props',
		(variant) => {
			const { component, root } = render(LaserCollection, {
				variant,
				size: 1.4,
				hue: 20,
				class: 'probe'
			});

			expect([...root.classList]).toEqual(['threeui-background', 'laser-variant', 'probe']);
			expect(document.body.querySelector('iframe')).toBeNull();
			expect(created[0].getOptions()).toEqual({
				...LASER_VARIANT_DEFAULTS,
				variant,
				size: 1.4,
				hue: 20
			});
			unmount(component);
		}
	);

	// Plan decision 3: an unknown name, even an Object.prototype member, shows the default.
	test.each(['ice', 'toString'])('shows the matrix field for the unknown name %s', (variant) => {
		const { component, root } = render(LaserCollection, { variant });

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.matrixField.title);
		expect(created).toHaveLength(0);
		unmount(component);
	});

	test('keeps one laser renderer when the laser variant changes', () => {
		const props = $state<{ variant: LaserVariant }>({ variant: 'atmospheric-blade' });
		const component = mount(LaserCollection, { target: document.body, props });
		flushSync();

		props.variant = 'vanishing-array';
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().variant).toBe('vanishing-array');
		unmount(component);
	});

	test('swaps the matrix field for the laser variants', () => {
		const props = $state<{ variant: LaserVariant }>({ variant: 'matrix-field' });
		const component = mount(LaserCollection, { target: document.body, props });
		flushSync();
		expect(document.body.querySelector('iframe')).not.toBeNull();

		props.variant = 'halftone-relay';
		flushSync();

		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('.laser-variant')).not.toBeNull();
		expect(created[0].getOptions().variant).toBe('halftone-relay');
		unmount(component);
	});
});

describe('package root', () => {
	test('exports LaserCollection and not the internal LaserVariants', () => {
		expect('LaserCollection' in lib).toBe(true);
		expect('LaserVariants' in lib).toBe(false);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/laser.svelte.test.ts`

Expected: the file fails, because `../renderers/laser/LaserVariants.svelte` does not exist.

- [ ] **Step 7: Write `LaserVariants.svelte`**

Create `src/lib/renderers/laser/LaserVariants.svelte`. The root and the canvas take the React markup of `LaserVariants.tsx:241-248`. React typed the defaults `as const`, so each default has a literal type such as `1`. The local `DEFAULTS` constant widens them to `LaserVariantsOptions`, so that `splitProps` returns the option types.

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		LASER_VARIANT_DEFAULTS,
		clamp,
		createLaserVariantsRenderer,
		type LaserVariantsOptions
	} from './laserVariantsRenderer.js';
	import '../../styles/background.css';

	type Props = Partial<LaserVariantsOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof LaserVariantsOptions>;

	let { class: className, style, ...rest }: Props = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: LaserVariantsOptions = LASER_VARIANT_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });
	// LaserVariants.tsx:240
	const opacity = $derived(clamp(options.opacity, 0.05, 1));
	// LaserVariants.tsx:245. The user style comes after the background, so it wins, as in React.
	const rootStyle = $derived(style ? `background: #020305; ${style}` : 'background: #020305');
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'laser-variant', className]}
	style={rootStyle}
	{@attach renderLoop(createLaserVariantsRenderer, () => options, { renderOnResize: false })}
>
	<canvas aria-hidden="true" style:opacity style:pointer-events="none"></canvas>
</div>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/renderers/laser/LaserVariants.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 8: Write `LaserCollection.svelte`**

Create `src/lib/components/LaserCollection.svelte`. The record replaces the two `React.lazy` imports of `LaserCollection.tsx:12-18`. React showed a fallback `<div className="threeui-background laser-variant" />` while a lazy chunk loaded (line 20). The port has no fallback, because its imports are static.

```svelte
<script lang="ts" module>
	import type { Component } from 'svelte';
	import MatrixField from '../neuform/effects/MatrixField.svelte';
	import type { LaserCollectionProps, LaserVariant } from '../renderers/laser/collection.js';
	import LaserVariants from '../renderers/laser/LaserVariants.svelte';

	// Static imports replace React.lazy. The four WebGL variants share one component.
	const VARIANTS: Record<LaserVariant, Component<any>> = {
		'matrix-field': MatrixField,
		'atmospheric-blade': LaserVariants,
		'vanishing-array': LaserVariants,
		'prism-aperture': LaserVariants,
		'halftone-relay': LaserVariants
	};
</script>

<script lang="ts">
	let { variant = 'matrix-field', ...rest }: LaserCollectionProps = $props();

	// Plan decision 3: an unknown name, toString included, shows the default variant.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : MatrixField
	);
	// LaserCollection.tsx:24-35. Only LaserVariants gets the variant. MatrixField keeps its own.
	const variantProps = $derived(Variant === LaserVariants ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/LaserCollection.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 9: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/laser.svelte.test.ts`

Expected: 16 tests pass. One test fails: `package root > exports LaserCollection and not the internal LaserVariants`. It fails because `src/lib/index.ts` does not export `LaserCollection` yet. Step 11 adds the export.

- [ ] **Step 10: Add the parity pairs**

Append these four objects to the array in `tests/parity/pairs.json`.

The React catalog entry is `matrix-field` in `legacy/src/data/shaders.tsx`, in the category `Backgrounds`. `shaderRoutePath` in `legacy/src/routes.js` makes `/backgrounds/matrix-field` and `/backgrounds/matrix-field/<variant id>`. If the catalog entry does not list a variant id, `resolveShaderSelection` rejects it. The entry lists `matrix-field`, `atmospheric-blade`, `vanishing-array` and `halftone-relay`. The detail page passes `{ ...variant.props, ...control defaults }` (`ShaderDocumentation.tsx:224`). Each control default equals the component default, so each pair keeps only the `variant` prop of its catalog variant.

The default variant is an iframe. Its pair copies the shape of the Neuform pairs, such as `particle-drift`, with `selector`, `portSelector` and `settle`. The three WebGL pairs copy the shape of the `condensation` pair.

```json
	{
		"name": "matrix-field",
		"reference": "/backgrounds/matrix-field",
		"port": "/dev/canvas/matrix-field",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "matrix-field-atmospheric-blade",
		"reference": "/backgrounds/matrix-field/atmospheric-blade",
		"port": "/dev/canvas/matrix-field",
		"selector": ".threeui-background.laser-variant",
		"props": {
			"variant": "atmospheric-blade"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "matrix-field-vanishing-array",
		"reference": "/backgrounds/matrix-field/vanishing-array",
		"port": "/dev/canvas/matrix-field",
		"selector": ".threeui-background.laser-variant",
		"props": {
			"variant": "vanishing-array"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "matrix-field-halftone-relay",
		"reference": "/backgrounds/matrix-field/halftone-relay",
		"port": "/dev/canvas/matrix-field",
		"selector": ".threeui-background.laser-variant",
		"props": {
			"variant": "halftone-relay"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

`prism-aperture` gets no pair. The catalog lists no such variant, so `/backgrounds/matrix-field/prism-aperture` does not resolve. The renderer test covers its index.

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 11: Add the shared rows**

At the end of `src/lib/index.ts`, add:

```ts
export { default as LaserCollection } from './components/LaserCollection.svelte';
export type { LaserCollectionProps, LaserVariant } from './renderers/laser/collection.js';
```

In `src/lib/components/canvases.svelte.test.ts`, add the import next to the other component imports:

```ts
import LaserCollection from './LaserCollection.svelte';
```

Then add this row to `PUBLIC_CANVAS_COMPONENTS`. With no props, the collection shows `MatrixField`, so the root is the frame root and holds an `<iframe>`.

```ts
	['LaserCollection', LaserCollection, 'neuform-frame'],
```

In `src/routes/dev/canvas/effects.ts`, add `LaserCollection` to the import list from `'#lib'`. Add this import below it. The package does not export `LaserVariants`, so the import uses its file path, as `src/routes/dev/neuform/effects.ts` does for `MatrixField`.

```ts
import LaserVariants from '#lib/renderers/laser/LaserVariants.svelte';
```

Then add these two entries to `CANVAS_DEV_EFFECTS`:

```ts
	'matrix-field': LaserCollection,
	'laser-variants': LaserVariants,
```

- [ ] **Step 12: Run the tests and the type check**

Run: `npx vitest run --project jsdom src/lib/renderers/laser src/lib/components/laser.svelte.test.ts src/lib/components/canvases.svelte.test.ts src/lib/index.test.ts`

Expected: all tests pass. The two laser files pass 19 and 17 tests. The shared canvas test passes its `LaserCollection` row.

Run: `npm run check`

Expected: 0 errors and 0 warnings.

Run: `npm run build`

Expected: the build passes, and `build/dev/canvas/matrix-field.html` and `build/dev/canvas/laser-variants.html` exist.

- [ ] **Step 13: Run the parity pairs**

If other tasks run in parallel, run this step after the merge, because the parity tool uses fixed ports.

Run: `node tests/parity/run.mjs matrix-field matrix-field-atmospheric-blade matrix-field-vanishing-array matrix-field-halftone-relay`

Expected: the four pairs pass. If a pair fails, read its note in `tests/parity/report/` before you change code.

- [ ] **Step 14: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the laser collection and its WebGL laser variants

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: The predictive arc collection

This task ports the public export `PredictiveArcCanvas` and the three internal components that it needs.

Name trap (inventory section 0). The export `PredictiveArcCanvas` resolves to `legacy/src/shaders/predictive-arc/PredictiveArcCollection.tsx:56`. That function is the 8-variant collection. The file `predictive-arc/PredictiveArcCanvas.tsx` holds two other functions:

- `PredictiveArcCanvas` at line 101 is a 4-variant core. The collection imports it as `PredictiveArcCore` (`PredictiveArcCollection.tsx:8`).
- `PredictiveArcRenderer` at line 41 is the canvas component of the `predictive` variant.

The port names follow from this:

| React function | Port file | Public |
| --- | --- | --- |
| `PredictiveArcCollection.tsx:56` `PredictiveArcCanvas` | `src/lib/components/PredictiveArcCanvas.svelte` | yes |
| `PredictiveArcCanvas.tsx:101` `PredictiveArcCanvas` | `src/lib/renderers/predictive-arc/PredictiveArcCore.svelte` | no |
| `PredictiveArcCanvas.tsx:41` `PredictiveArcRenderer` | `src/lib/renderers/predictive-arc/PredictiveArcBackground.svelte` | no |
| `DataPixelArcCanvas.tsx:6` `DataPixelArcCanvas` | `src/lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte` | no |

The core keeps the name that React already gave it in the collection. The canvas component does not take the name `PredictiveArcRenderer`. That name differs from `predictiveArcRenderer.ts` only in case and extension. On a case-insensitive file system, the two names are easy to confuse. `PredictiveArcBackground` follows `CondensationBackground` and `RibbonFieldBackground`.

The port keeps the two React levels. The collection sends the four core variants to `PredictiveArcCore` with their `variant`, as `PredictiveArcCollection.tsx:77` did. The core picks the component. Every React branch removed `variant` before the spread, so no variant component gets it. If a canvas component gets it, `splitProps` puts it on the root `<div>` as an attribute.

| Variant | Port component | Root class | Kind |
| --- | --- | --- | --- |
| `predictive` (default) | `PredictiveArcBackground` | `predictive-arc` | canvas 2D |
| `data-pixel` | `DataPixelArcCanvas` | `data-pixel-arc` | canvas 2D |
| `signal-particles` | `src/lib/neuform/effects/SignalParticles.svelte` | `neuform-frame` | iframe |
| `override-grid` | `src/lib/neuform/effects/OverrideGrid.svelte` | `neuform-frame` | iframe |
| `ribbon-field` | `src/lib/components/RibbonFieldBackground.svelte` (Task 2) | `ribbon-field` | raw WebGL |
| `void-field` | `src/lib/components/VoidField.svelte` | `neuform-frame` | iframe |
| `halftone-flow` | `src/lib/components/HalftoneFlow.svelte` | `neuform-frame` | iframe |
| `amber-halftone` | `src/lib/components/AmberHalftone.svelte` | `neuform-frame` | iframe |

The two renderer modules already exist in React, with the factory signature `(canvas, getOptions)`. They move with `git mv`. Each gets four small edits (plan decision 2 and plan decision 3). The React wrappers held only loop and observer code, which `renderLoop` replaces.

**Files:**
- Move with `git mv`: `legacy/src/shaders/predictive-arc/predictiveArcRenderer.ts` to `src/lib/renderers/predictive-arc/predictiveArcRenderer.ts`, and `legacy/src/shaders/data-pixel-arc/dataPixelArcRenderer.ts` to `src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.ts`
- Create: `src/lib/renderers/predictive-arc/collection.ts`, `src/lib/renderers/predictive-arc/PredictiveArcBackground.svelte`, `src/lib/renderers/predictive-arc/PredictiveArcCore.svelte`, `src/lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte`, `src/lib/components/PredictiveArcCanvas.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/canvases.svelte.test.ts`, `src/routes/dev/canvas/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/renderers/predictive-arc/predictiveArcRenderer.test.ts`, `src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.test.ts`, `src/lib/components/predictive-arc.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `NOOP_RENDERER` and `FrameRenderer` from `src/lib/attachments/renderLoop.ts`. `installRecordingContexts`, `callsTo` and `RecordingContext` from `src/lib/test-utils/contexts.ts`. `CANVAS_DEV_EFFECTS` and the route `/dev/canvas/[name]`. `PUBLIC_CANVAS_COMPONENTS` in `src/lib/components/canvases.svelte.test.ts`.
  - The data pixel renderer calls `createLinearGradient(...).addColorStop(...)` in `resize`. So the object that a fake `create*` method returns must answer `addColorStop`. If it does not, every data pixel test throws in `resize`.
  - The renderer tests call `installRecordingContexts()` more than once in one test. Each call must return a new array that gets the contexts created after that call.
  - From Task 2: `src/lib/components/RibbonFieldBackground.svelte`. Its root `<div>` has the classes `threeui-background ribbon-field` and holds a `<canvas>`.
  - From earlier stages: `renderLoop`, `splitProps` and `src/lib/styles/background.css`.
  - The test helpers `installFakeObservers`, `setDocumentHidden` and `installFakeAnimationFrames`.
  - The Neuform effects `SignalParticles`, `OverrideGrid`, `VoidField`, `HalftoneFlow` and `AmberHalftone`.
- Produces:
  - `src/lib/components/PredictiveArcCanvas.svelte`, the public collection. Its default root class is `predictive-arc`.
  - From `src/lib/renderers/predictive-arc/predictiveArcRenderer.ts`: `createPredictiveArcRenderer(canvas, getOptions): FrameRenderer`, `PREDICTIVE_ARC_DEFAULTS`, and the types `PredictiveArcOptions` and `PredictiveArcMode`.
  - From `src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.ts`: `createDataPixelArcRenderer(canvas, getOptions): FrameRenderer`, `DATA_PIXEL_ARC_DEFAULTS`, and the types `DataPixelArcOptions` and `DataPixelArcMode`.
  - From `src/lib/renderers/predictive-arc/collection.ts`: the types `PredictiveArcVariant`, `PredictiveArcCanvasProps`, `PredictiveArcCoreVariant` and `PredictiveArcCoreProps`.
  - The internal components `PredictiveArcCore`, `PredictiveArcBackground` and `DataPixelArcCanvas`.

- [ ] **Step 1: Check the React sources**

The line numbers in this task are from commit `5f054aa`. Check that the five React files have not changed since then:

```bash
git diff --quiet 5f054aa -- legacy/src/shaders/predictive-arc legacy/src/shaders/data-pixel-arc && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

- [ ] **Step 2: Write the failing renderer tests**

The tests run the real renderers on a recording context. They check the context type, the canvas size, the background, the dots, and the effect of `speed`, `brightness`, `dotSize` and `pixelSize`.

Create `src/lib/renderers/predictive-arc/predictiveArcRenderer.test.ts`:

```ts
import { afterEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	PREDICTIVE_ARC_DEFAULTS,
	createPredictiveArcRenderer,
	type PredictiveArcOptions
} from './predictiveArcRenderer.js';

function setup(overrides: Partial<PredictiveArcOptions> = {}) {
	const contexts = installRecordingContexts();
	const canvas = document.createElement('canvas');
	let options: PredictiveArcOptions = { ...PREDICTIVE_ARC_DEFAULTS, ...overrides };
	const renderer = createPredictiveArcRenderer(canvas, () => options);
	const context = contexts[0];
	return {
		canvas,
		context,
		renderer,
		setOptions(next: Partial<PredictiveArcOptions>) {
			options = { ...options, ...next };
		},
		/** Renders one frame and returns what that frame wrote and called. */
		frame() {
			const sets = context.sets.length;
			const calls = context.calls.length;
			renderer.render(0);
			return { sets: context.sets.slice(sets), calls: context.calls.slice(calls) };
		}
	};
}

const valuesOf = (sets: RecordingContext['sets'], name: string) =>
	sets.filter((entry) => entry.name === name).map((entry) => entry.value);
const argsOf = (calls: RecordingContext['calls'], name: string) =>
	calls.filter((entry) => entry.name === name).map((entry) => entry.args);

describe('createPredictiveArcRenderer', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for an opaque 2D context', () => {
		const { context } = setup();

		expect(context.kind).toBe('2d');
		expect(context.attributes).toEqual({ alpha: false });
	});

	test('returns the no-op renderer when the canvas has no 2D context', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
		const canvas = document.createElement('canvas');

		expect(createPredictiveArcRenderer(canvas, () => PREDICTIVE_ARC_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas for a pixel ratio of at most 2', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, context, renderer } = setup();

		renderer.resize(200.4, 100);

		expect(canvas.width).toBe(401);
		expect(canvas.height).toBe(200);
		expect(callsTo(context, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
	});

	test('keeps the size at 1 pixel or more', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { canvas, renderer } = setup();

		renderer.resize(0, 0);

		expect(canvas.width).toBe(1);
		expect(canvas.height).toBe(1);
	});

	test('paints the dark background, adds the dots, and resets the composite operation', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup();
		renderer.resize(320, 200);

		const { sets, calls } = frame();

		expect(valuesOf(sets, 'fillStyle')[0]).toBe('#030303');
		expect(argsOf(calls, 'fillRect')[0]).toEqual([0, 0, 320, 200]);
		expect(argsOf(calls, 'fillRect').length).toBeGreaterThan(1);
		expect(valuesOf(sets, 'globalCompositeOperation')).toEqual(['lighter', 'source-over']);
	});

	test('reads the mode on each frame, and treats 1 as light', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup();
		renderer.resize(320, 200);
		frame();

		setOptions({ mode: 'light' });
		const light = frame();
		setOptions({ mode: 1 as unknown as PredictiveArcOptions['mode'] });
		const one = frame();

		expect(valuesOf(light.sets, 'fillStyle')[0]).toBe('#eef1f6');
		expect(valuesOf(light.sets, 'globalCompositeOperation')).toEqual(['source-over', 'source-over']);
		expect(valuesOf(one.sets, 'fillStyle')[0]).toBe('#eef1f6');
	});

	test('moves the field only when speed is above 0', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const still = setup({ speed: 0 });
		still.renderer.resize(320, 200);
		const moving = setup({ speed: 1 });
		moving.renderer.resize(320, 200);

		expect(still.frame().sets).toEqual(still.frame().sets);
		expect(moving.frame().sets).not.toEqual(moving.frame().sets);
	});

	test('scales the color of every dot by the brightness', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup({ brightness: 0 });
		renderer.resize(320, 200);

		const dots = valuesOf(frame().sets, 'fillStyle').slice(1);

		expect(dots.length).toBeGreaterThan(0);
		expect(new Set(dots)).toEqual(new Set(['rgb(0, 0, 0)']));
	});

	test('scales every dot by the dot size', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const small = setup({ dotSize: 6 });
		small.renderer.resize(320, 200);
		const large = setup({ dotSize: 12 });
		large.renderer.resize(320, 200);

		const smallDot = argsOf(small.frame().calls, 'fillRect')[1] as number[];
		const largeDot = argsOf(large.frame().calls, 'fillRect')[1] as number[];

		expect(largeDot[0]).toBe(smallDot[0]);
		expect(largeDot[2]).toBeCloseTo(smallDot[2] * 2);
	});

	test('dispose makes no context calls', () => {
		const { context, renderer } = setup();
		const calls = context.calls.length;

		renderer.dispose();

		expect(context.calls).toHaveLength(calls);
	});
});
```

Create `src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.test.ts`:

```ts
import { afterEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	DATA_PIXEL_ARC_DEFAULTS,
	createDataPixelArcRenderer,
	type DataPixelArcOptions
} from './dataPixelArcRenderer.js';

function setup(overrides: Partial<DataPixelArcOptions> = {}) {
	const contexts = installRecordingContexts();
	const canvas = document.createElement('canvas');
	let options: DataPixelArcOptions = { ...DATA_PIXEL_ARC_DEFAULTS, ...overrides };
	const renderer = createDataPixelArcRenderer(canvas, () => options);
	const context = contexts[0];
	return {
		canvas,
		context,
		renderer,
		setOptions(next: Partial<DataPixelArcOptions>) {
			options = { ...options, ...next };
		},
		/** Renders one frame and returns what that frame wrote and called. */
		frame() {
			const sets = context.sets.length;
			const calls = context.calls.length;
			renderer.render(0);
			return { sets: context.sets.slice(sets), calls: context.calls.slice(calls) };
		}
	};
}

const valuesOf = (sets: RecordingContext['sets'], name: string) =>
	sets.filter((entry) => entry.name === name).map((entry) => entry.value);
const argsOf = (calls: RecordingContext['calls'], name: string) =>
	calls.filter((entry) => entry.name === name).map((entry) => entry.args);

describe('createDataPixelArcRenderer', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for an opaque 2D context', () => {
		const { context } = setup();

		expect(context.kind).toBe('2d');
		expect(context.attributes).toEqual({ alpha: false });
	});

	test('returns the no-op renderer when the canvas has no 2D context', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
		const canvas = document.createElement('canvas');

		expect(createDataPixelArcRenderer(canvas, () => DATA_PIXEL_ARC_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas for a pixel ratio of at most 2, and builds the light gradient', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, context, renderer } = setup();

		renderer.resize(200.4, 100);

		expect(canvas.width).toBe(401);
		expect(canvas.height).toBe(200);
		expect(callsTo(context, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
		expect(callsTo(context, 'createLinearGradient')).toEqual([[0, 0, 0, 100]]);
	});

	test('paints the dark background, then pixels one pixel smaller than the cell', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup();
		renderer.resize(320, 200);

		const { sets, calls } = frame();
		const [background, ...pixels] = argsOf(calls, 'fillRect');

		expect(valuesOf(sets, 'fillStyle')[0]).toBe('#030308');
		expect(background).toEqual([0, 0, 320, 200]);
		expect(pixels.length).toBeGreaterThan(0);
		for (const [x, y, width, height] of pixels as number[][]) {
			expect(x % 8).toBe(0);
			expect(y % 8).toBe(0);
			expect([width, height]).toEqual([7, 7]);
		}
		expect(valuesOf(sets, 'globalAlpha').at(-1)).toBe(1);
	});

	test('paints the light background with the gradient, and treats 1 as light', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup({ mode: 'light' });
		renderer.resize(320, 200);

		const light = frame();
		setOptions({ mode: 1 as unknown as DataPixelArcOptions['mode'] });
		const one = frame();

		expect(typeof valuesOf(light.sets, 'fillStyle')[0]).toBe('object');
		expect(typeof valuesOf(one.sets, 'fillStyle')[0]).toBe('object');
	});

	test('reads the pixel size on each frame', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup();
		renderer.resize(320, 200);
		frame();

		setOptions({ pixelSize: 12 });
		const pixels = argsOf(frame().calls, 'fillRect').slice(1) as number[][];

		expect(pixels.length).toBeGreaterThan(0);
		expect(pixels.every(([x, , width]) => x % 12 === 0 && width === 11)).toBe(true);
	});

	test('moves the field only when speed is above 0', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const still = setup({ speed: 0 });
		still.renderer.resize(320, 200);
		const moving = setup({ speed: 1 });
		moving.renderer.resize(320, 200);

		expect(still.frame().sets).toEqual(still.frame().sets);
		expect(moving.frame().sets).not.toEqual(moving.frame().sets);
	});

	test('scales the dark colors by the brightness', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup({ brightness: 0 });
		renderer.resize(320, 200);

		const pixels = valuesOf(frame().sets, 'fillStyle').slice(1);

		expect(pixels.length).toBeGreaterThan(0);
		expect(new Set(pixels)).toEqual(new Set(['rgb(0, 0, 0)']));
	});

	test('dispose makes no context calls', () => {
		const { context, renderer } = setup();
		const calls = context.calls.length;

		renderer.dispose();

		expect(context.calls).toHaveLength(calls);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/renderers/predictive-arc src/lib/renderers/data-pixel-arc`

Expected: both files fail. Vite cannot resolve `./predictiveArcRenderer.js` and `./dataPixelArcRenderer.js`, because the modules are not in these folders yet.

- [ ] **Step 3: Move the two renderer modules**

Run:

```bash
git mv legacy/src/shaders/predictive-arc/predictiveArcRenderer.ts src/lib/renderers/predictive-arc/predictiveArcRenderer.ts
git mv legacy/src/shaders/data-pixel-arc/dataPixelArcRenderer.ts src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.ts
```

The two folders exist after Step 2. Each module gets the same four edits. Do not change any other line, and do not run Prettier on these files.

In `src/lib/renderers/predictive-arc/predictiveArcRenderer.ts`:

1. Add the import at the top of the file, before line 1 (`export type PredictiveArcMode = "dark" | "light";`):

```ts
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";

```

2. Give the factory its return type. Before (React lines 32-35):

```ts
export function createPredictiveArcRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => PredictiveArcOptions,
) {
```

After:

```ts
export function createPredictiveArcRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => PredictiveArcOptions,
): FrameRenderer {
```

3. Return the no-op renderer without a context (plan decision 3). The React wrapper returned early on `null` (`PredictiveArcCanvas.tsx:52`). Before (React line 37):

```ts
  if (!context) return null;
```

After:

```ts
  if (!context) return NOOP_RENDERER;
```

4. Add `dispose`. The React cleanup held only loop and observer lines (`PredictiveArcCanvas.tsx:79-84`), so `dispose` is empty. Before (React line 111):

```ts
  return { resize, render };
```

After:

```ts
  return { resize, render, dispose() {} };
```

`render` keeps no parameter. TypeScript accepts a function with fewer parameters for `render(now: number): void`. The body advances `time` by one step on each call and does not read `now`, as in React. `resize(nextWidth, nextHeight)` already takes the size, so it does not change.

In `src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.ts`:

1. Add the import at the top of the file, before line 1 (`export type DataPixelArcMode = "dark" | "light";`):

```ts
import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";

```

2. Give the factory its return type. Before (React line 32):

```ts
export function createDataPixelArcRenderer(canvas: HTMLCanvasElement, getOptions: () => DataPixelArcOptions) {
```

After:

```ts
export function createDataPixelArcRenderer(canvas: HTMLCanvasElement, getOptions: () => DataPixelArcOptions): FrameRenderer {
```

3. Return the no-op renderer without a context. The React wrapper returned early on `null` (`DataPixelArcCanvas.tsx:16`). Before (React line 34):

```ts
  if (!context) return null;
```

After:

```ts
  if (!context) return NOOP_RENDERER;
```

4. Add `dispose`. The React cleanup held only loop and observer lines (`DataPixelArcCanvas.tsx:32`). Before (React line 105):

```ts
  return { resize, render };
```

After:

```ts
  return { resize, render, dispose() {} };
```

- [ ] **Step 4: Check that the moves changed only the allowed lines**

Run:

```bash
diff <(git show 5f054aa:legacy/src/shaders/predictive-arc/predictiveArcRenderer.ts) src/lib/renderers/predictive-arc/predictiveArcRenderer.ts
diff <(git show 5f054aa:legacy/src/shaders/data-pixel-arc/dataPixelArcRenderer.ts) src/lib/renderers/data-pixel-arc/dataPixelArcRenderer.ts
```

Expected output of the first command, exactly:

```
0a1,2
> import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
> 
35c37
< ) {
---
> ): FrameRenderer {
37c39
<   if (!context) return null;
---
>   if (!context) return NOOP_RENDERER;
111c113
<   return { resize, render };
---
>   return { resize, render, dispose() {} };
```

Expected output of the second command, exactly:

```
0a1,2
> import { NOOP_RENDERER, type FrameRenderer } from "../../attachments/renderLoop.js";
> 
32c34
< export function createDataPixelArcRenderer(canvas: HTMLCanvasElement, getOptions: () => DataPixelArcOptions) {
---
> export function createDataPixelArcRenderer(canvas: HTMLCanvasElement, getOptions: () => DataPixelArcOptions): FrameRenderer {
34c36
<   if (!context) return null;
---
>   if (!context) return NOOP_RENDERER;
105c107
<   return { resize, render };
---
>   return { resize, render, dispose() {} };
```

If any other line shows, undo it.

- [ ] **Step 5: Run the renderer tests**

Run: `npx vitest run --project jsdom src/lib/renderers/predictive-arc src/lib/renderers/data-pixel-arc`

Expected: 2 files pass, 19 tests.

- [ ] **Step 6: Write the failing component tests**

The mocks run the real renderers on recording contexts. They only record each renderer that the components create, with its `getOptions`.

Create `src/lib/components/predictive-arc.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DATA_PIXEL_ARC_DEFAULTS } from '../renderers/data-pixel-arc/dataPixelArcRenderer.js';
import { PREDICTIVE_ARC_DEFAULTS } from '../renderers/predictive-arc/predictiveArcRenderer.js';
import { installRecordingContexts } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ kind: string; getOptions: () => unknown }>
}));

// The mocks run the real renderers. They only record each renderer that the components create.
vi.mock('../renderers/predictive-arc/predictiveArcRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/predictive-arc/predictiveArcRenderer.js')>();
	return {
		...actual,
		createPredictiveArcRenderer: vi.fn(
			(...args: Parameters<typeof actual.createPredictiveArcRenderer>) => {
				created.push({ kind: 'predictive', getOptions: args[1] });
				return actual.createPredictiveArcRenderer(...args);
			}
		)
	};
});

vi.mock('../renderers/data-pixel-arc/dataPixelArcRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/data-pixel-arc/dataPixelArcRenderer.js')>();
	return {
		...actual,
		createDataPixelArcRenderer: vi.fn(
			(...args: Parameters<typeof actual.createDataPixelArcRenderer>) => {
				created.push({ kind: 'data-pixel', getOptions: args[1] });
				return actual.createDataPixelArcRenderer(...args);
			}
		)
	};
});

import PredictiveArcCanvasComponent from './PredictiveArcCanvas.svelte';

// The tests pass names that the props type does not allow, such as toString.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PredictiveArcCanvas = PredictiveArcCanvasComponent as Component<any>;

function root() {
	return document.body.querySelector('div')!;
}

describe('PredictiveArcCanvas', () => {
	beforeEach(() => {
		created.length = 0;
		installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		installFakeAnimationFrames();
		// The Neuform variants follow the color scheme. jsdom has no matchMedia.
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
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the predictive canvas by default', () => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: {} });
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'predictive-arc', 'predictive-arc--dark'])
		);
		expect(root().dataset.mode).toBe('dark');
		expect(root().querySelector('canvas')!.style.filter).toBe('hue-rotate(0deg) saturate(1)');
		expect(created.map((entry) => entry.kind)).toEqual(['predictive']);
		expect(created[0].getOptions()).toEqual(PREDICTIVE_ARC_DEFAULTS);
		unmount(component);
	});

	test('sets the mode class, the data attribute and the canvas filter from the props', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { mode: 'light', hue: 30, saturation: 0.5, class: 'hero' }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'predictive-arc', 'predictive-arc--light', 'hero'])
		);
		expect(root().dataset.mode).toBe('light');
		expect(root().querySelector('canvas')!.style.filter).toBe('hue-rotate(30deg) saturate(0.5)');
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<Record<string, unknown>>({ speed: 2 });
		const component = mount(PredictiveArcCanvas, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toEqual({ ...PREDICTIVE_ARC_DEFAULTS, speed: 3 });
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps the variant and the options off it', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'predictive', id: 'arc', speed: 2 }
		});
		flushSync();

		expect(root().id).toBe('arc');
		expect(root().hasAttribute('variant')).toBe(false);
		expect(root().hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('renders the data pixel canvas without the variant', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'data-pixel', mode: 'light', pixelSize: 12 }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'data-pixel-arc', 'data-pixel-arc--light'])
		);
		expect(root().hasAttribute('variant')).toBe(false);
		expect(created.map((entry) => entry.kind)).toEqual(['data-pixel']);
		expect(created[0].getOptions()).toEqual({
			...DATA_PIXEL_ARC_DEFAULTS,
			mode: 'light',
			pixelSize: 12
		});
		unmount(component);
	});

	test('renders the ribbon field without a 2D renderer', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'ribbon-field' }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'ribbon-field'])
		);
		expect(root().querySelector('canvas')).not.toBeNull();
		expect(created).toEqual([]);
		unmount(component);
	});

	test.each([
		['signal-particles', 'Signal Particles'],
		['override-grid', 'Override Grid'],
		['void-field', 'Void Field shader background'],
		['halftone-flow', 'Nexus unified halftone flow'],
		['amber-halftone', 'Amber Halftone']
	])('renders the %s effect in its frame', (variant, title) => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: { variant } });
		flushSync();

		expect(root().classList.contains('neuform-frame')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(title);
		expect(created).toEqual([]);
		unmount(component);
	});

	// Plan 3b decision 3: an unknown name, even an Object.prototype member, shows the default.
	test.each(['toString', 'unknown'])('renders the predictive canvas for %s as variant', (variant) => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: { variant } });
		flushSync();

		expect(root().classList.contains('predictive-arc')).toBe(true);
		expect(root().hasAttribute('variant')).toBe(false);
		expect(created.map((entry) => entry.kind)).toEqual(['predictive']);
		unmount(component);
	});

	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'predictive' });
		const component = mount(PredictiveArcCanvas, { target: document.body, props });
		flushSync();

		props.variant = 'data-pixel';
		flushSync();

		expect(root().classList.contains('data-pixel-arc')).toBe(true);
		expect(created.map((entry) => entry.kind)).toEqual(['predictive', 'data-pixel']);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/predictive-arc.svelte.test.ts`

Expected: the file fails. Vite cannot resolve `./PredictiveArcCanvas.svelte`.

- [ ] **Step 7: Write the collection types**

The types follow `src/lib/iframes/elements/collection.ts`. They read the props of each Svelte component with `ComponentProps`. So they do not need the name of the Task 2 props type.

Create `src/lib/renderers/predictive-arc/collection.ts`:

```ts
import type { ComponentProps } from 'svelte';
import type AmberHalftone from '../../components/AmberHalftone.svelte';
import type HalftoneFlow from '../../components/HalftoneFlow.svelte';
import type RibbonFieldBackground from '../../components/RibbonFieldBackground.svelte';
import type VoidField from '../../components/VoidField.svelte';
import type SignalParticles from '../../neuform/effects/SignalParticles.svelte';
import type DataPixelArcCanvas from '../data-pixel-arc/DataPixelArcCanvas.svelte';
import type PredictiveArcBackground from './PredictiveArcBackground.svelte';

// From PredictiveArcCanvas.tsx:13-31, with the props of the Svelte components.
export type PredictiveArcCoreVariant = 'predictive' | 'data-pixel' | 'signal-particles' | 'override-grid';

type PredictiveVariantProps = ComponentProps<typeof PredictiveArcBackground> & {
	variant?: 'predictive';
};

type DataPixelVariantProps = ComponentProps<typeof DataPixelArcCanvas> & {
	variant: 'data-pixel';
};

// The batch effects have a variant prop of their own. React replaced it, so the core removes it.
type BatchVariantProps = Omit<ComponentProps<typeof SignalParticles>, 'variant'> & {
	variant: 'signal-particles' | 'override-grid';
};

export type PredictiveArcCoreProps = PredictiveVariantProps | DataPixelVariantProps | BatchVariantProps;

// From PredictiveArcCollection.tsx:13-36.
export type PredictiveArcVariant =
	| PredictiveArcCoreVariant
	| 'ribbon-field'
	| 'void-field'
	| 'halftone-flow'
	| 'amber-halftone';

type RibbonFieldVariantProps = ComponentProps<typeof RibbonFieldBackground> & {
	variant: 'ribbon-field';
};

type VoidFieldVariantProps = ComponentProps<typeof VoidField> & {
	variant: 'void-field';
};

type HalftoneFlowVariantProps = ComponentProps<typeof HalftoneFlow> & {
	variant: 'halftone-flow';
};

type AmberHalftoneVariantProps = Omit<ComponentProps<typeof AmberHalftone>, 'variant'> & {
	variant: 'amber-halftone';
};

export type PredictiveArcCanvasProps =
	| PredictiveArcCoreProps
	| RibbonFieldVariantProps
	| VoidFieldVariantProps
	| HalftoneFlowVariantProps
	| AmberHalftoneVariantProps;
```

- [ ] **Step 8: Write the predictive canvas component**

This is the React function `PredictiveArcRenderer` (`PredictiveArcCanvas.tsx:41-99`). React put the classes and `data-mode` on the root, and the filter on the canvas (`:88-97`). The class and `data-mode` use the raw `mode` prop, not the resolved mode, as in React. The `<style>` block copies the predictive half of `community.css:141-144`. Both classes are on the root element of this component, so the rule needs no `:global()`.

Create `src/lib/renderers/predictive-arc/PredictiveArcBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		PREDICTIVE_ARC_DEFAULTS,
		createPredictiveArcRenderer,
		type PredictiveArcOptions
	} from './predictiveArcRenderer.js';
	import '../../styles/background.css';

	// PredictiveArcCanvas.tsx:41-99, the React function PredictiveArcRenderer.
	type Props = Partial<PredictiveArcOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof PredictiveArcOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, PREDICTIVE_ARC_DEFAULTS));
	const options = $derived({ ...PREDICTIVE_ARC_DEFAULTS, ...split.options });
	// PredictiveArcCanvas.tsx:95. React used the raw mode for the class and the data attribute.
	const filter = $derived(`hue-rotate(${options.hue}deg) saturate(${options.saturation})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'predictive-arc', `predictive-arc--${options.mode}`, className]}
	data-mode={options.mode}
	{@attach renderLoop(createPredictiveArcRenderer, () => options)}
>
	<canvas style:filter></canvas>
</div>

<style>
	/* community.css:141-144 */
	.threeui-background.predictive-arc--light {
		background: #f3f6f1;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/renderers/predictive-arc/PredictiveArcBackground.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions. The compiler keeps the `.predictive-arc--light` rule, because the class list is dynamic. It prints no "unused selector" warning.

- [ ] **Step 9: Write the data pixel canvas component**

This is `DataPixelArcCanvas.tsx:6-43`, with the classes and `data-mode` on the root and the filter on the canvas (`:35-41`). The `<style>` block copies the data pixel half of `community.css:141-144`.

Create `src/lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		DATA_PIXEL_ARC_DEFAULTS,
		createDataPixelArcRenderer,
		type DataPixelArcOptions
	} from './dataPixelArcRenderer.js';
	import '../../styles/background.css';

	// DataPixelArcCanvas.tsx:6-43.
	type Props = Partial<DataPixelArcOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof DataPixelArcOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, DATA_PIXEL_ARC_DEFAULTS));
	const options = $derived({ ...DATA_PIXEL_ARC_DEFAULTS, ...split.options });
	// DataPixelArcCanvas.tsx:40. React used the raw mode for the class and the data attribute.
	const filter = $derived(`hue-rotate(${options.hue}deg) saturate(${options.saturation})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'data-pixel-arc', `data-pixel-arc--${options.mode}`, className]}
	data-mode={options.mode}
	{@attach renderLoop(createDataPixelArcRenderer, () => options)}
>
	<canvas style:filter></canvas>
</div>

<style>
	/* community.css:141-144 */
	.threeui-background.data-pixel-arc--light {
		background: #f3f6f1;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 10: Write the core**

This is `PredictiveArcCanvas.tsx:101-127`. Static imports replace `React.lazy` and `Suspense` (`:33-39`). React rendered `<div className="threeui-background predictive-arc" />` while a lazy variant loaded (`:110`, `:119`). The port has no such fallback, because the imports are static. Every React branch removed `variant` before the spread (`:103`, `:108`, `:117`, `:125`).

Create `src/lib/renderers/predictive-arc/PredictiveArcCore.svelte`:

```svelte
<script lang="ts">
	import type { Component } from 'svelte';
	import OverrideGrid from '../../neuform/effects/OverrideGrid.svelte';
	import SignalParticles from '../../neuform/effects/SignalParticles.svelte';
	import DataPixelArcCanvas from '../data-pixel-arc/DataPixelArcCanvas.svelte';
	import type { PredictiveArcCoreProps, PredictiveArcCoreVariant } from './collection.js';
	import PredictiveArcBackground from './PredictiveArcBackground.svelte';

	// PredictiveArcCanvas.tsx:101-127. Static imports replace React.lazy and Suspense.
	const VARIANTS: Record<PredictiveArcCoreVariant, Component<any>> = {
		predictive: PredictiveArcBackground,
		'data-pixel': DataPixelArcCanvas,
		'signal-particles': SignalParticles,
		'override-grid': OverrideGrid
	};

	let { variant = 'predictive', ...rest }: PredictiveArcCoreProps = $props();

	// React sent every other value to the predictive canvas (PredictiveArcCanvas.tsx:125-126).
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : PredictiveArcBackground
	);
</script>

<!-- Every branch of React removed the variant before the spread, so no variant gets it. -->
<Variant {...rest} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/renderers/predictive-arc/PredictiveArcCore.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 11: Write the public collection**

This is `PredictiveArcCollection.tsx:56-78`. Static imports replace `React.lazy` and `Suspense` (`:38-52`). React showed `FALLBACK` (`:54`) while a lazy variant loaded. The port has no such fallback. The four core variants and every unknown name go to the core with their `variant`, as `:77` did. The other four variants get the props without `variant` (`:58`, `:63`, `:68`, `:73`).

Create `src/lib/components/PredictiveArcCanvas.svelte`:

```svelte
<script lang="ts">
	import type { Component } from 'svelte';
	import type {
		PredictiveArcCanvasProps,
		PredictiveArcVariant
	} from '../renderers/predictive-arc/collection.js';
	import PredictiveArcCore from '../renderers/predictive-arc/PredictiveArcCore.svelte';
	import AmberHalftone from './AmberHalftone.svelte';
	import HalftoneFlow from './HalftoneFlow.svelte';
	import RibbonFieldBackground from './RibbonFieldBackground.svelte';
	import VoidField from './VoidField.svelte';

	// PredictiveArcCollection.tsx:56-78. Static imports replace React.lazy and Suspense.
	const VARIANTS: Record<PredictiveArcVariant, Component<any>> = {
		predictive: PredictiveArcCore,
		'data-pixel': PredictiveArcCore,
		'signal-particles': PredictiveArcCore,
		'override-grid': PredictiveArcCore,
		'ribbon-field': RibbonFieldBackground,
		'void-field': VoidField,
		'halftone-flow': HalftoneFlow,
		'amber-halftone': AmberHalftone
	};

	let { variant = 'predictive', ...rest }: PredictiveArcCanvasProps = $props();

	// React sent every other value to the core (PredictiveArcCollection.tsx:77).
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : PredictiveArcCore
	);
	// Only the core takes the variant. React removed it for the other four (:58, :63, :68, :73).
	const variantProps = $derived(Variant === PredictiveArcCore ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/PredictiveArcCanvas.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 12: Run the tests and the type check**

Run: `npx vitest run --project jsdom src/lib/components/predictive-arc.svelte.test.ts src/lib/renderers/predictive-arc src/lib/renderers/data-pixel-arc`

Expected: 3 files pass, 33 tests.

Run: `npm run check`

Expected: 0 errors and 0 warnings. The stack trace about `legacy/vite.config.js` is known noise.

- [ ] **Step 13: Add the parity pairs**

The React detail page passes the variant props and the catalog control defaults to its preview (`legacy/src/components/ShaderDocumentation.tsx:224`). The catalog entry `predictive-arc` is at `legacy/src/data/shaders.tsx:1309`. Its controls are `mode: "dark"`, `speed: 1`, `hue: 0`, `saturation: 1` and `brightness: 1` (`:1394-1450`). No catalog entry has the id `predictive`, `data-pixel`, `signal-particles` or `override-grid`. So these four variants use the controls of `predictive-arc`.

The routes come from `shaderRoutePath` in `legacy/src/routes.js:46`. The category `Backgrounds` gives the segment `backgrounds`. A variant route is `/backgrounds/predictive-arc/<variant id>`. `resolveShaderSelection` (`routes.js:108`) accepts each of the four ids, because the catalog lists them as variants (`shaders.tsx:1462-1501`).

- `predictive-arc`: the controls equal `PREDICTIVE_ARC_DEFAULTS`, so the pair has no `props`.
- `predictive-arc-data-pixel`: the controls equal `DATA_PIXEL_ARC_DEFAULTS`, so `props` holds only the variant.
- `predictive-arc-signal-particles` and `predictive-arc-override-grid`: the batch host resolves an absent `mode` through `definition.defaultMode`, not through the catalog value. So these pairs keep every control value, as the other Neuform pairs do. `override-grid` also gets `size: 48` and `gap: 2` from its catalog variant props (`shaders.tsx:1497-1500`).

In `tests/parity/pairs.json`, add these four objects at the end of the array:

```json
	{
		"name": "predictive-arc",
		"reference": "/backgrounds/predictive-arc",
		"port": "/dev/canvas/predictive-arc",
		"selector": ".threeui-background.predictive-arc",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "predictive-arc-data-pixel",
		"reference": "/backgrounds/predictive-arc/data-pixel",
		"port": "/dev/canvas/predictive-arc",
		"selector": ".threeui-background.data-pixel-arc",
		"props": {
			"variant": "data-pixel"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "predictive-arc-signal-particles",
		"reference": "/backgrounds/predictive-arc/signal-particles",
		"port": "/dev/canvas/predictive-arc",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"variant": "signal-particles",
			"mode": "dark",
			"speed": 1,
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "predictive-arc-override-grid",
		"reference": "/backgrounds/predictive-arc/override-grid",
		"port": "/dev/canvas/predictive-arc",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"variant": "override-grid",
			"size": 48,
			"gap": 2,
			"mode": "dark",
			"speed": 1,
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Put a comma after the closing `}` of the object that was last before. Then run:

```bash
node -e "const p = require('./tests/parity/pairs.json'); console.log(p.filter((x) => x.name.startsWith('predictive-arc')).length, new Set(p.map((x) => x.name)).size === p.length)"
```

Expected output: `4 true`.

No pair here reads the pointer. None of the 2D renderers reads it.

- [ ] **Step 14: Add the shared rows**

In `src/lib/index.ts`, add these lines at the end of the file:

```ts
export { default as PredictiveArcCanvas } from './components/PredictiveArcCanvas.svelte';
export type { PredictiveArcCanvasProps, PredictiveArcVariant } from './renderers/predictive-arc/collection.js';
export type { PredictiveArcMode, PredictiveArcOptions } from './renderers/predictive-arc/predictiveArcRenderer.js';
export type { DataPixelArcMode, DataPixelArcOptions } from './renderers/data-pixel-arc/dataPixelArcRenderer.js';
```

In `src/lib/components/canvases.svelte.test.ts`, add this import after the last component import:

```ts
import PredictiveArcCanvas from './PredictiveArcCanvas.svelte';
```

Add this row at the end of `PUBLIC_CANVAS_COMPONENTS`:

```ts
	['PredictiveArcCanvas', PredictiveArcCanvas, 'predictive-arc'],
```

In `src/routes/dev/canvas/effects.ts`, add these imports after the last import:

```ts
import { PredictiveArcCanvas } from '#lib';
import DataPixelArcCanvas from '#lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte';
import PredictiveArcBackground from '#lib/renderers/predictive-arc/PredictiveArcBackground.svelte';
import PredictiveArcCore from '#lib/renderers/predictive-arc/PredictiveArcCore.svelte';
```

If the file already has a named import list from `'#lib'`, add `PredictiveArcCanvas` to that list instead of the first line.

Add these entries at the end of `CANVAS_DEV_EFFECTS`, one entry on each line:

```ts
	'predictive-arc': PredictiveArcCanvas,
	'predictive-arc-core': PredictiveArcCore,
	'predictive-arc-background': PredictiveArcBackground,
	'data-pixel-arc-canvas': DataPixelArcCanvas,
```

Run: `npm test`

Expected: all tests pass in both projects. The shared test mounts `PredictiveArcCanvas` and finds a `<canvas>` in the `predictive-arc` root.

Run: `npm run check`

Expected: 0 errors.

- [ ] **Step 15: Run the new parity pairs**

Run: `uptime`, then `npm run parity -- predictive-arc predictive-arc-data-pixel predictive-arc-signal-particles predictive-arc-override-grid`

The `parity` script builds first. `run.mjs` runs every pair whose name is in its arguments.

Expected: each pair prints `match`. If the load average is above 4, record it. If a pair fails or prints `review`, run it 2 more times. Record each run for the results of Task 8. Do not change the tool, a tolerance or a pair.

- [ ] **Step 16: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the predictive arc collection with its two canvas renderers

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Server render, exports, package, and results

**Files:**
- Create: `src/lib/test-utils/canvasExports.ts`, `src/lib/components/canvases.ssr.test.ts`, `docs/superpowers/specs/2026-12-17-stage-3c-results.md`
- Modify: `src/lib/index.test.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: every public component of Tasks 2 to 7, exported from `src/lib/index.ts`. `CANVAS_DEV_EFFECTS` from `src/routes/dev/canvas/effects.ts`.
- Produces: `CANVAS_EXPORTS`, the one list of the 10 public names of this plan. The server test and the export test both read it.

- [ ] **Step 1: Write the export list**

Create `src/lib/test-utils/canvasExports.ts`:

```ts
/** The 10 public canvas and raw WebGL components of plan 3c, in task order. */
export const CANVAS_EXPORTS = [
	// Task 2
	'RibbonFieldBackground',
	'StreamConvergenceBackground',
	'BellFieldBackground',
	'PortalFieldCollection',
	// Task 3
	'LiquidFormBackground',
	'CrtBackground',
	// Task 4
	'TypographyVortexCanvas',
	// Task 5
	'GlobeCollection',
	// Task 6
	'LaserCollection',
	// Task 7
	'PredictiveArcCanvas'
] as const;
```

- [ ] **Step 2: Write the server render test**

Create `src/lib/components/canvases.ssr.test.ts`. The SSR project runs it in Node, without a window. A canvas component renders its root and its canvas on the server. The attachment, and so the renderer, runs only in the browser. A collection whose default variant is an iframe effect renders the frame root without an iframe.

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { CANVAS_EXPORTS } from '../test-utils/canvasExports.js';

describe('canvas components on the server', () => {
	test('lists 10 names', () => {
		expect(new Set(CANVAS_EXPORTS).size).toBe(10);
	});

	test.each(CANVAS_EXPORTS)('%s renders its root without a window', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toContain('<div');
		expect(body).not.toContain('<iframe');
	});
});
```

- [ ] **Step 3: Extend the export test**

In `src/lib/index.test.ts`, add the import after the `iframeExports.js` import:

```ts
import { CANVAS_EXPORTS } from './test-utils/canvasExports.js';
```

Add this test after the test "exports every iframe component of plan 3b":

```ts
	test('exports every canvas component of plan 3c', () => {
		const missing = CANVAS_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});
```

- [ ] **Step 4: Run the tests**

Run: `npm test`

Expected: all tests pass in both projects. If a server render test fails, the named component reads `window`, `document` or `matchMedia` during render. Move that read into the renderer, an attachment or an effect.

- [ ] **Step 5: Build the package and the site**

Run: `npm run check && npm run build`

Expected: 0 errors. `publint` reports no errors. Then run:

```bash
ls build/dev/canvas | wc -l
grep -c -E "^\s+'?[a-z0-9-]+'?: [A-Z]" src/routes/dev/canvas/effects.ts
grep -rlE "from ['\"]three['\"]" dist/renderers | wc -l
du -sh dist/renderers
```

Expected:
- The first two counts are equal. This proves that prerender built a page for every key of `CANVAS_DEV_EFFECTS`.
- The third count is 0. No renderer of this plan imports `three`.
- Write the size of `dist/renderers` into the results in Step 7.

- [ ] **Step 6: Run the full parity set**

Run: `uptime`, then `npm run parity`

Expected:
- Every pair of this plan prints `match`, or `known` for a difference that a task recorded.
- The pairs of stages 2, 3a and 3b print what the stage 3b results file recorded.

If the load average is above 4, write it in the results. Some pairs are flaky, because the Tailwind CDN inside an iframe rebuilds a different number of times on each run. If a pair fails, prints `review`, or times out, run it 2 more times with `npm run parity -- <name>`. Record every run. Do not change the tool, a tolerance, a guard or a pair. If a pair never takes a screenshot, record it as "unverified (timeout)", never as a pass.

- [ ] **Step 7: Write the results**

Create `docs/superpowers/specs/2026-12-17-stage-3c-results.md` with these sections, filled with the measured values. Do not write a claim without a number or a file that shows it. Name the run and the commit behind each number.

- Summary: how many pairs match, how many are `known`, how many fail, and how many are unverified.
- A table with one row per pair of this plan: name, verdict, foreground ratio, random calls on each side, note.
- Regressions: each pair of stages 2, 3a or 3b whose verdict changed since the stage 3b results.
- Decisions: for each plan decision, the test or the measurement that shows its effect. If parity cannot show a decision, name the unit test instead.
- Loop differences: each difference in plan decision 5, and the test that covers it.
- Bundle: the size of `dist/renderers`, and the largest moved module.
- Open items, each with the condition that brings it back.

Write in plain English, with short sentences and no semicolons.

- [ ] **Step 8: Update the test index**

In `src/routes/+page.svelte`, add the import after the `IFRAME_DEV_EFFECTS` import:

```svelte
	import { CANVAS_DEV_EFFECTS } from './dev/canvas/effects.js';
```

Add this list item after the "Other iframe components" list item:

```svelte
	<li>
		Canvas and WebGL components
		<ul>
			{#each Object.keys(CANVAS_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/canvas/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/routes/+page.svelte --svelte-version 5.61.1`, then `npm run check`.

Expected: no issues, and 0 errors.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add server render and export tests for the canvas components, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Stop here. Report the results file to the owner. Plan 3d starts after the owner reads it.
