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

// Hide the FPS meter and tool buttons on top of the reference preview,
// and give both apps the same black backdrop behind transparent components.
// The preview frame (rounded corners, ::after border) is removed too, so that a blank render
// gives a uniform image and the blank-image guard can fire.
// Opacity keeps the Restart button clickable. Visibility hidden does not.
// The tool buttons take pointer events only on hover, so turn them on here.
const REFERENCE_CSS = `
.shader-preview { background: #000 !important; border-radius: 0 !important; }
.shader-preview > :not(:first-child) { opacity: 0 !important; transition: none !important; }
.shader-preview .tools { pointer-events: auto !important; }
.shader-preview::after { display: none !important; }`;

const stopServers = await startServers();
const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});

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

async function captureReference(pair) {
	const { context, page, errors } = await openPage(REFERENCE_URL + pair.reference, pair);
	await page.addStyleTag({ content: REFERENCE_CSS });
	await page.locator(`.shader-preview ${pair.selector}`).first().waitFor({ state: 'visible' });
	await settle(page, pair.settle);
	// Mount the component again after the reseed, so that shell code does not shift the sequence.
	await watchMounts(page, pair.selector);
	await page.evaluate(() => window.__parity.reseed());
	await page.locator('.shader-preview button[aria-label="Restart animation"]').click();
	const result = await stepAndShoot(page, `.shader-preview ${pair.selector}`, pair);
	await context.close();
	return { ...result, errors };
}

async function capturePort(pair, size) {
	// The port root can differ from the React root. A Neuform effect has a <div> around its iframe.
	const selector = pair.portSelector ?? pair.selector;
	const url = new URL(PORT_URL + pair.port);
	// Pass the exact React box size. The React preview is 16:9, so its height is often fractional,
	// for example 619.875. A rounded height gives the canvas one more pixel row. A shader that
	// draws a grid from gl_FragCoord then shifts the whole grid by one pixel.
	url.searchParams.set('w', String(size.width));
	url.searchParams.set('h', String(size.height));
	url.searchParams.set('parity', '1');
	// The React detail page renders its preview with the catalog control defaults.
	if (pair.props) url.searchParams.set('props', JSON.stringify(pair.props));
	const { context, page, errors } = await openPage(url.href, pair);
	await page.locator('.dev-stage').waitFor({ state: 'attached' });
	await settle(page, pair.settle);
	// The reference iframe loads twice: first at page load, then after the Restart click, when the
	// CDN scripts are cached. The number of Tailwind CDN rebuilds inside an iframe depends on that,
	// and each rebuild takes random calls. So load the port iframe a first time, then reload the page.
	if (pair.selector === 'iframe') {
		await page.evaluate(() => window.dispatchEvent(new Event('parity:mount')));
		await page.locator(selector).first().waitFor({ state: 'visible' });
		await settle(page, pair.settle);
		await page.reload({ waitUntil: 'load' });
		await page.locator('.dev-stage').waitFor({ state: 'attached' });
		await settle(page, pair.settle);
	}
	await watchMounts(page, selector);
	await page.evaluate(() => {
		window.__parity.reseed();
		window.dispatchEvent(new Event('parity:mount'));
	});
	const result = await stepAndShoot(page, selector, pair);
	await context.close();
	return { ...result, errors };
}

function escapeHtml(text) {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function comparePair(pair) {
	const reference = await captureReference(pair);
	const port = await capturePort(pair, reference.box);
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

// Remove the last report first, so that a run that stops early leaves no old results behind.
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const results = [];
try {
	for (const pair of runPairs) {
		let result;
		try {
			result = await comparePair(pair);
		} catch (error) {
			// A capture that throws is a failed pair, not a missing row.
			const message = String(error?.message ?? error).split('\n')[0];
			result = {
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
		results.push(result);
		console.log(`${result.verdict.padEnd(6)} ${result.name} ${formatRatios(result)} ${result.note}`);
	}
} finally {
	await browser.close();
	stopServers();
	await writeFile(join(outDir, 'index.html'), renderReport(results));
	await writeFile(join(outDir, 'results.json'), JSON.stringify(results, null, 2));
}
process.exitCode = results.length === runPairs.length && results.every((result) => result.verdict !== 'fail') ? 0 : 1;
