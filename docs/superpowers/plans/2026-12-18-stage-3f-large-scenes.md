# Stage 3f: Bookshelf and Temple Night Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the last two exports, `BookshelfScene` and `TempleNightScene`, to Svelte with three.js r187.

**Architecture:** Each scene keeps its React renderer module, moved with `git mv` and changed only by anchored replacements for the three.js version. A small Svelte wrapper renders the React markup and runs the React lifecycle on a plain `<canvas>`. Neither scene uses Threlte. Task 1 extends the parity tool for slow scenes. Tasks 2 and 3 port one scene each. Task 4 checks the whole plan and removes the `three165` alias.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- `three` ^0.187.0. The React reference uses `three` 0.149.0 for temple night and `three165` (three 0.165.0) for the bookshelf.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read "Package entry points", "Threlte scenes", "Public API rules" and "Svelte rules for all code" before you start. The inventory, section 5, lists both scenes: `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The measurements behind this plan are in `.superpowers/plan-drafts/3f/measure-bookshelf.md` and `measure-temple.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3f`. Run every command from that folder.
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
- Never paste `bookshelfRenderer.js` or `templeNightRenderer.js` whole into a file, a prompt or a report. Read them with `sed -n 'A,Bp' <file> | cut -c1-200`, because some lines are huge data URIs.
- Change a moved renderer only with the anchored replacement script of its task. The script checks the count of each old text before it writes. Never undo an edit with `git checkout`.
- Every public component of this plan goes in `src/lib/three.ts`. The root entry `src/lib/index.ts` must not import `three` or `@threlte/core`, directly or through another module. A test from plan 3e checks this.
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

1. Host. Each scene keeps its own renderer, scene, camera, size, pixel ratio and frame loop, on a plain `<canvas>` that the Svelte wrapper renders. Neither scene uses Threlte or `ThreeCanvas`. The spec says that these two scenes run inside Threlte. The owner chose this deviation on 2026-12-18, after the measurements. A Threlte host needs about 130 changed lines in the bookshelf and about 300 in temple night, and it gives the same image. If wrong, a later plan moves both scenes into Threlte.
2. Each renderer moves with `git mv`, so git keeps its history. Its task then changes it only with one anchored replacement script, which checks the count of each old text before it writes. The bookshelf module gets 12 added and 8 removed lines. The temple night module gets 51 added and 40 removed lines. The first line of each file said "Do not edit by hand", and it now says that the port changed the file. If wrong, the files go back to the React text, and the scenes break on three.js r187.
3. The bookshelf keeps the vendored r165 `RoomEnvironment.js`. With the r187 add-on, the whole image is about 6 levels brighter, and you can see it. `OrbitControls`, `RoundedBoxGeometry` and `RectAreaLightUniformsLib` come from `three/addons`, and Task 4 deletes their vendored copies. If wrong, the bookshelf room is brighter than in React.
4. Temple night gets the plan 3e helpers for an old three.js: `legacyColor` at 34 hex colors, `legacyLightIntensity` at 11 light intensities, and the r149 point-light falloff on 11 lit materials. Version drift alone gave 15.87%, with every lit surface close to black. With the helpers, the pair matches at 0.20%. The falloff helper moves to `src/lib/scenes/`, because two scenes now use it. It now keeps a hook that a material already has, so the maple leaves keep their wind motion. If wrong, temple night is much darker than in React.
5. Both scenes ask for `PCFShadowMap` instead of `PCFSoftShadowMap`. r187 removed the soft type, and it uses `PCFShadowMap` anyway with a console warning. The edit only removes the warning. r187 PCF also reads `shadow.radius`, so the shadow edges are a little wider than in React. You cannot remove that in r187. If wrong, the console shows one warning for each scene.
6. The three moved `.js` files start with `// @ts-nocheck`, and each renderer gets a hand-written `.d.ts` file. The project type check has `checkJs`, and without the line it reports 1,534 errors in code that the port does not own. `svelte-package` ships the `.d.ts` files unchanged. If wrong, a later plan converts the renderers to TypeScript.
7. The port keeps these React behaviors on purpose:
   - Temple night reads the page keys `q`, `post`, `shadow`, `dpr`, `adapt` and `nogl` from `location.search`.
   - The temple night canvas never resizes after mount, because `setSize(w, h, true)` pins its CSS size.
   - Temple night does not listen for `webglcontextlost`.
   - The bookshelf finds one element through `document`, so two bookshelves on one page share it.
   - The bookshelf adds 7 marker buttons that its dispose does not remove.
   If wrong, a later plan fixes each one as a change of behavior.
8. `BookshelfScene.svelte` has two `svelte-ignore` comments, the first ones in `src`. The React markup puts `tabindex="0"` on the root `<div>` and has 8 empty buttons inside an `aria-hidden` block. The compiler warns about both. The other choice is to add labels, which changes the React markup. If wrong, the 8 buttons get labels that no screen reader reads.
9. The global listeners `blur`, `resize` and `visibilitychange` stay inside each wrapper's attachment, as in React, not in `<svelte:window>` or `<svelte:document>`. They call the renderer, which exists only while the attachment runs. If wrong, the listeners move and need a guard for a missing renderer.
10. Both wrappers render their `<canvas>` in the server markup, as the React wrappers did. The module draws on it only in the browser. The server test of plan 3e checked that no component renders a `<canvas>`. Task 2 changes that check to allow a list of plain canvases. If wrong, the canvas mounts only in the browser.
11. The parity tool gets two pair options. `timeout` sets the limit of every wait and screenshot of the pair. `waitFor` is joined to the pair's selector, as in `.bookshelf[data-state="ready"]`, and both sides must show it before the tool steps frames. Under SwiftShader, each scene blocks the page for 20 to 40 seconds while it builds. One run of either pair takes 3 to 5 minutes. If wrong, the two pairs fail on the 30-second limit.
12. Parity pairs. `bookshelf` uses a seeded random with `randomGuard: false`, because the module calls no `Math.random`, and the guard only counts three.js object ids. `temple-night` uses the constant random 0.37, because r187 makes 16 more `Math.random` calls during the build. No pair reaches the pointer, drag, detail view or page turn of the bookshelf, or the pointer wisps of temple night. If wrong, a pair fails, and its task records the cause.
13. Task 4 removes the `three165` alias and the 3 unused vendored add-ons. The React wrappers stay in `legacy/` until the port deletes that folder, as in plan 3e. The existing Three.js line in `THIRD_PARTY_NOTICES.md` covers the vendored `RoomEnvironment.js`. If wrong, the alias goes back into `package.json`.

## The 2 components

| Task | Public export | Moved modules | New parity pairs |
| --- | --- | --- | --- |
| 1 | none (parity tool options) | none | none |
| 2 | `BookshelfScene` | `bookshelfRenderer.js`, `RoomEnvironment.js` | `bookshelf` |
| 3 | `TempleNightScene` | `templeNightRenderer.js`, `r128PointLightFalloff.ts` | `temple-night` |
| 4 | none (checks, `three165` removal, results) | none | none |

## Order of execution

Run the tasks one at a time, in the order 1, 2, 3, 4. Task 3 adds to the server canvas list that Task 2 creates, and both tasks change the same shared test files. Each task runs a parity pair of 3 to 5 minutes, and the parity tool uses the fixed ports 5173 and 5174.

---

### Task 1: Parity tool options `timeout` and `waitFor`

This task changes only the parity tool. It adds two optional fields to a pair in `tests/parity/pairs.json`. No pair uses them yet. Tasks 2 and 3 add the `bookshelf` and `temple-night` pairs that use them.

- `timeout`: a number of milliseconds. It limits every Playwright call of that pair that takes a timeout: `page.goto`, `page.reload`, each `waitFor`, the Restart click and the screenshot. The tool sets it with `context.setDefaultTimeout`. The five explicit `timeout: 30_000` values go, so that every wait uses the context value. The default stays 30000.
- `waitFor`: a selector part. The tool joins it to the root selector of each side, with no space, as one compound selector. The result must match a visible element before the tool steps frames.
  - The React side waits for `.shader-preview ${selector}${waitFor}`. The port side waits for `${portSelector ?? selector}${waitFor}`.
  - The bookshelf sets `data-state` on its root `<div>` (`legacy/src/shaders/bookshelf/BookshelfScene.tsx:62-66`). So `[data-state="ready"]` gives `.bookshelf[data-state="ready"]`, which matches the root itself.
  - If a part starts with a space, it matches an element inside the root, for example `" canvas"`.
  - The controller ruled this join on 2026-12-18.

The frame clock holds every `requestAnimationFrame` callback until `step`. If a state appears only in a frame callback, `waitFor` never sees it, and the pair fails on its timeout. Temple night sets `ready` in its first frame callback (`TempleNightScene.tsx`, the measurement M6). So the `temple-night` pair has no `waitFor`. The bookshelf sets `ready` after its awaits and its first synchronous draw, without a frame. So the `bookshelf` pair can wait for it.

`run.mjs` starts servers and a browser at the top level, so a test cannot import it. The rules go into two pure helpers, `pairOptions(pair)` and `readySelector(rootSelector, waitFor)`, in a new module `tests/parity/options.mjs`, with its own test file. This follows the pattern of `seedGuard` in `tests/parity/classify.mjs` (plan 3e, Task 1 Step 23).

**Files:**
- Create: `tests/parity/options.mjs`, `tests/parity/options.test.mjs`
- Modify: `tests/parity/run.mjs`
- Move with `git mv`: none
- Delete: none
- Test: `tests/parity/options.test.mjs`. The jsdom project of `vite.config.ts` already includes `tests/**/*.test.mjs`.

**Interfaces:**
- Consumes: `tests/parity/run.mjs`, `tests/parity/pairs.json` and `tests/parity/frame-clock.js` as they are at 23e92d1.
- Produces:
  - Two optional pair fields in `tests/parity/pairs.json`: `"timeout": <positive number of milliseconds>` and `"waitFor": "<selector>"`. Tasks 2 and 3 use them. A pair without them runs as before.
  - `DEFAULT_TIMEOUT_MS` (30000) and `pairOptions(pair)` in `tests/parity/options.mjs`. `pairOptions` returns `{ timeout: number, waitFor: string | null }`. It throws for a `timeout` that is not a positive finite number, and for a `waitFor` that is not a non-empty string.
  - `readySelector(rootSelector, waitFor)` in the same module. It returns `${rootSelector}${waitFor}`.
  - `run.mjs` checks the fields of every selected pair before it starts the servers. A wrong value stops the run at once with the pair name in the message.

- [ ] **Step 1: Check the starting point**

Run:

```bash
git branch --show-current
git status --short
grep -c "30_000" tests/parity/run.mjs
npx vitest run --project jsdom tests/parity 2>&1 | grep -E "Test Files|Tests "
```

Expected:
- The branch is `port/stage-3f`.
- `git status --short` lists only the untracked folders `.claude/`, `.impeccable/`, `.pi/`, `.serena/` and `.superpowers/`.
- The `grep` count is `5`. The five explicit waits are at lines 91, 123, 147, 154 and 157.
- The tests print `Test Files  2 passed (2)` and `Tests  13 passed (13)`. These are `classify.test.mjs` and `images.test.mjs`.

- [ ] **Step 2: Write the failing test**

Create `tests/parity/options.test.mjs`:

```js
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { DEFAULT_TIMEOUT_MS, pairOptions, readySelector } from './options.mjs';

describe('pairOptions', () => {
	const pair = { name: 'some-pair' };

	test('gives the default timeout and no ready selector to a pair without the fields', () => {
		expect(pairOptions(pair)).toEqual({ timeout: 30_000, waitFor: null });
		expect(DEFAULT_TIMEOUT_MS).toBe(30_000);
	});

	test('takes the timeout of the pair', () => {
		expect(pairOptions({ ...pair, timeout: 600_000 }).timeout).toBe(600_000);
	});

	test('takes the ready selector of the pair', () => {
		expect(pairOptions({ ...pair, waitFor: '[data-state="ready"]' }).waitFor).toBe('[data-state="ready"]');
	});

	test('rejects a timeout of 0, because Playwright reads 0 as no limit', () => {
		expect(() => pairOptions({ ...pair, timeout: 0 })).toThrow(
			'some-pair: "timeout" must be a positive number of milliseconds'
		);
	});

	test('rejects a negative timeout and a timeout that is not a number', () => {
		expect(() => pairOptions({ ...pair, timeout: -1 })).toThrow('"timeout" must be a positive number');
		expect(() => pairOptions({ ...pair, timeout: '600000' })).toThrow('"timeout" must be a positive number');
		expect(() => pairOptions({ ...pair, timeout: Infinity })).toThrow('"timeout" must be a positive number');
	});

	test('rejects an empty ready selector and one that is not a string', () => {
		expect(() => pairOptions({ ...pair, waitFor: '' })).toThrow(
			'some-pair: "waitFor" must be a non-empty selector string'
		);
		expect(() => pairOptions({ ...pair, waitFor: true })).toThrow('"waitFor" must be a non-empty selector string');
	});

	test('accepts every pair in pairs.json', () => {
		const pairs = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pairs.json'), 'utf8'));
		for (const each of pairs) expect(() => pairOptions(each)).not.toThrow();
	});
});

describe('readySelector', () => {
	test('joins the part to the root as one compound selector on the React side', () => {
		expect(readySelector('.shader-preview .bookshelf', '[data-state="ready"]')).toBe(
			'.shader-preview .bookshelf[data-state="ready"]'
		);
	});

	test('joins the part to the root as one compound selector on the port side', () => {
		expect(readySelector('.bookshelf', '[data-state="ready"]')).toBe('.bookshelf[data-state="ready"]');
	});

	test('keeps a leading space, which makes the part match an element inside the root', () => {
		expect(readySelector('.orbital-sphere', ' canvas')).toBe('.orbital-sphere canvas');
	});
});
```

Run: `npx vitest run --project jsdom tests/parity/options.test.mjs`

Expected: FAIL. The suite does not load, with `Error: Failed to resolve import "./options.mjs" from "tests/parity/options.test.mjs". Does the file exist?`

- [ ] **Step 3: Write the helper**

Create `tests/parity/options.mjs`:

```js
/** The wait limit of a pair without its own `timeout`, in milliseconds. */
export const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Reads the optional wait fields of a pair, and checks them.
 * `timeout` limits every wait, click and screenshot of the pair, in milliseconds.
 * `waitFor` is a selector part that the tool joins to the root selector of each side, with no
 * space, before it steps frames. See `readySelector`. The frame clock holds requestAnimationFrame
 * until the step, so the state must not need a frame to appear.
 * @param {{ name: string, timeout?: unknown, waitFor?: unknown }} pair
 * @returns {{ timeout: number, waitFor: string | null }}
 */
export function pairOptions(pair) {
	const { timeout = DEFAULT_TIMEOUT_MS, waitFor = null } = pair;
	// Playwright reads a timeout of 0 as no limit. Then a pair that never shows its root stops the run.
	if (typeof timeout !== 'number' || !Number.isFinite(timeout) || timeout <= 0) {
		throw new Error(`${pair.name}: "timeout" must be a positive number of milliseconds`);
	}
	if (waitFor !== null && (typeof waitFor !== 'string' || waitFor === '')) {
		throw new Error(`${pair.name}: "waitFor" must be a non-empty selector string`);
	}
	return { timeout, waitFor };
}

/**
 * Joins the `waitFor` part of a pair to a root selector, as one compound selector.
 * The bookshelf sets data-state on its root, so `[data-state="ready"]` must match the root itself.
 * A part that starts with a space matches an element inside the root.
 * @param {string} rootSelector the root on one side, for example `.shader-preview .bookshelf`
 * @param {string} waitFor
 * @returns {string}
 */
export function readySelector(rootSelector, waitFor) {
	return `${rootSelector}${waitFor}`;
}
```

Run: `npx vitest run --project jsdom tests/parity/options.test.mjs`

Expected: `Tests  10 passed (10)`.

- [ ] **Step 4: Use the helper in the parity tool**

Make these nine changes in `tests/parity/run.mjs`. Each "before" text occurs once in the file, except the `.dev-stage` wait in change 8, which occurs twice. Both of those change.

Change 1, the imports (line 6). Import the helper.

Before:

```js
import { compareImages, isBlank } from './images.mjs';
```

After:

```js
import { compareImages, isBlank } from './images.mjs';
import { pairOptions, readySelector } from './options.mjs';
```

Change 2, after the pair selection (line 24). Check the fields before the servers start, so that a wrong value does not cost a server start and a browser launch.

Before:

```js
const runPairs = selected.length ? pairs.filter((pair) => selected.includes(pair.name)) : pairs;
```

After:

```js
const runPairs = selected.length ? pairs.filter((pair) => selected.includes(pair.name)) : pairs;
// Check the wait fields of every selected pair before the servers start. A wrong value throws here.
for (const pair of runPairs) pairOptions(pair);
```

Change 3, `openPage` (lines 43 to 46). The function takes the pair, so that it can set the timeout of the new context. `setDefaultTimeout` runs before `newPage()`, so it covers `goto` too. No call in the tool sets a navigation timeout. If one did, it takes priority.

Before:

```js
async function openPage(url, random) {
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	await context.addInitScript({
		content: `window.__parityRandom = ${JSON.stringify(random)};\n${clockScript}`
	});
```

After:

```js
async function openPage(url, pair) {
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	// The pair timeout limits every Playwright call with a timeout: navigation, waits, clicks and screenshots.
	context.setDefaultTimeout(pairOptions(pair).timeout);
	await context.addInitScript({
		content: `window.__parityRandom = ${JSON.stringify(pair.random)};\n${clockScript}`
	});
```

Change 4, the start of `stepAndShoot` (lines 89 to 92). The function takes the pair. The ready wait comes after the root is visible, and before the settle and the random-call count. So the calls of the scene build still count. Without `waitFor`, the function does what it did before.

Before:

```js
async function stepAndShoot(page, selector, frames, settleMs) {
	const element = page.locator(selector).first();
	await element.waitFor({ state: 'visible', timeout: 30_000 });
	await settle(page, settleMs);
```

After:

```js
async function stepAndShoot(page, selector, pair) {
	const { waitFor } = pairOptions(pair);
	const element = page.locator(selector).first();
	await element.waitFor({ state: 'visible' });
	if (waitFor) {
		// The frame clock holds requestAnimationFrame until the step, so the state must not need a frame.
		await page.locator(readySelector(selector, waitFor)).first().waitFor({ state: 'visible' });
	}
	await settle(page, pair.settle);
```

Change 5, the step on the main page (line 102).

Before:

```js
	await page.evaluate((count) => window.__parity.step(count), frames);
```

After:

```js
	await page.evaluate((count) => window.__parity.step(count), pair.frames);
```

Change 6, the step in each sub-frame (line 106).

Before:

```js
		await frame.evaluate((count) => window.__parity.step(count), frames).catch(() => {
```

After:

```js
		await frame.evaluate((count) => window.__parity.step(count), pair.frames).catch(() => {
```

Change 7, `captureReference` (lines 121 to 123 and 129).

Before:

```js
	const { context, page, errors } = await openPage(REFERENCE_URL + pair.reference, pair.random);
	await page.addStyleTag({ content: REFERENCE_CSS });
	await page.locator(`.shader-preview ${pair.selector}`).first().waitFor({ state: 'visible', timeout: 30_000 });
```

After:

