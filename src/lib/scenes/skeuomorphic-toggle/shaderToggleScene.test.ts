import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { buildShaderToggleFragment, SHADER_TOGGLE_VERTEX } from './shaderToggleGlsl.js';
import { createShaderToggleRenderer, type ShaderToggleSceneOptions } from './shaderToggleScene.js';

const DEFAULT_OPTIONS: ShaderToggleSceneOptions = {
	mode: 'dark',
	speed: 1,
	size: 1,
	on: true,
	pointerX: 0,
	pointerY: 0
};

let contexts: RecordingContext[];
let reducedMotion = false;

beforeEach(() => {
	contexts = installRecordingContexts();
	reducedMotion = false;
	vi.spyOn(performance, 'now').mockReturnValue(1000);
	vi.stubGlobal('devicePixelRatio', 1);
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({ matches: reducedMotion && query.includes('reduce'), media: query }))
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<ShaderToggleSceneOptions> = {}) {
	const canvas = document.createElement('canvas');
	document.body.append(canvas);
	let options: ShaderToggleSceneOptions = { ...DEFAULT_OPTIONS, ...overrides };
	const onFootprint = vi.fn();
	const renderer = createShaderToggleRenderer(canvas, () => options, onFootprint);
	return {
		canvas,
		renderer,
		onFootprint,
		gl: contexts[0],
		setOptions(next: Partial<ShaderToggleSceneOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createShaderToggleRenderer', () => {
	test('asks for a WebGL context without alpha, with antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ antialias: true, alpha: false });
	});

	test('falls back to experimental-webgl, and throws when neither is available', () => {
		vi.restoreAllMocks();
		const getContext = vi
			.spyOn(HTMLCanvasElement.prototype, 'getContext')
			.mockReturnValue(null);
		const canvas = document.createElement('canvas');

		expect(() => createShaderToggleRenderer(canvas, () => DEFAULT_OPTIONS, vi.fn())).toThrow(
			'WebGL is unavailable.'
		);
		expect(getContext.mock.calls.map(([name]) => name)).toEqual(['webgl', 'experimental-webgl']);
	});

	test('compiles the React vertex and fragment shaders and links one program', () => {
		const { gl } = setup();

		expect(callsTo(gl, 'shaderSource').map(([, source]) => source)).toEqual([
			SHADER_TOGGLE_VERTEX,
			buildShaderToggleFragment(true)
		]);
		expect(callsTo(gl, 'linkProgram')).toHaveLength(1);
		expect(callsTo(gl, 'useProgram')).toHaveLength(1);
		expect(callsTo(gl, 'drawArrays')).toHaveLength(0);
	});

	test('throws when a shader does not compile, and when the program does not link', () => {
		for (const [method, message] of [
			['getShaderParameter', 'Shader failed to compile'],
			['getProgramParameter', 'Program failed to link']
		]) {
			const canvas = document.createElement('canvas');
			// The recording context is cached per canvas, so the renderer gets this same object.
			const context = canvas.getContext('webgl') as unknown as Record<string, unknown>;
			context[method] = () => false;

			expect(() => createShaderToggleRenderer(canvas, () => DEFAULT_OPTIONS, vi.fn())).toThrow(
				message
			);
		}
	});

	test('sizes the canvas, the style and the viewport, and reports the footprint', () => {
		const { canvas, gl, renderer, onFootprint } = setup();

		renderer.resize(400.4, 200.4);

		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect([canvas.style.width, canvas.style.height]).toEqual(['400px', '200px']);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		// The unit is min(200 * 0.13 / 2, 400 * 0.18 / 4.7) = min(13, 15.32) = 13.
		expect(onFootprint).toHaveBeenCalledTimes(1);
		expect(onFootprint.mock.calls[0][0].width).toBeCloseTo(13 * 4.7, 10);
		expect(onFootprint.mock.calls[0][0].height).toBeCloseTo(26, 10);
	});

	test('caps the pixel ratio at 2 and never makes a canvas smaller than one pixel', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, renderer } = setup();

		renderer.resize(100, 50);
		expect([canvas.width, canvas.height]).toEqual([200, 100]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([2, 2]);
	});

	test('limits the capsule to 18 percent of the width in a narrow stage', () => {
		const { renderer, onFootprint } = setup();

		renderer.resize(100, 1000);

		// min(1000 * 0.13 / 2, 100 * 0.18 / 4.7) = 3.83. The footprint width is 4.7 units.
		expect(onFootprint.mock.calls[0][0].width).toBeCloseTo(100 * 0.18, 10);
	});

	test('scales the footprint with the size option, and reports it when the size changes', () => {
		const { renderer, onFootprint, setOptions } = setup({ size: 2 });
		renderer.resize(400, 200);
		expect(onFootprint.mock.calls[0][0].height).toBeCloseTo(52, 10);

		renderer.render(1016);
		expect(onFootprint).toHaveBeenCalledTimes(1);

		setOptions({ size: 0.5 });
		renderer.render(1032);
		expect(onFootprint).toHaveBeenCalledTimes(2);
		expect(onFootprint.mock.calls[1][0].height).toBeCloseTo(13, 10);
	});

	test('draws one triangle with the frame uniforms, and starts a toggle that is on at rest', () => {
		const { canvas, gl, renderer } = setup();
		renderer.resize(400, 200);

		renderer.render(1016);

		expect(callsTo(gl, 'drawArrays')).toEqual([['TRIANGLES', 0, 3]]);
		expect(lastUniform(gl, 'uniform2f', 'uRes')).toEqual([canvas.width, canvas.height]);
		expect(lastUniform(gl, 'uniform1f', 'uUnit')).toEqual([13]);
		expect(lastUniform(gl, 'uniform1f', 'uTime')?.[0]).toBeCloseTo(0.016, 10);
		expect(lastUniform(gl, 'uniform1f', 'uOn')).toEqual([1]);
		expect(lastUniform(gl, 'uniform1f', 'uProgress')).toEqual([1]);
		expect(lastUniform(gl, 'uniform1f', 'uMode')).toEqual([1]);
		expect(lastUniform(gl, 'uniform2f', 'uPointer')).toEqual([0, 0]);
	});

	test('starts a toggle that is off at progress 0, and the light mode gives uMode 0', () => {
		const { gl, renderer } = setup({ on: false, mode: 'light' });
		renderer.resize(400, 200);

		renderer.render(1016);

		expect(lastUniform(gl, 'uniform1f', 'uOn')).toEqual([0]);
		expect(lastUniform(gl, 'uniform1f', 'uProgress')).toEqual([0]);
		expect(lastUniform(gl, 'uniform1f', 'uMode')).toEqual([0]);
	});

	test('runs the React spring when the target changes', () => {
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		renderer.render(1016);

		setOptions({ on: false });
		renderer.render(1032);

		// stiffness 165, delta 0.016: velocity = -165 * 0.016, progress = 1 + velocity * 0.016.
		// The glow moves by min(1, 0.016 * 5.5) of the way to 0.
		expect(lastUniform(gl, 'uniform1f', 'uProgress')?.[0]).toBeCloseTo(1 - 165 * 0.016 * 0.016, 10);
		expect(lastUniform(gl, 'uniform1f', 'uOn')?.[0]).toBeCloseTo(1 - 0.016 * 5.5, 10);
	});

	test('uses a stiffer spring and a step of at most 16 milliseconds with reduced motion', () => {
		reducedMotion = true;
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		setOptions({ on: false });

		// delta 0.05. step = min(0.05, 0.016). velocity = -420 * 0.016.
		renderer.render(1050);

		expect(lastUniform(gl, 'uniform1f', 'uProgress')?.[0]).toBeCloseTo(1 - 420 * 0.016 * 0.016, 10);
	});

	test('limits one step to 50 milliseconds and scales time by the speed option', () => {
		const { gl, renderer } = setup({ speed: 2 });
		renderer.resize(400, 200);

		renderer.render(5000);

		expect(lastUniform(gl, 'uniform1f', 'uTime')?.[0]).toBeCloseTo(0.05 * 2, 10);
	});

	test('moves the smoothed pointer toward the pointer option', () => {
		const { gl, renderer, setOptions } = setup();
		renderer.resize(400, 200);
		setOptions({ pointerX: 1, pointerY: -1 });

		renderer.render(1016);

		const [x, y] = lastUniform(gl, 'uniform2f', 'uPointer')!;
		expect(x).toBeCloseTo(0.016 * 3.4, 10);
		expect(y).toBeCloseTo(-0.016 * 3.4, 10);
	});

	test('deletes its buffer and program on dispose, and never forces a context loss', () => {
		const { gl, renderer } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(callsTo(gl, 'getExtension').map(([name]) => name)).not.toContain('WEBGL_lose_context');
	});
});
