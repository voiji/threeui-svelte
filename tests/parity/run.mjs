import { chromium } from '@playwright/test';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { classify } from './classify.mjs';
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'report');
const viewport = { width: 1440, height: 900 };
const SETTLE_MS = 1000;

// Real time passes here so that lazy chunks and iframe pages load. Frame time stays frozen.
// Then real frames render, so that pending ResizeObserver callbacks run before the next step.
async function settle(page) {
	await page.waitForTimeout(SETTLE_MS);
	await page.evaluate(() => window.__parity.render());
}

const pairs = JSON.parse(await readFile(join(here, 'pairs.json'), 'utf8'));
const clockScript = await readFile(join(here, 'frame-clock.js'), 'utf8');
const selected = process.argv.slice(2);
const runPairs = selected.length ? pairs.filter((pair) => selected.includes(pair.name)) : pairs;

// Hide the FPS meter and tool buttons on top of the reference preview,
// and give both apps the same black backdrop behind transparent components.
// Opacity keeps the Restart button clickable. Visibility hidden does not.
// The tool buttons take pointer events only on hover, so turn them on here.
const REFERENCE_CSS = `
.shader-preview { background: #000 !important; }
.shader-preview > :not(:first-child) { opacity: 0 !important; transition: none !important; }
.shader-preview .tools { pointer-events: auto !important; }`;

const stopServers = await startServers();
const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});

async function openPage(url, random) {
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	await context.addInitScript({
		content: `window.__parityRandom = ${JSON.stringify(random)};\n${clockScript}`
	});
	// The reference shell asks GitHub for a star count. Answer locally, so that a rate limit
	// does not put an error in every note. The count is not part of any captured component.
	await context.route('https://api.github.com/**', (route) =>
		route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
	);
	const page = await context.newPage();
	// Page errors go into the report note. The frame clock logs errors that a frame callback throws.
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

async function stepAndShoot(page, selector, frames) {
	const element = page.locator(selector).first();
	await element.waitFor({ state: 'visible', timeout: 30_000 });
	await settle(page);
	const subFrames = page.frames().filter((frame) => frame !== page.mainFrame());
	let randomCalls = await page.evaluate(() => window.__parity.randomCalls);
	// Some components draw in an iframe, so its calls count too. An iframe counts from its
	// own load, which comes after the mount, so no reseed is needed there.
	for (const frame of subFrames) {
		randomCalls += await frame.evaluate(() => window.__parity.randomCalls).catch(() => 0);
	}
	const watch = await page.evaluate(() => window.__parityWatch);
	// The main page must have the clock. If it does not, this throws and the pair fails.
	await page.evaluate((count) => window.__parity.step(count), frames);
	// A sub-frame without the clock, such as a cross-origin page, is skipped and counted.
	let skippedFrames = 0;
	for (const frame of subFrames) {
		await frame.evaluate((count) => window.__parity.step(count), frames).catch(() => {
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
	const { context, page, errors } = await openPage(REFERENCE_URL + pair.reference, pair.random);
	await page.addStyleTag({ content: REFERENCE_CSS });
	await page.locator(`.shader-preview ${pair.selector}`).first().waitFor({ state: 'visible', timeout: 30_000 });
	await settle(page);
	// Mount the component again after the reseed, so that shell code does not shift the sequence.
	await watchMounts(page, pair.selector);
	await page.evaluate(() => window.__parity.reseed());
	await page.locator('.shader-preview button[aria-label="Restart animation"]').click();
	const result = await stepAndShoot(page, `.shader-preview ${pair.selector}`, pair.frames);
	await context.close();
	return { ...result, errors };
}

async function capturePort(pair, size) {
	const url = new URL(PORT_URL + pair.port);
	url.searchParams.set('w', String(Math.round(size.width)));
	url.searchParams.set('h', String(Math.round(size.height)));
	url.searchParams.set('parity', '1');
	const { context, page, errors } = await openPage(url.href, pair.random);
	await page.locator('.dev-stage').waitFor({ state: 'attached', timeout: 30_000 });
	await settle(page);
	await watchMounts(page, pair.selector);
	await page.evaluate(() => {
		window.__parity.reseed();
		window.dispatchEvent(new Event('parity:mount'));
	});
	const result = await stepAndShoot(page, pair.selector, pair.frames);
	await context.close();
	return { ...result, errors };
}

// A blank image compared with a blank image scores 0%. Treat it as a failed render.
function isBlank(png) {
	const { data } = PNG.sync.read(png);
	for (let i = 4; i < data.length; i += 4) {
		if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2] || data[i + 3] !== data[3]) return false;
	}
	return true;
}

function compare(referencePng, portPng) {
	const a = PNG.sync.read(referencePng);
	const b = PNG.sync.read(portPng);
	if (a.width !== b.width || a.height !== b.height) {
		return { ratio: 1, diff: null, note: `size ${a.width}x${a.height} vs ${b.width}x${b.height}` };
	}
	const diff = new PNG({ width: a.width, height: a.height });
	const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
	return { ratio: changed / (a.width * a.height), diff: PNG.sync.write(diff), note: '' };
}

function escapeHtml(text) {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function comparePair(pair) {
	const reference = await captureReference(pair);
	const port = await capturePort(pair, reference.box);
	const { ratio, diff, note: sizeNote } = compare(reference.png, port.png);
	const randomCalls = { reference: reference.randomCalls, port: port.randomCalls };
	const seedNote =
		pair.random === 'seeded' && randomCalls.reference !== randomCalls.port
			? 'random calls differ: result not valid'
			: '';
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
	const note = [sizeNote, seedNote, blankNote, frameNote, mountNote, errorNote].filter(Boolean).join('; ');
	const verdict = seedNote || blankNote ? 'fail' : classify(ratio, pair);
	await writeFile(join(outDir, `${pair.name}-reference.png`), reference.png);
	await writeFile(join(outDir, `${pair.name}-port.png`), port.png);
	if (diff) await writeFile(join(outDir, `${pair.name}-diff.png`), diff);
	const sizes = { reference: reference.sizes, port: port.sizes };
	return { name: pair.name, ratio, verdict, randomCalls, sizes, images: true, diff: Boolean(diff), note };
}

function renderReport(results) {
	const rows = results
		.map(
			(result) => `<tr>
  <td>${result.name}<br><strong>${result.verdict}</strong><br>${(result.ratio * 100).toFixed(2)}%<br>random calls: ${result.randomCalls.reference} / ${result.randomCalls.port}<br>${escapeHtml(result.note)}</td>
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
				ratio: 1,
				verdict: 'fail',
				randomCalls: { reference: null, port: null },
				sizes: null,
				images: false,
				diff: false,
				note: `capture error: ${message}`
			};
		}
		results.push(result);
		console.log(`${result.verdict.padEnd(6)} ${result.name} ${(result.ratio * 100).toFixed(2)}% ${result.note}`);
	}
} finally {
	await browser.close();
	stopServers();
	await writeFile(join(outDir, 'index.html'), renderReport(results));
	await writeFile(join(outDir, 'results.json'), JSON.stringify(results, null, 2));
}
process.exitCode = results.length === runPairs.length && results.every((result) => result.verdict !== 'fail') ? 0 : 1;