```js
	const { context, page, errors } = await openPage(REFERENCE_URL + pair.reference, pair);
	await page.addStyleTag({ content: REFERENCE_CSS });
	await page.locator(`.shader-preview ${pair.selector}`).first().waitFor({ state: 'visible' });
```

Before:

```js
	const result = await stepAndShoot(page, `.shader-preview ${pair.selector}`, pair.frames, pair.settle);
```

After:

```js
	const result = await stepAndShoot(page, `.shader-preview ${pair.selector}`, pair);
```

Change 8, `capturePort`, the page and the two `.dev-stage` waits (lines 146, 147 and 157).

Before:

```js
	const { context, page, errors } = await openPage(url.href, pair.random);
```

After:

```js
	const { context, page, errors } = await openPage(url.href, pair);
```

Before, at both places:

```js
	await page.locator('.dev-stage').waitFor({ state: 'attached', timeout: 30_000 });
```

After, at both places:

```js
	await page.locator('.dev-stage').waitFor({ state: 'attached' });
```

Change 9, `capturePort`, the iframe wait (line 154) and the call of `stepAndShoot` (line 165).

Before:

```js
		await page.locator(selector).first().waitFor({ state: 'visible', timeout: 30_000 });
```

After:

```js
		await page.locator(selector).first().waitFor({ state: 'visible' });
```

Before:

```js
	const result = await stepAndShoot(page, selector, pair.frames, pair.settle);
```

After:

```js
	const result = await stepAndShoot(page, selector, pair);
```

- [ ] **Step 5: Check the edit**

Run:

```bash
node --check tests/parity/run.mjs && echo syntax-ok
grep -c "30_000" tests/parity/run.mjs
grep -c "pairOptions" tests/parity/run.mjs
grep -cE "openPage\([^)]*pair\.random\)|frames, settleMs|, random\)" tests/parity/run.mjs
git diff --stat tests/parity/run.mjs
```

Expected:
- `syntax-ok`.
- The first count is `0`. No explicit 30-second wait is left.
- The second count is `4`: the import, the check loop, `openPage` and `stepAndShoot`.
- The third count is `0`. No caller passes the old arguments.
- `git diff --stat` prints `1 file changed, 25 insertions(+), 15 deletions(-)`.

- [ ] **Step 6: Run the tests**

Run: `npx vitest run --project jsdom tests/parity`

Expected: `Test Files  3 passed (3)` and `Tests  23 passed (23)`.

Run: `npm test`

Expected: all tests pass. This task adds 1 file and 10 tests. At 23e92d1 the count is 90 files and 1332 tests, so the run prints `Test Files  91 passed (91)` and `Tests  1342 passed (1342)`.

`npm run check` does not read `tests/`, because `tsconfig.json` includes only `src` and `vite.config.ts`. This task changes nothing in `src`, so it skips the check.

- [ ] **Step 7: Run one existing pair, to prove that a pair without the new fields still works**

The ports 5173 and 5174 must be free. If another process uses one of them, wait two minutes and try again. Do not stop a server that you did not start.

Run:

```bash
npm run build
node tests/parity/run.mjs orbital-sphere; echo "exit=$?"
node -e "for (const r of require('./tests/parity/report/results.json')) console.log(r.name, r.verdict, r.randomCalls.reference, r.randomCalls.port)"
```

Expected:
- The build ends with `All good!` from `publint`.
- The parity line reads `review orbital-sphere foreground 5.52% (frame 0.38%)` with an empty note. This is the number in the stage 3e results.
- `exit=0`, because the tool fails only on `fail`.
- The last command prints `orbital-sphere review 197 333`. These are the random-call counts in the stage 3e results.

The run takes about 40 seconds.

- [ ] **Step 8: Prove that both fields reach Playwright, with control pairs**

A green run of `orbital-sphere` proves only that the old path still works. Three temporary copies of the pair prove the new path:

- `control-wait-root` waits for `.threeui-background`. The join gives `.threeui-background.orbital-sphere.threeui-background`, which matches the root itself, as the bookshelf case does.
- `control-wait-inside` waits for `" canvas"`, with a leading space. The join gives a descendant selector, which matches the canvas inside the root.
- `control-wait-never` waits for `.never` with `timeout` 5000. It must fail after 5 seconds with the number in the message. That proves that the context timeout reaches the `waitFor` call, which has no explicit timeout.

Add them with this script. It writes the file in its own format: tabs and a final newline.

```bash
node -e "
const fs = require('fs');
const file = 'tests/parity/pairs.json';
const pairs = JSON.parse(fs.readFileSync(file, 'utf8'));
const base = pairs.find((pair) => pair.name === 'orbital-sphere');
pairs.push({ ...base, name: 'control-wait-root', waitFor: '.threeui-background' });
pairs.push({ ...base, name: 'control-wait-inside', waitFor: ' canvas' });
pairs.push({ ...base, name: 'control-wait-never', waitFor: '.never', timeout: 5000 });
fs.writeFileSync(file, JSON.stringify(pairs, null, '\t') + '\n');
"
node tests/parity/run.mjs control-wait-root control-wait-inside control-wait-never; echo "exit=$?"
```

Expected:

```text
review control-wait-root foreground 5.52% (frame 0.38%) 
review control-wait-inside foreground 5.52% (frame 0.38%) 
fail   control-wait-never foreground 100.00% (frame 100.00%) capture error: locator.waitFor: Timeout 5000ms exceeded.
exit=1
```

Now check that a wrong value stops the run before the servers start. Add one more control pair with `timeout` 0:

```bash
node -e "
const fs = require('fs');
const file = 'tests/parity/pairs.json';
const pairs = JSON.parse(fs.readFileSync(file, 'utf8'));
const base = pairs.find((pair) => pair.name === 'orbital-sphere');
pairs.push({ ...base, name: 'control-bad-timeout', timeout: 0 });
fs.writeFileSync(file, JSON.stringify(pairs, null, '\t') + '\n');
"
node tests/parity/run.mjs control-bad-timeout 2>&1 | grep -m1 "^Error"
```

Expected: `Error: control-bad-timeout: "timeout" must be a positive number of milliseconds`. The tool starts no server, so the ports stay free.

Remove the four control pairs. If the script does not find exactly these four names, it fails:

```bash
node -e "
const fs = require('fs');
const file = 'tests/parity/pairs.json';
const names = ['control-wait-root', 'control-wait-inside', 'control-wait-never', 'control-bad-timeout'];
const pairs = JSON.parse(fs.readFileSync(file, 'utf8'));
const kept = pairs.filter((pair) => !names.includes(pair.name));
if (pairs.length - kept.length !== 4) throw new Error('expected 4 control pairs, found ' + (pairs.length - kept.length));
fs.writeFileSync(file, JSON.stringify(kept, null, '\t') + '\n');
console.log('removed 4 control pairs, ' + kept.length + ' pairs left');
"
git diff --exit-code --stat tests/parity/pairs.json && echo "pairs.json unchanged"
```

Expected: `removed 4 control pairs, 134 pairs left`, then `pairs.json unchanged`. The JSON format of the file round-trips byte for byte, so the diff is empty.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Let a parity pair set a longer timeout and a selector to wait for

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: `git status --short` lists `A  tests/parity/options.mjs`, `A  tests/parity/options.test.mjs` and `M  tests/parity/run.mjs`, and the untracked local folders. The report folder `tests/parity/report` is in `.gitignore`, so it does not show.

---

### Task 2: BookshelfScene

This task ports one export, `BookshelfScene`. The React folder is `legacy/src/shaders/bookshelf/`. It holds `BookshelfScene.tsx` (114 lines), the generated module `bookshelfRenderer.js` (4,241 lines, 843 KB) and four vendored r165 add-ons in `three165/`. `community.css` lines 196 to 237 hold the rules of this component.

The module keeps its own renderer, scene, camera, size, pixel ratio and frame loop (decision D1). It draws on a plain `<canvas>` that the Svelte wrapper renders. It does not use Threlte or `ThreeCanvas`. The wrapper copies the React lifecycle: one `ResizeObserver` on the host, the two callbacks, the `ready` rejection, and `dispose` on unmount.

The module moves with `git mv`. Step 2 changes it with one script of anchored replacements. Nothing else in the module changes. It has no custom shader code, no point light and no legacy color, so no legacy helper applies (measurement M2).

Line numbers in this task:

- "React line N" is a line of `legacy/src/shaders/bookshelf/bookshelfRenderer.js` at HEAD.
- "Port line N" is a line of `src/lib/scenes/bookshelf/bookshelfRenderer.js` after Step 2. Step 2 adds 2 lines above React line 9. So port line N is React line N - 2 for every line from React line 9 on.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/bookshelf/bookshelfRenderer.js` to `src/lib/scenes/bookshelf/bookshelfRenderer.js`
  - `legacy/src/shaders/bookshelf/three165/RoomEnvironment.js` to `src/lib/scenes/bookshelf/RoomEnvironment.js`
- Create: `src/lib/scenes/bookshelf/bookshelfRenderer.d.ts`, `src/lib/scenes/bookshelf/props.ts`, `src/lib/components/BookshelfScene.svelte`
- Modify: `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/three.test.ts`, `src/lib/components/three.svelte.test.ts`, `src/lib/components/three.ssr.test.ts`, `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Delete: nothing. `BookshelfScene.tsx` and the other three vendored add-ons (`OrbitControls.js`, `RoundedBoxGeometry.js`, `RectAreaLightUniformsLib.js`) stay in `legacy/` until the port deletes that folder. Task 4 removes the `three165` alias.
- Test: `src/lib/components/BookshelfScene.svelte.test.ts`, plus the shared rows in `src/lib/components/three.svelte.test.ts` and `src/lib/components/three.ssr.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: the pair fields `timeout` and `waitFor` of the parity tool.
  - From plan 3e: `THREE_EXPORTS`, `PUBLIC_THREE_COMPONENTS`, `SERVER_ROOTS`, `PUBLIC_THREE_NAMES` and `THREE_DEV_EFFECTS`.
  - From earlier plans: `installFakeObservers` and `FakeResizeObserver` from `src/lib/test-utils/observers.ts`.
  - From `node_modules/three` r187: `three/addons/controls/OrbitControls.js`, `three/addons/geometries/RoundedBoxGeometry.js` and `three/addons/lights/RectAreaLightUniformsLib.js`.
- Produces:
  - `src/lib/three.ts` exports `BookshelfScene` and the type `BookshelfSceneProps`.
  - `src/lib/scenes/bookshelf/bookshelfRenderer.js` exports `createBookshelfRenderer(host, canvas, callbacks?)`. Its declaration file gives the types `BookshelfCallbacks` and `BookshelfRenderer`.
  - `src/lib/components/three.ssr.test.ts` gets the list `SERVER_CANVAS`. Task 3 adds `'TempleNightScene'` to it.
  - The test route `/dev/three/bookshelf` and the parity pair `bookshelf`.

- [ ] **Step 1: Move the module and the kept add-on**

Run:

```bash
mkdir -p src/lib/scenes/bookshelf
git mv legacy/src/shaders/bookshelf/bookshelfRenderer.js src/lib/scenes/bookshelf/bookshelfRenderer.js
git mv legacy/src/shaders/bookshelf/three165/RoomEnvironment.js src/lib/scenes/bookshelf/RoomEnvironment.js
git diff --cached -M --stat
```

Expected:

```
 .../bookshelf/three165 => src/lib/scenes/bookshelf}/RoomEnvironment.js    | 0
 {legacy/src/shaders => src/lib/scenes}/bookshelf/bookshelfRenderer.js     | 0
 2 files changed, 0 insertions(+), 0 deletions(-)
```

Without the `mkdir`, `git mv` stops with `fatal: destination directory does not exist`.

- [ ] **Step 2: Change the two moved files with anchored replacements**

The script in this step makes every change to the two files. Each replacement names the exact old text and the new text. It asserts how often the old text occurs. If the count differs, the script stops with an error. Do not edit the files by hand. Do not run Prettier on them. Never use `git checkout` on a file to undo an edit. If the script stops, read the error, fix the script, and run it again on the file as it is.

The changes in `bookshelfRenderer.js`:

1. React line 1. The line says that nobody edits the file. That is false after this step (decision D2).

Before:

```js
/* This file is generated from the exact committed Bookshelf project. Do not edit by hand. */
```

After:

```js
/* This file was generated from the exact committed Bookshelf project. The Svelte port changed it in plan 3f Task 2 (docs/superpowers/plans/2026-12-18-stage-3f-large-scenes.md). */
```

2. After React line 7, the last SHA-256 line. The SHA lines stay. The new line says what they describe (decision D2).

Before:

```js
/* Exact seven-cover crop table SHA-256: 8a5051436eedea06d09d0bca5571762b644af3bce09127c37c6754f7a4abb87f */
```

After:

```js
/* Exact seven-cover crop table SHA-256: 8a5051436eedea06d09d0bca5571762b644af3bce09127c37c6754f7a4abb87f */
/* The SHA-256 values above describe the React source, not this file. */
```

3. React lines 9 to 13, the imports. The port has one Three.js version, r187 (decision D4). Three add-ons come from `three/addons`. `RoomEnvironment` stays vendored, because the r187 add-on makes the scene visibly brighter (measurement M1). The new first line `// @ts-nocheck` stops the type check of this file. Step 4 gives the reason.

Before:

```js
import * as THREE from "three165";
import { OrbitControls } from "./three165/OrbitControls.js";
import { RoomEnvironment } from "./three165/RoomEnvironment.js";
import { RoundedBoxGeometry } from "./three165/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "./three165/RectAreaLightUniformsLib.js";
```

After:

```js
// @ts-nocheck
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "./RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
```

4. React line 4116, port line 4118. r187 removed `PCFSoftShadowMap`. It prints a warning and uses `PCFShadowMap` anyway. So the image does not change, and the edit removes the warning (decision D4).

Before:

```js
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
```

After:

```js
      renderer.shadowMap.type = THREE.PCFShadowMap;
```

The changes in `RoomEnvironment.js`:

5. Line 1. A new first line says why the port keeps this r165 copy (decision D4).

Before:

```js
/* Exact Three.js 0.165.0 addon; the package alias, declaration export, and upstream mixed indentation are adapted. */
```

After:

```js
/* The port keeps this r165 copy: the r187 RoomEnvironment moves the room and makes the Bookshelf scene visibly brighter (plan 3f Task 2). */
/* Exact Three.js 0.165.0 addon; the package alias, declaration export, and upstream mixed indentation are adapted. */
```

6. Line 3, before the first doc comment. The type check reports 4 errors in this file. Step 4 gives the reason for `// @ts-nocheck`.

Before:

```js
/**
 * https://github.com/google/model-viewer/
```

After:

```js
// @ts-nocheck
/**
 * https://github.com/google/model-viewer/
```

7. Line 15, the import source. This is the only change to the add-on code.

Before:

```js
} from "three165";
```

After:

```js
} from "three";
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

// Each edit names the exact old text, the new text, and how often the old text occurs.
function apply(file, edits) {
	let text = readFileSync(file, 'utf8');
	for (const [before, after, count] of edits) {
		const found = text.split(before).length - 1;
		if (found !== count) throw new Error(`${file}: expected ${count} of ${JSON.stringify(before)}, found ${found}`);
		text = text.split(before).join(after);
	}
	writeFileSync(file, text);
}

apply('src/lib/scenes/bookshelf/bookshelfRenderer.js', [
	[
		'/* This file is generated from the exact committed Bookshelf project. Do not edit by hand. */\n',
		'/* This file was generated from the exact committed Bookshelf project. The Svelte port changed it in plan 3f Task 2 (docs/superpowers/plans/2026-12-18-stage-3f-large-scenes.md). */\n',
		1
	],
	[
		'/* Exact seven-cover crop table SHA-256: 8a5051436eedea06d09d0bca5571762b644af3bce09127c37c6754f7a4abb87f */\n',
		'/* Exact seven-cover crop table SHA-256: 8a5051436eedea06d09d0bca5571762b644af3bce09127c37c6754f7a4abb87f */\n/* The SHA-256 values above describe the React source, not this file. */\n',
		1
	],
	[
		'import * as THREE from "three165";\nimport { OrbitControls } from "./three165/OrbitControls.js";\nimport { RoomEnvironment } from "./three165/RoomEnvironment.js";\nimport { RoundedBoxGeometry } from "./three165/RoundedBoxGeometry.js";\nimport { RectAreaLightUniformsLib } from "./three165/RectAreaLightUniformsLib.js";\n',
		'// @ts-nocheck\nimport * as THREE from "three";\nimport { OrbitControls } from "three/addons/controls/OrbitControls.js";\nimport { RoomEnvironment } from "./RoomEnvironment.js";\nimport { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";\nimport { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";\n',
		1
	],
	['      renderer.shadowMap.type = THREE.PCFSoftShadowMap;\n', '      renderer.shadowMap.type = THREE.PCFShadowMap;\n', 1]
]);

apply('src/lib/scenes/bookshelf/RoomEnvironment.js', [
	[
		'/* Exact Three.js 0.165.0 addon; the package alias, declaration export, and upstream mixed indentation are adapted. */\n',
		'/* The port keeps this r165 copy: the r187 RoomEnvironment moves the room and makes the Bookshelf scene visibly brighter (plan 3f Task 2). */\n/* Exact Three.js 0.165.0 addon; the package alias, declaration export, and upstream mixed indentation are adapted. */\n',
		1
	],
	['/**\n * https://github.com/google/model-viewer/', '// @ts-nocheck\n/**\n * https://github.com/google/model-viewer/', 1],
	['} from "three165";\n', '} from "three";\n', 1]
]);
console.log('edits applied');
EOF
```

Expected: `edits applied`.

- [ ] **Step 3: Count the changed lines**

Run:

```bash
git diff -M --stat -- src/lib/scenes/bookshelf
git diff -M --numstat -- src/lib/scenes/bookshelf
grep -c "three165\|PCFSoftShadowMap\|Do not edit by hand" src/lib/scenes/bookshelf/bookshelfRenderer.js src/lib/scenes/bookshelf/RoomEnvironment.js
git diff --cached -M --stat
```

Expected:

```
 src/lib/scenes/bookshelf/RoomEnvironment.js   |  4 +++-
 src/lib/scenes/bookshelf/bookshelfRenderer.js | 16 +++++++++-------
 2 files changed, 12 insertions(+), 8 deletions(-)
3	1	src/lib/scenes/bookshelf/RoomEnvironment.js
9	7	src/lib/scenes/bookshelf/bookshelfRenderer.js
src/lib/scenes/bookshelf/bookshelfRenderer.js:0
src/lib/scenes/bookshelf/RoomEnvironment.js:0
```

The last command prints the two renames of Step 1 again, with 0 changed lines. So the moves stay pure renames in the index, and git keeps the history.

The module has 7 changed lines and 2 added lines: line 1, the SHA note, `// @ts-nocheck`, the 5 imports and the shadow type. The add-on has 1 changed line and 2 added lines. If a count differs, a replacement matched more or less than this step expects. Find the cause before you go on.

- [ ] **Step 4: Write the declaration file of the module**

The project type check runs with `allowJs` and `checkJs`, from the generated `$app/tsconfig`. So `npm run check` type-checks every `.js` file in `src`. The dry run of this plan measured this:

- With no declaration file and no `@ts-nocheck`, `npm run check` gave 611 errors: 607 in `bookshelfRenderer.js` and 4 in `RoomEnvironment.js`. Most are implicit `any` types in the generated code.
- A declaration file beside the module does not stop the check of the `.js` file. The run still gave 611 errors.
- `// @ts-nocheck` in both files gives 0 errors. Step 2 added it.

