import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const clockScript = await readFile(join(here, 'frame-clock.js'), 'utf8');

// The first value of the seeded sequence, computed the same way as in frame-clock.js.
// This copy is on purpose: it checks the clock against an independent value.
// If you change the seed or the generator in frame-clock.js, change it here too.
function firstSeeded() {
	let seed = 0x5eed;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addInitScript({ content: `window.__parityRandom = "seeded";\n${clockScript}` });
const page = await context.newPage();
await page.route('http://parity.test/**', (route) =>
	route.fulfill({
		contentType: 'text/html',
		body: `<!doctype html><body>
<script>window.addEventListener('message', (event) => { window.__frameMsg = event.data; }, { once: true });</script>
<iframe sandbox="allow-scripts" srcdoc="<script>parent.postMessage({ random: Math.random(), now: performance.now(), parity: typeof window.__parity }, '*')</script>"></iframe>
</body>`
	})
);

await page.goto('http://parity.test/');
await page.waitForFunction(() => window.__frameMsg);
const main = await page.evaluate(() => {
	let count = 0;
	const tick = () => {
		count += 1;
		requestAnimationFrame(tick);
	};
	const random = Math.random();
	Math.random();
	window.__parity.reseed();
	const afterReseed = Math.random();
	requestAnimationFrame(tick);
	const after = window.__parity.step(3);
	return { random, afterReseed, calls: window.__parity.randomCalls, count, after, parity: typeof window.__parity };
});
const frame = await page.evaluate(() => window.__frameMsg);
await browser.close();

const expected = firstSeeded();
const checks = [
	['main page has the frame clock', main.parity === 'object'],
	['main page uses the seeded sequence', main.random === expected],
	['reseed() starts the sequence again', main.afterReseed === expected],
	['reseed() sets the call counter to 0', main.calls === 1],
	['step(3) runs three frames', main.count === 3],
	['step(3) moves time by three frames', Math.abs(main.after - (1000 + 3000 / 60)) < 1e-9],
	['sandboxed iframe has the frame clock', frame.parity === 'object'],
	['sandboxed iframe uses the seeded sequence', frame.random === expected],
	['sandboxed iframe starts at the frozen time', frame.now === 1000]
];
for (const [name, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
process.exitCode = checks.every(([, passed]) => passed) ? 0 : 1;
