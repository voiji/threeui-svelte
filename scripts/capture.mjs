// The shared part of capture-thumbnails.mjs and capture-previews.mjs: which page shows which entry,
// how close the camera is, and a browser on a static host of build/.
// CAPTURE_PORT sets the port, 6178 by default. CAPTURE_TABS sets how many pages run together, 3 by default.
import { spawn } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const port = process.env.CAPTURE_PORT ?? '6178';
const TABS = Number(process.env.CAPTURE_TABS ?? 3);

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
/** The part of the window that the picture shows. */
function clipOf(name) {
	const zoom = zoomOf(name);
	const [width, height] = [1280 / zoom, 720 / zoom];
	return { x: (1280 - width) / 2, y: name === 'animated-top-dock' ? 0 : (720 - height) / 2, width, height };
}

// A prerendered detail page holds the thumbnail of its entry until the component loads. The link
// preview of a collection can name one more picture, and its page shows the first variant.
const pages = new Map();
/** The names that only a link preview uses. No tile of the catalog shows them. */
export const linkedOnly = new Set();
for (const file of globSync('build/**/*.html').sort()) {
	const html = readFileSync(file, 'utf8');
	const shown = html.match(/class="preview-thumbnail[^>]*?\/thumbnails\/([^"?]+)\.jpg/)?.[1];
	if (!shown) continue;
	const linked = html.match(/property="og:image" content="[^"]*\/thumbnails\/([^"?]+)\.jpg/)?.[1];
	const path = `/${file.slice('build/'.length, -'.html'.length)}`;
	if (!pages.has(shown)) pages.set(shown, path);
	linkedOnly.delete(shown);
	if (linked && !pages.has(linked)) {
		pages.set(linked, path);
		linkedOnly.add(linked);
	}
}
// The preview fills the window, without its rounded corners, buttons and frame counter.
const css = `
	.preview.shader-preview { position: fixed !important; inset: 0 !important; z-index: 99999 !important; width: 1280px !important;
		height: 720px !important; max-width: none !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; }
	.preview.shader-preview::after, .preview .tools, .preview-fps-meter { display: none !important; }
	html, body { overflow: hidden !important; }`;

/**
 * Opens the page of each name and calls shoot(page, name, clip) when its component is there.
 * Without names it takes every page that `keep` accepts. It sets the exit code to 1 if a page fails.
 */
export async function captureAll({ names, keep = () => true, init = [], shoot }) {
	const missing = names.filter((name) => !pages.has(name));
	if (missing.length) throw new Error(`No page has the thumbnail ${missing.join(', ')}`);
	const jobs = (names.length ? names : [...pages.keys()].filter(keep)).map((name) => [name, pages.get(name)]);
	const host = spawn(process.execPath, ['scripts/static-host.mjs', 'build', port], { stdio: ['ignore', 'pipe', 'inherit'] });
	await new Promise((ready, fail) => {
		host.stdout.once('data', ready);
		host.once('exit', () => fail(new Error(`The static host stopped. Is port ${port} in use?`)));
	});
	const browser = await chromium.launch({ args: ['--use-angle=metal'] });
	const failed = [];

	async function capture([name, path]) {
		const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: zoomOf(name) });
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		try {
			for (const script of init) await page.addInitScript(script);
			// The size must be there before the component starts, because some scenes read it only once.
			await page.addInitScript((text) => {
				const sheet = new CSSStyleSheet();
				sheet.replaceSync(text);
				document.adoptedStyleSheets = [sheet];
			}, css);
			await page.goto(`http://localhost:${port}${path}`);
			await page.locator('img.preview-thumbnail').waitFor({ state: 'detached', timeout: 20_000 });
			await shoot(page, name, clipOf(name));
			if (await page.locator('.preview-loading').count()) errors.push('the preview did not load');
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
	console.log(`${jobs.length - failed.length} of ${jobs.length} taken`);
	if (failed.length) {
		console.error(failed.join('\n'));
		process.exitCode = 1;
	}
}