The declaration file gives the wrapper the exact types. Without it, TypeScript infers `callbacks = {}` as the type `{}`. `svelte-package` copies a hand-written declaration file and does not generate one. Step 13 shows this.

Create `src/lib/scenes/bookshelf/bookshelfRenderer.d.ts`:

```ts
/** The callbacks of `createBookshelfRenderer` (React `BookshelfScene.tsx` lines 27-37). */
export type BookshelfCallbacks = {
	onReady?: () => void;
	onError?: (message: string) => void;
};

/** The renderer that `createBookshelfRenderer` returns. The wrapper uses these three members. */
export type BookshelfRenderer = {
	ready: Promise<void>;
	resize: () => void;
	dispose: () => void;
};

export function createBookshelfRenderer(
	host: HTMLElement,
	canvas: HTMLCanvasElement,
	callbacks?: BookshelfCallbacks
): BookshelfRenderer;
```

The module returns more members than these three: `open`, `close`, `toggle` and others (React lines 4214 to 4240). React typed only these three (`BookshelfScene.tsx` lines 8-12), and no caller uses the others.

`RoomEnvironment.js` gets no declaration file. Only the module imports it, and the module has `// @ts-nocheck`. `svelte-package` generates `dist/scenes/bookshelf/RoomEnvironment.d.ts` from the JSDoc type of the file.

- [ ] **Step 5: Create the props type**

React declared `BookshelfSceneProps` in the component file (`BookshelfScene.tsx` lines 4-6). A `.svelte` file cannot export a type to `three.ts` in the same way, so the type goes in a module.

Create `src/lib/scenes/bookshelf/props.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

/**
 * The props of `BookshelfScene` (React `BookshelfScene.tsx` lines 4-6). React took only
 * `className`. The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 */
export type BookshelfSceneProps = HTMLAttributes<HTMLDivElement>;
```

- [ ] **Step 6: Write the failing component test**

jsdom has no WebGL. So the test replaces the module through `vi.mock` with a fake factory. The test checks the markup, the classes, the `data-state` values, the "unavailable" text, the callbacks, the observer and the `dispose` call.

It covers each error path of measurement M6 that reaches the wrapper:

- The factory throws at once, for example because an element with an id is missing.
- `onError` with a message. The module calls it in three cases: `new WebGLRenderer` throws, the context is lost, or `ready` is about to reject.
- `ready` rejects with an `Error`, or with a value that is not an `Error`.

Create `src/lib/components/BookshelfScene.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { BookshelfCallbacks } from '../scenes/bookshelf/bookshelfRenderer.js';
import { FakeResizeObserver, installFakeObservers } from '../test-utils/observers.js';
import BookshelfScene from './BookshelfScene.svelte';

// jsdom has no WebGL, so a fake factory stands in for the 4,241-line module.
const fake = vi.hoisted(() => ({
	create: vi.fn(),
	resize: vi.fn(),
	dispose: vi.fn()
}));

vi.mock('../scenes/bookshelf/bookshelfRenderer.js', () => ({
	createBookshelfRenderer: fake.create
}));

// The 30 elements with an id that the module looks up (React BookshelfScene.tsx lines 75-104).
const SOURCE_IDS = [
	'loading',
	'fallback-status',
	'browse-ui',
	'detail-panel',
	'selection-title',
	'selection-note',
	'counter',
	'palette-label',
	'markers',
	'previous',
	'next',
	'inspect',
	'close-detail',
	'reset-view',
	'toggle-book',
	'previous-page',
	'next-page',
	'page-label',
	'page-counter',
	'detail-eyebrow',
	'detail-title',
	'detail-deck',
	'detail-binding',
	'detail-format',
	'detail-theme',
	'detail-motif',
	'live-region',
	'pointer-label',
	'pointer-label-index',
	'pointer-label-title'
];

/** A renderer whose `ready` promise the test settles. */
function fakeRenderer() {
	let reject!: (reason: unknown) => void;
	const ready = new Promise<void>((_resolve, rejectReady) => {
		reject = rejectReady;
	});
	return { renderer: { ready, resize: fake.resize, dispose: fake.dispose }, reject };
}

function render(props: Record<string, unknown> = {}) {
	const component = mount(BookshelfScene, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('canvas') as HTMLCanvasElement;
	return { component, root, canvas };
}

/** The classes of an element, without the scope class of the Svelte style. */
function classesOf(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-')).join(' ');
}

/** The callbacks that the component passed to the factory. */
function callbacks(): Required<BookshelfCallbacks> {
	return fake.create.mock.calls[0][2];
}

/** Lets the rejection handler of `ready` run. */
async function settle() {
	await Promise.resolve();
	await Promise.resolve();
	flushSync();
}

describe('BookshelfScene', () => {
	let control: ReturnType<typeof fakeRenderer>;

	beforeEach(() => {
		installFakeObservers();
		control = fakeRenderer();
		fake.create.mockReset();
		fake.create.mockReturnValue(control.renderer);
		fake.resize.mockReset();
		fake.dispose.mockReset();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React markup in the loading state', () => {
		const { component, root, canvas } = render();
		expect(classesOf(root)).toBe('bookshelf');
		expect(root.dataset.state).toBe('loading');
		expect(root.getAttribute('tabindex')).toBe('0');
		expect(classesOf(canvas)).toBe('bookshelf__canvas');
		expect(canvas.getAttribute('aria-label')).toBe('Interactive Bookshelf collection');
		expect(root.firstElementChild).toBe(canvas);
		const controls = root.querySelector(':scope > .bookshelf__source-controls') as HTMLDivElement;
		expect(controls.getAttribute('aria-hidden')).toBe('true');
		expect([...controls.querySelectorAll('[id]')].map((element) => element.id)).toEqual(SOURCE_IDS);
		expect((controls.querySelector('#loading') as HTMLDivElement).hidden).toBe(true);
		expect(controls.querySelector('#detail-panel .detail-controls > p.microcopy')).not.toBeNull();
		expect(controls.querySelectorAll('button[type="button"]')).toHaveLength(8);
		expect(root.querySelector('.bookshelf__unavailable')).toBeNull();
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but keeps data-state and tabindex', () => {
		const { component, root } = render({ class: 'hero', id: 'shelf', 'data-state': 'x', tabindex: -1 });
		expect(classesOf(root)).toBe('bookshelf hero');
		expect(root.id).toBe('shelf');
		expect(root.dataset.state).toBe('loading');
		expect(root.getAttribute('tabindex')).toBe('0');
		unmount(component);
	});

	test('creates the renderer once with the host, the canvas and two callbacks', () => {
		const { component, root, canvas } = render();
		expect(fake.create).toHaveBeenCalledTimes(1);
		const [host, target, given] = fake.create.mock.calls[0];
		expect(host).toBe(root);
		expect(target).toBe(canvas);
		expect(Object.keys(given).sort()).toEqual(['onError', 'onReady']);
		unmount(component);
	});

	test('observes the host and resizes the renderer on each report', () => {
		const { component, root } = render();
		expect(FakeResizeObserver.instances).toHaveLength(1);
		const [observer] = FakeResizeObserver.instances;
		expect([...observer.targets]).toEqual([root]);
		observer.emit();
		observer.emit();
		expect(fake.resize).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('onReady sets the ready state and shows the canvas', () => {
		const { component, root, canvas } = render();
		callbacks().onReady();
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(canvas)).toBe('bookshelf__canvas is-ready');
		expect(root.querySelector('.bookshelf__unavailable')).toBeNull();
		unmount(component);
	});

	test('a state change rewrites the canvas classes, as the React className did', () => {
		const { component, canvas } = render();
		// The module adds hover classes to the canvas (React bookshelfRenderer.js lines 3055 to 3073).
		canvas.classList.add('has-book-hover');
		callbacks().onReady();
		flushSync();
		expect(classesOf(canvas)).toBe('bookshelf__canvas is-ready');
		unmount(component);
	});

	test('a state change keeps the classes that the module adds to the host', () => {
		const { component, root } = render();
		// The module adds webgl-ready to the host just before onReady (React bookshelfRenderer.js line 4197).
		root.classList.add('webgl-ready');
		callbacks().onReady();
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(root)).toBe('bookshelf webgl-ready');
		unmount(component);
	});

	test('a state change does not create the renderer again', () => {
		const { component } = render();
		callbacks().onReady();
		flushSync();
		callbacks().onError('lost');
		flushSync();
		expect(fake.create).toHaveBeenCalledTimes(1);
		expect(fake.dispose).not.toHaveBeenCalled();
		expect(FakeResizeObserver.instances).toHaveLength(1);
		unmount(component);
	});

	test('onError shows the message and hides the canvas again', () => {
		const { component, root, canvas } = render();
		callbacks().onReady();
		flushSync();
		callbacks().onError('The 3D view paused.');
		flushSync();
		expect(root.dataset.state).toBe('unavailable');
		expect(classesOf(canvas)).toBe('bookshelf__canvas');
		const status = root.querySelector(':scope > p.bookshelf__unavailable') as HTMLParagraphElement;
		expect(status.getAttribute('role')).toBe('status');
		expect(status.textContent?.trim()).toBe('WebGL is unavailable: The 3D view paused..');
		unmount(component);
	});

	test('an empty message reads unsupported context', () => {
		const { component, root } = render();
		callbacks().onError('');
		flushSync();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: unsupported context.'
		);
		unmount(component);
	});

	test('a rejected ready promise replaces the message with the error message', async () => {
		const { component, root } = render();
		callbacks().onError('The interactive Bookshelf collection could not be prepared.');
		control.reject(new Error('shader compile failed'));
		await settle();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: shader compile failed.'
		);
		unmount(component);
	});

	test('a rejection that is not an Error reads Unknown renderer error', async () => {
		const { component, root } = render();
		control.reject('lost');
		await settle();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('a factory that throws shows the error and starts no observer', () => {
		fake.create.mockImplementation(() => {
			throw new TypeError("Cannot set properties of null (setting 'hidden')");
		});
		const { component, root } = render();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			"WebGL is unavailable: Cannot set properties of null (setting 'hidden')."
		);
		expect(FakeResizeObserver.instances).toHaveLength(0);
		unmount(component);
		expect(fake.dispose).not.toHaveBeenCalled();
	});

	test('a thrown value that is not an Error reads Unknown renderer error', () => {
		fake.create.mockImplementation(() => {
			throw 'no context';
		});
		const { component, root } = render();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('unmount disconnects the observer and disposes the renderer once', () => {
		const { component } = render();
		const [observer] = FakeResizeObserver.instances;
		unmount(component);
		expect(observer.disconnected).toBe(true);
		expect(fake.dispose).toHaveBeenCalledTimes(1);
	});

	test('drops the callbacks and the rejection that come after unmount', async () => {
		const { component } = render();
		const given = callbacks();
		unmount(component);
		expect(() => {
			given.onReady();
			given.onError('late');
		}).not.toThrow();
		control.reject(new Error('late'));
		await settle();
		expect(document.body.innerHTML).toBe('');
	});
});
```

The test reads classes through `classesOf`, because the scoped `<style>` adds a `svelte-` class to each element.

Run: `npx vitest run --project jsdom src/lib/components/BookshelfScene.svelte.test.ts`

Expected: `Test Files  1 failed (1)` and `Tests  no tests`, with `Error: Failed to resolve import "./BookshelfScene.svelte" from "src/lib/components/BookshelfScene.svelte.test.ts". Does the file exist?`

- [ ] **Step 7: Create the component**

The markup comes from React `BookshelfScene.tsx` lines 62 to 112, element for element. The root keeps its classes, `data-state` and `tabindex`. The canvas keeps its `aria-label`. The hidden source controls keep their 30 ids. The `useEffect` of lines 20 to 59 becomes one attachment on the host.

- `useState` becomes `$state` (React lines 17 and 18).
- The attachment reads no reactive state. So it runs once at mount and never again, as the React effect with `[]` did. It finds the canvas with a query from the host, because the host is the element that it gets.
- The rest props spread first. `class`, `data-state` and `tabindex` come after the spread, so a caller cannot replace them. React set these three as fixed values.
- The CSS rules come verbatim from `community.css` lines 196 to 237, in the same order. One change: the first rule loses the selectors `.sketchbook` and `.sketchbook__frame`. They belong to another component, and the compiler reports them as unused in this file.

Before (`community.css` lines 196 to 203):

```css
.bookshelf,
.bookshelf__canvas,
.sketchbook,
.sketchbook__frame {
  display: block;
  width: 100%;
  height: 100%;
}
```

After:

```css
	.bookshelf,
	.bookshelf__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
```

No copied rule matches a class that the module adds (`webgl-ready`, `mode-detail`, `is-opening`, `has-page-hover`, `has-closed-book-hover`, `has-book-hover` or `is-page-dragging`). So no rule needs `:global()`.

Two compiler warnings have an ignore comment. Each comment stays as narrow as the markup allows:

- `a11y_no_noninteractive_tabindex` on the root. React made the root focusable, because the module listens for `keydown` on it (React line 4181).
- `a11y_consider_explicit_label` on the 8 empty buttons. React rendered them empty, inside a container with `aria-hidden="true"` and `display: none`. The module fills them. An added label changes the markup.

Create `src/lib/components/BookshelfScene.svelte`:

```svelte
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { createBookshelfRenderer, type BookshelfRenderer } from '../scenes/bookshelf/bookshelfRenderer.js';
	import type { BookshelfSceneProps } from '../scenes/bookshelf/props.js';

	let { class: className, ...rest }: BookshelfSceneProps = $props();

	// React BookshelfScene.tsx lines 17-18.
	let sceneState: 'loading' | 'ready' | 'unavailable' = $state('loading');
	let errorMessage = $state('');

	// React BookshelfScene.tsx lines 20-59: one effect that runs once, after the first render.
	// The attachment reads no reactive state, so it never runs again.
	const mountRenderer: Attachment<HTMLDivElement> = (host) => {
		const canvas = host.querySelector<HTMLCanvasElement>(':scope > canvas.bookshelf__canvas');
		if (!canvas) return;

		let disposed = false;
		let renderer: BookshelfRenderer;
		try {
			renderer = createBookshelfRenderer(host, canvas, {
				onReady: () => {
					if (!disposed) sceneState = 'ready';
				},
				onError: (message: string) => {
					if (!disposed) {
						errorMessage = message;
						sceneState = 'unavailable';
					}
				}
			});
			void renderer.ready.catch((error: unknown) => {
				if (!disposed) {
					errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
					sceneState = 'unavailable';
				}
			});
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
			sceneState = 'unavailable';
			return;
		}

		const resizeObserver = new ResizeObserver(() => renderer.resize());
		resizeObserver.observe(host);

		return () => {
			disposed = true;
			resizeObserver.disconnect();
			renderer.dispose();
		};
	};
</script>

<!-- React BookshelfScene.tsx lines 62-112. React made the root focusable for the keyboard controls of the module. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div {...rest} class={['bookshelf', className]} data-state={sceneState} tabindex="0" {@attach mountRenderer}>
	<canvas
		class={['bookshelf__canvas', sceneState === 'ready' && 'is-ready']}
		aria-label="Interactive Bookshelf collection"
	></canvas>

	<!-- The module fills these elements. The empty buttons are hidden, as in React. -->
	<!-- svelte-ignore a11y_consider_explicit_label -->
	<div class="bookshelf__source-controls" aria-hidden="true">
		<div id="loading" hidden></div>
		<p id="fallback-status"></p>
		<section id="browse-ui"></section>
		<aside id="detail-panel">
			<div class="detail-controls"><p class="microcopy"></p></div>
		</aside>
		<span id="selection-title"></span>
		<span id="selection-note"></span>
		<span id="counter"></span>
		<span id="palette-label"></span>
		<div id="markers"></div>
		<button id="previous" type="button"></button>
		<button id="next" type="button"></button>
		<button id="inspect" type="button"></button>
		<button id="close-detail" type="button"></button>
		<button id="reset-view" type="button"></button>
		<button id="toggle-book" type="button"></button>
		<button id="previous-page" type="button"></button>
		<button id="next-page" type="button"></button>
		<span id="page-label"></span>
		<span id="page-counter"></span>
		<span id="detail-eyebrow"></span>
		<span id="detail-title"></span>
		<span id="detail-deck"></span>
		<span id="detail-binding"></span>
		<span id="detail-format"></span>
		<span id="detail-theme"></span>
		<span id="detail-motif"></span>
		<span id="live-region"></span>
		<span id="pointer-label"><span id="pointer-label-index"></span><span id="pointer-label-title"></span></span>
	</div>

	{#if sceneState === 'unavailable'}
		<p class="bookshelf__unavailable" role="status">
			WebGL is unavailable: {errorMessage || 'unsupported context'}.
		</p>
	{/if}
</div>

<style>
	/* community.css lines 196-203, without the .sketchbook selectors of another component. */
	.bookshelf,
	.bookshelf__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* community.css lines 205-211. */
	.bookshelf {
		position: relative;
		container-type: inline-size;
		overflow: hidden;
		background: #171a24;
		outline: none;
	}

	/* community.css lines 213-218. */
	.bookshelf__canvas {
		position: absolute;
		inset: 0;
		opacity: 0;
		touch-action: none;
	}

	/* community.css lines 220-222. */
	.bookshelf__canvas.is-ready {
		opacity: 1;
	}

	/* community.css lines 224-226. */
	.bookshelf__source-controls {
		display: none;
	}

	/* community.css lines 228-237. */
	.bookshelf__unavailable {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		padding: 24px;
		color: #f4eee6;
		text-align: center;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/BookshelfScene.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`. Without the two ignore comments, the autofixer reports 1 `a11y_no_noninteractive_tabindex` issue and 8 `a11y_consider_explicit_label` issues.

Run this check. It proves that the CSS changed only in the first rule. The first command removes the two `.sketchbook` lines from the React rules. The second command removes the comments and one level of indentation from the copy.

```bash
diff <(sed -n '196,237p' legacy/src/shaders/community.css | grep -v '^\.sketchbook' | grep -v '^$' | sed 's/^  /\t/') \
  <(sed -n '/<style>/,/<\/style>/p' src/lib/components/BookshelfScene.svelte | grep -v 'style>' | grep -v '/\* community' | grep -v '^$' | sed 's/^\t//')
```

Expected: one difference. In React the `{` of the first rule was on the removed line `.sketchbook__frame {`.

```
2c2
< .bookshelf__canvas,
---
> .bookshelf__canvas {
```

- [ ] **Step 8: Run the component test and see it pass**

Run: `npx vitest run --project jsdom src/lib/components/BookshelfScene.svelte.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  16 passed (16)`.

- [ ] **Step 9: Export the component from the `./three` entry**

The component imports `three` through its module, so it goes in `src/lib/three.ts` and not in `src/lib/index.ts` (decision D9).

Add these lines at the end of `src/lib/three.ts`:

```ts
export { default as BookshelfScene } from './components/BookshelfScene.svelte';
export type { BookshelfSceneProps } from './scenes/bookshelf/props.js';
```

Add this entry at the end of the `THREE_EXPORTS` array in `src/lib/test-utils/threeExports.ts`:

```ts
	// Plan 3f Task 2
	'BookshelfScene',
```

