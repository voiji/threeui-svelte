import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	CRT_DEFAULTS,
	CRT_VARIANTS,
	createCrtRenderer,
	crtStyle,
	resolveCrtVariant,
	type CrtOptions
} from './crtRenderer.js';
import { CRT_SCREENS, CRT_STYLES } from './crtScreens.js';

// The painters of the other screens need a full 2D context. They have their own file.
vi.mock('./crtScreens.js', async (importOriginal) => {
	const actual = await importOriginal<typeof import('./crtScreens.js')>();
	return {
		...actual,
		CRT_SCREENS: { cinematic: vi.fn(), 'blue-screen': vi.fn(), nintendo: vi.fn() }
	};
});

let contexts: RecordingContext[];
let canvas: HTMLCanvasElement;

function create(options: Partial<CrtOptions> = {}) {
	const current: CrtOptions = { ...CRT_DEFAULTS, ...options };
	const renderer = createCrtRenderer(canvas, () => current);
	// The renderer asks for the WebGL context first and the 2D screen context second.
	const [gl, screen] = contexts.slice(-2);
	return { renderer, current, gl, screen };
}

function uniformCalls(gl: RecordingContext, method: string, name: string) {
	return callsTo(gl, method).filter((args) => (args[0] as { uniform: string }).uniform === name);
}

describe('resolveCrtVariant', () => {
	test('keeps each known variant', () => {
		for (const variant of CRT_VARIANTS) expect(resolveCrtVariant(variant)).toBe(variant);
	});

	test('maps an unknown name to terminal, inherited names included', () => {
		for (const name of ['bogus', '', 'toString', 'constructor', '__proto__', 'hasOwnProperty']) {
			expect(resolveCrtVariant(name)).toBe('terminal');
		}
	});

	test('crtStyle gives the terminal style for an unknown name', () => {
		expect(crtStyle('toString' as never)).toBe(CRT_STYLES.terminal);
		expect(crtStyle('nintendo')).toBe(CRT_STYLES.nintendo);
	});
});

describe('createCrtRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		canvas = document.createElement('canvas');
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('asks for a WebGL context and a 2D context for the screen', () => {
		create();

		expect(contexts.map((context) => context.kind)).toEqual(['webgl', '2d']);
		expect(contexts[0].attributes).toEqual({
			antialias: false,
			alpha: false,
			depth: false,
			premultipliedAlpha: false
		});
	});

	test('throws when the browser gives no WebGL context, as the React version did', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

		expect(() => createCrtRenderer(canvas, () => CRT_DEFAULTS)).toThrow('CRT requires WebGL');
	});

	test('applies the terminal style to the shader when it is created', () => {
		const { gl } = create();

		expect(uniformCalls(gl, 'uniform2f', 'uCurve')[0].slice(1)).toEqual([0.115, 0.165]);
		expect(uniformCalls(gl, 'uniform1f', 'uGain')[0][1]).toBe(1.34);
	});

	test('sizes the canvas and the screen from the host size and pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, gl, screen } = create();

		renderer.resize(1000, 500);

		expect([canvas.width, canvas.height]).toEqual([1920, 960]);
		expect([screen.canvas.width, screen.canvas.height]).toEqual([1920, 960]);
		expect(uniformCalls(gl, 'uniform2f', 'uRes').at(-1)!.slice(1)).toEqual([1920, 960]);
		expect(uniformCalls(gl, 'uniform1f', 'uScan').at(-1)![1]).toBe(220);
		expect(uniformCalls(gl, 'uniform1f', 'uTriad').at(-1)![1]).toBeCloseTo(6.144);
	});

	test('keeps the backing store at 640 pixels wide or more', () => {
		vi.stubGlobal('devicePixelRatio', 1);
		const { renderer } = create();

		renderer.resize(100, 50);

		expect([canvas.width, canvas.height]).toEqual([640, 320]);
	});

	test('scales the backing store down above 2.4 million pixels', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer } = create();

		renderer.resize(2000, 2000);

		expect([canvas.width, canvas.height]).toEqual([1549, 1549]);
		expect(canvas.width * canvas.height).toBeLessThanOrEqual(2_400_000);
	});

	test('uploads the screen as a texture and draws one triangle', () => {
		const { renderer, gl, screen } = create({ motion: 0.5 });
		renderer.resize(1000, 500);

		renderer.render(100);

		expect(callsTo(gl, 'texImage2D').at(-1)).toEqual([
			'TEXTURE_2D',
			0,
			'RGBA',
			'RGBA',
			'UNSIGNED_BYTE',
			screen.canvas
		]);
		expect(uniformCalls(gl, 'uniform1f', 'uMotion').at(-1)![1]).toBe(0.5);
		expect(callsTo(gl, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 3]);
	});

	test('sets the time uniform from the options speed and the start time', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const { renderer, gl } = create({ speed: 2 });
		renderer.resize(1000, 500);

		renderer.render(3000);

		expect(uniformCalls(gl, 'uniform1f', 'uTime').at(-1)![1]).toBeCloseTo(4);
	});

	test('types the terminal text faster with a higher type speed', () => {
		const slow = create({ typeSpeed: 1 });
		slow.renderer.resize(1000, 500);
		slow.renderer.render(100);
		const fast = create({ typeSpeed: 3 });
		fast.renderer.resize(1000, 500);
		fast.renderer.render(100);

		// Each glyph is drawn twice: a halo pass and a core pass. One frame types floor(4.4 * typeSpeed) glyphs.
		const glyphs = (screen: RecordingContext) =>
			callsTo(screen, 'fillText').reduce((total, args) => total + String(args[0]).length, 0) / 2;
		expect(glyphs(slow.screen)).toBe(4);
		expect(glyphs(fast.screen)).toBe(13);
	});

	test('switches to the nintendo screen and style when the variant option changes', () => {
		const { renderer, current, gl, screen } = create();
		renderer.resize(1000, 500);
		renderer.render(0);

		current.variant = 'nintendo';
		renderer.render(16);

		expect([screen.canvas.width, screen.canvas.height]).toEqual([320, 180]);
		expect(CRT_SCREENS.nintendo).toHaveBeenCalledTimes(1);
		expect(vi.mocked(CRT_SCREENS.nintendo).mock.calls[0].slice(1, 3)).toEqual([320, 180]);
		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.07, 0.1]);
		expect(callsTo(gl, 'texParameteri').at(-1)).toEqual(['TEXTURE_2D', 'TEXTURE_MAG_FILTER', 'NEAREST']);
	});

	test('shows the terminal style for the unknown variant toString', () => {
		const { renderer, gl } = create({ variant: 'toString' as never });
		renderer.resize(1000, 500);

		expect(() => renderer.render(0)).not.toThrow();

		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.115, 0.165]);
		expect(callsTo(gl, 'drawArrays')).toHaveLength(1);
	});

	test('falls back to terminal when the variant changes to toString', () => {
		const { renderer, current, gl } = create({ variant: 'nintendo' });
		renderer.resize(1000, 500);
		renderer.render(0);

		current.variant = 'toString' as never;
		renderer.render(16);

		expect(uniformCalls(gl, 'uniform2f', 'uCurve').at(-1)!.slice(1)).toEqual([0.115, 0.165]);
	});

	test('dispose deletes every GL object', () => {
		const { renderer, gl } = create();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteTexture')).toHaveLength(1);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
	});
});
