import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	RIBBON_FIELD_DEFAULTS,
	createRibbonFieldRenderer,
	type RibbonFieldOptions
} from './ribbonFieldRenderer.js';

let contexts: RecordingContext[];
let now = 0;

beforeEach(() => {
	contexts = installRecordingContexts();
	now = 1000;
	vi.spyOn(performance, 'now').mockImplementation(() => now);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<RibbonFieldOptions> = {}) {
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
	// jsdom has no layout. The pointer handler reads this box.
	host.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
	let options: RibbonFieldOptions = { ...RIBBON_FIELD_DEFAULTS, ...overrides };
	const renderer = createRibbonFieldRenderer(canvas, () => options);
	return {
		host,
		canvas,
		renderer,
		gl: contexts[0],
		setOptions(next: Partial<RibbonFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

// The last value that the renderer wrote to a uniform, by uniform name.
function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createRibbonFieldRenderer', () => {
	test('asks for a transparent WebGL context without antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ alpha: true, antialias: false, premultipliedAlpha: false });
	});

	test('draws one full-screen quad of two triangles', () => {
		const { gl, renderer } = setup();

		renderer.render(now);

		const [, data] = callsTo(gl, 'bufferData')[0] as [string, Float32Array];
		expect(Array.from(data)).toEqual([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLES', 0, 6]]);
	});

	test('sizes the canvas from the box and the pixel ratio, with the ratio capped at 2', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, gl, renderer } = setup();

		renderer.resize(200, 100);

		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		expect(lastUniform(gl, 'uniform2f', 'resolution')).toEqual([400, 200]);
	});

	test('rounds the canvas size down, and never makes it smaller than one pixel', () => {
		vi.stubGlobal('devicePixelRatio', 1.5);
		const { canvas, renderer } = setup();

		renderer.resize(101, 51);
		expect([canvas.width, canvas.height]).toEqual([151, 76]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the start of the renderer and the speed option', () => {
		const { gl, renderer, setOptions } = setup({ speed: 2 });

		renderer.render(3000);
		expect(lastUniform(gl, 'uniform1f', 'time')).toEqual([4]);

		// The renderer reads the options again on every frame.
		setOptions({ speed: 0.5 });
		renderer.render(3000);
		expect(lastUniform(gl, 'uniform1f', 'time')).toEqual([1]);
	});

	test('starts the pointer at its resting place', () => {
		const { gl, renderer } = setup();

		renderer.render(now);

		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);
	});

	test('moves the pointer toward the target, one smoothing step each frame', () => {
		const { gl, host, renderer } = setup({ smoothing: 0.5 });

		// Box: left 10, top 20, 200 by 100. The point is at 0.5 and 0.5 of the box, y from the bottom.
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);

		const [x, y] = lastUniform(gl, 'uniform2f', 'pointer') as [number, number];
		expect(x).toBeCloseTo(0.72 + (0.5 - 0.72) * 0.5, 10);
		expect(y).toBeCloseTo(0.42 + (0.5 - 0.42) * 0.5, 10);
	});

	test('reads the pointer amount and the smoothing from the current options', () => {
		const { gl, host, renderer, setOptions } = setup({ smoothing: 1 });

		setOptions({ pointerAmount: 0 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);

		setOptions({ pointerAmount: 2 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		const [x, y] = lastUniform(gl, 'uniform2f', 'pointer') as [number, number];
		expect(x).toBeCloseTo(0.72 + (0.5 - 0.72) * 2, 10);
		expect(y).toBeCloseTo(0.42 + (0.5 - 0.42) * 2, 10);
	});

	test('listens for pointer moves with the passive option', () => {
		const add = vi.spyOn(HTMLDivElement.prototype, 'addEventListener');

		setup();

		expect(add).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: true });
	});

	test('dispose deletes the GL objects and removes the pointer listener', () => {
		const { gl, host, renderer } = setup({ smoothing: 1 });
		const remove = vi.spyOn(host, 'removeEventListener');

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 110, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'pointer')).toEqual([0.72, 0.42]);
	});

	test('returns the no-op renderer when the browser gives no WebGL context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		expect(createRibbonFieldRenderer(canvas, () => ({ ...RIBBON_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});
});
