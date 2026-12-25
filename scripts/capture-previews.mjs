// Films the live preview of each catalog page and writes static/previews/<name>.webm: a silent loop of 4 seconds.
// The videos of threeui.com are not under the MIT license, so the site shows its own.
// Usage: pnpm exec vite build && node scripts/capture-previews.mjs [name ...]
// Without a name it takes every video. It needs ffmpeg with libvpx-vp9.
import { execFile, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { captureAll, linkedOnly } from './capture.mjs';
import { filmClock } from './film-clock.mjs';

const FPS = 30;
const SECONDS = 4;
const FADE = 0.5;
const FRAMES = (SECONDS + FADE) * FPS;
const WARM_UP = 5000;
// These play once or start again after a pause, so the film starts with the component.
const FROM_START = /^(threeui-intro)$/;
// The entrance of these pages takes longer.
const SLOW = { 'complete-shelf-landing-page': 14_000 };

// Some components stand still until somebody uses them. Each action gets a frame number and moves the mouse.
// It starts after the first half second and ends before the last one, which the loop blends.
const [BEGIN, END] = [16, 116];
const turn = (frame) => (Math.min(Math.max(frame, BEGIN), END) - BEGIN) / (END - BEGIN);
const hover = async (mouse, frame) => {
	if (frame === 20) await mouse.move(640, 360);
	if (frame === 95) await mouse.move(5, 5);
};
const circle = async (mouse, frame) => {
	const angle = turn(frame) * 2 * Math.PI;
	await mouse.move(640 + 260 * Math.cos(angle), 360 + 130 * Math.sin(angle));
};
const drag = (distance) => async (mouse, frame) => {
	if (frame === 0) await mouse.move(640, 400);
	if (frame === BEGIN) await mouse.down();
	if (frame > BEGIN && frame < END) await mouse.move(640 + distance * Math.sin(turn(frame) * 2 * Math.PI), 400);
	if (frame === END) await mouse.up();
};
const click = (...frames) => async (mouse, frame) => {
	if (frame === 0) await mouse.move(640, 360);
	if (frames.includes(frame)) await mouse.down();
	if (frames.includes(frame - 4)) await mouse.up();
};
const alongDock = async (mouse, frame) => {
	await mouse.move(450 + 380 * Math.sin(turn(frame) * Math.PI), 62);
	if (frame === 66) await mouse.down();
	if (frame === 68) await mouse.up();
};
const ACTIONS = [
	[/^(launch-button|circle-buttons-plus)$|^skeuomorphic-toggle/, click(24, 76)],
	[/^bookshelf$/, click(20)],
	[/^ripple-study$/, click(18, 50, 82)],
	[/^(circle-buttons|liquid-metal|rectangle-buttons|lumen-cta)|-(button|cta)$|^star-portal$/, hover],
	[/^(gallery-heading|morphing-glyph-cloud)/, circle],
	[/^(tower-|japanese-tower$|landscape-)/, drag(140)],
	[/^(sketchbook|meng-to-sketchbook-landing-page)$/, drag(260)],
	[/^animated-top-dock/, alongDock]
];

const run = promisify(execFile);
const work = mkdtempSync(join(tmpdir(), 'previews-'));
mkdirSync('static/previews', { recursive: true });

async function shoot(page, name, clip) {
	const everyFrame = (run, value) =>
		Promise.all(page.frames().map((frame) => frame.evaluate(run, value).catch(() => undefined)));
	await page.waitForTimeout(FROM_START.test(name) ? 0 : (SLOW[name] ?? WARM_UP));
	await everyFrame(() => window.__film?.freeze());

	const action = ACTIONS.find(([pattern]) => pattern.test(name))?.[1];
	const raw = join(work, `${name}.mkv`);
	const input = ['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
	const encoder = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...input, '-c:v', 'libx264', '-qp', '8', '-preset', 'veryfast', raw], {
		stdio: ['pipe', 'inherit', 'inherit']
	});
	const encoded = new Promise((done) => encoder.once('exit', done));
	for (let frame = 0; frame < FRAMES; frame += 1) {
		await action?.(page.mouse, frame);
		await everyFrame((ms) => window.__film?.step(ms), 1000 / FPS);
		const image = await page.screenshot({ type: 'jpeg', quality: 95, clip });
		if (!encoder.stdin.write(image)) await new Promise((drain) => encoder.stdin.once('drain', drain));
	}
	encoder.stdin.end();
	if ((await encoded) !== 0) throw new Error('ffmpeg could not read the frames');

	// The last half second fades into the first one, so the loop has no jump.
	const graph =
		`[0:v]scale=640:360:flags=lanczos,format=yuv420p,split[a][b];[a]trim=0:${FADE},setpts=PTS-STARTPTS[head];` +
		`[b]trim=${FADE},setpts=PTS-STARTPTS[body];[body][head]xfade=transition=fade:duration=${FADE}:offset=${SECONDS - FADE}`;
	const vp9 = ['-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0', '-row-mt', '1', '-cpu-used', '2', '-an'];
	await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-filter_complex', graph, '-r', String(FPS), ...vp9, `static/previews/${name}.webm`]);
	rmSync(raw);
}

try {
	await captureAll({ names: process.argv.slice(2), keep: (name) => !linkedOnly.has(name), init: [filmClock], shoot });
} finally {
	rmSync(work, { recursive: true, force: true });
}
