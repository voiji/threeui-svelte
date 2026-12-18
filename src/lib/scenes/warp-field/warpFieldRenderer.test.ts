import {
	AmbientLight,
	CustomBlending,
	DirectionalLight,
	FogExp2,
	Group,
	LineBasicMaterial,
	LineSegments,
	Mesh,
	OneFactor,
	PerspectiveCamera,
	PointLight,
	Points,
	PointsMaterial,
	Scene,
	SrcAlphaFactor,
	type Material
} from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts } from '../../test-utils/contexts.js';
import { legacyColor } from '../legacyColor.js';
import {
	createWarpFieldRenderer,
	WARP_FIELD_DEFAULTS,
	type WarpFieldOptions,
	type WarpFieldVariant
} from './warpFieldRenderer.js';

function setup(overrides: Partial<WarpFieldOptions> = {}) {
	const scene = new Scene();
	const camera = new PerspectiveCamera();
	let options: WarpFieldOptions = { ...WARP_FIELD_DEFAULTS, ...overrides };
	const field = createWarpFieldRenderer(scene, camera, () => options);
	const group = scene.children.find((child): child is Group => child instanceof Group)!;
	return {
		scene,
		camera,
		field,
		group,
		setOptions(next: Partial<WarpFieldOptions>) {
			options = { ...options, ...next };
		}
	};
}

function streaksOf(group: Group) {
	return group.children.find((child): child is LineSegments => child instanceof LineSegments)!;
}