Add this entry at the end of the `PUBLIC_THREE_NAMES` array in `src/lib/three.test.ts`. Without it, the test `exports exactly those 8 components as values` fails, because the entry now exports a ninth value:

```ts
	'BookshelfScene',
```

Task 4 renames the test titles that still say 8 and "7 components of plan 3e".

- [ ] **Step 10: Add the test route entry**

In `src/routes/dev/three/effects.ts`, add this import line after the last import. A line of its own keeps the merge simple, because Task 3 adds a line here in parallel.

```ts
import { BookshelfScene } from '#lib/three.js';
```

Add this entry at the end of `THREE_DEV_EFFECTS`:

```ts
	bookshelf: BookshelfScene,
```

The key is the catalog id `bookshelf`. So the port route is `/dev/three/bookshelf`. The test index in `src/routes/+page.svelte` lists every key of `THREE_DEV_EFFECTS`, so it links the new page without a change.

- [ ] **Step 11: Add the parity pair**

The React route is `/three-js/bookshelf`. The category "Three.js" gives the segment `three-js` (`legacy/src/routes.js`, `categoryRouteSegment`). The catalog entry (`legacy/src/data/shaders.tsx` line 10391) has no controls, so the pair has no `props`.

Add this object at the end of the array in `tests/parity/pairs.json`. Put a comma after the object that was last before.

```json
	{
		"name": "bookshelf",
		"reference": "/three-js/bookshelf",
		"port": "/dev/three/bookshelf",
		"selector": ".bookshelf",
		"frames": 120,
		"random": "seeded",
		"randomGuard": false,
		"tolerance": 0.02,
		"timeout": 600000,
		"waitFor": "[data-state=\"ready\"]"
	}
```

The values:

- `randomGuard` is `false`. The module calls no `Math.random`. It uses its own `seededRandom` (React line 518). The only calls come from the three.js object ids. r187 makes fewer of them, so the counts never agree. The dry run gave 4868 and 4792.
- `timeout` is 600000. Under SwiftShader, the first draw compiles the shaders of the physical and standard materials. It blocks the main thread for 20 to 40 seconds on each side. The stock timeout of 30 seconds failed all 3 runs of the measurement (M1).
- `waitFor` is `[data-state="ready"]`. If the tool steps the frames before the scene is ready, the frames advance nothing, and the canvas has opacity 0 (M6). The selector matches the root itself, because the root carries `data-state`.

- [ ] **Step 12: Build and run the parity pair**

Run: `npm run build && node tests/parity/run.mjs bookshelf`

Expected:

```
match  bookshelf foreground 0.00% (frame 0.00%) random calls differ (4868 / 4792), guard off for this pair
```

The run takes 4 to 5 minutes under SwiftShader. If port 5173 or 5174 is in use by another helper, wait two minutes and run the parity command again. Do not stop a server that you did not start.

The build prints `Using $lib/scenes/bookshelf/bookshelfRenderer.d.ts instead of generated .d.ts file`, then `All good!` from `publint`. Vite prints its usual advice about chunks larger than 500 kB.

The pair reaches the shelf view at rest after 120 frames. The frame clock gives no pointer input, wheel or key press. So the pair does not reach the detail view, the orbit controls, the page turn, the drag or the hover states.

- [ ] **Step 13: Check that the package has the module and its types**

Run:

```bash
ls dist/scenes/bookshelf
cmp src/lib/scenes/bookshelf/bookshelfRenderer.js dist/scenes/bookshelf/bookshelfRenderer.js && echo "module copied"
cmp src/lib/scenes/bookshelf/bookshelfRenderer.d.ts dist/scenes/bookshelf/bookshelfRenderer.d.ts && echo "types copied"
grep -n "Bookshelf" dist/three.js dist/three.d.ts
grep -c "three165" dist/scenes/bookshelf/bookshelfRenderer.js dist/scenes/bookshelf/RoomEnvironment.js
```

Expected:

```
RoomEnvironment.d.ts
RoomEnvironment.js
bookshelfRenderer.d.ts
bookshelfRenderer.js
props.d.ts
props.js
module copied
types copied
dist/three.js:11:export { default as BookshelfScene } from './components/BookshelfScene.svelte';
dist/three.d.ts:18:export { default as BookshelfScene } from './components/BookshelfScene.svelte';
dist/three.d.ts:19:export type { BookshelfSceneProps } from './scenes/bookshelf/props.js';
dist/scenes/bookshelf/bookshelfRenderer.js:0
dist/scenes/bookshelf/RoomEnvironment.js:0
```

`svelte-package` copies `.js` files unchanged, and copies a hand-written `.d.ts` file in place of a generated one. So the package needs nothing more for a `.js` module that a `.svelte` file imports. `publint` passed in Step 12.

- [ ] **Step 14: Add the shared component test row**

The shared test in `src/lib/components/three.svelte.test.ts` mocks `ThreeCanvas`. `BookshelfScene` does not use it. So the shared test also mocks the module, with a fake factory whose `ready` promise never settles. `vi.mock` is hoisted to the top of the file, so the mock applies to every row.

Add this import after the last component import:

```ts
import BookshelfScene from './BookshelfScene.svelte';
```

Add this block after the `vi.mock` call for `ThreeCanvas.svelte`:

```ts

// The bookshelf runs its own renderer on a plain canvas, not ThreeCanvas. jsdom has no WebGL,
// so a fake factory stands in for the module. Its ready promise never settles.
vi.mock('../scenes/bookshelf/bookshelfRenderer.js', () => ({
	createBookshelfRenderer: () => ({ ready: new Promise(() => {}), resize: () => {}, dispose: () => {} })
}));
```

Add this row at the end of `PUBLIC_THREE_COMPONENTS`:

```ts
	['BookshelfScene', BookshelfScene, '.bookshelf'],
```

The row passes the `toString` test. `BookshelfScene` has no `variant` prop, so `variant="toString"` goes to the root as an HTML attribute. The root still matches `.bookshelf`.

Run: `npx vitest run --project jsdom src/lib/components/three.svelte.test.ts src/lib/three.test.ts`

Expected: `Test Files  2 passed (2)` and `Tests  26 passed (26)`.

- [ ] **Step 15: Add the server render row**

`THREE_EXPORTS` now has 9 names, so the server test needs a row for `BookshelfScene`. React rendered the `<canvas>` as plain markup, and the port does too. The module draws on it only in the browser, from the attachment. The server test checked that no component renders `<canvas` on the server. A new list `SERVER_CANVAS` names the components whose markup holds a plain canvas. Task 3 adds `'TempleNightScene'` to it.

In `src/lib/components/three.ssr.test.ts`, make these three changes.

Before:

```ts
	SkeuomorphicToggleCollection: ['div', 'neuform-frame']
};
```

After:

```ts
	SkeuomorphicToggleCollection: ['div', 'neuform-frame'],
	// BookshelfScene.tsx:62-67. The canvas is plain markup, as in React.
	BookshelfScene: ['div', 'bookshelf'],
};

// These components render a plain <canvas> in their markup, as React did. The module that
// draws on it runs only in the browser.
const SERVER_CANVAS: readonly ThreeExport[] = [
	'BookshelfScene',
];
```

Before:

```ts
	test('lists 8 names', () => {
		expect(new Set(THREE_EXPORTS).size).toBe(8);
```

After:

```ts
	test('lists 9 names', () => {
		expect(new Set(THREE_EXPORTS).size).toBe(9);
```

Before:

```ts
		// The canvas and the iframe exist only in the browser.
		expect(markup).not.toContain('<canvas');
```

After:

```ts
		// The canvas and the iframe exist only in the browser, except a plain canvas.
		expect(markup.includes('<canvas')).toBe(SERVER_CANVAS.includes(name));
```

The new check is still strict for every other component. A component that is not in `SERVER_CANVAS` and renders `<canvas` on the server fails, as before.

Run: `npx vitest run --project ssr src/lib/components/three.ssr.test.ts`

Expected: `Tests  29 passed (29)`. The server render also proves that the module and the r187 add-ons import without a window.

- [ ] **Step 16: Run the tests and the type check**

Run: `npm test`

Expected: `Test Files  91 passed (91)` and `Tests  1351 passed (1351)`. The count before this task was 90 files and 1332 tests. This task adds 19 tests: 16 in the component test, 2 from the shared row and 1 from the server row.

Run: `npm run check`

Expected: 0 errors and 0 warnings. So the compiler gives no warning for `BookshelfScene.svelte`, `css_unused_selector` included. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

- [ ] **Step 17: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the bookshelf scene with its own renderer, and add its parity pair

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: TempleNightScene

This task ports one export, `TempleNightScene`. The React folder is `legacy/src/shaders/temple-night/`. It holds `TempleNightScene.tsx` (9 lines, minified) and `templeNightRenderer.js` (2,536 lines, generated). The CSS is `legacy/src/shaders/community.css` lines 162 to 194.

The scene keeps its own renderer, scene, camera, size, pixel ratio and frame loop, on a plain `<canvas>` (decision D1). It does not use Threlte or `ThreeCanvas`. The module moves with `git mv`. Step 4 changes it with one Node script of anchored replacements. Each replacement names its line in the legacy file and its reason.

The module was written for three r149. The port runs r187. Three kinds of drift make every lit surface much darker in r187. The measurement (`.superpowers/plan-drafts/3f/measure-temple.md`, M1 and M2) found them:

- Color: r149 read a hex value as linear RGB. r187 converts it from sRGB. Every hex color goes through `legacyColor`.
- Light units: r149 multiplied every light by π. Every intensity goes through `legacyLightIntensity`, also the two writes in each frame.
- Point light falloff: r149 used a straight line to `distance`. Every `MeshStandardMaterial` gets the old formula through `applyR128PointLightFalloff`.

`r128PointLightFalloff.ts` moves from `src/lib/scenes/warp-field/` to `src/lib/scenes/`, because two scenes now use it. The helper learns to chain a hook that a material already has, because the maple leaves move in the wind through their own `onBeforeCompile`.

All line numbers in this task refer to the legacy file `legacy/src/shaders/temple-night/templeNightRenderer.js` at commit 23e92d1. Step 4 adds lines at the top of the ported file, so the line numbers of the ported file are higher.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/temple-night/templeNightRenderer.js` to `src/lib/scenes/temple-night/templeNightRenderer.js`
  - `src/lib/scenes/warp-field/r128PointLightFalloff.ts` to `src/lib/scenes/r128PointLightFalloff.ts`
  - `src/lib/scenes/warp-field/r128PointLightFalloff.test.ts` to `src/lib/scenes/r128PointLightFalloff.test.ts`
- Create: `src/lib/scenes/temple-night/templeNightRenderer.d.ts`, `src/lib/scenes/temple-night/props.ts`, `src/lib/components/TempleNightScene.svelte`
- Modify:
  - `src/lib/scenes/temple-night/templeNightRenderer.js` (after the move), `src/lib/scenes/r128PointLightFalloff.ts` (after the move), `src/lib/scenes/warp-field/warpFieldRenderer.ts` (one import)
  - `src/lib/three.ts`, `src/lib/test-utils/threeExports.ts`, `src/lib/three.test.ts`, `src/lib/components/three.svelte.test.ts`, `src/lib/components/three.ssr.test.ts`
  - `src/routes/dev/three/effects.ts`, `tests/parity/pairs.json`
- Delete: nothing. `legacy/src/shaders/temple-night/TempleNightScene.tsx` stays in `legacy/` until the port deletes that folder.
- Test: `src/lib/scenes/r128PointLightFalloff.test.ts` (rewritten), `src/lib/components/TempleNightScene.svelte.test.ts` (new)

**Interfaces:**
- Consumes:
  - From Task 1: the pair field `timeout` in `tests/parity/pairs.json`.
  - From earlier plans: `legacyColor` (`src/lib/scenes/legacyColor.ts`), `legacyLightIntensity` (`src/lib/scenes/legacyLight.ts`), `applyR128PointLightFalloff` and `r128LightsParsBegin` (`src/lib/scenes/warp-field/r128PointLightFalloff.ts`, moved here). Also `installFakeObservers`, `installFakeAnimationFrames` and `setDocumentHidden` from `src/lib/test-utils/observers.ts`, and `THREE_DEV_EFFECTS`, `PUBLIC_THREE_COMPONENTS` and `THREE_EXPORTS`.
- Produces:
  - `src/lib/three.ts` exports `TempleNightScene` and the types `TempleNightSceneProps` and `TempleNightVariant`.
  - `src/lib/scenes/r128PointLightFalloff.ts` exports `r128LightsParsBegin()` and `applyR128PointLightFalloff(material)`. The function now returns its material and runs a hook that the material already had.
  - `src/lib/scenes/temple-night/templeNightRenderer.js` exports `createTempleNightRenderer(canvas)`. It returns `{ render(now), resize(), reducedMotion, setPointer(x, y, inside), dispose() }`. Its types are in `templeNightRenderer.d.ts`.
  - The test route `/dev/three/temple-night` and the parity pair `temple-night`.

- [ ] **Step 1: Move the renderer and the falloff helper, and fix the warp field import**

The helper and the warp field import change in one step, so that no test is red in between. Run:

```bash
mkdir -p src/lib/scenes/temple-night
git mv legacy/src/shaders/temple-night/templeNightRenderer.js src/lib/scenes/temple-night/templeNightRenderer.js
git mv src/lib/scenes/warp-field/r128PointLightFalloff.ts src/lib/scenes/r128PointLightFalloff.ts
git mv src/lib/scenes/warp-field/r128PointLightFalloff.test.ts src/lib/scenes/r128PointLightFalloff.test.ts
node - <<'EOF'
const fs = require('node:fs');
const file = 'src/lib/scenes/warp-field/warpFieldRenderer.ts';
const before = 'import { applyR128PointLightFalloff } from "./r128PointLightFalloff.js";';
const after = 'import { applyR128PointLightFalloff } from "../r128PointLightFalloff.js";';
const source = fs.readFileSync(file, 'utf8');
const found = source.split(before).length - 1;
if (found !== 1) throw new Error(`Expected 1, found ${found}`);
fs.writeFileSync(file, source.replace(before, after));
EOF
git diff --cached -M --stat
git diff --stat
grep -rn "r128PointLightFalloff.js" src
```

Expected:

```
 src/lib/scenes/{warp-field => }/r128PointLightFalloff.test.ts             | 0
 src/lib/scenes/{warp-field => }/r128PointLightFalloff.ts                  | 0
 .../src/shaders => src/lib/scenes}/temple-night/templeNightRenderer.js    | 0
 3 files changed, 0 insertions(+), 0 deletions(-)
 src/lib/scenes/warp-field/warpFieldRenderer.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
src/lib/scenes/r128PointLightFalloff.test.ts:3:import { applyR128PointLightFalloff, r128LightsParsBegin } from './r128PointLightFalloff.js';
src/lib/scenes/warp-field/warpFieldRenderer.ts:5:import { applyR128PointLightFalloff } from "../r128PointLightFalloff.js";
```

The one change to `warpFieldRenderer.ts`, line 5:

Before:

```ts
import { applyR128PointLightFalloff } from "./r128PointLightFalloff.js";
```

After:

```ts
import { applyR128PointLightFalloff } from "../r128PointLightFalloff.js";
```

Run: `npx vitest run --project jsdom src/lib/scenes/r128PointLightFalloff.test.ts src/lib/scenes/warp-field`

Expected: `Test Files  2 passed (2)` and `Tests  17 passed (17)`. That is 2 falloff tests and 15 warp field module tests.

The results document of plan 3e, `docs/superpowers/specs/2026-12-18-stage-3e-results.md` line 115, names the old path. It records plan 3e, so this task does not change it.

- [ ] **Step 2: Write the failing tests for the extended helper**

The maple leaves of the temple (legacy lines 1691 to 1726) are a `MeshStandardMaterial` with a vertex hook for the wind. The current helper replaces `onBeforeCompile`. Then the leaves stop moving. The helper also gives every patched material the same program key. Three.js shares one program between materials with the same key and the same parameters. So a leaf material and a plain patched material must get different keys.

Replace the whole file `src/lib/scenes/r128PointLightFalloff.test.ts` with:

```ts
import {
	MeshLambertMaterial,
	MeshStandardMaterial,
	ShaderChunk,
	type WebGLProgramParametersWithUniforms,
	type WebGLRenderer
} from 'three';
import { describe, expect, test } from 'vitest';
import { applyR128PointLightFalloff, r128LightsParsBegin } from './r128PointLightFalloff.js';

const R128_LINE = 'return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );';

function shaderOf(vertexShader = 'void main() {}') {
	return {
		uniforms: {},
		vertexShader,
		fragmentShader: '#include <lights_pars_begin>\nvoid main() {}'
	} as unknown as WebGLProgramParametersWithUniforms;
}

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
		const shader = shaderOf();
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(shader.fragmentShader).toContain(R128_LINE);
		expect(shader.fragmentShader).not.toContain('#include <lights_pars_begin>');
		expect(shader.vertexShader).toBe('void main() {}');
		expect(material.customProgramCacheKey()).toBe('r128-point-light-falloff');
	});

	test('returns the material that it patched', () => {
		const material = new MeshStandardMaterial();
		expect(applyR128PointLightFalloff(material)).toBe(material);
	});

	test('runs a hook that the material already has, before the patch', () => {
		// The temple night maple leaves move in the wind through their own vertex hook.
		const material = new MeshStandardMaterial();
		const calls: string[] = [];
		material.onBeforeCompile = (shader) => {
			calls.push('leaf');
			shader.uniforms.uT = { value: 0 };
			shader.vertexShader = 'uniform float uT;\n' + shader.vertexShader;
		};
		applyR128PointLightFalloff(material);
		const shader = shaderOf();
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(calls).toEqual(['leaf']);
		expect(shader.uniforms.uT).toEqual({ value: 0 });
		expect(shader.vertexShader).toBe('uniform float uT;\nvoid main() {}');
		expect(shader.fragmentShader).toContain(R128_LINE);
	});

	test('keeps a material with its own hook apart from one without a hook', () => {
		// Three.js shares a program between materials with the same key. The leaves must not
		// share a program with a plain patched material, or one of the two loses its patch.
		const plain = applyR128PointLightFalloff(new MeshStandardMaterial());
		const hooked = new MeshStandardMaterial();
		const hook = (shader: WebGLProgramParametersWithUniforms) => {
			shader.vertexShader = 'uniform float uT;\n' + shader.vertexShader;
		};
		hooked.onBeforeCompile = hook;
		const hookKey = hooked.customProgramCacheKey();
		applyR128PointLightFalloff(hooked);
		expect(hooked.customProgramCacheKey()).toBe(`r128-point-light-falloff:${hookKey}`);
		expect(hooked.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
	});
});
```

The first two tests are the plan 3e tests. Only the shader object moved into `shaderOf()`, which adds `uniforms`.

Run: `npx vitest run --project jsdom src/lib/scenes/r128PointLightFalloff.test.ts`

Expected: `Tests  3 failed | 2 passed (5)`. The 3 new tests fail:
- `returns the material that it patched`: `AssertionError: expected undefined to be MeshStandardMaterial{ …(84) }`.
- `runs a hook that the material already has, before the patch`: `AssertionError: expected [] to deeply equal [ 'leaf' ]`.
- `keeps a material with its own hook apart from one without a hook`: `AssertionError: expected 'r128-point-light-falloff' to be 'r128-point-light-falloff:(shader) => …'`.

- [ ] **Step 3: Extend the helper**

In `src/lib/scenes/r128PointLightFalloff.ts`, replace the doc comment and the function `applyR128PointLightFalloff`. Nothing else in the file changes.

Before:

```ts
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

