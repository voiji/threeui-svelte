import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import {
	ENERGY_ORB_DEFAULTS,
	createEnergyOrbRenderer,
	type ResolvedEnergyOrbOptions
} from './energyOrbRenderer.js';

type Media = EventTarget & { matches: boolean };

let contexts: RecordingContext[];
let media: Media;

function makeHost() {
	const host = document.createElement('div');
	const starCanvas = document.createElement('canvas');
	starCanvas.className = 'energy-orb__stars';
	const shaderCanvas = document.createElement('canvas');
	shaderCanvas.className = 'energy-orb__shader';
	host.append(starCanvas, shaderCanvas);
	document.body.append(host);
	return { host, starCanvas, shaderCanvas };
}

function setup(props: Partial<ResolvedEnergyOrbOptions> = {}) {
	const { starCanvas, shaderCanvas } = makeHost();
	let options: ResolvedEnergyOrbOptions = { ...ENERGY_ORB_DEFAULTS, ...props };
	const renderer = createEnergyOrbRenderer(starCanvas, () => options);
	const stars = contexts.find((context) => context.kind === '2d')!;
	const gl = contexts.find((context) => context.kind === 'webgl')!;
	const setOptions = (next: Partial<ResolvedEnergyOrbOptions>) => {
		options = { ...options, ...next };
	};
	return { renderer, stars, gl, starCanvas, shaderCanvas, setOptions };
}

/** The value of the last `uniform1f` call for the uniform `name`. */
function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('createEnergyOrbRenderer', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		media = Object.assign(new EventTarget(), { matches: false });
		vi.stubGlobal('matchMedia', vi.fn(() => media));
		vi.stubGlobal('devicePixelRatio', 1);
		// startedAt is performance.now() when the renderer is created.
		vi.spyOn(performance, 'now').mockReturnValue(1000);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('draws the stars in 2D on the first canvas and the orb in WebGL on the shader canvas', () => {
		const { stars, gl, starCanvas, shaderCanvas } = setup();

		expect(stars.canvas).toBe(starCanvas);
		expect(stars.attributes).toEqual({ alpha: true });
		expect(gl.canvas).toBe(shaderCanvas);
		expect(gl.attributes).toEqual({ alpha: true, premultipliedAlpha: false, antialias: true });
		expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
	});

	test('sizes both canvases for the device pixel ratio', () => {
		vi.stubGlobal('devicePixelRatio', 2);
		const { renderer, gl, starCanvas, shaderCanvas } = setup();

		renderer.resize(840, 500);

		// The WebGL canvas caps the ratio at 2, the star canvas at 1.5.
		expect([shaderCanvas.width, shaderCanvas.height]).toEqual([1680, 1000]);
		expect([starCanvas.width, starCanvas.height]).toEqual([1260, 750]);
		expect(callsTo(gl, 'viewport').at(-1)).toEqual([0, 0, 1680, 1000]);
		expect(callsTo(gl, 'uniform2f').at(-1)).toEqual([{ uniform: 'uR' }, 1680, 1000]);
	});

	test('draws one star for each 4200 square pixels, times the density, at most 180', () => {
		const { renderer, stars, setOptions } = setup();
		renderer.resize(840, 500);

		renderer.render(2000);
		expect(callsTo(stars, 'arc')).toHaveLength(100);

		setOptions({ starDensity: 2 });
		renderer.render(2016);
		expect(callsTo(stars, 'arc')).toHaveLength(280);

		setOptions({ starDensity: 0 });
		renderer.render(2032);
		expect(callsTo(stars, 'arc')).toHaveLength(280);
		expect(callsTo(stars, 'clearRect').at(-1)).toEqual([0, 0, 840, 500]);
	});

	test('sets the shader uniforms from the current options on each frame', () => {
		const { renderer, gl, setOptions } = setup({ speed: 1.5 });
		renderer.resize(840, 500);

		renderer.render(3000);
		expect(lastUniform(gl, 'uT')).toBe(3);
		expect(lastUniform(gl, 'uHue')).toBe(0);

		setOptions({ hue: 90, smokeScale: 0, smokeStrength: -1, glow: 2 });
		renderer.render(3000);
		expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
		expect(lastUniform(gl, 'uSmokeScale')).toBe(0.01);
		expect(lastUniform(gl, 'uSmokeStrength')).toBe(0);
		expect(lastUniform(gl, 'uGlow')).toBe(2);
		expect(callsTo(gl, 'drawArrays').at(-1)).toEqual(['TRIANGLES', 0, 3]);
	});

	test('under reduced motion, the stars stand still and the orb still moves', () => {
		media.matches = true;
		const { renderer, stars, gl } = setup();
		renderer.resize(840, 500);

		renderer.render(2000);
		const first = callsTo(stars, 'arc');
		const firstTime = lastUniform(gl, 'uT');
		renderer.render(9000);
		const second = callsTo(stars, 'arc').slice(first.length);

		expect(second).toEqual(first);
		expect(lastUniform(gl, 'uT')).not.toBe(firstTime);
	});

	test('follows a change of the reduced motion setting', () => {
		const { renderer, stars } = setup();
		renderer.resize(840, 500);

		media.dispatchEvent(Object.assign(new Event('change'), { matches: true }));
		renderer.render(2000);
		const first = callsTo(stars, 'arc');
		renderer.render(9000);

		expect(callsTo(stars, 'arc').slice(first.length)).toEqual(first);
	});

	test('dispose deletes the GL objects and removes the motion listener', () => {
		const remove = vi.spyOn(media, 'removeEventListener');
		const { renderer, gl } = setup();

		renderer.dispose();

		expect(callsTo(gl, 'deleteBuffer')).toHaveLength(1);
		expect(callsTo(gl, 'deleteShader')).toHaveLength(2);
		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
	});

	test('returns the no-op renderer when a context is missing', () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		const { starCanvas } = makeHost();

		expect(createEnergyOrbRenderer(starCanvas, () => ENERGY_ORB_DEFAULTS)).toBe(NOOP_RENDERER);
	});

	test('returns the no-op renderer when the host has no shader canvas', () => {
		const host = document.createElement('div');
		const starCanvas = document.createElement('canvas');
		host.append(starCanvas);

		expect(createEnergyOrbRenderer(starCanvas, () => ENERGY_ORB_DEFAULTS)).toBe(NOOP_RENDERER);
		expect(contexts).toHaveLength(0);
	});
});