describe('createWarpFieldRenderer', () => {
	beforeEach(() => {
		// The glyph, spark, tunnel and glow textures draw on 2D canvases. jsdom has none.
		installRecordingContexts();
		// A constant value puts every object of a layer at the same place, so the checks know it.
		vi.spyOn(Math, 'random').mockReturnValue(0.37);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	// Three.js draws an object id from Math.random too, so a count of random calls depends on
	// Three.js internals. These checks count the objects that each layer builds instead.
	test.each<[WarpFieldVariant, number, number]>([
		['streaks', 400, 1 + 40],
		['letters', 260, 1 + 260],
		['keycaps', 220, 1 + 95 + 1],
		['hyperspace', 1200, 1 + 2]
	])('%s builds %i streaks and its payload layer', (variant, streaks, children) => {
		const { group } = setup({ variant });
		expect(streaksOf(group).geometry.getAttribute('position').count).toBe(streaks * 2);
		// The streak lines, then the tiles, letters, caps and sparks, or tunnel and glow.
		expect(group.children).toHaveLength(children);
	});

	test('each keycap carries one legend, and the spark layer has 750 points', () => {
		const { group } = setup({ variant: 'keycaps' });
		const sparks = group.children.find((child): child is Points => child instanceof Points)!;
		expect(sparks.geometry.getAttribute('position').count).toBe(750);
		const caps = group.children.filter((child) => !(child instanceof LineSegments) && !(child instanceof Points));
		expect(caps).toHaveLength(95);
		for (const cap of caps) {
			expect(cap.children).toHaveLength(1);
			// The body material has the r128 point light falloff.
			expect(((cap as Mesh).material as Material).customProgramCacheKey()).toBe('r128-point-light-falloff');
		}
	});

	test('uses the r128 background and fog colors, read as linear values', () => {
		const { scene } = setup({ variant: 'keycaps' });
		expect(scene.background).toEqual(legacyColor(0x03070c));
		expect(scene.fog).toBeInstanceOf(FogExp2);
		expect((scene.fog as FogExp2).color).toEqual(legacyColor(0x03070c));
		expect((scene.fog as FogExp2).density).toBe(0.001);
	});

	test('falls back to streaks for an unknown variant', () => {
		const { scene } = setup({ variant: 'toString' as WarpFieldVariant });
		expect(scene.background).toEqual(legacyColor(0x02040a));
	});

	test('sets up the camera as React created it', () => {
		const { camera } = setup();
		expect(camera.fov).toBe(75);
		expect(camera.near).toBe(0.1);
		expect(camera.far).toBe(2000);
		expect(camera.position.toArray()).toEqual([0, 0, 0]);
		expect(camera.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);
	});

	test('streak colors come from the palette as linear values', () => {
		const { group } = setup();
		const colors = streaksOf(group).geometry.getAttribute('color');
		// 0.37 picks palette index 1, 0x059669.
		const expected = legacyColor(0x059669);
		// The attribute stores 32-bit floats.
		expect(colors.getX(0)).toBeCloseTo(expected.r, 6);
		expect(colors.getY(0)).toBeCloseTo(expected.g, 6);
		expect(colors.getZ(0)).toBeCloseTo(expected.b, 6);
	});

	test('gives every additive material the r128 blend factors', () => {
		const additive: Material[] = [];
		for (const variant of ['streaks', 'keycaps', 'hyperspace'] as const) {
			const { scene } = setup({ variant });
			scene.traverse((object) => {
				const material = (object as { material?: Material }).material;
				if (material?.blending === CustomBlending) additive.push(material);
			});
		}
		// Streak lines in all three, the keycap sparks, the hyperspace tunnel and glow.
		expect(additive).toHaveLength(6);
		for (const material of additive) {
			expect(material.blendSrc).toBe(SrcAlphaFactor);
			expect(material.blendDst).toBe(OneFactor);
			expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
			expect(material.blendDstAlpha).toBe(OneFactor);
		}
	});

	test('converts the keycap lights to r187 units', () => {
		const { scene } = setup({ variant: 'keycaps' });
		const ambient = scene.children.find((child) => child instanceof AmbientLight) as AmbientLight;
		const [key, rim] = scene.children.filter((child) => child instanceof DirectionalLight) as DirectionalLight[];
		const flash = scene.children.find((child) => child instanceof PointLight) as PointLight;
		expect(ambient.intensity).toBeCloseTo(Math.PI, 10);
		expect(ambient.color).toEqual(legacyColor(0x0f1a17));
		expect(key.intensity).toBeCloseTo(1.9 * Math.PI, 10);
		expect(rim.intensity).toBeCloseTo(0.45 * Math.PI, 10);
		expect(flash.intensity).toBeCloseTo(0.8 * Math.PI, 10);
		// The r128 default decay, with the r128 falloff of r128PointLightFalloff.ts.
		expect(flash.distance).toBe(900);
		expect(flash.decay).toBe(1);
	});

	test('update moves the streaks by speed times the variant scale', () => {
		const { field, group } = setup();
		const positions = streaksOf(group).geometry.getAttribute('position');
		// 0.37 puts the first streak at z = (0.37 - 0.5) * 2000 = -260.
		expect(positions.getZ(0)).toBeCloseTo(-260, 3);
		field.update();
		expect(positions.getZ(0)).toBeCloseTo(-245, 3);
		field.update();
		expect(positions.getZ(0)).toBeCloseTo(-230, 3);
	});

	test('update reads fov and opacity from the options each frame', () => {
		const { field, group, camera, setOptions } = setup();
		const material = streaksOf(group).material as LineBasicMaterial;
		expect(material.opacity).toBeCloseTo(0.6, 10);
		setOptions({ fov: 90, streakOpacity: 0.3 });
		field.update();
		expect(camera.fov).toBe(90);
		expect(material.opacity).toBeCloseTo(0.3, 10);
	});

	test('the keycap sparks run 1.35 times faster than the caps', () => {
		const { field, group } = setup({ variant: 'keycaps', speed: 10 });
		const sparks = group.children.find((child): child is Points => child instanceof Points)!;
		expect(sparks.material).toBeInstanceOf(PointsMaterial);
		const positions = sparks.geometry.getAttribute('position');
		const before = positions.getZ(0);
		field.update();
		expect(positions.getZ(0) - before).toBeCloseTo(10 * 0.7 * 1.35, 3);
	});

	test('dispose removes the field, the lights, the background and the fog', () => {
		const { scene, field } = setup({ variant: 'keycaps' });
		field.dispose();
		expect(scene.children).toEqual([]);
		expect(scene.background).toBeNull();
		expect(scene.fog).toBeNull();
	});
});
