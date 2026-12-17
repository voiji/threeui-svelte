import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { BELL_FIELD_DEFAULTS, createBellFieldRenderer, type BellFieldOptions } from './bellFieldRenderer.js';

let contexts: RecordingContext[];
let now = 0;

beforeEach(() => {
	contexts = installRecordingContexts();
	now = 1000;
	vi.spyOn(performance, 'now').mockImplementation(() => now);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<BellFieldOptions> = {}) {
	const host = document.createElement('div');
	// The first canvas holds WebGL. The second holds the embers. This is the markup of the component.
	const canvas = document.createElement('canvas');
	const emberCanvas = document.createElement('canvas');
	host.append(canvas, emberCanvas);
	document.body.append(host);
	host.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
	let options: BellFieldOptions = { ...BELL_FIELD_DEFAULTS, ...overrides };
	const renderer = createBellFieldRenderer(canvas, () => options);
	return {
		host,
		canvas,
		emberCanvas,
		renderer,
		gl: contexts[0],
		embers: contexts[1],
		setOptions(next: Partial<BellFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createBellFieldRenderer', () => {
	test('draws the field with WebGL on the first canvas and the embers with 2D on the second', () => {
		const { canvas, emberCanvas, gl, embers } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.canvas).toBe(canvas);
		expect(embers.kind).toBe('2d');
		expect(embers.canvas).toBe(emberCanvas);
	});

	test('returns the no-op renderer when the host has no second canvas', () => {
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		expect(createBellFieldRenderer(canvas, () => ({ ...BELL_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});

	test('returns the no-op renderer when the browser gives no context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas, document.createElement('canvas'));

		expect(createBellFieldRenderer(canvas, () => ({ ...BELL_FIELD_DEFAULTS }))).toBe(NOOP_RENDERER);
	});

	test('sizes both canvases and scales the ember context by the capped pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, emberCanvas, gl, embers, renderer } = setup();

		renderer.resize(200.4, 100.4);

		expect([canvas.width, canvas.height]).toEqual([401, 201]);
		expect([emberCanvas.width, emberCanvas.height]).toEqual([401, 201]);
		expect(callsTo(embers, 'setTransform').at(-1)).toEqual([2, 0, 0, 2, 0, 0]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 401, 201]);
		expect(lastUniform(gl, 'uniform2f', 'u_resolution')).toEqual([401, 201]);
	});

	test('never makes a canvas smaller than one pixel', () => {
		const { canvas, renderer } = setup();

		renderer.resize(0, 0);

		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time uniform from the start of the renderer and the speed option', () => {
		const { gl, renderer } = setup({ speed: 2 });

		renderer.resize(200, 100);
		renderer.render(3000);

		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([4]);
	});

	test('starts the mouse in the middle of the box, in device pixels', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { gl, renderer } = setup();

		renderer.resize(200, 100);
		renderer.render(now);

		expect(lastUniform(gl, 'uniform2f', 'u_mouse')).toEqual([200, 100]);
	});

	test('moves the mouse 4 percent toward the target, and reads the pointer amount from the options', () => {
		const { gl, host, renderer, setOptions } = setup();
		renderer.resize(200, 100);

		// The box starts at 10 and 20. The point is 50 left of the middle, and level with it.
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 60, clientY: 70 }));
		renderer.render(now);
		expect(lastUniform(gl, 'uniform2f', 'u_mouse')).toEqual([98, 50]);

		setOptions({ pointerAmount: 2 });
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 60, clientY: 70 }));
		renderer.render(now);
		// The target is now 0. The mouse moves 4 percent of 98 toward it.
		const [x, y] = lastUniform(gl, 'uniform2f', 'u_mouse') as [number, number];
		expect(x).toBeCloseTo(98 + (0 - 98) * 0.04, 10);
		expect(y).toBe(50);
	});

	test('a strike rings from 0 to 1 over the strike duration, and a strike that never happened gives 1', () => {
		const { gl, host, renderer, setOptions } = setup({ strikeDuration: 2000 });
		renderer.resize(200, 100);

		renderer.render(now);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([1]);

		now = 5000;
		host.dispatchEvent(new PointerEvent('pointerdown'));
		renderer.render(6000);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		setOptions({ strikeDuration: 500 });
		renderer.render(6000);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([1]);
	});

	test('strikes by itself after 1.7 s, then every 8.2 s, and dispose stops the timers', () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
		const { gl, renderer } = setup({ strikeDuration: 2000 });
		renderer.resize(200, 100);
		expect(vi.getTimerCount()).toBe(2);

		now = 1700;
		vi.advanceTimersByTime(1700);
		renderer.render(2700);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		now = 8200;
		vi.advanceTimersByTime(6500);
		renderer.render(9200);
		expect(lastUniform(gl, 'uniform1f', 'u_strike')).toEqual([0.5]);

		renderer.dispose();
		expect(vi.getTimerCount()).toBe(0);
	});

	test('draws one ember arc for each ember in the amount, up to 58', () => {
		const { embers, renderer, setOptions } = setup({ emberAmount: 0.5 });
		renderer.resize(200, 100);

		renderer.render(now);
		expect(callsTo(embers, 'clearRect').at(-1)).toEqual([0, 0, 200, 100]);
		expect(callsTo(embers, 'arc')).toHaveLength(29);

		setOptions({ emberAmount: 0 });
		renderer.render(now);
		expect(callsTo(embers, 'arc')).toHaveLength(29);

		setOptions({ emberAmount: 3 });
		renderer.render(now);
		expect(callsTo(embers, 'arc')).toHaveLength(29 + 58);
	});

	test('moves each ember up by its speed times the speed option, and colors cold and hot embers apart', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.1);
		const { embers, renderer, setOptions } = setup({ emberAmount: 1 / 58 });
		random.mockRestore();
		renderer.resize(200, 100);

		renderer.render(now);
		// The ember starts at 0.1 of the box, which is (20, 10). Its rise is 0.10 + 0.1 * 0.26 = 0.126.
		const [x, y, radius] = callsTo(embers, 'arc')[0] as [number, number, number];
		expect(y).toBeCloseTo(10 - 0.126, 10);
		expect(radius).toBeCloseTo(0.4 + 0.1 * 1.4, 10);
		expect(x).toBeGreaterThan(19);
		expect(x).toBeLessThan(21);
		const fill = embers.sets.filter((set) => set.name === 'fillStyle').at(-1)!.value as string;
		expect(fill.startsWith('rgba(231, 193, 101, ')).toBe(true);

		setOptions({ speed: 2 });
		renderer.render(now);
		expect((callsTo(embers, 'arc')[1] as number[])[1]).toBeCloseTo(10 - 0.126 - 0.252, 10);
	});

	test('colors the cold embers green', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
		const { embers, renderer } = setup({ emberAmount: 1 / 58 });
		random.mockRestore();
		renderer.resize(200, 100);

		renderer.render(now);

		const fill = embers.sets.filter((set) => set.name === 'fillStyle').at(-1)!.value as string;
		expect(fill.startsWith('rgba(143, 203, 185, ')).toBe(true);
	});

	test('dispose deletes the GL objects and removes both pointer listeners', () => {
		const { gl, host, renderer } = setup();
		renderer.resize(200, 100);
		const remove = vi.spyOn(host, 'removeEventListener');

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
		expect(remove).toHaveBeenCalledWith('pointerdown', expect.any(Function));
	});
});
