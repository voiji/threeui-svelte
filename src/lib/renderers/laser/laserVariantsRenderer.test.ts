import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import { LASER_FRAGMENT_SHADER, LASER_VERTEX_SHADER } from './laserShaders.js';
import {
	LASER_VARIANT_DEFAULTS,
	createLaserVariantsRenderer,
	type LaserVariantsOptions,
	type ThreeUILaserVariant
} from './laserVariantsRenderer.js';

type MotionListener = (event: { matches: boolean }) => void;

let contexts: RecordingContext[];
let host: HTMLDivElement;
let canvas: HTMLCanvasElement;
let reducedMotion: boolean;
let motionListeners: Set<MotionListener>;

// jsdom has no matchMedia. The renderer reads prefers-reduced-motion through it.
function stubMotionQuery() {
	vi.stubGlobal('matchMedia', () => ({
		get matches() {
			return reducedMotion;
		},
		addEventListener: (_type: string, listener: MotionListener) => motionListeners.add(listener),
		removeEventListener: (_type: string, listener: MotionListener) =>
			motionListeners.delete(listener)
	}));
}

function create(overrides: Partial<LaserVariantsOptions> = {}) {
	const options: LaserVariantsOptions = { ...LASER_VARIANT_DEFAULTS, ...overrides };
	const renderer = createLaserVariantsRenderer(canvas, () => options);
	return { renderer, options, context: contexts[0] };
}

/** The values of the last uniform1f or uniform2f call for the uniform `name`. */
function uniform(context: RecordingContext, name: string): unknown[] {
	const calls = [...callsTo(context, 'uniform1f'), ...callsTo(context, 'uniform2f')].filter(
		(args) => (args[0] as { uniform: string }).uniform === name
	);
	return calls.at(-1)!.slice(1);
}

function movePointer(clientX: number, clientY: number) {
	// jsdom has no PointerEvent. The handler reads only clientX and clientY.
	host.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
}

beforeEach(() => {
	contexts = installRecordingContexts();
	reducedMotion = false;
	motionListeners = new Set();
	stubMotionQuery();
	host = document.createElement('div');
	host.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
	canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('createLaserVariantsRenderer', () => {
	test('asks for the WebGL context with the React attributes', () => {
		const { context } = create();

		expect(context.kind).toBe('webgl');
		expect(context.attributes).toEqual({
			alpha: false,
			antialias: false,
			powerPreference: 'high-performance',
			premultipliedAlpha: false
		});
	});

	test('returns NOOP_RENDERER when WebGL is missing', () => {
		vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);

		expect(createLaserVariantsRenderer(canvas, () => LASER_VARIANT_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('compiles the two laser shaders and draws two triangles', () => {
		const { renderer, context } = create();
		renderer.render(16);

		expect(callsTo(context, 'shaderSource').map((args) => args[1])).toEqual([
			LASER_VERTEX_SHADER,
			LASER_FRAGMENT_SHADER
		]);
		expect(callsTo(context, 'linkProgram')).toHaveLength(1);
		expect(callsTo(context, 'vertexAttribPointer')).toEqual([[0, 2, 'FLOAT', false, 0, 0]]);
		expect(callsTo(context, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 6]);
	});

	test('resize caps the pixel ratio at 1.5 and sets the viewport', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, context } = create();
		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([300, 150]);
		expect(callsTo(context, 'viewport').at(-1)).toEqual([0, 0, 300, 150]);
		// resize draws at once, as in React, so the resolution follows the new size.
		expect(uniform(context, 'u_resolution')).toEqual([300, 150]);
	});

	test('resize keeps the canvas at least one pixel in each direction', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();
		renderer.resize(0, 0.2);

		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('render sets the time from the start and the clamped speed', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, options, context } = create({ speed: 2 });

		renderer.render(3000);
		expect(uniform(context, 'u_time')).toEqual([4]);

		options.speed = 9;
		renderer.render(3000);
		expect(uniform(context, 'u_time')).toEqual([6]);
	});

	test('render clamps the shape and color options', () => {
		const { renderer, context } = create({
			size: 9,
			length: 0,
			density: 9,
			hue: 400,
			saturation: -1,
			brightness: 0
		});
		renderer.render(16);

		expect(uniform(context, 'u_size')).toEqual([2.5]);
		expect(uniform(context, 'u_length')).toEqual([0.35]);
		expect(uniform(context, 'u_density')).toEqual([2.5]);
		expect(uniform(context, 'u_hue')).toEqual([180]);
		expect(uniform(context, 'u_saturation')).toEqual([0]);
		expect(uniform(context, 'u_brightness')).toEqual([0.35]);
	});

	test.each([
		['atmospheric-blade', 0],
		['vanishing-array', 1],
		['prism-aperture', 2],
		['halftone-relay', 3],
		['ice', 0]
	])('the variant %s sets u_variant to %i', (variant, index) => {
		const { renderer, context } = create({ variant: variant as ThreeUILaserVariant });
		renderer.render(16);

		expect(uniform(context, 'u_variant')).toEqual([index]);
	});

	test('reads a changed option on the next frame', () => {
		const { renderer, options, context } = create();
		renderer.render(16);
		options.variant = 'halftone-relay';
		options.size = 2;
		renderer.render(32);

		expect(uniform(context, 'u_variant')).toEqual([3]);
		expect(uniform(context, 'u_size')).toEqual([2]);
	});

	test('reduced motion holds the time at 2.75', () => {
		reducedMotion = true;
		const { renderer, context } = create({ speed: 3 });
		renderer.render(5000);

		expect(uniform(context, 'u_time')).toEqual([2.75]);
	});

	test('follows a change of the motion preference', () => {
		vi.spyOn(performance, 'now').mockReturnValue(0);
		const { renderer, context } = create();
		renderer.render(1000);
		expect(uniform(context, 'u_time')).toEqual([1]);

		for (const listener of motionListeners) listener({ matches: true });
		renderer.render(2000);
		expect(uniform(context, 'u_time')).toEqual([2.75]);
	});

	test('eases the pointer toward the pointer position', () => {
		const { renderer, context } = create();
		movePointer(150, 25);
		renderer.render(16);

		const [x, y] = uniform(context, 'u_pointer') as number[];
		expect(x).toBeCloseTo(0.5 * 0.055);
		expect(y).toBeCloseTo(0.5 * 0.055);
	});

	test('under reduced motion, a pointer move draws the full pointer position at once', () => {
		reducedMotion = true;
		const { context } = create();
		movePointer(150, 25);

		expect(uniform(context, 'u_pointer')).toEqual([0.5, 0.5]);
	});

	test('pointer leave sends the pointer back to the center', () => {
		reducedMotion = true;
		const { context } = create();
		movePointer(150, 25);
		host.dispatchEvent(new MouseEvent('pointerleave'));

		expect(uniform(context, 'u_pointer')).toEqual([0, 0]);
	});

	test('dispose deletes the GL objects and removes the listeners', () => {
		reducedMotion = true;
		const { renderer, context } = create();
		renderer.dispose();

		expect(callsTo(context, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(context, 'deleteShader')).toHaveLength(2);
		expect(callsTo(context, 'deleteProgram')).toHaveLength(1);
		expect(motionListeners.size).toBe(0);

		// Under reduced motion each pointer event draws. After dispose, nothing draws.
		const draws = callsTo(context, 'drawArrays').length;
		movePointer(150, 25);
		host.dispatchEvent(new MouseEvent('pointerleave'));
		expect(callsTo(context, 'drawArrays')).toHaveLength(draws);
	});
});
