import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PreviewFpsMeter from './PreviewFpsMeter.svelte';

let frames: Map<number, FrameRequestCallback>;
let now: number;
let intersect: (isIntersecting: boolean) => void;
let disconnected: number;
let hidden: boolean;

/** Runs `count` frames, each `ms` after the one before. */
function run(count: number, ms: number) {
	for (let index = 0; index < count; index += 1) {
		now += ms;
		const due = [...frames.values()];
		frames.clear();
		for (const callback of due) callback(now);
	}
	flushSync();
}

function render(sampleKey = 'a') {
	const props = $state({ sampleKey });
	const app = mount(PreviewFpsMeter, { target: document.body, props });
	flushSync();
	return { app, props };
}

const meter = () => document.querySelector<HTMLOutputElement>('output.preview-fps-meter')!;

describe('PreviewFpsMeter', () => {
	beforeEach(() => {
		frames = new Map();
		now = 0;
		disconnected = 0;
		hidden = false;
		let id = 0;
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			frames.set(++id, callback);
			return id;
		});
		vi.stubGlobal('cancelAnimationFrame', (handle: number) => frames.delete(handle));
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
					intersect = (isIntersecting) => callback([{ isIntersecting }]);
				}
				observe() {}
				disconnect() {
					disconnected += 1;
				}
			}
		);
		vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows no number before the first sample', () => {
		const { app } = render();
		expect(meter().textContent).toBe('-- FPS');
		expect(meter().dataset.rating).toBe('pending');
		expect(meter().hasAttribute('title')).toBe(false);
		unmount(app);
	});

	it.each([
		[10, 101, '100 FPS', 'good', 0],
		[20, 51, '50 FPS', 'watch', 0],
		[40, 26, '25 FPS', 'slow', 25]
	])('rates frames of %i ms', (ms, count, text, rating, slowFrames) => {
		const { app } = render();
		run(count, ms);
		expect(meter().textContent).toBe(text);
		expect(meter().dataset.rating).toBe(rating);
		expect(meter().title).toContain(`${slowFrames} frames over 25 ms`);
		unmount(app);
	});

	it('pauses off screen and in a hidden tab, and drops the open sample', () => {
		const { app } = render();
		run(50, 10);
		intersect(false);
		expect(frames.size).toBe(0);
		now += 5000;
		intersect(true);
		hidden = true;
		document.dispatchEvent(new Event('visibilitychange'));
		expect(frames.size).toBe(0);
		hidden = false;
		document.dispatchEvent(new Event('visibilitychange'));
		expect(frames.size).toBe(1);
		run(101, 10);
		expect(meter().textContent).toBe('100 FPS');
		expect(meter().title).toContain('; 0 frames');
		unmount(app);
	});

	it('starts again for a new sample key', () => {
		const { app, props } = render();
		run(101, 10);
		props.sampleKey = 'b';
		flushSync();
		expect(meter().textContent).toBe('-- FPS');
		expect(frames.size).toBe(1);
		expect(disconnected).toBe(1);
		unmount(app);
	});

	it('stops after an unmount', () => {
		const { app } = render();
		unmount(app);
		expect(frames.size).toBe(0);
		expect(disconnected).toBe(1);
	});
});
