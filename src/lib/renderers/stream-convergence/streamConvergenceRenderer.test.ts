import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { STREAM_CONVERGENCE_FRAGMENT_SHADER } from './streamConvergenceShaders.js';
import {
	STREAM_CONVERGENCE_DEFAULTS,
	createStreamConvergenceRenderer,
	type StreamConvergenceOptions
} from './streamConvergenceRenderer.js';

let contexts: RecordingContext[];

beforeEach(() => {
	contexts = installRecordingContexts();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function setup(overrides: Partial<StreamConvergenceOptions> = {}) {
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	document.body.append(host);
	let options: StreamConvergenceOptions = { ...STREAM_CONVERGENCE_DEFAULTS, ...overrides };
	const renderer = createStreamConvergenceRenderer(canvas, () => options);
	return {
		canvas,
		renderer,
		gl: contexts[0],
		setOptions(next: Partial<StreamConvergenceOptions>) {
			options = { ...options, ...next };
		}
	};
}

function lastUniform(gl: RecordingContext, method: string, name: string) {
	const calls = callsTo(gl, method).filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.slice(1);
}

describe('createStreamConvergenceRenderer', () => {
	test('asks for a transparent WebGL context without antialiasing', () => {
		const { gl } = setup();

		expect(gl.kind).toBe('webgl');
		expect(gl.attributes).toEqual({ alpha: true, antialias: false });
	});

	test('puts a precision line in front of the fragment shader', () => {
		const { gl } = setup();

		const sources = callsTo(gl, 'shaderSource').map(([, source]) => source);
		expect(sources).toHaveLength(2);
		expect(sources[1]).toBe(`precision highp float;\n${STREAM_CONVERGENCE_FRAGMENT_SHADER}`);
	});

	test('sizes the canvas from the box, with the pixel ratio capped at 2 and the size rounded', () => {
		vi.stubGlobal('devicePixelRatio', 3);
		const { canvas, gl, renderer } = setup();

		renderer.resize(200, 100);
		expect([canvas.width, canvas.height]).toEqual([400, 200]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 400, 200]);
		expect(lastUniform(gl, 'uniform2f', 'u_resolution')).toEqual([400, 200]);

		vi.stubGlobal('devicePixelRatio', 1.5);
		renderer.resize(101, 51);
		// Math.round(151.5) is 152. The ribbon field rounds down instead.
		expect([canvas.width, canvas.height]).toEqual([152, 77]);

		renderer.resize(0, 0);
		expect([canvas.width, canvas.height]).toEqual([1, 1]);
	});

	test('sets the time and fidelity uniforms from the current options', () => {
		const { gl, renderer, setOptions } = setup({ speed: 2, fidelity: 0.25 });

		renderer.render(1000);
		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([0.6]);
		expect(lastUniform(gl, 'uniform1f', 'u_interactive_fidelity')).toEqual([0.25]);

		setOptions({ speed: 1, fidelity: 1 });
		renderer.render(1000);
		expect(lastUniform(gl, 'uniform1f', 'u_time')).toEqual([0.3]);
		expect(lastUniform(gl, 'uniform1f', 'u_interactive_fidelity')).toEqual([1]);
		expect(callsTo(gl, 'drawArrays')).toEqual([
			['TRIANGLES', 0, 6],
			['TRIANGLES', 0, 6]
		]);
	});

	test('dispose deletes the GL objects', () => {
		const { gl, renderer } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
	});

	test('returns the no-op renderer when the browser gives no WebGL context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const canvas = document.createElement('canvas');

		expect(createStreamConvergenceRenderer(canvas, () => ({ ...STREAM_CONVERGENCE_DEFAULTS }))).toBe(NOOP_RENDERER);
	});
});