After:

```ts
/**
 * Gives a lit material the point light falloff of r128 and r149. Three.js r155 dropped the
 * legacy light mode, and no `decay` and `distance` pair gives the old straight-line falloff.
 * Use it with the old `decay`: 1 by default, or the value that the scene passed.
 * If the material already has an `onBeforeCompile` hook, that hook runs first.
 * Returns the material.
 */
export function applyR128PointLightFalloff<M extends Material>(material: M): M {
	const hasOwnHook = Object.hasOwn(material, 'onBeforeCompile');
	const previousHook = material.onBeforeCompile;
	// The default key of a material with a hook is the source text of the hook.
	const previousKey = hasOwnHook ? `:${material.customProgramCacheKey()}` : '';
	material.onBeforeCompile = (shader, renderer) => {
		if (hasOwnHook) previousHook.call(material, shader, renderer);
		shader.fragmentShader = shader.fragmentShader.replace('#include <lights_pars_begin>', r128LightsParsBegin());
	};
	// Three.js shares one program between materials with the same key. A patched material
	// must not share a program with a material that has the r187 falloff, or with a patched
	// material that has a different hook of its own.
	material.customProgramCacheKey = () => `r128-point-light-falloff${previousKey}`;
	return material;
}
```

The reasons:
- `hasOwnHook` tells a material with its own hook from one with the prototype hook. `Material.prototype.onBeforeCompile` is an empty method (`node_modules/three/src/materials/Material.js` line 533).
- The default `customProgramCacheKey()` returns the source text of `onBeforeCompile` (same file, lines 544 to 548). The helper reads it before it replaces the hook. A material without its own hook keeps the key `r128-point-light-falloff`, so the warp field keycaps keep their key.
- The return value lets a scene wrap a material where it creates it.

Run: `npx vitest run --project jsdom src/lib/scenes/r128PointLightFalloff.test.ts src/lib/scenes/warp-field`

Expected: `Test Files  2 passed (2)` and `Tests  20 passed (20)`.

- [ ] **Step 4: Port the renderer to r187 with an anchored script**

The script below makes 44 replacements. Each entry holds the exact old text, the exact new text and the count. If a count differs, the script throws before it writes anything. Never use `git checkout` on the file to undo an edit. If the script throws, read the error, fix the entry, and run the script again on the file that is still unchanged.

The groups of replacements:

1. Header (E1, E2). Line 1 said "Do not edit by hand". A new line 1 turns off the type check of `svelte-check` for this file (see Step 5). The next line says that the port changed the file, and names this plan. A new line after line 4 says that the two SHA-256 lines describe the React source.
2. Imports (E3). The three helpers come from `.ts` modules, imported with the `.js` extension. Vite, Vitest, `svelte-check` and `svelte-package` all resolve them (Step 13 and Step 14 show it).
3. r149 names that r187 removed (E4, E9, E31, E32). `outputEncoding` and `texture.encoding` became color spaces in r152. The map UV varying `vUv` became `vMapUv` in r151.
4. Shadow type (E6). r187 removed `PCFSoftShadowMap`. It prints a warning and uses `PCFShadowMap` (`WebGLShadowMap.js` line 101). The edit removes the warning, and the image does not change.
5. Colors: the 34 hex sites in the table below.
6. Lights: 9 constructor sites and the 2 writes in each frame. Every point light passes decay 2 explicitly, so the r149 default decay of 1 never applies.
7. Falloff: the 11 `MeshStandardMaterial` sites in the table below.

The 34 hex sites. `grep -n '0x[0-9a-fA-F]\{6\}'` on the legacy file finds 35 values. The 35th is the PRNG constant `0x6D2B79F5` at line 28, which is not a color.

| Line | Value | What | Entry |
| --- | --- | --- | --- |
| 1083 | `0x05070a` | clear color | E5 |
| 1093 | `0x050a0e` | fog | E7 |
| 1094 | `0x060a0d` | background | E8 |
| 1126 | `0xffffff` | default color of `surface()` | E10 |
| 1289 | `0x525c60` | wall material | E12 |
| 1311 | `0x0a1015` | second ridge, `MeshBasicMaterial` | E13 |
| 1311 | `0x06090d` | first ridge, `MeshBasicMaterial` | E13 |
| 1327 | `0x69757a` | floor material | E14 |
| 1341 | `0x58636a` | podium material | E15 |
| 1376 | `0x565150` | temple timber, through `surface()` | E16 |
| 1377 | `0x8a746d` | temple posts, through `surface()` | E17 |
| 1378 | `0x8f6f2e` | temple gold | E18 |
| 1383 | `0x2b343a` | roof tiles, through `surface()` | E19 |
| 1539 | `0x7a5d2a` | torii gold | E20 |
| 1591 | `0x120c0c` | torii cap | E21 |
| 1606 | `0x9aa5a5` | lantern stone, through `surface()` | E22 |
| 1608 | `0xd8c2b6` | lantern wood, through `surface()` | E23 |
| 1641 | `0xff5a24` | lantern point light | E24 |
| 1687 | `0x171413` | maple trunk | E25 |
| 1692 | `0x2b0406` | maple leaves | E26 |
| 1693 | `0x080000` | maple leaves, emissive | E27 |
| 1731 | `0x141a1c` | rocks | E29 |
| 1756 | `0xffffff` | foreground cutouts, `MeshBasicMaterial` | E30 |
| 1931 | `0x40080a` | falling leaves | E33 |
| 1934 | `0x780200` | falling leaves, emissive | E34 |
| 2122 | `0x53838f` | hemisphere light, sky | E35 |
| 2122 | `0x060a08` | hemisphere light, ground | E35 |
| 2124 | `0xb6dbe4` | key directional light | E36 |
| 2139 | `0xff6a42` | moon rim directional light | E37 |
| 2147 | `0xff8a26` | hall point light | E38 |
| 2150 | `0xff8420` | wing point lights | E39 |
| 2156 | `0xff3a1c` | moon point light | E40 |
| 2159 | `0x86c6d2` | fill point light | E41 |
| 2164 | `0xffa049` | stair point light | E42 |

`hdr()` (line 1111) uses `setRGB`, which takes linear values in both versions. So the 4 `hdr()` colors need no change. The lacquer at line 1538 passes an `hdr()` color to `surface()`, so E10 changes only the default of `surface()`.

The 11 light writes:

| Line | Light | Count in the scene | Entry |
| --- | --- | --- | --- |
| 1641 | `PointLight` lantern, in `buildLantern`, 2.6 | 6 | E24 |
| 2122 | `HemisphereLight`, 0.13 | 1 | E35 |
| 2124 | `DirectionalLight` key, 1.22, casts the shadow | 1 | E36 |
| 2139 | `DirectionalLight` moon rim, 0.52 | 1 | E37 |
| 2147 | `PointLight` hall, 2.3 | 1 | E38 |
| 2150 | `PointLight` wings, 2.2 | 2 | E39 |
| 2156 | `PointLight` moon, 3.0 | 1 | E40 |
| 2159 | `PointLight` fill, 0.95 | 1 | E41 |
| 2164 | `PointLight` stair, 4.2 | 1 | E42 |
| 2365 | hall light, each frame: 3.4 times a pulse | 1 | E43 |
| 2369 | lantern lights, each frame: 2.6 times a flicker | 6 | E44 |

The 11 `MeshStandardMaterial` sites:

| Line | Material | How it gets the falloff | Entry |
| --- | --- | --- | --- |
| 1121 | `surface()`: timber, posts, roof tiles, lacquer, lantern stone and wood | a new line before `return m` | E11 |
| 1287 | wall | a new line after the constructor | E12 |
| 1317 | floor | a new line after the constructor | E14 |
| 1338 | podium | a new line after the constructor | E15 |
| 1378 | temple gold | wrapped where it is created | E18 |
| 1539 | torii gold | wrapped where it is created | E20 |
| 1591 | torii cap | wrapped where it is created | E21 |
| 1687 | maple trunk | wrapped where it is created | E25 |
| 1691 | maple leaves | a new line after the wind hook of line 1718 | E28 |
| 1731 | rocks | wrapped where it is created | E29 |
| 1929 | falling leaves | a new line after the constructor | E34 |

The leaves get the falloff after line 1718 sets their wind hook. If the falloff comes first, line 1718 replaces it. The 3 `MeshBasicMaterial` sites and the `ShaderMaterial` passes use no lights, so they get no falloff.

Run:

```bash
node - <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/lib/scenes/temple-night/templeNightRenderer.js';
let source = readFileSync(file, 'utf8');

// Each entry: [old text, new text, expected count]. String.raw keeps the \n inside the
// shader strings of the module as the two characters that the file holds.
const edits = [
	// E1, line 1: the file is no longer the generated copy. svelte-check must not check it.
	[
		'/* This file is generated from the exact committed Kage Three.js world. Do not edit by hand. */',
		'// @ts-nocheck: svelte-check would check this generated module as JavaScript. Its types are in templeNightRenderer.d.ts.\n' +
			'/* The Svelte port changed this generated file for three r187: docs/superpowers/plans/2026-12-18-stage-3f-large-scenes.md, Task 3. */',
		1
	],
	// E2, line 4: say what the two SHA-256 lines describe.
	[
		'/* Exact included world sections SHA-256: b95f0f2d7824af6890e4f4a779376aa3ad75d7fdf01a70c742f3241c9970160d */',
		'/* Exact included world sections SHA-256: b95f0f2d7824af6890e4f4a779376aa3ad75d7fdf01a70c742f3241c9970160d */\n' +
			'/* The two SHA-256 values above describe the React source, not this file. */',
		1
	],
	// E3, line 6: the r149 color, light and falloff helpers.
	[
		'import * as THREE from "three";',
		'import * as THREE from "three";\n' +
			'import { legacyColor } from "../legacyColor.js";\n' +
			'import { legacyLightIntensity } from "../legacyLight.js";\n' +
			'import { applyR128PointLightFalloff } from "../r128PointLightFalloff.js";',
		1
	],
	// E4, line 1080: r152 renamed outputEncoding.
	[
		'renderer.outputEncoding = WANT_POST ? THREE.LinearEncoding : THREE.sRGBEncoding;',
		'renderer.outputColorSpace = WANT_POST ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;',
		1
	],
	// E5, line 1083: clear color.
	['renderer.setClearColor(0x05070a, 1);', 'renderer.setClearColor(legacyColor(0x05070a), 1);', 1],
	// E6, line 1084: r187 removed PCFSoftShadowMap and falls back to PCFShadowMap with a warning.
	['THREE.PCFSoftShadowMap', 'THREE.PCFShadowMap', 1],
	// E7, line 1093: fog.
	['new THREE.FogExp2(0x050a0e, 0.0168)', 'new THREE.FogExp2(legacyColor(0x050a0e), 0.0168)', 1],
	// E8, line 1094: background.
	['scene.background = new THREE.Color(0x060a0d);', 'scene.background = legacyColor(0x060a0d);', 1],
	// E9, line 1105: r152 renamed texture.encoding.
	['t.encoding = THREE.sRGBEncoding;', 't.colorSpace = THREE.SRGBColorSpace;', 1],
	// E10, line 1126: the default color of surface(). A caller passes a hex value through
	// legacyColor itself, or an hdr() color.
	[
		'color: o.color === undefined ? 0xffffff : o.color,',
		'color: o.color === undefined ? legacyColor(0xffffff) : o.color,',
		1
	],
	// E11, lines 1130 and 1131: every surface() material gets the r149 falloff.
	[
		'  if (t.rough) m.roughnessMap = tx(t.rough, { wrap: wrap, repeat: rep, srgb: false });\n  return m;',
		'  if (t.rough) m.roughnessMap = tx(t.rough, { wrap: wrap, repeat: rep, srgb: false });\n' +
			'  applyR128PointLightFalloff(m);\n  return m;',
		1
	],
	// E12, lines 1289 and 1290: wall material.
	[
		'    roughness: .78, metalness: .05, color: 0x525c60\n  });',
		'    roughness: .78, metalness: .05, color: legacyColor(0x525c60)\n  });\n  applyR128PointLightFalloff(wallMat);',
		1
	],
	// E13, line 1311: ridge cutouts, unlit.
	[
		'color: i ? 0x0a1015 : 0x06090d,',
		'color: i ? legacyColor(0x0a1015) : legacyColor(0x06090d),',
		1
	],
	// E14, lines 1327 and 1328: floor material.
	[
		'    roughness: .74, metalness: .06, color: 0x69757a\n  });',
		'    roughness: .74, metalness: .06, color: legacyColor(0x69757a)\n  });\n  applyR128PointLightFalloff(floorMat);',
		1
	],
	// E15, lines 1341 and 1342: podium material.
	[
		'roughness: .93, metalness: .02, color: 0x58636a\n  });',
		'roughness: .93, metalness: .02, color: legacyColor(0x58636a)\n  });\n  applyR128PointLightFalloff(platMat);',
		1
	],
	// E16 to E19, lines 1376 to 1383: temple timber, posts, gold and roof tiles.
	['{ color: 0x565150, normal: 1.5 }', '{ color: legacyColor(0x565150), normal: 1.5 }', 1],
	['{ color: 0x8a746d, normal: 1.05, metalness: .03 }', '{ color: legacyColor(0x8a746d), normal: 1.05, metalness: .03 }', 1],
	[
		'const gold   = new THREE.MeshStandardMaterial({ color: 0x8f6f2e, roughness: .38, metalness: .78 });',
		'const gold   = applyR128PointLightFalloff(new THREE.MeshStandardMaterial({ color: legacyColor(0x8f6f2e), roughness: .38, metalness: .78 }));',
		1
	],
	['{ color: 0x2b343a, roughness: .74, metalness: .10, normal: 1.4 }', '{ color: legacyColor(0x2b343a), roughness: .74, metalness: .10, normal: 1.4 }', 1],
	// E20, line 1539: torii gold.
	[
		'const gold = new THREE.MeshStandardMaterial({ color: 0x7a5d2a, roughness: .50, metalness: .60 });',
		'const gold = applyR128PointLightFalloff(new THREE.MeshStandardMaterial({ color: legacyColor(0x7a5d2a), roughness: .50, metalness: .60 }));',
		1
	],
	// E21, line 1591: torii cap.
	[
		'    new THREE.MeshStandardMaterial({ color: 0x120c0c, roughness: .42, metalness: .14 }));',
		'    applyR128PointLightFalloff(new THREE.MeshStandardMaterial({ color: legacyColor(0x120c0c), roughness: .42, metalness: .14 })));',
		1
	],
	// E22 and E23, lines 1606 and 1608: lantern stone and wood.
	['{ color: 0x9aa5a5, metalness: 0, normal: 1.45 }', '{ color: legacyColor(0x9aa5a5), metalness: 0, normal: 1.45 }', 1],
	['{ color: 0xd8c2b6, metalness: .1, normal: .7 }', '{ color: legacyColor(0xd8c2b6), metalness: .1, normal: .7 }', 1],
	// E24, line 1641: lantern light, 6 instances.
	[
		'const lt = new THREE.PointLight(0xff5a24, 2.6, 9, 2);',
		'const lt = new THREE.PointLight(legacyColor(0xff5a24), legacyLightIntensity(2.6), 9, 2);',
		1
	],
	// E25, line 1687: maple trunk.
	[
		'    new THREE.MeshStandardMaterial({ color: 0x171413, roughness: .94, metalness: .0, side: THREE.DoubleSide }));',
		'    applyR128PointLightFalloff(new THREE.MeshStandardMaterial({ color: legacyColor(0x171413), roughness: .94, metalness: .0, side: THREE.DoubleSide })));',
		1
	],
	// E26 and E27, lines 1692 and 1693: maple leaves.
	['color: 0x2b0406, alphaTest: .42,', 'color: legacyColor(0x2b0406), alphaTest: .42,', 1],
	['emissive: 0x080000, emissiveIntensity: .12', 'emissive: legacyColor(0x080000), emissiveIntensity: .12', 1],
	// E28, lines 1725 to 1727: the leaf falloff goes after the wind hook, so that it chains it.
	[
		String.raw`      'transformed.z += cos(uT*1.05 + ph*1.3)*0.045;\n');` + '\n  };\n  return g;',
		String.raw`      'transformed.z += cos(uT*1.05 + ph*1.3)*0.045;\n');` +
			'\n  };\n  applyR128PointLightFalloff(leafMat);\n  return g;',
		1
	],
	// E29, line 1731: rocks.
	[
		'const mat = new THREE.MeshStandardMaterial({ color: 0x141a1c, roughness: .46, metalness: .10 });',
		'const mat = applyR128PointLightFalloff(new THREE.MeshStandardMaterial({ color: legacyColor(0x141a1c), roughness: .46, metalness: .10 }));',
		1
	],
	// E30, line 1756: foreground cutouts, unlit.
	['fog: true, color: 0xffffff', 'fog: true, color: legacyColor(0xffffff)', 1],
	// E31 and E32, lines 1775 and 1776: r151 renamed the map UV varying. vUv exists in r187
	// only under USE_UV, so without this edit the 8 foreground cutouts do not compile.
	[
		String.raw`'float feX = smoothstep(0.0, 0.11, vUv.x) * (1.0 - smoothstep(0.89, 1.0, vUv.x));\n' +`,
		String.raw`'float feX = smoothstep(0.0, 0.11, vMapUv.x) * (1.0 - smoothstep(0.89, 1.0, vMapUv.x));\n' +`,
		1
	],
	[
		String.raw`'float feY = smoothstep(0.0, 0.07, vUv.y);\n' +`,
		String.raw`'float feY = smoothstep(0.0, 0.07, vMapUv.y);\n' +`,
		1
	],
	// E33, line 1931: falling leaves.
	['color: 0x40080a, roughness: .84, metalness: 0,', 'color: legacyColor(0x40080a), roughness: .84, metalness: 0,', 1],
	// E34, lines 1934 and 1935: falling leaves emissive, and the falloff.
	[
		'    emissive: 0x780200, emissiveIntensity: .72\n  });',
		'    emissive: legacyColor(0x780200), emissiveIntensity: .72\n  });\n  applyR128PointLightFalloff(mat);',
		1
	],
	// E35 to E42, lines 2122 to 2164: the lights of buildLights().
	[
		'new THREE.HemisphereLight(0x53838f, 0x060a08, .13)',
		'new THREE.HemisphereLight(legacyColor(0x53838f), legacyColor(0x060a08), legacyLightIntensity(.13))',
		1
	],
	['new THREE.DirectionalLight(0xb6dbe4, 1.22)', 'new THREE.DirectionalLight(legacyColor(0xb6dbe4), legacyLightIntensity(1.22))', 1],
	['new THREE.DirectionalLight(0xff6a42, .52)', 'new THREE.DirectionalLight(legacyColor(0xff6a42), legacyLightIntensity(.52))', 1],
	['new THREE.PointLight(0xff8a26, 2.3, 15, 2)', 'new THREE.PointLight(legacyColor(0xff8a26), legacyLightIntensity(2.3), 15, 2)', 1],
	['new THREE.PointLight(0xff8420, 2.2, 11, 2)', 'new THREE.PointLight(legacyColor(0xff8420), legacyLightIntensity(2.2), 11, 2)', 1],
	['new THREE.PointLight(0xff3a1c, 3.0, 46, 2)', 'new THREE.PointLight(legacyColor(0xff3a1c), legacyLightIntensity(3.0), 46, 2)', 1],
	['new THREE.PointLight(0x86c6d2, 0.95, 30, 2)', 'new THREE.PointLight(legacyColor(0x86c6d2), legacyLightIntensity(0.95), 30, 2)', 1],
	['new THREE.PointLight(0xffa049, 4.2, 17, 2)', 'new THREE.PointLight(legacyColor(0xffa049), legacyLightIntensity(4.2), 17, 2)', 1],
	// E43 and E44, lines 2365 and 2369: the two intensity writes of each frame.
	[
		'WORLD.hallLight.intensity = 3.4 * (1 + f * .30) * (1 + Math.sin(clock * .43) * .045);',
		'WORLD.hallLight.intensity = legacyLightIntensity(3.4 * (1 + f * .30) * (1 + Math.sin(clock * .43) * .045));',
		1
	],
	[
		'l.intensity = 2.6 * (1 + f * .55) * (.86 + .22 * Math.sin(clock * (2.3 + i * .7) + i * 2.1) + .1 * pulse);',
		'l.intensity = legacyLightIntensity(2.6 * (1 + f * .55) * (.86 + .22 * Math.sin(clock * (2.3 + i * .7) + i * 2.1) + .1 * pulse));',
		1
	]
];

for (const [before, after, count] of edits) {
	const found = source.split(before).length - 1;
	if (found !== count) throw new Error(`Expected ${count}, found ${found}: ${before}`);
	source = source.split(before).join(after);
}
writeFileSync(file, source);
console.log(`${edits.length} edits applied`);
EOF
```

