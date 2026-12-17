import { afterEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	PREDICTIVE_ARC_DEFAULTS,
	createPredictiveArcRenderer,
	type PredictiveArcOptions
} from './predictiveArcRenderer.js';

function setup(overrides: Partial<PredictiveArcOptions> = {}) {
	const contexts = installRecordingContexts();
	const canvas = document.createElement('canvas');
	let options: PredictiveArcOptions = { ...PREDICTIVE_ARC_DEFAULTS, ...overrides };
	const renderer = createPredictiveArcRenderer(canvas, () => options);
	const context = contexts[0];
	return {
		canvas,
		context,
		renderer,
		setOptions(next: Partial<PredictiveArcOptions>) {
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

describe('createPredictiveArcRenderer', () => {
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

		expect(createPredictiveArcRenderer(canvas, () => PREDICTIVE_ARC_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas for a pixel ratio of at most 2', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, context, renderer } = setup();

		renderer.resize(200.4, 100);

		expect(canvas.width).toBe(401);
		expect(canvas.height).toBe(200);
		expect(callsTo(context, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
	});

	test('keeps the size at 1 pixel or more', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { canvas, renderer } = setup();

		renderer.resize(0, 0);

		expect(canvas.width).toBe(1);
		expect(canvas.height).toBe(1);
	});

	test('paints the dark background, adds the dots, and resets the composite operation', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup();
		renderer.resize(320, 200);

		const { sets, calls } = frame();

		expect(valuesOf(sets, 'fillStyle')[0]).toBe('#030303');
		expect(argsOf(calls, 'fillRect')[0]).toEqual([0, 0, 320, 200]);
		expect(argsOf(calls, 'fillRect').length).toBeGreaterThan(1);
		expect(valuesOf(sets, 'globalCompositeOperation')).toEqual(['lighter', 'source-over']);
	});

	test('reads the mode on each frame, and treats 1 as light', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame, setOptions } = setup();
		renderer.resize(320, 200);
		frame();

		setOptions({ mode: 'light' });
		const light = frame();
		setOptions({ mode: 1 as unknown as PredictiveArcOptions['mode'] });
		const one = frame();

		expect(valuesOf(light.sets, 'fillStyle')[0]).toBe('#eef1f6');
		expect(valuesOf(light.sets, 'globalCompositeOperation')).toEqual(['source-over', 'source-over']);
		expect(valuesOf(one.sets, 'fillStyle')[0]).toBe('#eef1f6');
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

	test('scales the color of every dot by the brightness', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer, frame } = setup({ brightness: 0 });
		renderer.resize(320, 200);

		const dots = valuesOf(frame().sets, 'fillStyle').slice(1);

		expect(dots.length).toBeGreaterThan(0);
		expect(new Set(dots)).toEqual(new Set(['rgb(0, 0, 0)']));
	});

	test('scales every dot by the dot size', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const small = setup({ dotSize: 6 });
		small.renderer.resize(320, 200);
		const large = setup({ dotSize: 12 });
		large.renderer.resize(320, 200);

		const smallDot = argsOf(small.frame().calls, 'fillRect')[1] as number[];
		const largeDot = argsOf(large.frame().calls, 'fillRect')[1] as number[];

		expect(largeDot[0]).toBe(smallDot[0]);
		expect(largeDot[2]).toBeCloseTo(smallDot[2] * 2);
	});

	test('dispose makes no context calls', () => {
		const { context, renderer } = setup();
		const calls = context.calls.length;

		renderer.dispose();

		expect(context.calls).toHaveLength(calls);
	});
});
