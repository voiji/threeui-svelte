import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers } from '../test-utils/observers.js';

// jsdom has no WebGL. The stub keeps the host element of ThreeCanvas and drops the scene.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

import Gallery from './Gallery.svelte';

function mountGallery(props: Record<string, unknown> = {}) {
	const component = mount(Gallery, { target: document.body, props });
	flushSync();
	const host = document.body.querySelector<HTMLElement>(':scope > div')!;
	const canvas = host.querySelector<HTMLElement>('.gallery__canvas')!;
	return { component, host, canvas };
}

describe('Gallery', () => {
	beforeEach(() => {
		installFakeObservers();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// Gallery.tsx:184-203
	test('renders the React host, with the fixed attributes', () => {
		const { host } = mountGallery();
		expect(host.className).toMatch(/^threeui-background gallery( svelte-\w+)?$/);
		expect(host.getAttribute('data-mode')).toBe('light');
		expect(host.getAttribute('role')).toBe('img');
		expect(host.getAttribute('aria-label')).toBe('Rotating cylindrical image gallery');
	});

	test('renders one hidden canvas box that holds the canvas, with the filter of the defaults', () => {
		const { host, canvas } = mountGallery();
		expect([...host.children]).toEqual([canvas]);
		expect(canvas.getAttribute('aria-hidden')).toBe('true');
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 1; filter: hue-rotate(0deg) saturate(1) brightness(1);'
		);
		expect(canvas.querySelector(':scope > [data-three-canvas]')).not.toBeNull();
	});

	test('puts the opacity and the filter in the style, and clamps them', () => {
		const { canvas } = mountGallery({ opacity: 0.4, hue: 45, saturation: 1.5, brightness: 1.2 });
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 0.4; filter: hue-rotate(45deg) saturate(1.5) brightness(1.2);'
		);
	});

	test('clamps each value to the range of its catalog control', () => {
		const { canvas } = mountGallery({ opacity: 0, hue: -400, saturation: 5, brightness: 0 });
		expect(canvas.getAttribute('style')).toBe(
			'opacity: 0.05; filter: hue-rotate(-180deg) saturate(2) brightness(0.35);'
		);
	});

	test('updates the style when a prop changes', () => {
		const props = $state({ hue: 0 });
		const { canvas } = mountGallery(props);
		props.hue = 90;
		flushSync();
		expect(canvas.getAttribute('style')).toContain('hue-rotate(90deg)');
	});

	test('does not write the scene options as attributes', () => {
		const { host } = mountGallery({ speed: 2, scale: 1.2, opacity: 0.5, hue: 10 });
		for (const name of ['speed', 'scale', 'opacity', 'hue', 'saturation', 'brightness']) {
			expect(host.hasAttribute(name)).toBe(false);
		}
	});

	test('adds the class, the style and other attributes to the host', () => {
		const { host } = mountGallery({
			class: 'hero-gallery',
			style: 'top: 4px',
			id: 'g',
			'aria-label': 'Our work'
		});
		expect(host.classList.contains('threeui-background')).toBe(true);
		expect(host.classList.contains('gallery')).toBe(true);
		expect(host.classList.contains('hero-gallery')).toBe(true);
		expect(host.getAttribute('style')).toBe('top: 4px;');
		expect(host.id).toBe('g');
		expect(host.getAttribute('aria-label')).toBe('Our work');
	});

	test('unmounts without error', () => {
		const { component } = mountGallery();
		expect(() => unmount(component)).not.toThrow();
		expect(document.body.children).toHaveLength(0);
	});
});
