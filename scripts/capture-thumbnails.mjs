// Photographs the live preview of each catalog page and writes static/thumbnails/<name>.jpg.
// The thumbnails of threeui.com are not under the MIT license, so the site shows its own.
// Usage: npx vite build && node scripts/capture-thumbnails.mjs [--wait=<ms>] [name ...]
// Without a name it takes every thumbnail. CAPTURE_PORT sets the port, 6178 by default.
import { spawn } from 'node:child_process';
import { globSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const wait = Number(args.find((arg) => arg.startsWith('--wait='))?.slice(7) ?? 6000);
const names = new Set(args.filter((arg) => !arg.startsWith('--')));
const port = process.env.CAPTURE_PORT ?? '6178';
const origin = `http://localhost:${port}`;
const TABS = 3;

// Small components get a closer camera: the picture shows the middle of the preview, this many
// times larger. 1280 and 720 divide by each number, so every picture has the same size.
const ZOOM = [
	[/^brand-orbs/, 8],
	[/^(circle-buttons|liquid-metal-button-circle|liquid-metal-play-button)/, 5],
	[/^(rectangle-buttons|lumen-cta|liquid-metal-button)|-(button|cta)$|^star-portal$/, 4],
	[/^(skeuomorphic-toggle|wireframe-forms|diagnostics-panel)/, 2.5],
	[/^(audio-wordmark|animated-top-dock)$/, 2]
];
const zoomOf = (name) => ZOOM.find(([pattern]) => pattern.test(name))?.[1] ?? 1;
// The entrance of these pages takes longer.
const SLOW = { 'complete-shelf-landing-page': 14_000, 'particle-network': 12_000, 'threeui-intro': 8000, 'article-headings': 8000 };

// A prerendered detail page holds the thumbnail of its entry until the component loads. The link
// preview of a collection can name one more picture, and its page shows the first variant.
const pages = new Map();
for (const file of globSync('build/**/*.html').sort()) {
	const html = readFileSync(file, 'utf8');
	const shown = html.match(/class="preview-thumbnail[^>]*?\/thumbnails\/([^"?]+)\.jpg/)?.[1];
	if (!shown) continue;
	const linked = html.match(/property="og:image" content="[^"]*\/thumbnails\/([^"?]+)\.jpg/)?.[1];
	for (const name of [shown, linked]) {
		if (name && !pages.has(name)) pages.set(name, `/${file.slice('build/'.length, -'.html'.length)}`);
	}
}
const missing = [...names].filter((name) => !pages.has(name));
if (missing.length) throw new Error(`No page has the thumbnail ${missing.join(', ')}`);
const jobs = [...pages].filter(([name]) => !names.size || names.has(name));

// The preview fills the window, without its rounded corners, buttons and frame counter.
const css = `
	.preview.shader-preview { position: fixed !important; inset: 0 !important; z-index: 99999 !important; width: 1280px !important;
		height: 720px !important; max-width: none !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; }
	.preview.shader-preview::after, .preview .tools, .preview-fps-meter { display: none !important; }
	html, body { overflow: hidden !important; }`;

const host = spawn(process.execPath, ['scripts/static-host.mjs', 'build', port], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ready, fail) => {
	host.stdout.once('data', ready);
	host.once('exit', () => fail(new Error(`The static host stopped. Is port ${port} in use?`)));
});
mkdirSync('static/thumbnails', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=metal'] });
const failed = [];

async function capture([name, path]) {
	const zoom = zoomOf(name);
	const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: zoom });
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	try {
		// The size must be there before the component starts, because some scenes read it only once.
		await page.addInitScript((text) => {
			const sheet = new CSSStyleSheet();
			sheet.replaceSync(text);
			document.adoptedStyleSheets = [sheet];
		}, css);
		await page.goto(origin + path);
		await page.locator('img.preview-thumbnail').waitFor({ state: 'detached', timeout: 20_000 });
		await page.waitForTimeout(Math.max(wait, SLOW[name] ?? 0));
		if (await page.locator('.preview-loading').count()) errors.push('the preview did not load');
		const [width, height] = [1280 / zoom, 720 / zoom];
		const clip = { x: (1280 - width) / 2, y: name === 'animated-top-dock' ? 0 : (720 - height) / 2, width, height };
		await page.screenshot({ path: `static/thumbnails/${name}.jpg`, type: 'jpeg', quality: 80, clip });
	} catch (error) {
		errors.push(error.message);
	}
	await page.close();
	if (errors.length) failed.push(`${name} (${path}): ${errors[0]}`);
	else console.log(name);
}

try {
	const queue = [...jobs];
	await Promise.all(
		Array.from({ length: TABS }, async () => {
			for (let job = queue.shift(); job; job = queue.shift()) await capture(job);
		})
	);
} finally {
	await browser.close();
	host.kill();
}
console.log(`${jobs.length - failed.length} of ${jobs.length} thumbnails taken`);
if (failed.length) {
	console.error(failed.join('\n'));
	process.exitCode = 1;
}
