import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createSketchbookDocument } from '../iframes/sketchbook/sketchbookDocument.js';
import { buildSceneDocument } from '../iframes/sylva-living-world/document.js';
import * as lib from '../index.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import Sketchbook from './Sketchbook.svelte';
import SylvaLivingWorldScene from './SylvaLivingWorldScene.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	return { component, root, frame };
}

/** A fake reduced-motion query. `set` changes the value and fires `change`, as a browser does. */
function stubReducedMotion(matches: boolean) {
	const media = Object.assign(new EventTarget(), {
		matches,
		media: '(prefers-reduced-motion: reduce)'
	});
	vi.stubGlobal('matchMedia', () => media);
	return {
		set(value: boolean) {
			media.matches = value;
			media.dispatchEvent(new Event('change'));
		}
	};
}

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('Sketchbook', () => {
	test('builds the page with the default asset folder', () => {
		const { component, root, frame } = render(Sketchbook, { class: 'hero' });

		expect(root.classList.contains('sketchbook')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#ece7dc');
		expect(frame.title).toBe('Interactive Singapore sketchbook');
		expect(frame.classList.contains('sketchbook__frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(createSketchbookDocument('/sketchbook/'));
		expect(frame.getAttribute('srcdoc')).toContain('url(/sketchbook/instrument-serif.woff2)');
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});

	test('loads the assets from assetBaseUrl', () => {
		const { component, frame } = render(Sketchbook, { assetBaseUrl: 'https://cdn.example.com/sb' });

		expect(frame.getAttribute('srcdoc')).toContain(
			'url(https://cdn.example.com/sb/instrument-serif.woff2)'
		);
		unmount(component);
	});
});

describe('SylvaLivingWorldScene', () => {
	test('inlines Three.js into the scene page and pauses off screen', () => {
		stubReducedMotion(false);
		const { component, root, frame } = render(SylvaLivingWorldScene, {
			class: 'hero',
			style: 'height: 40px'
		});
		const source = frame.getAttribute('srcdoc')!;

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.classList.contains('sylva-living-world-scene')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.getAttribute('role')).toBe('img');
		expect(root.getAttribute('aria-label')).toBe(
			'Sylva Living Green with ferns, flowers, pollen, and a butterfly'
		);
		expect(root.dataset.variant).toBe('living-green');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.height).toBe('40px');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#4a4d44');
		expect(frame.title).toBe('Sylva Living Green');
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(source).toBe(buildSceneDocument(false));
		expect(source).toContain('<script data-threeui-three-runtime>');
		expect(source).not.toContain('<script src="inner-green-assets/three.min.js"></script>');
		expect(FakeIntersectionObserver.instances[0].options?.rootMargin).toBe('0px');
		unmount(component);
	});

	test('removes the iframe off screen', () => {
		stubReducedMotion(false);
		const { component } = render(SylvaLivingWorldScene);

		FakeIntersectionObserver.instances[0].emit(false);
		flushSync();

		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('stops the loop when the user prefers reduced motion', () => {
		stubReducedMotion(true);
		const { component, frame } = render(SylvaLivingWorldScene);

		expect(frame.getAttribute('srcdoc')).toBe(buildSceneDocument(true));
		expect(frame.getAttribute('srcdoc')).toContain('if (!REDUCED) requestAnimationFrame(loop);');
		unmount(component);
	});

	test('mounts a new iframe when the reduced motion setting changes', () => {
		const query = stubReducedMotion(false);
		const { component, frame } = render(SylvaLivingWorldScene);

		query.set(true);
		flushSync();
		const next = document.body.querySelector('iframe')!;

		expect(next).not.toBe(frame);
		expect(next.getAttribute('srcdoc')).toBe(buildSceneDocument(true));
		unmount(component);
	});
});

describe('package root', () => {
	test('exports the components of this group', () => {
		expect('Sketchbook' in lib).toBe(true);
		expect('SylvaLivingWorldScene' in lib).toBe(true);
	});
});
