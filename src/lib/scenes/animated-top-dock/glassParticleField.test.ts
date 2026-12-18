import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Color, Group, Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from 'three';
import { createGlassParticleField, GLASS_PARTICLE_DEFAULTS } from './glassParticleField.js';

// jsdom has no WebGL. The field gets a renderer object that records what the field asks of it.
function fakeRenderer() {
	const calls: { name: string; args: unknown[] }[] = [];
	const record =
		(name: string) =>
		(...args: unknown[]) => {
			calls.push({ name, args });
		};
	const renderer = {
		autoClear: true,
		setClearColor: record('setClearColor'),
		setSize: record('setSize'),
		setRenderTarget: record('setRenderTarget'),
		render: (scene: Scene, camera: unknown) => {
			calls.push({ name: 'render', args: [scene, camera, renderer.autoClear] });
		},
		setPixelRatio: record('setPixelRatio'),
		dispose: record('dispose')
	};
	return { renderer: renderer as unknown as WebGLRenderer, calls };
}

describe('createGlassParticleField', () => {
	beforeEach(() => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		vi.stubGlobal('devicePixelRatio', 1);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('clears with the r128 color: the hex value used as linear RGB', () => {
		const { renderer, calls } = fakeRenderer();
		createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);

		const clear = calls.find((call) => call.name === 'setClearColor')!;
		const color = clear.args[0] as Color;
		expect([color.r, color.g, color.b]).toEqual([0x0a / 255, 0x0b / 255, 0x0f / 255]);
		expect(clear.args[1]).toBe(1);
		// Threlte owns the renderer: the field sets no pixel ratio.
		expect(calls.some((call) => call.name === 'setPixelRatio')).toBe(false);
	});

	test('sizes the canvas from the rounded box, as React did, and widens the view on a tall box', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);

		field.resize(1102, 619.875);
		expect(calls.filter((call) => call.name === 'setSize').map((call) => call.args)).toEqual([[1102, 620, false]]);
		// The same rounded size again does nothing.
		field.resize(1102.2, 620.1);
		expect(calls.filter((call) => call.name === 'setSize')).toHaveLength(1);

		field.render(1000);
		const camera = calls.filter((call) => call.name === 'render')[2].args[1] as PerspectiveCamera;
		expect(camera.aspect).toBeCloseTo(1102 / 620, 10);
		expect(camera.fov).toBe(42);

		field.resize(400, 800);
		expect(camera.fov).toBeCloseTo(42 / 0.62, 10);
	});

	test('sizes the target again when the pixel ratio changes at the same box size', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);
		field.resize(800, 450);
		const before = calls.filter((call) => call.name === 'setSize').length;

		// Threlte follows devicePixelRatio live, for example after a page zoom or a move to another
		// monitor. The render target and uRes must follow it, or the backdrop is scaled wrong.
		vi.stubGlobal('devicePixelRatio', 0.8);
		field.resize(800, 450);
		expect(calls.filter((call) => call.name === 'setSize')).toHaveLength(before + 1);
		// The same box and ratio again does nothing.
		field.resize(800, 450);
		expect(calls.filter((call) => call.name === 'setSize')).toHaveLength(before + 1);
	});

	test('draws the backdrop into the target, then to the canvas, then the beads without a clear', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);
		field.resize(800, 450);
		calls.length = 0;

		field.render(1000 + 1000 / 60);

		const names = calls.map((call) => call.name);
		expect(names).toEqual(['setRenderTarget', 'render', 'setRenderTarget', 'render', 'render']);
		const target = calls[0].args[0] as WebGLRenderTarget;
		expect([target.width, target.height]).toEqual([800, 450]);
		expect(calls[2].args[0]).toBeNull();
		expect(calls[1].args[0]).toBe(calls[3].args[0]);
		expect([calls[1].args[2], calls[3].args[2], calls[4].args[2]]).toEqual([true, true, false]);
		expect(renderer.autoClear).toBe(true);
	});

	test('keeps 34 beads, shows between 4 and 34 of them, and sets their uniforms from the options', () => {
		const { renderer, calls } = fakeRenderer();
		const options = { ...GLASS_PARTICLE_DEFAULTS };
		const field = createGlassParticleField(renderer, () => options);
		field.resize(800, 450);

		const beads = () => {
			const scene = calls.filter((call) => call.name === 'render').at(-1)!.args[0] as Scene;
			return (scene.children[0] as Group).children as Mesh[];
		};
		field.render(1000);
		expect(beads()).toHaveLength(34);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(22);
		const material = beads()[0].material as ShaderMaterial;
		expect(material.uniforms.uDispersion.value).toBe(0.05);
		expect(material.uniforms.uSpecular.value).toBe(0.85);
		expect(material.uniforms.uRim.value).toBe(0.5);

		options.count = 1;
		field.render(1000);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(4);
		options.count = 99;
		field.render(1000);
		expect(beads().filter((bead) => bead.visible)).toHaveLength(34);
	});

	// Three.js calls Math.random for the uuid of each object, so the field does make random calls.
	// The bead layout does not depend on them.
	test('places the beads with its own seeded sequence, whatever Math.random returns', () => {
		const random = vi.spyOn(Math, 'random');
		const first = fakeRenderer();
		const second = fakeRenderer();
		random.mockReturnValue(0.1);
		const a = createGlassParticleField(first.renderer, () => GLASS_PARTICLE_DEFAULTS);
		random.mockReturnValue(0.9);
		const b = createGlassParticleField(second.renderer, () => GLASS_PARTICLE_DEFAULTS);
		a.render(1000);
		b.render(1000);

		const positions = (calls: { name: string; args: unknown[] }[]) => {
			const scene = calls.filter((call) => call.name === 'render').at(-1)!.args[0] as Scene;
			return (scene.children[0] as Group).children.map((bead) => bead.position.toArray());
		};
		expect(positions(first.calls)).toEqual(positions(second.calls));
		expect(positions(first.calls)[0][0]).not.toBe(0);
	});

	test('disposes its own objects and leaves the renderer to Threlte', () => {
		const { renderer, calls } = fakeRenderer();
		const field = createGlassParticleField(renderer, () => GLASS_PARTICLE_DEFAULTS);
		field.render(1000);
		const target = calls.find((call) => call.name === 'setRenderTarget')!.args[0] as WebGLRenderTarget;
		const disposed = vi.fn();
		target.addEventListener('dispose', disposed);

		field.dispose();

		expect(disposed).toHaveBeenCalledTimes(1);
		expect(calls.some((call) => call.name === 'dispose')).toBe(false);
	});
});
