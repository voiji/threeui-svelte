import { flushSync, mount, unmount } from 'svelte';
import { Texture, SRGBColorSpace } from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { created } from '../../test-utils/fakeThrelte.js';
import { GALLERY_IMAGE_URLS } from './images.js';
import { GALLERY_DEFAULTS, type GalleryOptions } from './options.js';

// jsdom has no WebGL, so the scene runs against a fake Threlte and a fake texture loader.
const { tasks, loads, invalidate } = vi.hoisted(() => ({
	tasks: [] as { callback: () => void; started: boolean }[],
	loads: [] as { url: string; texture: unknown; onLoad: () => void }[],
	invalidate: vi.fn()
}));

vi.mock('@threlte/core', async () => {
	const FakeObject = (await import('../../test-utils/FakeThrelteObject.svelte')).default;
	return {
		// Every <T.*> element is the same fake.
		T: new Proxy({}, { get: () => FakeObject }),
		useThrelte: () => ({ renderer: { capabilities: { getMaxAnisotropy: () => 16 } }, invalidate }),
		useTask: (callback: () => void) => {
			const task = { callback, started: true };
			tasks.push(task);
			return {
				start: () => {
					task.started = true;
				},
				stop: () => {
					task.started = false;
				}
			};
		}
	};
});

vi.mock('three', async (importOriginal) => {
	const actual = await importOriginal<typeof import('three')>();
	return {
		...actual,
		TextureLoader: class {
			load(url: string, onLoad: () => void) {
				const texture = new actual.Texture();
				loads.push({ url, texture, onLoad });
				return texture;
			}
		}
	};
});

import GalleryScene from './GalleryScene.svelte';

function mountScene(options: Partial<GalleryOptions> = {}, paused = false) {
	const props = $state({ options: { ...GALLERY_DEFAULTS, ...options }, paused });
	const component = mount(GalleryScene, { target: document.body, props });
	flushSync();
	const group = created.find((entry) => entry.hasOncreate)!;
	return { props, component, group, task: tasks[0] };
}

describe('GalleryScene', () => {
	let now: number;

	beforeEach(() => {
		created.length = 0;
		tasks.length = 0;
		loads.length = 0;
		invalidate.mockClear();
		now = 1000;
		vi.spyOn(performance, 'now').mockImplementation(() => now);
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => ({ matches: false }))
		);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// Gallery.tsx:78-89
	test('loads the five images, as sRGB textures with anisotropy 8', () => {
		mountScene();
		expect(loads.map((load) => load.url)).toEqual([...GALLERY_IMAGE_URLS]);
		for (const load of loads) {
			expect((load.texture as Texture).colorSpace).toBe(SRGBColorSpace);
			expect((load.texture as Texture).anisotropy).toBe(8);
		}
	});

	// Gallery.tsx:91-97 and :99-104
	test('renders 16 materials that share the 5 textures, with the React settings', () => {
		mountScene();
		const materials = created.filter((entry) => 'map' in entry.props);
		expect(materials).toHaveLength(16);
		materials.forEach((material, index) => {
			expect(material.props.map).toBe(loads[index % 5].texture);
			expect(material.props.opacity).toBe(0.85);
			expect(material.props.toneMapped).toBe(false);
			expect(material.props.transparent).toBe(true);
		});
		const meshes = created.filter((entry) => 'geometry' in entry.props);
		expect(meshes).toHaveLength(16);
		expect(new Set(meshes.map((mesh) => mesh.props.geometry)).size).toBe(1);
		expect(meshes[3].props['position.y']).toBeCloseTo((3 - 8) * 2.4, 10);
	});

	// Gallery.tsx:61-63
	test('uses the React camera', () => {
		mountScene();
		const camera = created.find((entry) => entry.props.fov !== undefined)!;
		expect(camera.props).toMatchObject({ fov: 35, near: 0.1, far: 100, 'position.z': 18, makeDefault: true });
	});

	test('asks for a frame when a texture loads, and disposes a texture that loads after unmount', () => {
		const { component } = mountScene();
		loads[0].onLoad();
		expect(invalidate).toHaveBeenCalledTimes(1);

		unmount(component);
		const dispose = vi.spyOn(loads[1].texture as Texture, 'dispose');
		invalidate.mockClear();
		loads[1].onLoad();
		expect(dispose).toHaveBeenCalled();
		expect(invalidate).not.toHaveBeenCalled();
	});

	// Gallery.tsx:108 and :113
	test('clamps the scale to 0.7 through 1.35', () => {
		const { props, group } = mountScene({ scale: 5 });
		expect(group.props.scale).toBe(1.35);
		props.options = { ...GALLERY_DEFAULTS, scale: 0.1 };
		flushSync();
		expect(group.props.scale).toBe(0.7);
	});

	// Gallery.tsx:106-115. 16.667 ms is one frame of the parity frame clock.
	test('moves the group by 0.18 turns per second of elapsed time', () => {
		const { group, task } = mountScene();
		now = 1000 + 1000 / 60;
		task.callback();
		const elapsed = 1 / 60;
		expect(group.ref.rotation.y).toBeCloseTo(elapsed * 0.18, 10);
		expect(group.ref.position.y).toBeCloseTo(Math.sin(elapsed) * 1.5, 10);
	});

	test('passes the speed to the elapsed time, and reads a changed speed in the next frame', () => {
		const { props, group, task } = mountScene({ speed: 3 });
		now = 1016;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(0.016 * 3 * 0.18, 10);
		props.options = { ...GALLERY_DEFAULTS, speed: 0 };
		flushSync();
		const before = group.ref.rotation.y;
		now = 1032;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(before, 10);
	});

	// Gallery.tsx:117-139
	test('stops the task when paused, starts it again, and adds no time for the first frame after', () => {
		const { props, group, task } = mountScene();
		expect(task.started).toBe(true);

		props.paused = true;
		flushSync();
		expect(task.started).toBe(false);

		props.paused = false;
		flushSync();
		expect(task.started).toBe(true);
		now = 9000;
		task.callback();
		expect(group.ref.rotation.y).toBe(0);
		now = 9016;
		task.callback();
		expect(group.ref.rotation.y).toBeCloseTo(0.016 * 0.18, 10);
	});

	// Gallery.tsx:76 and :128-131
	test('never runs the task in reduced motion', () => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
		);
		const { task } = mountScene();
		expect(task.started).toBe(false);
	});
});
