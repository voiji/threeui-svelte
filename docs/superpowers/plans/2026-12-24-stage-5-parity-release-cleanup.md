# Stage 5: Parity Sweep, Release Preparation and Clean-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Compare the finished site with React, prepare the npm release, and delete the React code and the test pages.

**Architecture:** The parity tool opens the same detail page in both apps and presses the same Restart button, so the `/dev/` pages are not needed. A smoke script installs the packed package in a new SvelteKit app. A GitHub release starts the publish workflow. The deletion comes last, after the comparison has passed.

**Tech Stack:** Svelte 5.61, SvelteKit 3.5.3, Vitest 5, Playwright Chromium, GitHub Actions. No new package.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 4), Section 4. Open items: `docs/superpowers/specs/2026-12-23-stage-4c-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-5`.
- Do not publish to npm. Do not push. Do not push tags. Do not merge without the owner's explicit consent.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/` or `.impeccable/`. Use the `git add` command of each task.
- Do not start or stop a server on port 5173. Use `PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174`.
- Do not change the look or behavior of a component without a parity result that shows a fault.
- After a change in `src/lib`, run `npm run catalog:sources`.
- Text is plain and true. "Exact" needs a check that shows it.
- Chromium does not start in the command sandbox of macOS. Run the browser commands outside it.
- Keep the worktree `../threeui-svelte-react-reference` and the tag `react-reference`. The parity tool needs them.

## Decisions for the owner

1. **Parity uses the graphics chip.** Software rendering is the reason that five scenes timed out in every stage. On the chip they take seconds. Both sides use the same renderer. `PARITY_RENDERER=software` brings the old way back. Cost if wrong: one setting.
2. **Parity compares the real detail pages.** 43 visible variants had no pair, so the list grows from 136 to 179. Five more pairs move the pointer or a slider first. Total: 184.
3. **A failed pair runs a second time, alone.** The report names both results. Cost if wrong: a fault that shows only sometimes can pass, but the report still names it.
4. **Whole pages get pictures, not a verdict.** The pages differ on purpose ("Get Pro" is gone), so a person compares them.
5. **"Exact" stays where a test proves it.** 136 HTML, image and font files are the React files, byte for byte. Three entries cannot prove the word: Circle Buttons, Temple Night and Bookshelf. Their seven texts lose it.
6. **A GitHub release starts the publish workflow.** The tag must equal the version. Every check runs again before the publish.
7. **The owner publishes the first version by hand.** npm accepts a trusted publisher only for a package that exists. Proposal: publish `0.1.0-beta.0` by hand, connect the workflow, then release `0.1.0` with provenance.
8. **`legacy/`, `src/routes/dev/` and `assets/` are deleted.** `assets/` holds the preview picture and video of the React site, which nothing uses. All stay in the tag `react-reference` or in the Git history.
9. **The package stays at 42 MB (54 MB unpacked).** 48 MB of it are the static pages, which ten components need. A second package for them is possible later.
10. **Not in this plan:** deployment of the site, Safari and Firefox checks, the small review points of stage 4c, and the unused fields `sourceFiles` and `sourceCommit` in the catalog.

## What the dry run showed

The drafts below ran in a scratch copy on 2026-12-24, on a busy machine (load 8 to 42).

| Check | Result |
| --- | --- |
| All 184 pairs, 3 at a time | 8 minutes. 167 match, 2 review, 15 fail. |
| Pairs that never gave a picture before | `japanese-tower`, `landscape`, `complete-shelf-landing-page` and `sylva-hero` match at 0.00%. `sylva-living-world` has 0.00% and the blocked font. |
| Interaction pairs | All 5 match. |
| Tests and type check without `legacy/` and `/dev` | All tests pass, 0 errors. |

The 17 pairs that did not match in the full run:

| Pairs | Cause |
| --- | --- |
| `landscape`, `japanese-tower-vietnam`, `japanese-tower-thailand` | The React scene had not started when the picture was taken (56 random calls against 1.18 million). Alone, all three match at 0.00%. The conversion script now gives them a longer wait. |
| `fluid-field`, `expanse-field`, `induction-button`, `cloud-field`, `predictive-arc-override-grid` | 0.00% pixels. Only the number of random calls differs. |
| `performance-gauges-speedometer`, `performance-gauges-power` | Under 1% pixels, random calls 307 / 313. Both match alone, the second one in its second try. |
| `wireframe-forms`, and its variants `cylinders` and `sphere` | React loses its first controls message, so its speed is another one. This is measured for the first pair only. Task 2 measures it for the two variants. |
| `sketchbook`, `sylva-living-world` | 0.00% pixels. The browser blocks a font on the React side too. |
| `orbital-sphere` | 5.58%, scattered single pixels (5.52% with software rendering). |
| `bestsellers-book-showcase` | 3.21%, and 1.99% alone. Its cover videos play in real time. |

The second try and the longer wait came after the full run. The second try ran on 2 pairs, in a run of 7. The longer wait and the full run with both are not tested yet: Task 2 does that.

The smoke test passes on the package, in about 40 seconds. With a `three` import in a component of the root entry, it stops with `Could not resolve "three"`.

---

### Task 1: Move the parity tool to the site

**Files:**
- Create: `tests/parity/pages.mjs`
- Modify: `tests/parity/run.mjs`, `tests/parity/servers.mjs`, `tests/parity/pairs.json`, `package.json`
- Test: `tests/parity/pairs.test.mjs`

**Interfaces:**
- Produces: pair fields `reference`, `port` (both are paths of a detail page) and optional `actions`: `{ pointer: [x, y] }` or `{ control: label, key }`. Settings `PARITY_JOBS` (default 3) and `PARITY_RENDERER`.

- [ ] **Step 1: Write the failing test** `tests/parity/pairs.test.mjs`

