import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LinearSRGBColorSpace, NoToneMapping, SRGBColorSpace, ACESFilmicToneMapping } from 'three';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import ThreeCanvas from './ThreeCanvas.svelte';

// jsdom has no WebGL, so the Threlte canvas is replaced by a component that renders its children.
// ViewportFloor runs inside it and registers a task. The fakes record that task.
const threlte = vi.hoisted(() => ({
	renderer: { setRenderTarget: vi.fn() },
	autoRenderTask: { key: 'auto-render' },
	tasks: [] as { callback: () => void; options: Record<string, unknown> }[]
}));
vi.mock('@threlte/core', async () => ({
	Canvas: (await import('../test-utils/FakeThrelteCanvas.svelte')).default,
	useThrelte: () => ({ renderer: threlte.renderer, autoRenderTask: threlte.autoRenderTask }),
	useTask: (callback: () => void, options: Record<string, unknown>) => {
		threlte.tasks.push({ callback, options });
	}
}));

// A scene that shows the paused value that ThreeCanvas passes to it.
const scene = createRawSnippet((state: () => { paused: boolean }) => ({
	render: () => '<p data-scene></p>',
	setup(node) {
		$effect(() => {
			node.setAttribute('data-paused', String(state().paused));
		});
	}
}));

function mountCanvas(props: Record<string, unknown> = {}) {
	const component = mount(ThreeCanvas, { target: document.body, props: { children: scene, ...props } });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return component;
}

describe('ThreeCanvas', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		threlte.tasks.length = 0;
		threlte.renderer.setRenderTarget.mockClear();
	});

	test('renders a host <div> with the class and style, and the canvas inside it', () => {
		const component = mountCanvas({ class: 'extra', style: 'filter: hue-rotate(30deg)' });

		const host = document.body.querySelector('div.three-canvas');
		expect(host?.classList.contains('extra')).toBe(true);
		expect(host?.getAttribute('style')).toContain('filter: hue-rotate(30deg)');
		expect(host?.querySelector('[data-fake-threlte-canvas] [data-scene]')).not.toBeNull();
		unmount(component);
	});

	test('passes the r128 defaults to the Threlte canvas', () => {
		const component = mountCanvas();

		const canvas = document.body.querySelector('[data-fake-threlte-canvas]');
		expect(canvas?.getAttribute('data-color-space')).toBe(LinearSRGBColorSpace);
		expect(canvas?.getAttribute('data-tone-mapping')).toBe(String(NoToneMapping));
		// [0, 2] gives Math.min(devicePixelRatio, 2), the ratio of the React renderers, also below 1.
		expect(canvas?.getAttribute('data-dpr')).toBe('0,2');
		expect(canvas?.getAttribute('data-create-renderer')).toBe('function');
		unmount(component);
	});

	test('passes the color space, tone mapping and pixel ratio that it gets', () => {
		const component = mountCanvas({
			colorSpace: SRGBColorSpace,
			toneMapping: ACESFilmicToneMapping,
			dpr: 1
		});

		const canvas = document.body.querySelector('[data-fake-threlte-canvas]');
		expect(canvas?.getAttribute('data-color-space')).toBe(SRGBColorSpace);
		expect(canvas?.getAttribute('data-tone-mapping')).toBe(String(ACESFilmicToneMapping));
		expect(canvas?.getAttribute('data-dpr')).toBe('1');
		unmount(component);
	});

	test('pauses the scene while the host is off screen', () => {
		const component = mountCanvas();
		const sceneNode = () => document.body.querySelector('[data-scene]');
		expect(sceneNode()?.getAttribute('data-paused')).toBe('false');

		FakeIntersectionObserver.instances[0].emit(false);
		flushSync();
		expect(sceneNode()?.getAttribute('data-paused')).toBe('true');

		FakeIntersectionObserver.instances[0].emit(true);
		flushSync();
		expect(sceneNode()?.getAttribute('data-paused')).toBe('false');
		unmount(component);
	});

	test('pauses the scene while the document is hidden', () => {
		const component = mountCanvas();

		setDocumentHidden(true);
		flushSync();
		expect(document.body.querySelector('[data-scene]')?.getAttribute('data-paused')).toBe('true');

		setDocumentHidden(false);
		flushSync();
		expect(document.body.querySelector('[data-scene]')?.getAttribute('data-paused')).toBe('false');
		unmount(component);
	});

	test('stops observing the host on unmount', () => {
		const component = mountCanvas();
		const observer = FakeIntersectionObserver.instances[0];

		unmount(component);

		expect(observer.disconnected).toBe(true);
	});

	test('floors the viewport right before Threlte draws each frame, as r128 and r149 did', () => {
		const component = mountCanvas();

		expect(threlte.tasks).toHaveLength(1);
		const [{ callback, options }] = threlte.tasks;
		expect(options).toEqual({ before: threlte.autoRenderTask, autoInvalidate: false });
		callback();
		expect(threlte.renderer.setRenderTarget).toHaveBeenCalledWith(null);
		unmount(component);
	});
});
