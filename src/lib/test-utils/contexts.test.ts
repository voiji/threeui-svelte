import { afterEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from './contexts.js';

// The fake stands in for a real context, so the tests use it through the DOM types.
function context2d(canvas = document.createElement('canvas')) {
	return canvas.getContext('2d') as CanvasRenderingContext2D;
}

function contextGl(canvas = document.createElement('canvas'), kind = 'webgl') {
	return canvas.getContext(kind) as WebGLRenderingContext;
}

describe('installRecordingContexts', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('gives a 2D context that records calls and property writes', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('2d', { alpha: false })!;

		context.fillStyle = '#123456';
		context.fillRect(0, 0, 10, 20);

		expect(contexts).toHaveLength(1);
		const recorded = contexts[0];
		expect(recorded.kind).toBe('2d');
		expect(recorded.attributes).toEqual({ alpha: false });
		expect(recorded.canvas).toBe(canvas);
		expect(recorded.sets).toEqual([{ name: 'fillStyle', value: '#123456' }]);
		expect(recorded.calls).toEqual([{ name: 'fillRect', args: [0, 0, 10, 20] }]);
		expect(context.fillStyle).toBe('#123456');
		expect(context.canvas).toBe(canvas);
	});

	test('returns the same context when one canvas asks twice for the same kind', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');

		expect(canvas.getContext('2d')).toBe(canvas.getContext('2d'));
		expect(contextGl(document.createElement('canvas'))).not.toBe(context2d(canvas));
		expect(contexts).toHaveLength(2);
	});

	test('returns null for another kind on the same canvas, and for kinds it does not fake', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		canvas.getContext('2d');

		expect(canvas.getContext('webgl')).toBeNull();
		expect(document.createElement('canvas').getContext('webgl2')).toBeNull();
		expect(document.createElement('canvas').getContext('toString')).toBeNull();
		expect(contexts).toHaveLength(1);
	});

	test('treats webgl and experimental-webgl as one context', () => {
		const contexts = installRecordingContexts();
		const canvas = document.createElement('canvas');
		const gl = contextGl(canvas, 'experimental-webgl');

		expect(contexts[0].kind).toBe('experimental-webgl');
		expect(canvas.getContext('webgl')).toBe(gl);
		expect(contexts).toHaveLength(1);
	});

	test.each(['webgl', 'experimental-webgl'])('answers the WebGL setup calls of a renderer on %s', (kind) => {
		installRecordingContexts();
		const gl = contextGl(document.createElement('canvas'), kind);

		const shader = gl.createShader(gl.VERTEX_SHADER)!;
		const program = gl.createProgram()!;

		expect(gl.VERTEX_SHADER).toBe('VERTEX_SHADER');
		expect(gl.TRIANGLES).toBe('TRIANGLES');
		expect(shader).not.toBe(gl.createShader(gl.FRAGMENT_SHADER));
		expect(gl.getShaderParameter(shader, gl.COMPILE_STATUS)).toBe(true);
		expect(gl.getProgramParameter(program, gl.LINK_STATUS)).toBe(true);
		expect(gl.checkFramebufferStatus(gl.FRAMEBUFFER)).toBe(gl.FRAMEBUFFER_COMPLETE);
		expect(gl.getShaderInfoLog(shader)).toBe('');
		expect(gl.getUniformLocation(program, 'u_time')).toEqual({ uniform: 'u_time' });
		expect(gl.getAttribLocation(program, 'position')).toBe(0);
	});

	test('answers the 2D calls whose results a renderer reads', () => {
		installRecordingContexts();
		const context = context2d();

		const gradient = context.createLinearGradient(0, 0, 0, 10);
		gradient.addColorStop(0, '#000');
		const image = context.getImageData(0, 0, 3, 2);
		const blank = context.createImageData(4, 1);

		expect(context.measureText('MMM').width).toBe(24);
		expect(gradient).not.toBe(context.createRadialGradient(0, 0, 0, 0, 0, 1));
		expect(image.data).toEqual(new Uint8ClampedArray(3 * 2 * 4));
		expect(blank.data).toHaveLength(4 * 1 * 4);
		expect(context.createImageData(image).data).toHaveLength(3 * 2 * 4);
	});

	test('reads a property that the code did not write as the browser default', () => {
		installRecordingContexts();
		const context = context2d();

		expect(context.globalAlpha).toBe(1);
		expect(context.globalCompositeOperation).toBe('source-over');
		expect(context.font).toBe('10px sans-serif');
	});

	test('is not thenable, so await and expect treat it as a plain object', async () => {
		const contexts = installRecordingContexts();
		const context = context2d();

		expect(await Promise.resolve(context)).toBe(context);
		expect(contexts[0]).toBe(context);
	});

	test('vi.restoreAllMocks puts back the original getContext', () => {
		const original = HTMLCanvasElement.prototype.getContext;
		installRecordingContexts();

		vi.restoreAllMocks();

		expect(HTMLCanvasElement.prototype.getContext).toBe(original);
	});
});

describe('callsTo', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('returns the argument lists of each call to one method, in order', () => {
		const contexts = installRecordingContexts();
		const gl = contextGl();

		gl.uniform1f({} as WebGLUniformLocation, 1);
		gl.viewport(0, 0, 4, 4);
		gl.uniform1f({} as WebGLUniformLocation, 2);
		const recorded: RecordingContext = contexts[0];

		expect(callsTo(recorded, 'uniform1f')).toEqual([
			[{}, 1],
			[{}, 2]
		]);
		expect(callsTo(recorded, 'drawArrays')).toEqual([]);
	});
});
