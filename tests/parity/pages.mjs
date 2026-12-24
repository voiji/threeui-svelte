// Takes pictures of whole pages in both apps, side by side, for a person to compare.
// It gives no verdict: the pages differ on purpose, for example the "Get Pro" links are gone.
// Usage: node tests/parity/pages.mjs [path ...]. The report is tests/parity/report-pages/index.html.
import { chromium } from '@playwright/test';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GPU_ARGS } from './renderer.mjs';
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const PATHS = ['/', '/backgrounds', '/browse/tag/webgl', '/installation', '/backgrounds/predictive-arc/data-pixel', '/three-js/bookshelf', '/buttons/rectangle-buttons', '/landing-pages/kage-landing-page'];
const SIZES = { desktop: { width: 1600, height: 900 }, mobile: { width: 390, height: 844 } };
const THEMES = ['dark', 'light'];
const SIDES = { react: REFERENCE_URL, svelte: PORT_URL };
const outDir = join(dirname(fileURLToPath(import.meta.url)), 'report-pages');

const paths = process.argv.length > 2 ? process.argv.slice(2) : PATHS;
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
const stopServers = await startServers();
let browser;
let errors = 0;
const rows = [];
try {
	browser = await chromium.launch({ args: GPU_ARGS });
	for (const path of paths) {
		for (const [size, viewport] of Object.entries(SIZES)) {
			for (const theme of THEMES) {
				const shots = await Promise.all(Object.entries(SIDES).map(([side, origin]) => shoot(side, origin, path, size, viewport, theme)));
				rows.push(`<tr><td>${path}<br>${size}, ${theme}</td>${shots.map((file) => `<td><img src="${file}"></td>`).join('')}</tr>`);
			}
		}
	}
} finally {
	try {
		await browser?.close();
	} finally {
		stopServers();
	}
	await writeFile(join(outDir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Pages</title><style>img{width:700px}td{vertical-align:top}</style><table><tr><th>Page</th><th>React</th><th>Svelte</th></tr>${rows.join('\n')}</table>`);
}
console.log(`${rows.length} page states, ${errors} errors on the Svelte side`);
process.exitCode = errors ? 1 : 0;

async function shoot(side, origin, path, size, viewport, theme) {
	const context = await browser.newContext({ viewport, colorScheme: theme });
	await context.addInitScript((value) => localStorage.setItem('threeui-theme', value), theme);
	await context.route('https://api.github.com/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
	const page = await context.newPage();
	// Only errors of the Svelte side count. The React side is the reference, not the thing under test.
	const count = (text) => {
		if (side !== 'svelte') return;
		errors += 1;
		console.log(`error ${path}: ${text}`);
	};
	page.on('console', (message) => {
		if (message.type() === 'error') count(message.text());
	});
	page.on('pageerror', (error) => count(error.message));
	page.on('crash', () => count('page crashed'));
	const response = await page.goto(origin + path, { waitUntil: 'load' });
	if (response && response.status() >= 400) count(`status ${response.status()}`);
	await page.waitForTimeout(1500);
	const file = `${path.replaceAll('/', '_')}-${size}-${theme}-${side}.png`;
	await page.screenshot({ path: join(outDir, file) });
	await context.close();
	return file;
}
