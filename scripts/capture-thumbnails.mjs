// Photographs the live preview of each catalog page and writes static/thumbnails/<name>.jpg.
// The thumbnails of threeui.com are not under the MIT license, so the site shows its own.
// Usage: pnpm exec vite build && node scripts/capture-thumbnails.mjs [--wait=<ms>] [name ...]
// Without a name it takes every thumbnail.
import { mkdirSync } from 'node:fs';
import { captureAll } from './capture.mjs';

const args = process.argv.slice(2);
const wait = Number(args.find((arg) => arg.startsWith('--wait='))?.slice(7) ?? 6000);
// The entrance of these pages takes longer.
const SLOW = { 'complete-shelf-landing-page': 14_000, 'particle-network': 12_000, 'threeui-intro': 8000, 'article-headings': 8000 };

mkdirSync('static/thumbnails', { recursive: true });
await captureAll({
	names: args.filter((arg) => !arg.startsWith('--')),
	async shoot(page, name, clip) {
		await page.waitForTimeout(Math.max(wait, SLOW[name] ?? 0));
		await page.screenshot({ path: `static/thumbnails/${name}.jpg`, type: 'jpeg', quality: 80, clip });
	}
});