Expected: `44 edits applied`.

- [ ] **Step 5: Check the size of the edit**

Run:

```bash
git diff -M --stat -- src/lib/scenes/temple-night/templeNightRenderer.js
git diff --numstat -- src/lib/scenes/temple-night/templeNightRenderer.js
grep -o 'legacyColor(0x' src/lib/scenes/temple-night/templeNightRenderer.js | wc -l
grep -o 'legacyLightIntensity(' src/lib/scenes/temple-night/templeNightRenderer.js | wc -l
grep -o 'applyR128PointLightFalloff(' src/lib/scenes/temple-night/templeNightRenderer.js | wc -l
grep -n '0x[0-9a-fA-F]\{6\}' src/lib/scenes/temple-night/templeNightRenderer.js | grep -v 'legacyColor(0x'
grep -c 'Encoding\|PCFSoftShadowMap\|vUv\.' src/lib/scenes/temple-night/templeNightRenderer.js
```

Expected:

```
 src/lib/scenes/temple-night/templeNightRenderer.js | 91 ++++++++++++----------
 1 file changed, 51 insertions(+), 40 deletions(-)
51	40	src/lib/scenes/temple-night/templeNightRenderer.js
      34
      11
      11
33:    a |= 0; a = a + 0x6D2B79F5 | 0;
0
```

The PRNG constant is the one hex value left. It is on line 33 now, line 28 in the legacy file. The last `grep -c` prints `0` and exits with status 1, which is expected.

The count of changed lines is 51 added and 40 removed:
- 40 lines change in place: the header line 1, and 39 lines with a color, a light, a material, a shadow type or an r149 name.
- 11 lines are new: the `@ts-nocheck` line, the SHA note, 3 imports and 6 `applyR128PointLightFalloff(...)` lines.

The `vUv` in the post passes (lines 2170 to 2242) stays. Those passes are `ShaderMaterial`s that declare their own `varying vec2 vUv`. None of them reads `vUv.x` or `vUv.y`, so the pattern `vUv\.` finds only the cutout patch.

- [ ] **Step 6: Write the types of the module**

`tsconfig.json` extends `$app/tsconfig`, which sets `allowJs` and `checkJs`. So `svelte-check` checks every `.js` file in `src`. On this module it gives 918 errors, for example `Property 'fg' does not exist on type '{ uT: { value: number; }; }'`. A `.d.ts` beside the module does not stop that, because `include` still names the `.js` file. So E1 puts `// @ts-nocheck` on line 1.

The `.d.ts` gives the wrapper exact types. Without it, `svelte-package` generates a declaration from the JavaScript. With it, `svelte-package` prints `Using $lib/scenes/temple-night/templeNightRenderer.d.ts instead of generated .d.ts file`, as for the sketchbook in plan 3b.

Create `src/lib/scenes/temple-night/templeNightRenderer.d.ts`:

```ts
/** What `createTempleNightRenderer` returns (React templeNightRenderer.js lines 2526 to 2535). */
export type TempleNightRenderer = {
	/** Draws one frame. `now` is the time of `requestAnimationFrame`, in milliseconds. */
	render(now: number): void;
	/** Reads the size of the canvas again and resizes the buffers. */
	resize(): void;
	/** True if `prefers-reduced-motion: reduce` matched when the renderer was created. */
	readonly reducedMotion: boolean;
	/** Moves the camera toward a pointer position from -1 to 1 on each axis. */
	setPointer(x: number, y: number, inside?: boolean): void;
	dispose(): void;
};

/**
 * Builds the Kage temple world on `canvas`, with its own WebGL renderer, and draws one frame.
 * Throws if WebGL is off (`?nogl`), if the WebGL context fails, or if the build fails.
 */
export function createTempleNightRenderer(canvas: HTMLCanvasElement): TempleNightRenderer;
```

- [ ] **Step 7: Create the props type**

Create `src/lib/scenes/temple-night/props.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

/** The one variant of the catalog entry (React `TempleNightScene.tsx` line 3). */
export type TempleNightVariant = 'temple-night';

/**
 * The props of `TempleNightScene` (React `TempleNightScene.tsx` line 4). React took `className`.
 * The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 * React accepted `variant` and did not use it. The port does the same.
 */
export type TempleNightSceneProps = HTMLAttributes<HTMLDivElement> & {
	variant?: TempleNightVariant;
};
```

- [ ] **Step 8: Write the failing component test**

jsdom has no WebGL. `vi.mock` replaces the scene module with a fake factory. The tests cover the markup, the classes, `data-state`, the "unavailable" text, the observers, the listeners, the pause rules and the dispose call. They cover the error paths of the measurement M6: the module throws an `Error` (for `?nogl`, a failed context or a failed build), throws something else, or returns nothing.

Create `src/lib/components/TempleNightScene.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import TempleNightScene from './TempleNightScene.svelte';

// jsdom has no WebGL. A fake factory takes the place of the 2,536-line scene module.
const factory = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('../scenes/temple-night/templeNightRenderer.js', () => ({
	createTempleNightRenderer: factory.create
}));

function fakeRenderer(reducedMotion = false) {
	return {
		render: vi.fn(),
		resize: vi.fn(),
		reducedMotion,
		setPointer: vi.fn(),
		dispose: vi.fn()
	};
}

// Svelte adds a scoped class, svelte-<hash>, to each element that the style block matches.
function classesOf(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

function render(props: Record<string, unknown> = {}) {
	const component = mount(TempleNightScene, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('canvas') as HTMLCanvasElement;
	return { component, root, canvas };
}

describe('TempleNightScene', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;
	let renderer: ReturnType<typeof fakeRenderer>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		renderer = fakeRenderer();
		factory.create.mockReset();
		factory.create.mockImplementation(() => renderer);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React markup in the loading state', () => {
		const { component, root, canvas } = render();
		expect(classesOf(root)).toEqual(['temple-night-scene']);
		expect(root.dataset.state).toBe('loading');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas']);
		expect(canvas.getAttribute('aria-label')).toBe('Interactive Kage mountain temple world after dark');
		expect(root.querySelector('.temple-night-unavailable')).toBeNull();
		expect(factory.create).toHaveBeenCalledExactlyOnceWith(canvas);
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but not variant', () => {
		const { component, root } = render({ class: 'hero', id: 'temple', 'aria-hidden': 'true', variant: 'temple-night' });
		expect(classesOf(root)).toEqual(['temple-night-scene', 'hero']);
		expect(root.id).toBe('temple');
		expect(root.getAttribute('aria-hidden')).toBe('true');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('resizes once on mount and becomes ready after the first frame', () => {
		const { component, root, canvas } = render();
		expect(renderer.resize).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(1);

		frames.step(1016);
		flushSync();
		expect(renderer.render).toHaveBeenCalledExactlyOnceWith(1016);
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas', 'is-ready']);
		// The loop goes on.
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('drops a class that the scene module put on the canvas when it becomes ready, as React did', () => {
		// React set the canvas className again when the state changed. Svelte sets the class
		// attribute again when the class array changes. Both drop a class that the module added.
		// The temple night module adds none.
		factory.create.mockImplementation((target: HTMLCanvasElement) => {
			target.classList.add('module-class');
			return renderer;
		});
		const { component, canvas } = render();
		expect(canvas.classList.contains('module-class')).toBe(true);
		frames.step(16);
		flushSync();
		expect(classesOf(canvas)).toEqual(['temple-night-canvas', 'is-ready']);
		unmount(component);
	});

	test('draws one frame and stops with reduced motion', () => {
		renderer = fakeRenderer(true);
		const { component, root } = render();
		frames.step(16);
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(frames.pending).toBe(0);
		// A resize draws one more frame, then stops again.
		FakeResizeObserver.instances[0].emit();
		expect(frames.pending).toBe(1);
		frames.step(32);
		expect(renderer.render).toHaveBeenCalledTimes(2);
		expect(frames.pending).toBe(0);
		unmount(component);
	});

	test('a resize asks for a frame only when none is pending', () => {
		const { component } = render();
		FakeResizeObserver.instances[0].emit();
		expect(renderer.resize).toHaveBeenCalledTimes(2);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('observes the host for size and visibility', () => {
		const { component, root } = render();
		expect([...FakeResizeObserver.instances[0].targets]).toEqual([root]);
		expect([...FakeIntersectionObserver.instances[0].targets]).toEqual([root]);
		unmount(component);
	});

	test('pauses off screen and goes on when visible again', () => {
		const { component } = render();
		FakeIntersectionObserver.instances[0].emit(false);
		expect(frames.pending).toBe(0);
		// A resize off screen does not ask for a frame.
		FakeResizeObserver.instances[0].emit();
		expect(frames.pending).toBe(0);
		FakeIntersectionObserver.instances[0].emit(true);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('pauses while the tab is hidden', () => {
		const { component } = render();
		setDocumentHidden(true);
		expect(frames.pending).toBe(0);
		setDocumentHidden(false);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('maps the pointer to -1 to 1 over the canvas, and clears it on leave and blur', () => {
		const { component, canvas } = render();
		canvas.getBoundingClientRect = () => ({ left: 100, top: 50, width: 400, height: 200 }) as DOMRect;

		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(0.5, 0.5, true);
		canvas.dispatchEvent(new MouseEvent('pointerenter', { clientX: 100, clientY: 250 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(-1, -1, true);
		canvas.dispatchEvent(new MouseEvent('pointerleave'));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(0, 0, false);
		renderer.setPointer.mockClear();
		window.dispatchEvent(new Event('blur'));
		expect(renderer.setPointer).toHaveBeenCalledExactlyOnceWith(0, 0, false);
		unmount(component);
	});

	test('a canvas of zero size does not divide by zero', () => {
		const { component, canvas } = render();
		canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 }) as DOMRect;
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(1, -1, true);
		unmount(component);
	});

	test('shows the error message when the module throws', () => {
		// The module throws for ?nogl, for a failed WebGL context, and for a failed build.
		factory.create.mockImplementation(() => {
			throw new Error('webgl disabled');
		});
		const { component, root, canvas } = render();
		expect(root.dataset.state).toBe('unavailable');
		const message = root.querySelector('.temple-night-unavailable') as HTMLParagraphElement;
		expect(message.getAttribute('role')).toBe('status');
		expect(message.textContent).toBe('WebGL is unavailable: webgl disabled.');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas']);
		// Nothing runs: no frame, no observer, no listener.
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances).toHaveLength(0);
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		expect(() => unmount(component)).not.toThrow();
	});

	test('names an unknown error when the module throws something else', () => {
		factory.create.mockImplementation(() => {
			throw 'lost';
		});
		const { component, root } = render();
		expect(root.querySelector('.temple-night-unavailable')?.textContent).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('names an unsupported context when the module returns nothing', () => {
		factory.create.mockImplementation(() => undefined);
		const { component, root } = render();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.temple-night-unavailable')?.textContent).toBe(
			'WebGL is unavailable: unsupported context.'
		);
		unmount(component);
	});

	test('unmount stops the loop, the observers and the listeners, then disposes', () => {
		const addWindow = vi.spyOn(window, 'addEventListener');
		const removeWindow = vi.spyOn(window, 'removeEventListener');
		const addDocument = vi.spyOn(document, 'addEventListener');
		const removeDocument = vi.spyOn(document, 'removeEventListener');
		const { component, canvas } = render();
		expect(addWindow).toHaveBeenCalledWith('blur', expect.any(Function));
		expect(addDocument).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
		const blur = addWindow.mock.calls.find(([type]) => type === 'blur')![1];
		const visibility = addDocument.mock.calls.find(([type]) => type === 'visibilitychange')![1];

		unmount(component);
		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
		expect(removeWindow).toHaveBeenCalledWith('blur', blur);
		expect(removeDocument).toHaveBeenCalledWith('visibilitychange', visibility);
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }));
		expect(renderer.setPointer).not.toHaveBeenCalled();
		vi.restoreAllMocks();
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/TempleNightScene.svelte.test.ts`

Expected: `Test Files  1 failed (1)` with `Error: Failed to resolve import "./TempleNightScene.svelte" from "src/lib/components/TempleNightScene.svelte.test.ts". Does the file exist?`.

- [ ] **Step 9: Create the component**

The markup copies React `TempleNightScene.tsx` line 8 element for element. The attachment copies the `useEffect` of line 7, with the same observers, listeners, pause rules and callbacks. It runs inside `untrack`, so it runs once per mount. The style block copies `community.css` lines 162 to 194. No rule matches a class that the module adds, because the module adds none. So no selector needs `:global()`.

The global listeners `blur` and `visibilitychange` stay inside the attachment, as in React. They need the renderer of the attachment, so `<svelte:window>` and `<svelte:document>` do not fit (decision D7: one attachment).

