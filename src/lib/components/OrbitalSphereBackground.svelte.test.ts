import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import OrbitalSphereBackground from './OrbitalSphereBackground.svelte';

// jsdom has no WebGL. The path is relative to this test file and names the same module that
// the component imports, so the component gets the stub.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

describe('OrbitalSphereBackground', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React root with the canvas host inside it', () => {
		const component = mount(OrbitalSphereBackground, {
			target: document.body,
			props: { class: 'extra', id: 'sphere' }
		});
		flushSync();

		const root = document.body.querySelector('div.threeui-background.orbital-sphere');
		expect(root?.classList.contains('extra')).toBe(true);
		expect(root?.id).toBe('sphere');
		expect(root?.querySelector('[data-three-canvas]')).not.toBeNull();
		unmount(component);
	});

	test('puts the hue filter of React on the canvas host, with the r128 color space', () => {
		const component = mount(OrbitalSphereBackground, { target: document.body, props: { hue: 45 } });
		flushSync();

		const host = document.body.querySelector('[data-three-canvas]');
		expect(host?.getAttribute('style')).toContain('filter: hue-rotate(45deg)');
		// The component leaves the color space to the ThreeCanvas default.
		expect(host?.hasAttribute('data-color-space')).toBe(false);
		unmount(component);
	});

	test('passes no option to the root as an HTML attribute', () => {
		const component = mount(OrbitalSphereBackground, {
			target: document.body,
			props: { speed: 2, hue: 10, scale: 1.5 }
		});
		flushSync();

		const root = document.body.querySelector('div.orbital-sphere');
		expect(root?.hasAttribute('speed')).toBe(false);
		expect(root?.hasAttribute('hue')).toBe(false);
		expect(root?.hasAttribute('scale')).toBe(false);
		unmount(component);
	});
});
