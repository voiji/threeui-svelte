import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	LIQUID_FORM_DEFAULTS,
	createLiquidFormRenderer,
	type LiquidFormOptions
} from './liquidFormRenderer.js';

let contexts: RecordingContext[];
let canvas: HTMLCanvasElement;

function create(options: Partial<LiquidFormOptions> = {}) {
	const current: LiquidFormOptions = { ...LIQUID_FORM_DEFAULTS, ...options };
	const renderer = createLiquidFormRenderer(canvas, () => current);
	return { renderer, current, gl: contexts[0] };
}

function uniformCalls(gl: RecordingContext, method: string, name: string) {
	return callsTo(gl, method).filter((args) => (args[0] as { uniform: string }).uniform === name);
}

describe('createLiquidFormRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		canvas = document.createElement('canvas');
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for a WebGL context without alpha or antialiasing', () => {
		create();

		expect(contexts).toHaveLength(1);
		expect(contexts[0].kind).toBe('webgl');
		expect(contexts[0].attributes).toEqual({
			alpha: false,
			antialias: false,
			powerPreference: 'high-performance'
		});
	});

	test('returns the no-op renderer when the browser gives no context', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

		expect(createLiquidFormRenderer(canvas, () => LIQUID_FORM_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('sizes the canvas with the device pixel ratio, capped at 1.5', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { renderer, gl } = create();

		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([300, 150]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 300, 150]);
	});

	test('uses the exact size at pixel ratio 1 and never makes a zero-size canvas', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();

		renderer.resize(200, 100);
		expect([canvas.width, canvas.height]).toEqual([200, 100]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the options speed and the start time', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, gl } = create({ speed: 2 });

		renderer.render(3000);

		expect(uniformCalls(gl, 'uniform1f', 'u_time')[0][1]).toBeCloseTo(4);
	});

	test('sets every option uniform and draws one strip', () => {
		const { renderer, gl } = create({
			morph: 0.5,
			noiseScale: 1.5,
			mouseAmount: 0.3,
			metal: 0.7,
			camera: 4
		});
		renderer.resize(200, 100);

		renderer.render(0);

		expect(uniformCalls(gl, 'uniform2f', 'u_res')[0].slice(1)).toEqual([200, 100]);
		expect(uniformCalls(gl, 'uniform1f', 'u_morph')[0][1]).toBe(0.5);
		expect(uniformCalls(gl, 'uniform1f', 'u_noise_scale')[0][1]).toBe(1.5);
		expect(uniformCalls(gl, 'uniform1f', 'u_mouse_amount')[0][1]).toBe(0.3);
		expect(uniformCalls(gl, 'uniform1f', 'u_metal')[0][1]).toBe(0.7);
		expect(uniformCalls(gl, 'uniform1f', 'u_camera')[0][1]).toBe(4);
		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLE_STRIP', 0, 4]]);
	});

	test('reads the options again on every frame', () => {
		const { renderer, current, gl } = create();

		renderer.render(0);
		current.morph = 1.8;
		renderer.render(16);

		expect(uniformCalls(gl, 'uniform1f', 'u_morph').map((args) => args[1])).toEqual([1, 1.8]);
	});

	test('moves the mouse uniform toward the pointer by 5 percent each frame', () => {
		const { renderer, gl } = create();
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 200,
			height: 100
		} as DOMRect);

		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 150, clientY: 25 }));
		renderer.render(0);
		renderer.render(16);

		const [first, second] = uniformCalls(gl, 'uniform2f', 'u_mouse');
		expect(first[1]).toBeCloseTo(0.025);
		expect(first[2]).toBeCloseTo(0.025);
		expect(second[1]).toBeCloseTo(0.025 + (0.5 - 0.025) * 0.05);
	});

	test('dispose removes the pointer listener and deletes the GL objects', () => {
		const remove = vi.spyOn(canvas, 'removeEventListener');
		const { renderer, gl } = create();
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 200,
			height: 100
		} as DOMRect);

		renderer.dispose();
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 150, clientY: 25 }));
		renderer.render(0);

		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		expect(uniformCalls(gl, 'uniform2f', 'u_mouse')[0].slice(1)).toEqual([0, 0]);
		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
	});
});