```js
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VISIBLE_READY_SHADERS, READY_SHADERS } from '../../src/site/catalog/publicShaders.js';
import { resolveAppRoute } from '../../src/site/routes.js';

const pairs = JSON.parse(readFileSync('tests/parity/pairs.json', 'utf8'));

it('has a pair for each visible component state', () => {
	const covered = new Set(
		pairs.map((pair) => {
			const { shader, variantId } = resolveAppRoute({ pathname: pair.port, search: '' }, READY_SHADERS);
			return `${shader?.id}:${variantId ?? shader?.variants?.[0]?.id}`;
		})
	);
	const states = VISIBLE_READY_SHADERS.flatMap((shader) =>
		(shader.variants?.length ? shader.variants : [undefined]).map((variant) => `${shader.id}:${variant?.id}`)
	);
	expect(states.filter((state) => !covered.has(state))).toEqual([]);
});

it('uses each name once', () => {
	const names = pairs.map((pair) => pair.name);
	expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});
```

- [ ] **Step 2: Run it.** `npx vitest run --project jsdom tests/parity/pairs.test.mjs`. Expected: FAIL, because `/dev/` is not a detail page.
- [ ] **Step 3: Convert the pairs.** Save this as `convert-pairs.mjs` in the root, run `node convert-pairs.mjs`, expect `184 pairs`, and delete the script.

````js
// Runs once. Moves the parity pairs from the /dev/ pages to the site, adds a pair for each visible
// variant without one, and adds the interaction pairs.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const FILE = 'tests/parity/pairs.json';
const ACTIONS = {
	'predictive-arc': [{ pointer: [0.25, 0.3] }],
	'liquid-form': [{ pointer: [0.7, 0.35] }],
	crt: [{ control: 'Hue', key: 'End' }],
	'warp-field': [{ control: 'Speed', key: 'End' }],
	'circle-buttons': [{ control: 'Hue', key: 'End' }]
};
const SLOW_START = ['landscape', 'japanese-tower'];
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { READY_SHADERS, VISIBLE_READY_SHADERS } = await server.ssrLoadModule('/src/site/catalog/publicShaders.ts');
const { resolveAppRoute, shaderRoutePath } = await server.ssrLoadModule('/src/site/routes.ts');

const pairs = [];
const covered = new Set();
const firstOf = new Map();
for (const { port, props, ...pair } of JSON.parse(readFileSync(FILE, 'utf8'))) {
	const { shader, variantId, canonicalPath } = resolveAppRoute({ pathname: pair.reference, search: '' }, READY_SHADERS);
	const variant = shader.variants?.find((item) => item.id === variantId) ?? shader.variants?.[0];
	covered.add(`${shader.id}:${variant?.id}`);
	const { name, reference, ...rest } = pair;
	// On a busy machine these scenes start late. Without the wait, the picture shows an empty scene.
	if (SLOW_START.includes(shader.id)) rest.settle = 4000;
	pairs.push({ name, reference, port: canonicalPath, ...rest });
	if (!firstOf.has(shader.id)) firstOf.set(shader.id, rest);
}
for (const shader of VISIBLE_READY_SHADERS) {
	for (const variant of shader.variants ?? []) {
		if (covered.has(`${shader.id}:${variant.id}`)) continue;
		// The variants of wireframe-forms keep the known difference: React loses the same message there.
		const rest = firstOf.get(shader.id);
		const path = shaderRoutePath(shader, variant.id);
		pairs.push({ name: `${shader.id}-${variant.id}`, reference: path, port: path, ...rest });
	}
}
for (const [name, actions] of Object.entries(ACTIONS)) {
	pairs.push({ ...pairs.find((pair) => pair.name === name), name: `${name}-action`, actions });
}
writeFileSync(FILE, JSON.stringify(pairs, null, '\t') + '\n');
console.log(`${pairs.length} pairs`);
await server.close();
````

- [ ] **Step 4: Replace `tests/parity/servers.mjs`.** The new part stops the wait when a server exits.

````js
import { spawn } from 'node:child_process';
import { connect } from 'node:net';
import { resolve } from 'node:path';

// Another project can hold the default ports. Set PARITY_REFERENCE_PORT or PARITY_PORT to use others.
const REFERENCE_PORT = Number(process.env.PARITY_REFERENCE_PORT ?? 5174);
const SVELTE_PORT = Number(process.env.PARITY_PORT ?? 5173);
export const REFERENCE_URL = `http://localhost:${REFERENCE_PORT}`;
export const PORT_URL = `http://localhost:${SVELTE_PORT}`;
const REFERENCE_DIR =
	process.env.PARITY_REFERENCE_DIR ?? resolve(process.cwd(), '../threeui-svelte-react-reference');

async function reachable(url) {
	try {
		return (await fetch(url)).ok;
	} catch {
		return false;
	}
}

// True if anything accepts a TCP connection on the port, on IPv4 or IPv6.
function listening(port, host) {
	return new Promise((done) => {
		const socket = connect({ port, host });
		socket.once('connect', () => {
			socket.destroy();
			done(true);
		});
		socket.once('error', () => done(false));
	});
}

async function portInUse(port) {
	const results = await Promise.all([listening(port, '127.0.0.1'), listening(port, '::1')]);
	return results.some(Boolean);
}

async function start(name, url, port, cwd) {
	const child = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
		cwd,
		stdio: 'ignore'
	});
	// A server that stops at once, for example on a config error, never answers. Do not wait for it.
	let exited = false;
	child.once('exit', () => (exited = true));
	for (let attempt = 0; attempt < 60 && !exited; attempt += 1) {
		if (await reachable(url)) return child;
		await new Promise((done) => setTimeout(done, 500));
	}
	child.kill();
	throw new Error(`The ${name} server did not start at ${url}`);
}

