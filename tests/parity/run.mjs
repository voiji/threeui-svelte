import { chromium } from '@playwright/test';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classify, seedGuard } from './classify.mjs';
import { compareImages, isBlank } from './images.mjs';
import { pairOptions, readySelector } from './options.mjs';
import { GPU_ARGS } from './renderer.mjs';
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
const unknown = selected.filter((name) => !pairs.some((pair) => pair.name === name));
if (unknown.length) throw new Error(`No pair has the name ${unknown.join(', ')}`);
if (!Number.isInteger(JOBS) || JOBS < 1) throw new Error('PARITY_JOBS must be a positive integer');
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

// Remove the last report first, so that a run that stops early leaves no old results behind.
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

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

/** Opens a new context for one side. The caller closes it. */
async function openPage(context, url, pair) {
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
	return { page, errors };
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
	// Read the watch after the frames, so that a mount that an action causes is counted.
	const watch = await page.evaluate(() => window.__parityWatch);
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
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	try {
		return await captureIn(context, origin + path, selector, pair);
	} finally {
		await context.close();
	}
}

async function captureIn(context, url, selector, pair) {
	const { page, errors } = await openPage(context, url, pair);
	await page.addStyleTag({ content: PREVIEW_CSS });
	const root = `.shader-preview ${selector}`;
	await page.locator(root).first().waitFor({ state: 'visible' });
	await settle(page, pair.settle);
	// Mount the component again after the reseed, so that shell code does not shift the sequence.
	await watchMounts(page, selector);
	await page.evaluate(() => window.__parity.reseed());
	await page.locator('.shader-preview button[aria-label="Restart animation"]').click();
	const result = await stepAndShoot(page, root, pair);
	return { ...result, errors };
}

function escapeHtml(text) {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function comparePair(pair) {
	// Each side has its own browser context and its own frozen clock, so they can run together.
	// The port root can differ from the React root. A Neuform effect has a <div> around its iframe.
	// Wait for both sides, so that no capture of this pair still runs when the next pair starts.
	const sides = await Promise.allSettled([
		capture(REFERENCE_URL, pair.reference, pair.selector, pair),
		capture(PORT_URL, pair.port, pair.portSelector ?? pair.selector, pair)
	]);
	const failed = sides.find((side) => side.status === 'rejected');
	if (failed) throw failed.reason;
	const [reference, port] = sides.map((side) => side.value);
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

// One slot for each pair, so that the report keeps the order of the pair list.
const results = new Array(runPairs.length);
const passedOnSecondTry = [];
try {
	// Each worker takes the next pair from the shared list. Every pair has its own browser contexts.
	const queue = [...runPairs.entries()];
	const work = async () => {
		for (let next = queue.shift(); next; next = queue.shift()) {
			const [index, pair] = next;
			results[index] = await runPair(pair);
			log(results[index]);
		}
	};
	await Promise.all(Array.from({ length: JOBS }, work));
	// Some pages make a different number of random calls from run to run, on the React side too. So a
	// failed pair runs once more, alone. The report shows the second result and names the first.
	for (const [index, first] of results.entries()) {
		if (first.verdict !== 'fail') continue;
		const second = await runPair(runPairs[index]);
		if (second.verdict !== 'fail') passedOnSecondTry.push(second.name);
		second.note = [second.note, `second try, the first gave: ${first.note || formatRatios(first)}`].filter(Boolean).join('; ');
		results[index] = second;
		log(second);
	}
} finally {
	await browser.close();
	stopServers();
	// A run that stops early has empty slots. filter() leaves them out.
	const done = results.filter(Boolean);
	await writeFile(join(outDir, 'index.html'), renderReport(done));
	await writeFile(join(outDir, 'results.json'), JSON.stringify(done, null, 2));
}
const done = results.filter(Boolean);
const counts = {};
for (const { verdict } of done) counts[verdict] = (counts[verdict] ?? 0) + 1;
console.log(Object.entries(counts).map(([verdict, count]) => `${count} ${verdict}`).join(', '));
if (passedOnSecondTry.length) console.log(`passed only on the second try: ${passedOnSecondTry.join(', ')}`);
process.exitCode = done.length === runPairs.length && done.every((result) => result.verdict !== 'fail') ? 0 : 1;