Create `src/lib/components/TempleNightScene.svelte`:

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { TempleNightSceneProps } from '../scenes/temple-night/props.js';
	import {
		createTempleNightRenderer,
		type TempleNightRenderer
	} from '../scenes/temple-night/templeNightRenderer.js';

	// React accepted variant and did not use it. It must not reach the DOM.
	let { class: className, variant: _variant, ...rest }: TempleNightSceneProps = $props();

	let sceneState = $state<'loading' | 'ready' | 'unavailable'>('loading');
	let errorMessage = $state('');

	// React TempleNightScene.tsx line 7, the useEffect. The attachment runs once per mount,
	// because it reads no reactive state.
	const runScene: Attachment<HTMLDivElement> = (host) =>
		untrack(() => {
			const canvas = host.querySelector<HTMLCanvasElement>('.temple-night-canvas');
			if (!canvas) return;
			let renderer: TempleNightRenderer;
			try {
				renderer = createTempleNightRenderer(canvas);
			} catch (error) {
				errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
				sceneState = 'unavailable';
				return;
			}
			if (!renderer) {
				sceneState = 'unavailable';
				return;
			}
			let frame = 0;
			let visible = true;
			let disposed = false;
			let rendered = false;
			const schedule = () => {
				if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
			};
			const render = (time: number) => {
				frame = 0;
				renderer.render(time);
				if (!rendered) {
					rendered = true;
					sceneState = 'ready';
				}
				if (!renderer.reducedMotion) schedule();
			};
			const resize = () => {
				renderer.resize();
				schedule();
			};
			const setPointer = (event: PointerEvent) => {
				const bounds = canvas.getBoundingClientRect();
				renderer.setPointer(
					((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
					1 - ((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2,
					true
				);
				schedule();
			};
			const clearPointer = () => {
				renderer.setPointer(0, 0, false);
				schedule();
			};
			const onVisibility = () => {
				if (document.hidden && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				} else schedule();
			};
			const resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);
			const intersectionObserver = new IntersectionObserver(([entry]) => {
				visible = entry?.isIntersecting ?? true;
				if (!visible && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				} else schedule();
			});
			intersectionObserver.observe(host);
			canvas.addEventListener('pointermove', setPointer, { passive: true });
			canvas.addEventListener('pointerenter', setPointer, { passive: true });
			canvas.addEventListener('pointerleave', clearPointer, { passive: true });
			window.addEventListener('blur', clearPointer);
			document.addEventListener('visibilitychange', onVisibility);
			resize();
			return () => {
				disposed = true;
				if (frame) cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				intersectionObserver.disconnect();
				canvas.removeEventListener('pointermove', setPointer);
				canvas.removeEventListener('pointerenter', setPointer);
				canvas.removeEventListener('pointerleave', clearPointer);
				window.removeEventListener('blur', clearPointer);
				document.removeEventListener('visibilitychange', onVisibility);
				renderer.dispose();
			};
		});
</script>

<!-- React TempleNightScene.tsx line 8. -->
<div {...rest} class={['temple-night-scene', className]} data-state={sceneState} {@attach runScene}>
	<canvas
		class={['temple-night-canvas', sceneState === 'ready' && 'is-ready']}
		aria-label="Interactive Kage mountain temple world after dark"
	></canvas>
	{#if sceneState === 'unavailable'}
		<p class="temple-night-unavailable" role="status">WebGL is unavailable: {errorMessage || 'unsupported context'}.</p>
	{/if}
</div>

<style>
	/* legacy/src/shaders/community.css lines 162 to 194, verbatim. */
	.temple-night-scene,
	.temple-night-canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.temple-night-scene {
		position: relative;
		overflow: hidden;
		background: #05070a;
	}

	.temple-night-canvas {
		position: relative;
		z-index: 1;
		opacity: 0;
		touch-action: none;
	}

	.temple-night-canvas.is-ready {
		opacity: 1;
	}

	.temple-night-unavailable {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		color: #a9b2b7;
		background: #05070a;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/TempleNightScene.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

Prove that the style block is the React CSS. The command removes the `<style>` lines and one tab of indent, and turns each remaining tab into two spaces:

```bash
diff <(sed -n '/<style>/,/<\/style>/p' src/lib/components/TempleNightScene.svelte | sed '1,2d;$d' | sed 's/^\t//' | sed 's/\t/  /g') <(sed -n '162,194p' legacy/src/shaders/community.css) && echo SAME
```

Expected: `SAME`. The first `sed '1,2d'` removes the `<style>` line and the comment line.

- [ ] **Step 10: Run the component test and see it pass**

Run: `npx vitest run --project jsdom src/lib/components/TempleNightScene.svelte.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  15 passed (15)`.

- [ ] **Step 11: Export the component, and add the shared rows**

Add these lines at the end of `src/lib/three.ts`:

```ts
export { default as TempleNightScene } from './components/TempleNightScene.svelte';
export type { TempleNightSceneProps, TempleNightVariant } from './scenes/temple-night/props.js';
```

In `src/lib/test-utils/threeExports.ts`, add this entry at the end of the `THREE_EXPORTS` array:

```ts
	// Plan 3f, Task 3
	'TempleNightScene',
```

In `src/lib/three.test.ts`, add this entry at the end of `PUBLIC_THREE_NAMES`. Without it, the tests `lists the 7 components of plan 3e and OrbitalSphereBackground` and `exports exactly those 8 components as values` fail.

```ts
	// Plan 3f, Task 3
	'TempleNightScene',
```

In `src/lib/components/three.ssr.test.ts`, make 3 additions. Without them, `npm run check` fails, because `SERVER_ROOTS` is a `Record<ThreeExport, ...>`. The server test also fails, because this component renders its `<canvas>` on the server, as the React JSX does.

Task 2 creates the list `SERVER_CANVAS` and the canvas check that reads it. This step only adds to them. If Task 2 is not merged yet, do this step after the merge.

1. Add this row at the end of `SERVER_ROOTS`. If the row before it has no trailing comma, add one first.

```ts
	// TempleNightScene.tsx line 8
	TempleNightScene: ['div', 'temple-night-scene'],
```

2. Add this entry at the end of the list `SERVER_CANVAS` that Task 2 creates:

```ts
	'TempleNightScene',
```

3. Raise the count in the test `lists N names` by one, in the title and in `toBe(N)`. After plan 3e and Task 2 it is 9, so this step makes it 10.

The dry run of this task ran without Task 2. It created the list itself, with the one entry `'TempleNightScene'`, and changed the canvas check to `if (!SERVER_CANVAS.includes(name)) expect(markup).not.toContain('<canvas');`. With that, the server test passed.

- [ ] **Step 12: Add the shared component test row and the test route entry**

In `src/lib/components/three.svelte.test.ts`, add this import after the last component import:

```ts
import TempleNightScene from './TempleNightScene.svelte';
```

Add this block after the `vi.mock` call for `ThreeCanvas.svelte`. The shared test mocks `ThreeCanvas`, which this component does not use. Without this block, the real module runs in jsdom. It fails to create a WebGL context, logs a `console.error`, and the component shows "unavailable".

```ts
// TempleNightScene does not use ThreeCanvas. It builds its own WebGL renderer, so a fake factory
// takes the place of its scene module.
vi.mock('../scenes/temple-night/templeNightRenderer.js', () => ({
	createTempleNightRenderer: () => ({
		render() {},
		resize() {},
		reducedMotion: false,
		setPointer() {},
		dispose() {}
	})
}));
```

Add this row at the end of `PUBLIC_THREE_COMPONENTS`:

```ts
	['TempleNightScene', TempleNightScene, '.temple-night-scene'],
```

The row passes the `toString` test, because the component ignores `variant`, as React did.

In `src/routes/dev/three/effects.ts`, add this import line after the last import:

```ts
import { TempleNightScene } from '#lib/three.js';
```

Add this entry at the end of `THREE_DEV_EFFECTS`. The key is the catalog id (`legacy/src/data/shaders.tsx` line 9989).

```ts
	'temple-night': TempleNightScene,
```

- [ ] **Step 13: Add the parity pair**

The catalog entry `temple-night` has one variant. Its only prop is `variant: "temple-night"`, which the component ignores. So the pair has no `props`. `shaderRoutePath` in `legacy/src/routes.js` line 46 gives the route `/three-js/temple-night`.

Add this object at the end of the array in `tests/parity/pairs.json`. Put a comma after the object that was last before.

```json
	{
		"name": "temple-night",
		"reference": "/three-js/temple-night",
		"port": "/dev/three/temple-night",
		"selector": ".temple-night-scene",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.02,
		"timeout": 600000
	}
```

The values:
- `random` is 0.37, not `"seeded"`. r187 makes 16 more `Math.random` calls during the build (10,108 against 10,092), most likely for 4 more object ids. A seeded pair fails the guard in every run (measurement M1, runs 1 to 3).
- `timeout` is 600000. The build blocks the main thread for 24 to 40 seconds under SwiftShader. Then 120 frames of 17 passes each keep the GPU process busy, and the screenshot waits for it.
- The pair needs no `waitFor`. The build is synchronous, so the first stepped frame sets `data-state="ready"`.

- [ ] **Step 14: Run the tests and the type check**

Run: `npm test`

Expected: `Test Files  91 passed (91)` and `Tests  1353 passed (1353)`. This task adds 21 tests: 3 in the falloff test, 15 in the component test, 2 from the shared row, and 1 server test.

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

- [ ] **Step 15: Build, and check the package**

Run:

```bash
npm run build 2>&1 | tee /tmp/temple-build.log | tail -3
grep -n "templeNightRenderer.d.ts\|vite-plugin-svelte" /tmp/temple-build.log
ls dist/scenes/temple-night/ dist/scenes/r128PointLightFalloff.js dist/scenes/r128PointLightFalloff.d.ts
cmp dist/scenes/temple-night/templeNightRenderer.js src/lib/scenes/temple-night/templeNightRenderer.js && echo SAME
grep -c "TempleNightScene" dist/three.js dist/three.d.ts
```

Expected:
- The build ends with `All good!` from `publint`.
- The `grep` prints one line: `Using $lib/scenes/temple-night/templeNightRenderer.d.ts instead of generated .d.ts file`. No line names `vite-plugin-svelte`, so the compiler gave no warning.
- `dist/scenes/temple-night/` holds `props.d.ts`, `props.js`, `templeNightRenderer.d.ts` and `templeNightRenderer.js`. Both `r128PointLightFalloff` files exist.
- `cmp` prints `SAME`. `svelte-package` copies the module byte for byte, with its imports of `../legacyColor.js`, `../legacyLight.js` and `../r128PointLightFalloff.js`, which exist in `dist/scenes/`.
- `dist/three.js` has 1 match and `dist/three.d.ts` has 2.

The counts in Step 14 assume the 90 files and 1,332 tests at commit 23e92d1, as in the dry run. Add the tests and files of Task 1 and Task 2 to both numbers.

Vite warns that some chunks are larger than 500 kB. Those chunks come from earlier plans, for example the Neuform effects. The warning is expected.

- [ ] **Step 16: Run the parity pairs**

The warp field pairs run too, because the falloff helper moved and changed.

Run: `node tests/parity/run.mjs temple-night warp-field warp-field-letters warp-field-keycaps warp-field-hyperspace`

Expected:

```
match  warp-field foreground 0.00% (frame 0.00%)
match  warp-field-letters foreground 0.00% (frame 0.00%)
match  warp-field-keycaps foreground 0.00% (frame 0.00%)
match  warp-field-hyperspace foreground 0.00% (frame 0.00%)
match  temple-night foreground 0.20% (frame 0.17%)
```

One run of the `temple-night` pair takes 3 to 5 minutes. If port 5173 or 5174 is in use, wait two minutes and run the command again. Never stop a server that you did not start. If the tool prints `The port server did not start` or `The reference server did not start`, another run took the port after the check. Wait and run again.

The tool runs the pairs in the order of `pairs.json`, so `temple-night` comes last. The dry run gave these numbers:

- `temple-night`: 0.20% foreground, 0.17% frame, random calls 10,092 / 10,108, both boxes 1102 x 619.875. These are the numbers of the measurement M1, run 6, which fixed the three drifts with a scratch shortcut. Version drift alone gave 15.87%.
- The difference is in two places. One is a small plate in the center of the upper window row. The other is a patch near the rock at the bottom right. The patch is most likely the shadow filter: r149 ignored `shadow.radius` with the soft type, and the r187 PCF filter uses the radius 2.2 of line 2133.
- The four warp field pairs stay at 0.00%, so the moved and extended helper changed nothing there.

The frame clock gives no pointer input, no resize after mount and no reduced motion. So the pair does not reach the pointer camera, the wisps that follow the pointer, or the one-frame path of reduced motion. It also runs at pixel ratio 1, so it never tests the cap of 1.8 or the `PERF` scaler. The scaler cannot act in 120 frames (measurement M3).

- [ ] **Step 17: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Port the temple night scene with its own renderer, and share the r149 point light falloff

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected `git status --short` before the commit:

```
A  src/lib/components/TempleNightScene.svelte
A  src/lib/components/TempleNightScene.svelte.test.ts
M  src/lib/components/three.ssr.test.ts
M  src/lib/components/three.svelte.test.ts
A  src/lib/scenes/r128PointLightFalloff.test.ts
R  src/lib/scenes/warp-field/r128PointLightFalloff.ts -> src/lib/scenes/r128PointLightFalloff.ts
A  src/lib/scenes/temple-night/props.ts
A  src/lib/scenes/temple-night/templeNightRenderer.d.ts
R  legacy/src/shaders/temple-night/templeNightRenderer.js -> src/lib/scenes/temple-night/templeNightRenderer.js
D  src/lib/scenes/warp-field/r128PointLightFalloff.test.ts
M  src/lib/scenes/warp-field/warpFieldRenderer.ts
M  src/lib/test-utils/threeExports.ts
M  src/lib/three.test.ts
M  src/lib/three.ts
M  src/routes/dev/three/effects.ts
M  tests/parity/pairs.json
```

Git shows the falloff test as a new file and a deleted file, not as a rename, because Step 2 rewrote most of it.

---

### Task 4: Server render, exports, the `three165` alias, package, and results

This is the last task of plan 3f. It adds no component and changes no scene. It extends the server render test and the exact export test to the 2 new components. It removes the `three165` development alias and the 3 vendored add-ons that no file imports any more. It builds the site and the package, runs `publint` and the full parity set, and writes the results document.

**Files:**
- Create: `docs/superpowers/specs/2026-12-18-stage-3f-results.md`
- Modify: `src/lib/components/three.ssr.test.ts`, `package.json`, `package-lock.json`
- Move with `git mv`: none
- Delete: `legacy/src/shaders/bookshelf/three165/OrbitControls.js`, `legacy/src/shaders/bookshelf/three165/RoundedBoxGeometry.js`, `legacy/src/shaders/bookshelf/three165/RectAreaLightUniformsLib.js`
- Test: `src/lib/components/three.ssr.test.ts`, `src/lib/three.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: the pair fields `timeout` and `waitFor`, and `pairOptions` in `tests/parity/options.mjs`.
  - From Task 2, the files: `src/lib/components/BookshelfScene.svelte`, `src/lib/scenes/bookshelf/bookshelfRenderer.js` with its declaration file, and `src/lib/scenes/bookshelf/RoomEnvironment.js`.
  - From Task 2, the shared lines: the export in `src/lib/three.ts`, the name in `THREE_EXPORTS`, and the row in `PUBLIC_THREE_COMPONENTS`. Also the key `bookshelf` in `THREE_DEV_EFFECTS`, and the pair `bookshelf`.
  - From Task 3, the files: `src/lib/components/TempleNightScene.svelte`, `src/lib/scenes/temple-night/templeNightRenderer.js` with its declaration file, and the moved `src/lib/scenes/r128PointLightFalloff.ts`.
  - From Task 3, the shared lines: the export, the name, the row, the key `temple-night`, and the pair `temple-night`.
  - From plan 3e Task 9: `three.ssr.test.ts`, `three.test.ts`, and the results document `docs/superpowers/specs/2026-12-18-stage-3e-results.md` with its verdicts of the 134 older pairs.
- Produces:
  - The server checks inside the roots of `BookshelfScene` and `TempleNightScene`.
  - A `package.json` without `three165`, and a `legacy/` folder without the 3 unused add-ons.
  - The results document.

Both new wrappers render a plain `<canvas>` in their markup, as the React wrappers do (decision D1). The renderer starts in an attachment, so the server renders the canvas but never draws in it. Tasks 2 and 3 add the shared rows of the two test files. This task checks them, and adds only the server checks inside the two new roots.

- [ ] **Step 1: Check that Tasks 1 to 3 are merged**

Run:

```bash
git branch --show-current
git log --oneline 23e92d1..HEAD | wc -l
grep -c "^export { default as" src/lib/three.ts
grep -c "^	'" src/lib/test-utils/threeExports.ts
grep -cE "\['(BookshelfScene|TempleNightScene)'" src/lib/components/three.svelte.test.ts
grep -cE "^	(bookshelf|'temple-night'): " src/routes/dev/three/effects.ts
ls src/lib/scenes/bookshelf src/lib/scenes/temple-night
node -e "const p=JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8'));console.log(p.length);for(const x of p.filter(x=>x.timeout))console.log(JSON.stringify(x))"
```

Expected:
- The branch is `port/stage-3f`.
- The log count is at least 3, one commit for each of the tasks 1 to 3.
- Both export counts print `10`. These are the 8 names of plan 3e, plus `BookshelfScene` and `TempleNightScene`.
- The `PUBLIC_THREE_COMPONENTS` count prints `2`. The `THREE_DEV_EFFECTS` count prints `2`.
- `ls` lists `bookshelfRenderer.js` and `RoomEnvironment.js` in the first folder, and `templeNightRenderer.js` in the second. Task 2 and Task 3 can add test files there too.
- If Tasks 2 and 3 wrote declaration files (decision D3), `ls` also lists `bookshelfRenderer.d.ts` and `templeNightRenderer.d.ts`. If they rely on declarations that `svelte-package` writes, only the `dist` check of Step 10 applies.
- The `node` command prints `136`, then the two pairs with a `timeout`:

```text
{"name":"bookshelf","reference":"/three-js/bookshelf","port":"/dev/three/bookshelf","selector":".bookshelf","frames":120,"random":"seeded","randomGuard":false,"tolerance":0.02,"timeout":600000,"waitFor":"[data-state=\"ready\"]"}
{"name":"temple-night","reference":"/three-js/temple-night","port":"/dev/three/temple-night","selector":".temple-night-scene","frames":120,"random":0.37,"tolerance":0.02,"timeout":600000}
```

The key order inside each object can differ. The values must be these.

If a count differs, a task is not merged or lost a line in a merge. Fix that before you go on. Write the pair count into your notes.

- [ ] **Step 2: Check which files still import `three165` and the vendored add-ons**

The spec keeps each alias as a development dependency until the last scene that uses it is ported. Task 2 ported the bookshelf, which was the last one. Each grep below matches an import, not a mention in a comment.

```bash
git grep -nE "(from|import\() *[\"']three165[\"'/]" -- . ':!legacy' ':!docs'
git grep -nE "(from|import\() *[\"']three165[\"'/]" -- legacy
git grep -nE "three165/(OrbitControls|RoomEnvironment|RoundedBoxGeometry|RectAreaLightUniformsLib)" -- . ':!docs'
git grep -n "three165" -- . ':!docs' ':!legacy/src/shaders/bookshelf/three165'
git grep -nE "import\(\"\.\./shaders/(bookshelf/BookshelfScene|temple-night/TempleNightScene)\"\)" -- legacy
```

Expected:
- The first command prints nothing. No file outside `legacy/` imports the alias.
- The second command prints 3 lines. They are the alias imports of `legacy/src/shaders/bookshelf/three165/OrbitControls.js:14`, `RectAreaLightUniformsLib.js:14` and `RoundedBoxGeometry.js:6`. Task 2 moved `bookshelfRenderer.js` and `RoomEnvironment.js` out of `legacy/`.
- The third command prints nothing. No file imports the 3 vendored add-ons any more.
- The fourth command prints 5 lines: `legacy/vite.config.js:8`, `legacy/vite.lib.config.js:6`, `package-lock.json` (2 lines) and `package.json:101`. These are mentions, not imports. If Task 2 or Task 3 wrote the word in a comment, that line shows too. Read it, and check that it is not an import.
- The fifth command prints 2 lines, in `legacy/src/data/shaders.tsx` at lines 61 and 64. The React catalog still imports the two React wrappers lazily. The same file and `legacy/src/components/buildSkillMarkdown.js` also name the paths in strings, which the pattern skips.

If the first or the third command prints a line, stop. Write the file into your notes, and keep the alias and the add-ons.

- [ ] **Step 3: Delete the 3 vendored add-ons that no file imports**

The plan 3e rule keeps React files in `legacy/` until the port deletes that folder. These 3 files are not React files. They are copies of r165 add-ons that only `bookshelfRenderer.js` imported, and the port uses the r187 add-ons instead (decision D4). The two React wrappers stay, because `legacy/src/data/shaders.tsx` imports them. `legacy/vite.config.js` and `legacy/vite.lib.config.js` keep their mention of `three165`. Nothing builds or checks `legacy/`.

```bash
git rm legacy/src/shaders/bookshelf/three165/OrbitControls.js legacy/src/shaders/bookshelf/three165/RoundedBoxGeometry.js legacy/src/shaders/bookshelf/three165/RectAreaLightUniformsLib.js
ls legacy/src/shaders/bookshelf
test -d legacy/src/shaders/bookshelf/three165 && echo "folder still there" || echo "folder gone"
```

Expected: `git rm` prints the 3 paths with `rm '...'`. `ls` prints only `BookshelfScene.tsx`. The last command prints `folder gone`, because git removes the empty folder.

- [ ] **Step 4: Remove the `three165` alias**

Run this in the main checkout. Worktree `node_modules` entries are links into the main checkout, so an `npm uninstall` in a worktree changes the main checkout too.

```bash
npm uninstall three165
grep -c "three165" package.json
grep -c "three165" package-lock.json
test -e node_modules/three165 && echo "still installed" || echo "not installed"
git diff --stat package.json package-lock.json
```

Expected:
- `npm uninstall` exits with code 0.
- Both `grep` counts print `0`.
- The `test` command prints `not installed`.
- `git diff --stat` prints `package-lock.json | 9 ---------` and `package.json | 1 -`. The lock loses the line in the root `devDependencies` and the 8 lines of the entry `node_modules/three165`.

- [ ] **Step 5: Check the shared test rows of Tasks 2 and 3**

Tasks 2 and 3 add their own rows to the two shared test files. This task does not add them again. It checks them here.

First rename the three titles in `src/lib/three.test.ts` that still name only plan 3e. Tasks 2 and 3 added the names but kept the titles.

```bash
node -e '
const fs = require("fs");
const file = "src/lib/three.test.ts";
let text = fs.readFileSync(file, "utf8");
const edits = [
	["// The 7 components of plan 3e, and OrbitalSphereBackground from stage 2.", "// The 7 components of plan 3e, the 2 of plan 3f, and OrbitalSphereBackground from stage 2."],
	["test(\x27lists the 7 components of plan 3e and OrbitalSphereBackground\x27", "test(\x27lists the components of plans 3e and 3f and OrbitalSphereBackground\x27"],
	["test(\x27exports exactly those 8 components as values\x27", "test(\x27exports exactly those 10 components as values\x27"]
];
for (const [from, to] of edits) {
	const count = text.split(from).length - 1;
	if (count !== 1) throw new Error(`expected 1 match, found ${count}: ${from}`);
	text = text.replace(from, to);
}
fs.writeFileSync(file, text);
console.log("renamed 3 titles");
'
```

Expected: `renamed 3 titles`.


```bash
grep -nE "^	(BookshelfScene: \['div', 'bookshelf'\]|TempleNightScene: \['div', 'temple-night-scene'\])" src/lib/components/three.ssr.test.ts
grep -c "lists 10 names" src/lib/components/three.ssr.test.ts
grep -nE "^	'(BookshelfScene|TempleNightScene)',$" src/lib/three.test.ts
grep -c "exactly those 10 components" src/lib/three.test.ts
npx vitest run --project ssr src/lib/components/three.ssr.test.ts 2>&1 | grep -E "×|Tests "
npx vitest run --project jsdom src/lib/three.test.ts 2>&1 | grep -E "×|Tests "
```

Expected:
- The first command prints the 2 rows of `SERVER_ROOTS`. The second count is `1`.
- The third command prints the 2 names in `PUBLIC_THREE_NAMES`. The fourth count is `1`.
- Both test runs pass with no `×` line. The server test has 30 tests: 1 name-count test, 10 root tests, 14 structure flow tests and 5 skeuomorphic toggle tests. `three.test.ts` has 7 tests.

The root test of plan 3e asserted "no `<canvas`" for every component. Both new wrappers render a plain `<canvas>` in their markup, as the React wrappers do (decision D1). So a passing root test for the two new rows proves that Task 2 or Task 3 changed that check. Read the root test, and write in your notes how it treats the two canvases.

If a row, a name or the canvas change is missing, Task 2 or Task 3 did not finish its shared edit. Add only the missing part. Take it from the end state in the notes for the controller below.

- [ ] **Step 6: Add the server checks of the two new wrappers**

The root rows check only the root tag and class. These two groups also check what the server renders inside each root. The values come from the React source:

- `BookshelfScene.tsx:17`: the first state is `"loading"`.
- `BookshelfScene.tsx:62-72`: a `<div>` with the class `bookshelf`, `data-state` and `tabIndex={0}`. Inside it, a `<canvas>` with the class `bookshelf__canvas` and an `aria-label`.
- `BookshelfScene.tsx:74-104`: the 30 elements with an id that the renderer finds with `host.querySelector`.
- `TempleNightScene.tsx:79`: a `<div>` with the class `temple-night-scene` and `data-state`, and a `<canvas>` with the class `temple-night-canvas` and an `aria-label`.

The canvas checks use one regular expression for each attribute, so the order of the attributes does not matter. The class check accepts other classes beside the named one, because the scoped `<style>` of each wrapper adds a `svelte-` hash class. In the dry run, a first version that matched `class="bookshelf__canvas"` exactly failed on that hash class.

The script adds the helper `elementPattern` after `rootPattern`, and the two groups before the group `StructureFlowCollection on the server`. Each anchor must occur once. If Task 2 or Task 3 already added a group with the same name, or `elementPattern`, the script stops and changes nothing. Then compare that group with the one below, and add only the checks that it lacks.

```bash
cat > "${TMPDIR:-/tmp}/add-server-groups.cjs" <<'EOF'
const fs = require('fs');
const file = 'src/lib/components/three.ssr.test.ts';
let text = fs.readFileSync(file, 'utf8');
function once(anchor) {
	const count = text.split(anchor).length - 1;
	if (count !== 1) throw new Error(`expected 1 match, found ${count}: ${anchor.slice(0, 60)}`);
}
for (const name of ['BookshelfScene', 'TempleNightScene']) {
	if (text.includes(`describe('${name} on the server'`)) throw new Error(`${name} already has a server group`);
}
if (text.includes('function elementPattern(')) throw new Error('elementPattern already exists');

const helperAnchor = [
	'function rootPattern(tag: string, rootClass: string) {',
	'\treturn new RegExp(`^<${tag}\\\\s[^>]*class="(?:[^"]*\\\\s)?${rootClass}(?:\\\\s[^"]*)?"`);',
	'}',
	''
].join('\n');
const helper = [
	'',
	'// An element anywhere in the markup with this class among its classes. Svelte adds a scoped hash class.',
	'function elementPattern(tag: string, className: string) {',
	'\treturn new RegExp(`<${tag}\\\\s[^>]*class="(?:[^"]*\\\\s)?${className}(?:\\\\s[^"]*)?"`);',
	'}',
	''
].join('\n');
once(helperAnchor);
text = text.replace(helperAnchor, helperAnchor + helper);

const groupAnchor = "describe('StructureFlowCollection on the server', () => {";
const groups = `describe('BookshelfScene on the server', () => {
	const markup = () => markupOf(three.BookshelfScene as unknown as Component<never>);

	// BookshelfScene.tsx:17 and 62-72: the first state is loading, so the canvas has no is-ready class.
	test('renders the loading state with a hidden canvas', () => {
		expect(markup()).toMatch(/^<div\\s[^>]*data-state="loading"/);
		expect(markup()).toMatch(/^<div\\s[^>]*tabindex="0"/);
		expect(markup()).toMatch(elementPattern('canvas', 'bookshelf__canvas'));
		expect(markup()).toMatch(/<canvas\\s[^>]*aria-label="Interactive Bookshelf collection"/);
		expect(markup()).not.toContain('is-ready');
		expect(markup()).not.toContain('bookshelf__unavailable');
	});

	// BookshelfScene.tsx:74-104: the renderer finds 30 elements by id inside the host.
	test('renders the 30 elements that the renderer looks up by id', () => {
		expect(markup().match(/\\sid="/g)).toHaveLength(30);
	});
});

describe('TempleNightScene on the server', () => {
	const markup = () => markupOf(three.TempleNightScene as unknown as Component<never>);

	// TempleNightScene.tsx:79: the first state is loading, so the canvas has no is-ready class.
	test('renders the loading state with a hidden canvas', () => {
		expect(markup()).toMatch(/^<div\\s[^>]*data-state="loading"/);
		expect(markup()).toMatch(elementPattern('canvas', 'temple-night-canvas'));
		expect(markup()).toMatch(/<canvas\\s[^>]*aria-label="Interactive Kage mountain temple world after dark"/);
		expect(markup()).not.toContain('is-ready');
		expect(markup()).not.toContain('temple-night-unavailable');
	});
});

`;
once(groupAnchor);
text = text.replace(groupAnchor, groups + groupAnchor);
fs.writeFileSync(file, text);
console.log('added elementPattern and 2 server groups');
EOF
node "${TMPDIR:-/tmp}/add-server-groups.cjs"
```

Expected: `added elementPattern and 2 server groups`.

The server test also loads `bookshelfRenderer.js`, `RoomEnvironment.js`, `templeNightRenderer.js` and the 3 r187 add-ons in Node. Each renderer reads `window`, `document` and `location` only inside its factory function. So the import works without a window.

- [ ] **Step 7: Run the new tests, and prove that they can fail**

Run: `npx vitest run --project ssr src/lib/components/three.ssr.test.ts`

Expected: `Tests  33 passed (33)`. That is the 30 tests of Step 5, plus 2 bookshelf tests and 1 temple night test. In the dry run, a stub wrapper without one id turned the 30-id test red.

Run: `npx vitest run --project jsdom src/lib/three.test.ts`

Expected: `Tests  7 passed (7)`.

A green run proves little until a wrong change turns it red. Add a leaked constant to `src/lib/three.ts` for a moment, and remove it with a script that checks the line. Do not use `git checkout` to undo it.

```bash
cp src/lib/three.ts "${TMPDIR:-/tmp}/three.ts.before"
node -e "const fs=require('fs');const f='src/lib/three.ts';fs.writeFileSync(f,fs.readFileSync(f,'utf8')+'export const LEAK = 1;\n')"
npx vitest run --project jsdom src/lib/three.test.ts 2>&1 | grep -E "×|Tests "
node -e "
const fs = require('fs');
const file = 'src/lib/three.ts';
const line = 'export const LEAK = 1;\n';
const text = fs.readFileSync(file, 'utf8');
const count = text.split(line).length - 1;
if (count !== 1 || !text.endsWith(line)) throw new Error('expected 1 LEAK line at the end, found ' + count);
fs.writeFileSync(file, text.slice(0, -line.length));
console.log('removed the LEAK line');
"
cmp src/lib/three.ts "${TMPDIR:-/tmp}/three.ts.before" && echo "three.ts restored"
```

Expected: the test run prints `× exports exactly those 10 components as values` and `Tests  1 failed | 6 passed (7)`. Then the script prints `removed the LEAK line`, and `cmp` prints `three.ts restored`.

- [ ] **Step 8: Run the full test set**

Run: `npm test`

Expected: all tests pass in both projects. This task adds 3 tests and no file: the server test goes from 30 to 33 tests. Read the line `Tests` of this run, and subtract 3 to get the count before this task. Write both counts into the results.

- [ ] **Step 9: Check the types**

Run: `npm run check`

Expected: 0 errors and 0 warnings. The known stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` comes first. Ignore it. Svelte gives `css_unused_selector` and the accessibility rules as compiler warnings, so the check lists them too.

- [ ] **Step 10: Build the site and the package, and run `publint`**

The script `build` runs `vite build && npm run package`. The script `package` runs `svelte-kit sync && svelte-package && publint`. So one build runs all three.

```bash
npm run build 2>&1 | tail -3
npx publint
ls dist/scenes/bookshelf | grep -E "^(bookshelfRenderer|RoomEnvironment)\.(js|d\.ts)$"
ls dist/scenes/temple-night | grep -E "^templeNightRenderer\.(js|d\.ts)$"
ls dist/scenes | grep -E "^r128PointLightFalloff\.(js|d\.ts)$"
grep -E "BookshelfScene|TempleNightScene" dist/three.d.ts
grep -rl "three165" dist build | wc -l
```

Expected:
- The build ends with `All good!`. `npx publint` prints `All good!` too. Vite prints its usual advice about chunks larger than 500 kB.
- The first `ls` prints 4 lines: `RoomEnvironment.d.ts`, `RoomEnvironment.js`, `bookshelfRenderer.d.ts` and `bookshelfRenderer.js`. The second prints 2 lines, and the third prints 2 lines. So the package ships each moved module with its types (decision D3). The third `ls` depends on the move of `r128PointLightFalloff.ts` in Task 3.
- The `grep` of `dist/three.d.ts` prints the two export lines and the type export lines of Tasks 2 and 3.
- The last count is `0`. No built file names the alias.

- [ ] **Step 11: Check the built site and the built package**

Run:

```bash
ls build/dev/three | wc -l
grep -cE "^\s+'?[a-z0-9-]+'?: [A-Z]" src/routes/dev/three/effects.ts
grep -o 'href="/dev/three/[a-z0-9-]*"' build/index.html | wc -l
ls build/dev/three | grep -E "^(bookshelf|temple-night)\.html$"
grep -rl 'file:///' build dist | wc -l
du -sh dist/scenes
find dist/scenes -type f | wc -l
```

Expected:
- The first three counts are equal, and each is `14`: the 12 keys of plan 3e, plus `bookshelf` and `temple-night`.
- The fourth command prints `bookshelf.html` and `temple-night.html`.
- The `file:///` count is `0`.
- Write the size and the file count of `dist/scenes` into the results. Plan 3e ended at 1.8M and 139 files.

Now check the root entry of the built package. Write this script outside the repository. It is the script of plan 3e Task 9 Step 8, unchanged. The second run is the control. It proves that the script can see `three` and `@threlte/core`.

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

Expected:
- The first run prints `three or threlte imports: 0 ()`.
- The second run prints `three or threlte imports: 5`. The 5 names are `three`, `@threlte/core`, `three/addons/controls/OrbitControls.js`, `three/addons/geometries/RoundedBoxGeometry.js` and `three/addons/lights/RectAreaLightUniformsLib.js`. Their order in the line depends on the walk. Plan 3e printed 2 names. The 3 add-on paths come from `bookshelfRenderer.js` (decision D4).
- The file counts depend on the code. Write both lines into the results.

- [ ] **Step 12: Run the full parity set**

Run: `uptime`

Write the three load averages into the results. A parity run on a loaded machine times out. The ports 5173 and 5174 are fixed. If another process uses them, wait two minutes and try again. Do not stop a server that you did not start.

The full set has 136 pairs. The 134 pairs without a `timeout` run in batches of at most 30, one command for each batch. The two pairs with a `timeout`, `bookshelf` and `temple-night`, run alone, one command each. Each of them builds its scene for 20 to 40 seconds on the main thread, and one run takes 3 to 5 minutes. Their `timeout` of 600000 counts for each Playwright call. So a failed run of one of them can take about 10 minutes for each call that waits. Give each of these two commands a limit of at least 30 minutes.

```bash
npm run build
node -e "const p=JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')).filter(x=>!x.timeout);for(let i=0;i<p.length;i+=30)console.log(p.slice(i,i+30).map(x=>x.name).join(' '))"
```

The `node` command prints 5 lines of pair names. Run each line as `node tests/parity/run.mjs <names of the line>`. Then run `node tests/parity/run.mjs bookshelf` and `node tests/parity/run.mjs temple-night`. After each command, copy `tests/parity/report` to a folder outside the repository, for example `../parity-3f/batch-1` or `../parity-3f/bookshelf`, because the next run removes it. If a batch prints errors that say that the browser closed, the batch is not valid. Run that batch again.

Expected:
- `bookshelf` prints `match`. Task 2 records its number. The measurement gave 0.00% with the vendored `RoomEnvironment.js` in one run, and 0.45% with the r187 add-on in three runs. If the counts differ, its note reads `random calls differ (<reference> / <port>), guard off for this pair`. The measurement saw 4868 / 4792 calls.
- `temple-night` prints `match`. Task 3 records its number. The measurement gave 0.20% with the three drift fixes. Its random calls were 10,092 / 10,108, and the constant random value 0.37 means that the tool does not check them.
- The older pairs print what the stage 3e results recorded. These are the verdicts of the 134 older pairs after the reruns of plan 3e:
  - 124 `match`.
  - 1 `known`: `wireframe-forms`.
  - 2 `review`: `orbital-sphere` at 5.52%, and `engraved-certificate`.
  - 2 `fail`: `sketchbook` (font guard) and `matrix-field` (a flaky seed guard).
  - 5 unverified: `japanese-tower`, `landscape`, `complete-shelf-landing-page`, `sylva-hero` and `sylva-living-world`.

If a pair fails, prints `review`, or times out, run it 2 more times alone with `node tests/parity/run.mjs <name>`. Record every run. If `bookshelf` or `temple-night` fails, read its three report images. Write what the difference looks like and whether a person can see it. The spec target for Three.js scenes is no visible difference, not zero pixels. Check these causes first:
- A capture error with `Timeout 600000ms exceeded`. The machine was too loaded. Run `uptime`, wait for a lower load, and run the pair again.
- For `bookshelf`: a capture error at the `waitFor` step means that one side never reached `data-state="ready"`. Read the page errors in the note. The pair waits for `[data-state="ready"]` before the step (Task 1).
- For `temple-night`: the pair has no `waitFor`. The scene sets `ready` in its first frame callback, and the frame clock holds that callback until the step.
- The color. Check the color space, the light intensities and the point-light falloff, as the notes of Task 3 say.

Do not change the tool, a tolerance, a guard or a pair. If a pair never takes a screenshot, record it as "unverified (timeout)", and never as a pass.

- [ ] **Step 13: Write the results**

Create `docs/superpowers/specs/2026-12-18-stage-3f-results.md`, with the sections of `docs/superpowers/specs/2026-12-18-stage-3e-results.md`. Fill them with measured values. Do not write a claim without a number or a file that shows it. Name the run and the commit behind each number. Write in plain English, with short sentences and no semicolons.

- A first paragraph: the branch and the commit of the full parity run. Say that this task adds only tests and this file, removes the `three165` alias and deletes the 3 unused add-ons. It changes no component and no scene. If the controller rewrites the commit trailers, say that the hashes will change.
- Summary: the number of pairs in the full set (136), and the number that this plan added (2). A table of verdicts for all pairs and for the pairs of this plan: match, known, review, fail, and unverified (timeout). The load average. How many commands the run took: 5 batches and 2 single pairs. Name any command that ran again, and the time that each of the two single pairs took.
- Other checks: the output of each command of Steps 1 to 11. Give the test counts before and after this task, the check result and the `publint` result. Give the outputs of Step 2, the deleted files of Step 3 and the diff counts of Step 4. Give the three page counts, the `file:///` count, the size and file count of `dist/scenes`, and the two lines of the root entry check.
- Pairs of this plan: one row for each of `bookshelf` and `temple-night`. The columns are pair, verdict, foreground ratio, frame ratio, random calls on each side, and note. Say for each pair why its random value is `"seeded"` or 0.37:
  - `bookshelf` is seeded with `randomGuard: false`. The module makes no `Math.random` call, so the counts differ only because of three.js ids.
  - `temple-night` uses 0.37, because r187 makes 16 more random calls during the build, and a seeded pair fails the guard.
  - Also say whether the component has a CSS animation or transition. Read the copied rules in each `.svelte` file. `community.css` lines 162 to 236 hold the React rules.
- Wait fields: the `timeout` and `waitFor` of each new pair, and the time of each run. Say that the `temple-night` pair has no `waitFor`, and why.
- Scene decisions. These come from the notes of Tasks 2 and 3:
  - D1: each scene keeps its own renderer and frame loop on a plain `<canvas>`, without Threlte. Say that this deviates from the spec section "Threlte scenes".
  - D2: the changed-line count of each renderer, from the `git diff -M --stat` steps of Tasks 2 and 3.
  - D3: the declaration files, and the `ls` output of Step 10.
  - D4: the bookshelf version changes. Give the number with the vendored `RoomEnvironment.js` and the number that the measurement gave with the r187 add-on (0.45%).
  - D5: the temple night version changes, the number of `legacyColor`, `legacyLightIntensity` and falloff sites, and the chained `onBeforeCompile` hook of the maple leaves.
- Controller rulings: each ruling from the ledger of this plan, with the condition that makes it wrong. If the ledger does not exist, ask the controller for the rulings.
- Regressions: each older pair whose verdict changed since the stage 3e results. For each, give both numbers and a reading.
- Decisions: for each decision of this plan, the test or the measurement that shows its effect. If parity does not show a decision, name the unit test. Cover the alias with the output of Steps 2 and 4. Cover the exports with the two lines of the root entry check and the test `exports exactly those 10 components as values`.
- Differences from React: each difference that a task accepted in its notes, with the test that covers each. These include the known React behaviors of decision D6 that the port keeps on purpose:
  - Temple night reads the query keys `q`, `post`, `shadow`, `dpr`, `adapt` and `nogl`.
  - The temple night canvas never resizes after mount.
  - Temple night has no `webglcontextlost` listener.
  - The bookshelf finds `.detail-controls .microcopy` through `document`.
  - The bookshelf leaves its 7 marker buttons after dispose.
  - The `is-ready` class: React replaced the classes that the module added on each render, and Svelte keeps them.
- Bundle: the size and file count of `dist/scenes`. The largest moved modules, from `find src/lib/scenes -type f ! -name '*.test.ts' -exec wc -c {} + | sort -n | tail -4`. `bookshelfRenderer.js` is about 843 KB, because of its data URIs. Give the bytes that each new component reaches in `dist`, with the method of the stage 3e bundle section.
- Open items, each with the condition that brings it back. Include the stage 3e open items that are still open. Remove the item about `three165`, and give the Step 4 output as the reason. Add these items:
  - `legacy/vite.config.js` and `legacy/vite.lib.config.js` still name `three165`. If the port deletes `legacy/`, these lines go with it.
  - The two React wrappers `BookshelfScene.tsx` and `TempleNightScene.tsx` stay in `legacy/`, because `legacy/src/data/shaders.tsx` imports them. If the port deletes `legacy/`, they go with it.

- [ ] **Step 14: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Add the server render and export tests for the bookshelf and temple night, remove three165, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: `git status --short` lists these, and the untracked local folders:
- `M  package-lock.json` and `M  package.json`
- `M  src/lib/components/three.ssr.test.ts`
- `D` for the 3 add-ons in `legacy/src/shaders/bookshelf/three165/`
- `A  docs/superpowers/specs/2026-12-18-stage-3f-results.md`

Stop here. Report the results file to the owner.