/**
 * Starts both preview servers and returns a function that stops them.
 * A server that already runs on a port can serve an old or a dev build,
 * so a used port is an error, not a server to reuse.
 */
export async function startServers() {
	const used = [];
	for (const port of [REFERENCE_PORT, SVELTE_PORT]) {
		if (await portInUse(port)) used.push(port);
	}
	if (used.length) {
		throw new Error(
			`Port ${used.join(' and ')} is already in use. Stop the process on it ` +
				'(for example a running "npm run dev" or "vite preview") and run the parity tool again, ' +
				'or set PARITY_PORT and PARITY_REFERENCE_PORT to free ports.'
		);
	}
	const reference = await start('reference', REFERENCE_URL, REFERENCE_PORT, REFERENCE_DIR);
	let port;
	try {
		port = await start('port', PORT_URL, SVELTE_PORT, process.cwd());
	} catch (error) {
		reference.kill();
		throw error;
	}
	return () => [reference, port].forEach((child) => child.kill());
}
````

- [ ] **Step 5: Replace `tests/parity/run.mjs`.**

````js
import { chromium } from '@playwright/test';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classify, seedGuard } from './classify.mjs';
import { compareImages, isBlank } from './images.mjs';
import { pairOptions, readySelector } from './options.mjs';
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'report');
const viewport = { width: 1440, height: 900 };
const SETTLE_MS = 1000;
// How many pairs run at the same time. Use 1 to check a doubtful result again.
const JOBS = Number(process.env.PARITY_JOBS ?? 3);

// Real time passes here so that lazy chunks and iframe pages load. Frame time stays frozen.
// Then real frames render, so that pending ResizeObserver callbacks run before the next step.
async function settle(page, ms = SETTLE_MS) {
	await page.waitForTimeout(ms);
	await page.evaluate(() => window.__parity.render());
}

const pairs = JSON.parse(await readFile(join(here, 'pairs.json'), 'utf8'));
const clockScript = await readFile(join(here, 'frame-clock.js'), 'utf8');
const selected = process.argv.slice(2);
const runPairs = selected.length ? pairs.filter((pair) => selected.includes(pair.name)) : pairs;
// Check the wait fields of every selected pair before the servers start. A wrong value throws here.
for (const pair of runPairs) pairOptions(pair);

// Hide the FPS meter and tool buttons on top of the preview,
// and give both apps the same black backdrop behind transparent components.
// The preview frame (rounded corners, ::after border) is removed too, so that a blank render
// gives a uniform image and the blank-image guard can fire.
// Opacity keeps the Restart button clickable. Visibility hidden does not.
// The tool buttons take pointer events only on hover, so turn them on here.
const PREVIEW_CSS = `
.shader-preview { background: #000 !important; border-radius: 0 !important; }
.shader-preview > :not(:first-child) { opacity: 0 !important; transition: none !important; }
.shader-preview .tools { pointer-events: auto !important; }
.shader-preview::after { display: none !important; }`;

// Both sides use the same renderer. The graphics chip of a Mac draws the heavy scenes in under a second.
// Software rendering needs minutes for them. On a machine without Metal, set PARITY_RENDERER=software.
const GPU_ARGS =
	process.env.PARITY_RENDERER === 'software'
		? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
		: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];

const stopServers = await startServers();
const browser = await chromium.launch({
	args: GPU_ARGS
}).catch((error) => {
	// Without this, both servers keep running after a failed browser start.
	stopServers();
	throw error;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
	process.once(signal, () => {
		stopServers();
		process.exit(1);
	});
}

async function openPage(url, pair) {
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	// The pair timeout limits every Playwright call with a timeout: navigation, waits, clicks and screenshots.
	context.setDefaultTimeout(pairOptions(pair).timeout);
	await context.addInitScript({
		content: `window.__parityRandom = ${JSON.stringify(pair.random)};\n${clockScript}`
	});
	// The reference shell asks GitHub for a star count. Answer locally, so that a rate limit
	// does not put an error in every note. The count is not part of any captured component.
	await context.route('https://api.github.com/**', (route) =>
		route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
	);
	const page = await context.newPage();
	// Page errors go into the report note and fail the pair. The frame clock logs errors that a frame callback throws.
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text());
	});
	page.on('crash', () => errors.push('page crashed'));
	await page.goto(url, { waitUntil: 'load' });
	return { context, page, errors };
}

// Call this right before the reseed. It counts how often the component root is added,
// and records each size that a ResizeObserver reports for it. One mount is expected.
async function watchMounts(page, selector) {
	await page.evaluate((selector) => {
		const watch = { mounts: 0, sizes: [] };
		window.__parityWatch = watch;
		const sizes = new ResizeObserver((entries) => {
			for (const entry of entries) watch.sizes.push(`${entry.contentRect.width}x${entry.contentRect.height}`);
		});
		new MutationObserver((records) => {
			for (const record of records) {
				for (const node of record.addedNodes) {
					if (!(node instanceof Element)) continue;
					const roots = node.matches(selector) ? [node] : [...node.querySelectorAll(selector)];
					for (const root of roots) {
						watch.mounts += 1;
						sizes.observe(root);
					}
				}
			}
		}).observe(document.body, { childList: true, subtree: true });
	}, selector);
}

/**
 * Does the actions of a pair on one side, before the frames run. The same steps work in both apps:
 * `pointer` moves the mouse to a place in the component, as shares of its width and height.
 * `control` presses `key` in the slider or text field with that label.
 */
async function act(page, element, actions) {
	for (const action of actions) {
		if (action.pointer) {
			const box = await element.boundingBox();
			await page.mouse.move(box.x + box.width * action.pointer[0], box.y + box.height * action.pointer[1]);
		} else {
			await page.getByLabel(action.control, { exact: true }).press(action.key);
		}
	}
	// The apps update the props of the component after an event, so let that happen before the first frame.
	if (actions.length) await page.evaluate(() => window.__parity.render());
}

