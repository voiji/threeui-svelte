import { afterEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	DATA_PIXEL_ARC_DEFAULTS,
	createDataPixelArcRenderer,
	type DataPixelArcOptions
} from './dataPixelArcRenderer.js';

function setup(overrides: Partial<DataPixelArcOptions> = {}) {
	const contexts = installRecordingContexts();
	const canvas = document.createElement('canvas');
	let options: DataPixelArcOptions = { ...DATA_PIXEL_ARC_DEFAULTS, ...overrides };
	const renderer = createDataPixelArcRenderer(canvas, () => options);
	const context = contexts[0];
	return {
		canvas,
		context,
		renderer,
		setOptions(next: Partial<DataPixelArcOptions>) {
			options = { ...options, ...next };
		},
		/** Renders one frame and returns what that frame wrote and called. */
		frame() {
			const sets = context.sets.length;
			const calls = context.calls.length;
			renderer.render(0);
			return { sets: context.sets.slice(sets), calls: context.calls.slice(calls) };
		}
	};
}

const valuesOf = (sets: RecordingContext['sets'], name: string) =>
	sets.filter((entry) => entry.name === name).map((entry) => entry.value);
const argsOf = (calls: RecordingContext['calls'], name: string) =>
	calls.filter((entry) => entry.name === name).map((entry) => entry.args);

describe('createDataPixelArcRenderer', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for an opaque 2D context', () => {
		const { context } = setup();

		expect(context.kind).toBe('2d');
		expect(context.attributes).toEqual({ alpha: false });
	});

	test('returns the no-op renderer when the canvas has no 2D context', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
		const canvas = document.createElement('canvas');

		expect(createDataPixelArcRenderer(canvas, () => DATA_PIXEL_ARC_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas for a pixel ratio of at most 2, and builds the light gradient', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, context, renderer } = setup();

		renderer.resize(200.4, 100);

		expect(canvas.width).toBe(401);
		expect(canvas.height).toBe(200);
		expect(callsTo(context, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
		expect(callsTo(context, 'createLinearGradient')).toEqual([[0, 0, 0, 100]]);
	});

	test('paints the dark background, then pixels one pixel smaller than the cell', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup();
		renderer.resize(320, 200);

		const { sets, calls } = frame();
		const [background, ...pixels] = argsOf(calls, 'fillRect');

		expect(valuesOf(sets, 'fillStyle')[0]).toBe('#030308');
		expect(background).toEqual([0, 0, 320, 200]);
		expect(pixels.length).toBeGreaterThan(0);
		for (const [x, y, width, height] of pixels as number[][]) {
			expect(x % 8).toBe(0);
			expect(y % 8).toBe(0);
			expect([width, height]).toEqual([7, 7]);
		}
		expect(valuesOf(sets, 'globalAlpha').at(-1)).toBe(1);
	});

	test('paints the light background with the gradient, and treats 1 as light', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup({ mode: 'light' });
		renderer.resize(320, 200);

		const light = frame();
		setOptions({ mode: 1 as unknown as DataPixelArcOptions['mode'] });
		const one = frame();

		expect(typeof valuesOf(light.sets, 'fillStyle')[0]).toBe('object');
		expect(typeof valuesOf(one.sets, 'fillStyle')[0]).toBe('object');
	});

	test('reads the pixel size on each frame', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup();
		renderer.resize(320, 200);
		frame();

		setOptions({ pixelSize: 12 });
		const pixels = argsOf(frame().calls, 'fillRect').slice(1) as number[][];

		expect(pixels.length).toBeGreaterThan(0);
		expect(pixels.every(([x, , width]) => x % 12 === 0 && width === 11)).toBe(true);
	});

	test('moves the field only when speed is above 0', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const still = setup({ speed: 0 });
		still.renderer.resize(320, 200);
		const moving = setup({ speed: 1 });
		moving.renderer.resize(320, 200);

		expect(still.frame().sets).toEqual(still.frame().sets);
		expect(moving.frame().sets).not.toEqual(moving.frame().sets);
	});

	test('scales the dark colors by the brightness', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup({ brightness: 0 });
		renderer.resize(320, 200);

		const pixels = valuesOf(frame().sets, 'fillStyle').slice(1);

		expect(pixels.length).toBeGreaterThan(0);
		expect(new Set(pixels)).toEqual(new Set(['rgb(0, 0, 0)']));
	});

	test('dispose makes no context calls', () => {
		const { context, renderer } = setup();
		const calls = context.calls.length;

		renderer.dispose();

		expect(context.calls).toHaveLength(calls);
	});
});