async function stepAndShoot(page, selector, pair) {
	const { waitFor } = pairOptions(pair);
	const element = page.locator(selector).first();
	await element.waitFor({ state: 'visible' });
	if (waitFor) {
		// The frame clock holds requestAnimationFrame until the step, so the state must not need a frame.
		await page.locator(readySelector(selector, waitFor)).first().waitFor({ state: 'visible' });
	}
	await settle(page, pair.settle);
	const subFrames = page.frames().filter((frame) => frame !== page.mainFrame());
	let randomCalls = await page.evaluate(() => window.__parity.randomCalls);
	// Some components draw in an iframe, so its calls count too. An iframe counts from its
	// own load, which comes after the mount, so no reseed is needed there.
	for (const frame of subFrames) {
		randomCalls += await frame.evaluate(() => window.__parity.randomCalls).catch(() => 0);
	}
	const watch = await page.evaluate(() => window.__parityWatch);
	await act(page, element, pair.actions ?? []);
	// The main page must have the clock. If it does not, this throws and the pair fails.
	await page.evaluate((count) => window.__parity.step(count), pair.frames);
	// A sub-frame without the clock, such as a cross-origin page, is skipped and counted.
	let skippedFrames = 0;
	for (const frame of subFrames) {
		await frame.evaluate((count) => window.__parity.step(count), pair.frames).catch(() => {
			skippedFrames += 1;
		});
	}
	return {
		box: await element.boundingBox(),
		png: await element.screenshot(),
		randomCalls,
		skippedFrames,
		mounts: watch.mounts,
		sizes: watch.sizes
	};
}

/**
 * Opens a detail page, mounts its preview again after the reseed, and takes the picture.
 * Both apps have the same preview box and the same Restart button, so both sides take the same steps.
 */
async function capture(origin, path, selector, pair) {
	const { context, page, errors } = await openPage(origin + path, pair);
	await page.addStyleTag({ content: PREVIEW_CSS });
	const root = `.shader-preview ${selector}`;
	await page.locator(root).first().waitFor({ state: 'visible' });
	await settle(page, pair.settle);
	// Mount the component again after the reseed, so that shell code does not shift the sequence.
	await watchMounts(page, selector);
	await page.evaluate(() => window.__parity.reseed());
	await page.locator('.shader-preview button[aria-label="Restart animation"]').click();
	const result = await stepAndShoot(page, root, pair);
	await context.close();
	return { ...result, errors };
}

function escapeHtml(text) {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function comparePair(pair) {
	// Each side has its own browser context and its own frozen clock, so they can run together.
	// The port root can differ from the React root. A Neuform effect has a <div> around its iframe.
	const [reference, port] = await Promise.all([
		capture(REFERENCE_URL, pair.reference, pair.selector, pair),
		capture(PORT_URL, pair.port, pair.portSelector ?? pair.selector, pair)
	]);
	const { frameRatio, foregroundRatio, diff, note: sizeNote } = compareImages(reference.png, port.png);
	const randomCalls = { reference: reference.randomCalls, port: port.randomCalls };
	const seed = seedGuard(pair, randomCalls);
	const blankNote = [
		isBlank(reference.png) ? 'reference image is blank' : '',
		isBlank(port.png) ? 'port image is blank' : ''
	]
		.filter(Boolean)
		.join('; ');
	const frameNote =
		reference.skippedFrames || port.skippedFrames
			? `sub-frames without clock: ${reference.skippedFrames} / ${port.skippedFrames}`
			: '';
	const mountNote =
		reference.mounts !== 1 || port.mounts !== 1
			? `mounts after reseed: ${reference.mounts} / ${port.mounts}`
			: '';
	const errorNote = [
		reference.errors.length ? `reference errors: ${reference.errors.join(' | ')}` : '',
		port.errors.length ? `port errors: ${port.errors.join(' | ')}` : ''
	]
		.filter(Boolean)
		.join('; ');
	const note = [sizeNote, seed.note, blankNote, frameNote, mountNote, errorNote].filter(Boolean).join('; ');
	// A seeded pair with an extra mount used a shifted random sequence, so its image proves nothing.
	// A page error can leave a part of the component undrawn, so it fails the pair too.
	const mountFail = pair.random === 'seeded' && Boolean(mountNote);
	const guardFail = Boolean(sizeNote || seed.fail || blankNote || mountFail || errorNote);
	const measured = guardFail ? 'fail' : classify(foregroundRatio, pair);
	// A known difference is a reviewed pixel difference that the owner accepted. It still shows
	// in the report. It never hides a failed guard: a size mismatch, a blank image, a page error, a seed or mount fault.
	const verdict = !guardFail && measured === 'fail' && pair.knownDifference ? 'known' : measured;
	await writeFile(join(outDir, `${pair.name}-reference.png`), reference.png);
	await writeFile(join(outDir, `${pair.name}-port.png`), port.png);
	if (diff) await writeFile(join(outDir, `${pair.name}-diff.png`), diff);
	const sizes = { reference: reference.sizes, port: port.sizes };
	return {
		name: pair.name,
		foregroundRatio,
		frameRatio,
		verdict,
		randomCalls,
		sizes,
		images: true,
		diff: Boolean(diff),
		note
	};
}

// The verdict uses the foreground ratio. The frame ratio is shown for comparison.
function formatRatios(result) {
	const percent = (ratio) => `${(ratio * 100).toFixed(2)}%`;
	return `foreground ${percent(result.foregroundRatio)} (frame ${percent(result.frameRatio)})`;
}

function renderReport(results) {
	const rows = results
		.map(
			(result) => `<tr>
  <td>${result.name}<br><strong>${result.verdict}</strong><br>${formatRatios(result)}<br>random calls: ${result.randomCalls.reference} / ${result.randomCalls.port}<br>${escapeHtml(result.note)}</td>
  <td>${result.images ? `<img src="${result.name}-reference.png">` : ''}</td>
  <td>${result.images ? `<img src="${result.name}-port.png">` : ''}</td>
  <td>${result.diff ? `<img src="${result.name}-diff.png">` : ''}</td>
</tr>`
		)
		.join('\n');
	return `<!doctype html><meta charset="utf-8"><title>Parity report</title>
<style>body{font:14px system-ui;margin:16px}img{max-width:420px;display:block}td{vertical-align:top;padding:6px}</style>
<table><tr><th>Pair</th><th>React reference</th><th>Svelte port</th><th>Difference</th></tr>
${rows}
</table>`;
}

/** Compares a pair. A capture that throws is a failed pair, not a missing row. */
async function runPair(pair) {
	try {
		return await comparePair(pair);
	} catch (error) {
		const message = String(error?.message ?? error).split('\n')[0];
		return {
			name: pair.name,
			foregroundRatio: 1,
			frameRatio: 1,
			verdict: 'fail',
			randomCalls: { reference: null, port: null },
			sizes: null,
			images: false,
			diff: false,
			note: `capture error: ${message}`
		};
	}
}

function log(result) {
	console.log(`${result.verdict.padEnd(6)} ${result.name} ${formatRatios(result)} ${result.note}`);
}

// Remove the last report first, so that a run that stops early leaves no old results behind.
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const results = [];
try {
	// Each worker takes the next pair from the shared list. Every pair has its own browser contexts.
	const queue = [...runPairs];
	const work = async () => {
		for (let pair = queue.shift(); pair; pair = queue.shift()) {
			const result = await runPair(pair);
			results.push(result);
			log(result);
		}
	};
	await Promise.all(Array.from({ length: JOBS }, work));
	// Some pages make a different number of random calls from run to run, on the React side too. So a
	// failed pair runs once more, alone. The report shows the second result and names the first.
	for (const [index, first] of results.entries()) {
		if (first.verdict !== 'fail') continue;
		const second = await runPair(runPairs.find((pair) => pair.name === first.name));
		second.note = [second.note, `second try, the first gave: ${first.note || formatRatios(first)}`].filter(Boolean).join('; ');
		results[index] = second;
		log(second);
	}
} finally {
	await browser.close();
	stopServers();
	await writeFile(join(outDir, 'index.html'), renderReport(results));
	await writeFile(join(outDir, 'results.json'), JSON.stringify(results, null, 2));
}
process.exitCode = results.length === runPairs.length && results.every((result) => result.verdict !== 'fail') ? 0 : 1;
````

- [ ] **Step 6: Create `tests/parity/pages.mjs`** and add `"parity:pages": "npm run build && node tests/parity/pages.mjs"` to the scripts of `package.json`.

````js
// Takes pictures of whole pages in both apps, side by side, for a person to compare.
// It gives no verdict: the pages differ on purpose, for example the "Get Pro" links are gone.
// Usage: node tests/parity/pages.mjs [path ...]. The report is tests/parity/report/pages/index.html.
import { chromium } from '@playwright/test';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const PATHS = ['/', '/backgrounds', '/browse/tag/webgl', '/installation', '/backgrounds/predictive-arc/data-pixel', '/three-js/bookshelf', '/buttons/rectangle-buttons', '/landing-pages/kage-landing-page'];
const SIZES = { desktop: { width: 1600, height: 900 }, mobile: { width: 390, height: 844 } };
const THEMES = ['dark', 'light'];
const SIDES = { react: REFERENCE_URL, svelte: PORT_URL };
const outDir = join(dirname(fileURLToPath(import.meta.url)), 'report/pages');

const paths = process.argv.length > 2 ? process.argv.slice(2) : PATHS;
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const stopServers = await startServers();
let browser;
let errors = 0;
const rows = [];
try {
	browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
	for (const path of paths) {
		for (const [size, viewport] of Object.entries(SIZES)) {
			for (const theme of THEMES) {
				const shots = await Promise.all(Object.entries(SIDES).map(([side, origin]) => shoot(side, origin, path, size, viewport, theme)));
				rows.push(`<tr><td>${path}<br>${size}, ${theme}</td>${shots.map((file) => `<td><img src="${file}"></td>`).join('')}</tr>`);
			}
		}
	}
} finally {
	await browser?.close();
	stopServers();
	await writeFile(join(outDir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Pages</title><style>img{width:700px}td{vertical-align:top}</style><table><tr><th>Page</th><th>React</th><th>Svelte</th></tr>${rows.join('\n')}</table>`);
}
console.log(`${rows.length} page states, ${errors} console errors on the Svelte side`);
process.exitCode = errors ? 1 : 0;

async function shoot(side, origin, path, size, viewport, theme) {
	const context = await browser.newContext({ viewport, colorScheme: theme });
	await context.addInitScript((value) => localStorage.setItem('threeui-theme', value), theme);
	await context.route('https://api.github.com/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
	const page = await context.newPage();
	page.on('console', (message) => {
		if (side !== 'svelte' || message.type() !== 'error') return;
		errors += 1;
		console.log(`error ${path}: ${message.text()}`);
	});
	await page.goto(origin + path, { waitUntil: 'load' });
	await page.waitForTimeout(1500);
	const file = `${path.replaceAll('/', '_')}-${size}-${theme}-${side}.png`;
	await page.screenshot({ path: join(outDir, file) });
	await context.close();
	return file;
}
````

- [ ] **Step 7: Check.** Run the test of Step 2 (expect PASS), then `npm run build`, then `PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/run.mjs condensation japanese-tower circle-buttons circle-buttons-action`. Expected: 4 `match`. The images `circle-buttons-port.png` and `circle-buttons-action-port.png` must differ, or the action did nothing. Make sure that ports 6173 and 6174 are free afterwards.
- [ ] **Step 8: Commit.**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Compare the site pages with React in the parity tool" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

### Task 2: Run the full comparison and fix faults

**Files:**
- Modify: only a file that a parity result shows to be wrong.

- [ ] **Step 1: Check the load.** Run `uptime`. If the first number is over 12, wait or use `PARITY_JOBS=1`.
- [ ] **Step 2: Run all pairs** in the background: `PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/run.mjs > "$TMPDIR/parity.log" 2>&1`.
- [ ] **Step 3: Judge each result that is not `match`.** Compare it with "What the dry run showed".
  - Pixels differ over the tolerance: open the three images. If the port is wrong, write a failing test where a unit test can show it, fix the port, and run the pair again with `PARITY_JOBS=1`.
  - Pixels are the same and only the random calls differ in both tries: record the pair with both numbers. Do not change the tool to hide it.
  - Accepted before: `wireframe-forms` (React loses its first controls message), `orbital-sphere` (scattered single pixels), and the blocked font of `sketchbook` and `sylva-living-world`, which React shows too.
- [ ] **Step 4: Measure the wireframe variants.** In both apps, read `window.__SF_CONTROLS` in the iframe of `/ui-elements/wireframe-forms/cylinders` and `/sphere`. Expected, as for the first variant: React has speed 1, and Svelte has the speed of the catalog. If not, treat the pair as a fault of the port.
- [ ] **Step 5: Take the page pictures.** `PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/pages.mjs`. Expected: `32 page states, 0 console errors on the Svelte side`. Read each pair of pictures. The stage 4b and 4c results list the accepted differences. Fix any other difference that is a fault.
- [ ] **Step 6: Commit** the fixes, if there are any.

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Fix the differences that the full comparison found" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

### Task 3: Prove the word "exact"

**Files:**
- Create: `scripts/generate-react-originals.mjs`, `src/site/catalog/reactOriginals.json`, `src/site/catalog/originals.test.ts`
- Modify: `src/site/catalog/data.ts`

- [ ] **Step 1: Create the script** and run `node scripts/generate-react-originals.mjs`. Expected: `136 files`. The one file that is left out is `static/spark-badge.html`, because the port fixed an error in it.

````js
// Writes src/site/catalog/reactOriginals.json: the SHA-256 of each HTML page, image and font that the
// port took from React, read from the Git tag react-reference. originals.test.ts compares the files with it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 28 });
const tree = (ref, ...paths) =>
	git('ls-tree', '-r', ref, ...paths).toString().trim().split('\n').map((line) => {
		const [meta, path] = line.split('\t');
		return { path, blob: meta.split(' ')[2] };
	});
const FILE = /\.(html|webp|png|jpe?g|svg|woff2)$/;
const originals = new Set(tree('react-reference', 'public', 'src').map((file) => file.blob));
const hashes = {};
for (const { path, blob } of tree('HEAD', 'static', 'src/lib')) {
	if (!FILE.test(path) || !originals.has(blob)) continue;
	hashes[path] = createHash('sha256').update(git('cat-file', 'blob', blob)).digest('hex');
}
writeFileSync('src/site/catalog/reactOriginals.json', JSON.stringify(hashes, null, '\t') + '\n');
console.log(`${Object.keys(hashes).length} files`);
````

- [ ] **Step 2: Write the test** `src/site/catalog/originals.test.ts`.

````ts
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import originals from './reactOriginals.json';
import { entrySources } from './sources.js';

const hashes: Record<string, string> = originals;
const CLAIM = /\bexact\b|byte-for-byte/i;

it('keeps each file that came from React without a change', () => {
	const changed = Object.keys(hashes).filter(
		(path) => createHash('sha256').update(readFileSync(path)).digest('hex') !== hashes[path]
	);
	expect(changed).toEqual([]);
});

it('says "exact" only where the page, image and font files of the entry are the React files', () => {
	const unproven = VISIBLE_READY_SHADERS.filter((shader) => {
		const texts = [shader.description, ...shader.contract.map((row) => row.value)];
		if (!texts.some((text) => CLAIM.test(text))) return false;
		const { files, assets } = entrySources(shader.id);
		const media = [...files, ...assets].map((file) => file.path).filter((path) => /\.(html|webp|png|jpe?g|svg|woff2)$/.test(path));
		return media.length === 0 || media.some((path) => !(path in hashes));
	});
	expect(unproven.map((shader) => shader.id)).toEqual([]);
});
````

- [ ] **Step 3: Run it.** `npx vitest run --project jsdom src/site/catalog/originals.test.ts`. Expected: the first test passes, and the second fails with `circle-buttons`, `temple-night` and `bookshelf`.
- [ ] **Step 4: Change these texts in `data.ts`.** Change only the named words.

| Entry | Old | New |
| --- | --- | --- |
| Circle Buttons | `using the exact Dark Glass` | `using the Dark Glass` |
| Circle Buttons, plus | `The Launch rectangle's exact amber gradient` | `The Launch rectangle's amber gradient` |
| Circle Buttons, liquid metal | `The exact liquid-metal WebGL field` | `The liquid-metal WebGL field` |
| Temple Night (two places) | `with the exact authored architecture` | `with the authored architecture` |
| Bookshelf | `The exact seven-volume Bookshelf collection` | `The seven-volume Bookshelf collection` |
| Bookshelf, contract | `2 exact owned atlases` | `2 owned atlases` |

- [ ] **Step 5: Run the test again**, then `npm test`. Expected: PASS.
- [ ] **Step 6: Commit.**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Prove the exact claims with a test and drop three that have no proof" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

### Task 4: Smoke test, release workflow and README

**Files:**
- Create: `scripts/smoke-package.mjs`, `.github/workflows/release.yml`
- Modify: `package.json`, `.github/workflows/ci.yml`, `README.md`, `THIRD_PARTY_NOTICES.md`

- [ ] **Step 1: Create `scripts/smoke-package.mjs`** and add `"smoke": "node scripts/smoke-package.mjs"` to the scripts of `package.json`.

````js
// Packs the package, installs it in a new SvelteKit app and builds that app, twice:
// first without three, then with three and @threlte/core. If a component of the root entry uses three,
// the first build stops, because the prerender runs the component. Run `npm run package` before it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { devDependencies, name } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const app = mkdtempSync(join(tmpdir(), 'threeui-smoke-'));
const run = (command, args, cwd = app) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString();
const pick = (...names) => Object.fromEntries(names.map((key) => [key, devDependencies[key]]));
const write = (path, text) => {
	mkdirSync(dirname(join(app, path)), { recursive: true });
	writeFileSync(join(app, path), text);
};

/** Builds the app with a page that renders the components, and checks the prerendered HTML. */
function build(entry, components) {
	write(
		'src/routes/+page.svelte',
		`<script lang="ts">\n\timport { ${components.join(', ')} } from '${entry}';\n</script>\n\n<h1>smoke</h1>\n` +
			components.map((item) => `<div style="position: relative; height: 400px"><${item} /></div>\n`).join('')
	);
	run('npx', ['vite', 'build']);
	const html = readFileSync(join(app, 'build/index.html'), 'utf8');
	if (!html.includes('<h1>smoke</h1>')) throw new Error(`${entry}: the page did not prerender`);
	console.log(`ok: ${entry} (${components.join(', ')})`);
}

try {
	const [{ filename }] = [JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', app], root))].flat();
	write(
		'package.json',
		JSON.stringify({
			name: 'smoke',
			private: true,
			type: 'module',
			dependencies: { [name]: `file:${filename}` },
			devDependencies: pick('svelte', 'vite', '@sveltejs/kit', '@sveltejs/adapter-static', '@sveltejs/vite-plugin-svelte', 'typescript')
		})
	);
	write('tsconfig.json', '{ "extends": "$app/tsconfig" }\n');
	write(
		'vite.config.ts',
		`import adapter from '@sveltejs/adapter-static';\nimport { sveltekit } from '@sveltejs/kit/vite';\n` +
			`export default { plugins: [sveltekit({ adapter: adapter() })] };\n`
	);
	write('src/app.html', '<!doctype html><html lang="en"><head>%sveltekit.head%</head><body>%sveltekit.body%</body></html>\n');
	write('src/routes/+layout.ts', 'export const prerender = true;\n');
	run('npm', ['install', '--no-audit', '--no-fund']);
	build(name, ['CondensationBackground', 'ParticleDrift', 'RectangleButtons']);
	run('npm', ['install', '--no-audit', '--no-fund', `three@${devDependencies.three}`, `@threlte/core@${devDependencies['@threlte/core']}`]);
	build(`${name}/three`, ['OrbitalSphereBackground', 'BookshelfScene']);
} finally {
	rmSync(app, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
````

- [ ] **Step 2: Run it.** `npm run package && npm run smoke`. It needs `registry.npmjs.org`. Expected: two lines that start with `ok:`.
- [ ] **Step 3: Show that it can fail.** At the top of the script in `dist/components/CondensationBackground.svelte`, add `import * as THREE from 'three'; console.log(new THREE.Color());` and run `npm run smoke`. Expected: it stops with `Could not resolve "three"`. A bare import in `dist/index.js` proves nothing, because bundlers drop it. Run `npm run package` to restore `dist`.
- [ ] **Step 4: Add the smoke test to `ci.yml`**, as the last step: `- run: npm run smoke`. Leave `BASE_PATH` and `SITE_ORIGIN` on the two steps before it.
- [ ] **Step 5: Create `.github/workflows/release.yml`.**

````yaml
name: Release

# Publishing a GitHub release publishes the package to npm. npm accepts this workflow only after the
# owner adds it as the trusted publisher of the package, which needs a first version on npm (README).
on:
  release:
    types: [published]

permissions:
  contents: read

concurrency:
  group: release
  cancel-in-progress: false

jobs:
  publish:
    runs-on: ubuntu-latest
    environment: npm
    permissions:
      contents: read
      # npm uses this token in place of a password, and signs the provenance with it.
      id-token: write
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          registry-url: https://registry.npmjs.org
          package-manager-cache: false
      - name: The release tag must be the version in package.json
        env:
          TAG: ${{ github.event.release.tag_name }}
        run: test "$TAG" = "v$(node -p "require('./package.json').version")"
      - run: npm ci
      - run: npm run check
      - run: npm test
      - run: npm run package
      - run: npm run smoke
      - run: npm publish --access public --provenance
````

- [ ] **Step 6: Replace `README.md`.**

````markdown
# threeui-svelte

Shaders, Three.js scenes and interactive pages as Svelte 5 components. The package has 103 components, and the site in this repository shows each one with live controls and its source code.

This project is an independent port of [ThreeUI Community](https://github.com/MengTo/threeui) by Meng To, from React to Svelte. It is not affiliated with ThreeUI.

## Install

```bash
npm install @voiji/threeui-svelte
```

Your app needs Svelte 5.61 or later and Vite, as every SvelteKit app has.

```svelte
<script lang="ts">
	import { CondensationBackground } from '@voiji/threeui-svelte';
</script>

<div style="position: relative; height: 480px">
	<CondensationBackground speed={1} />
</div>
```

Most components fill their parent element. Give the parent a height and `position: relative`.

To load only one component, import its file:

```ts
import CondensationBackground from '@voiji/threeui-svelte/components/CondensationBackground.svelte';
```

### Three.js components

Ten components need Three.js. Install the two extra packages, and import from `/three`:

```bash
npm install three @threlte/core
```

```ts
import { BookshelfScene } from '@voiji/threeui-svelte/three';
```

These are `AnimatedTopDock`, `BookshelfScene`, `DotMatrixBackground`, `EmeraldHorizonBackground`, `Gallery`, `OrbitalSphereBackground`, `SkeuomorphicToggleCollection`, `StructureFlowCollection`, `TempleNightScene` and `WarpFieldBackground`. The other components work without both packages.

### Components with static files

Ten components load a page or images from the `static` folder of your app. Copy the files of the component that you use. For example, for `SparkBadge`:

```bash
mkdir -p static/
cp -R node_modules/@voiji/threeui-svelte/static/spark-badge.html static/
```

If the files are at another address, set the `sourceUrl` prop. For `Sketchbook`, set `assetBaseUrl`. The page of each component on the site shows its commands.

Some of these pages load libraries, fonts or images from other servers, so they need a network connection.

## Work on this repository

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run check` | Checks the types. |
| `npm test` | Runs the unit and server-render tests. |
| `npm run build` | Builds the site into `build/` and the package into `dist/`. |
| `npm run test:build` | Checks the built site. |
| `npm run smoke` | Installs the built package in a new SvelteKit app and builds it. |
| `npm run catalog:sources` | Updates the source lists of the Code tab. Run it after a change in `src/lib`. |
| `npm run parity` | Compares each component with the React version. It needs the setup below. |

To deploy the site, set `SITE_ORIGIN` to its address and `BASE_PATH` to its folder, if it has one. Without `SITE_ORIGIN`, the links for search engines point at `http://localhost:4173`.

### Compare with React

The Git tag `react-reference` holds the React version. Build it once in a folder next to this one:

```bash
git worktree add ../threeui-svelte-react-reference react-reference
cd ../threeui-svelte-react-reference
npm install
npx vite build
```

In that build, `spark-badge.html` stops with an error. Copy `static/spark-badge.html` of this repository over `dist/spark-badge.html` to compare it.

`npm run parity` opens each component in both versions, stops the clock, and compares the pictures. The report is `tests/parity/report/index.html`. Add names to compare only some, for example `npm run parity -- crt gallery`.

### Release

1. Change the version in `package.json` and `package-lock.json` with `npm version <version> --no-git-tag-version`, and commit it.
2. Publish a GitHub release with the tag `v<version>`. The workflow `release.yml` tests the package and publishes it with provenance.

npm accepts the workflow only for a package that exists. So publish the first version by hand, and then add `release.yml` as the trusted publisher in the settings of the package on npmjs.com.

## License

MIT. See `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md` and `THIRD_PARTY_NOTICES.md`. The thumbnails and videos of the catalog load from `https://threeui.com` and are not part of this repository.
````

- [ ] **Step 7: Correct `THIRD_PARTY_NOTICES.md`.** Replace the line `- React and React DOM — MIT License` with `- Svelte and SvelteKit — MIT License` and `- Threlte — MIT License`. Replace "The Community source index" with "The source lists of the Code tab".
- [ ] **Step 8: Check** the numbers in the README against `src/lib/index.ts`, `src/lib/three.ts` and `STATIC_PAGES`: 103, 10 and 10. Run `npm test`.
- [ ] **Step 9: Commit.**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the install smoke test, the release workflow and the README" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

### Task 5: Delete the React code and the test pages

Start only after Task 2 has passed.

**Files:**
- Delete: `legacy/`, `src/routes/dev/`, `assets/`
- Modify: `src/app.d.ts`, `ASSET-LICENSES.md`, `.gitignore`, the comments that name `legacy/`

- [ ] **Step 1: Look at what goes.** `git ls-files legacy src/routes/dev assets | wc -l`, and `git status --short --ignored legacy src/routes/dev assets`. If a file there is not tracked, stop and ask the owner.
- [ ] **Step 2: Delete.** `git rm -rq legacy src/routes/dev assets`
- [ ] **Step 3: Correct the mentions.** In the comments of `src/`, replace `legacy/src/` with `react-reference:src/`, so that `git show` finds the file. In `src/app.d.ts`, write "The error page has neither." In `ASSET-LICENSES.md`, delete the paragraph about `assets/preview.jpg`. In `.gitignore`, delete `lib-dist`. Then run `npm run catalog:sources`, because comments in `src/lib` changed.
- [ ] **Step 4: Search.** `git grep -n -E "legacy/|routes/dev|assets/preview" -- . ':!docs'`. Expected: no line.
- [ ] **Step 5: Check.** Run `npm test` and `npm run check` at the same time, then the build and `npm run test:build` with `BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test`, then `npm run smoke`. All must pass. `find build -path '*dev*' -name '*.html'` must print nothing.
- [ ] **Step 6: Run six pairs again** with a build without a base path: `condensation spark-badge crt gallery bookshelf brand-orbs-css`. Expected: 6 `match`.
- [ ] **Step 7: Commit.**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Delete the React code and the test pages" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```

### Task 6: Record the results

- [ ] **Step 1:** Write `docs/superpowers/specs/2026-12-24-stage-5-results.md`: the checks with their numbers, each pair that is not `match`, the accepted page differences, and the open items. List the steps that only the owner can do: push, make the repository public, publish the first version, connect the trusted publisher, and choose a host with `SITE_ORIGIN`.
- [ ] **Step 2:** In the spec, add revision 5: parity on site routes and on the graphics chip, and `legacy/` deleted.
- [ ] **Step 3:** Ask `pr-review-toolkit:code-reviewer` for a review of the whole branch. Fix the faults and run the checks of Task 5, Step 5 again.
- [ ] **Step 4: Commit**, then ask the owner for consent to merge.

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Record the stage 5 results" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```
