import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import TempleNightScene from './TempleNightScene.svelte';

// jsdom has no WebGL. A fake factory takes the place of the 2,536-line scene module.
const factory = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('../scenes/temple-night/templeNightRenderer.js', () => ({
	createTempleNightRenderer: factory.create
}));

function fakeRenderer(reducedMotion = false) {
	return {
		render: vi.fn(),
		resize: vi.fn(),
		reducedMotion,
		setPointer: vi.fn(),
		dispose: vi.fn()
	};
}

// Svelte adds a scoped class, svelte-<hash>, to each element that the style block matches.
function classesOf(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

function render(props: Record<string, unknown> = {}) {
	const component = mount(TempleNightScene, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('canvas') as HTMLCanvasElement;
	return { component, root, canvas };
}

describe('TempleNightScene', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;
	let renderer: ReturnType<typeof fakeRenderer>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		renderer = fakeRenderer();
		factory.create.mockReset();
		factory.create.mockImplementation(() => renderer);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React markup in the loading state', () => {
		const { component, root, canvas } = render();
		expect(classesOf(root)).toEqual(['temple-night-scene']);
		expect(root.dataset.state).toBe('loading');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas']);
		expect(canvas.getAttribute('aria-label')).toBe('Interactive Kage mountain temple world after dark');
		expect(root.querySelector('.temple-night-unavailable')).toBeNull();
		expect(factory.create).toHaveBeenCalledExactlyOnceWith(canvas);
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but not variant', () => {
		const { component, root } = render({ class: 'hero', id: 'temple', 'aria-hidden': 'true', variant: 'temple-night' });
		expect(classesOf(root)).toEqual(['temple-night-scene', 'hero']);
		expect(root.id).toBe('temple');
		expect(root.getAttribute('aria-hidden')).toBe('true');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('resizes once on mount and becomes ready after the first frame', () => {
		const { component, root, canvas } = render();
		expect(renderer.resize).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(1);

		frames.step(1016);
		flushSync();
		expect(renderer.render).toHaveBeenCalledExactlyOnceWith(1016);
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas', 'is-ready']);
		// The loop goes on.
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('drops a class that the scene module put on the canvas when it becomes ready, as React did', () => {
		// React set the canvas className again when the state changed. Svelte sets the class
		// attribute again when the class array changes. Both drop a class that the module added.
		// The temple night module adds none.
		factory.create.mockImplementation((target: HTMLCanvasElement) => {
			target.classList.add('module-class');
			return renderer;
		});
		const { component, canvas } = render();
		expect(canvas.classList.contains('module-class')).toBe(true);
		frames.step(16);
		flushSync();
		expect(classesOf(canvas)).toEqual(['temple-night-canvas', 'is-ready']);
		unmount(component);
	});

	test('draws one frame and stops with reduced motion', () => {
		renderer = fakeRenderer(true);
		const { component, root } = render();
		frames.step(16);
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(frames.pending).toBe(0);
		// A resize draws one more frame, then stops again.
		FakeResizeObserver.instances[0].emit();
		expect(frames.pending).toBe(1);
		frames.step(32);
		expect(renderer.render).toHaveBeenCalledTimes(2);
		expect(frames.pending).toBe(0);
		unmount(component);
	});

	test('a resize asks for a frame only when none is pending', () => {
		const { component } = render();
		FakeResizeObserver.instances[0].emit();
		expect(renderer.resize).toHaveBeenCalledTimes(2);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('observes the host for size and visibility', () => {
		const { component, root } = render();
		expect([...FakeResizeObserver.instances[0].targets]).toEqual([root]);
		expect([...FakeIntersectionObserver.instances[0].targets]).toEqual([root]);
		unmount(component);
	});

	test('pauses off screen and goes on when visible again', () => {
		const { component } = render();
		FakeIntersectionObserver.instances[0].emit(false);
		expect(frames.pending).toBe(0);
		// A resize off screen does not ask for a frame.
		FakeResizeObserver.instances[0].emit();
		expect(frames.pending).toBe(0);
		FakeIntersectionObserver.instances[0].emit(true);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('pauses while the tab is hidden', () => {
		const { component } = render();
		setDocumentHidden(true);
		expect(frames.pending).toBe(0);
		setDocumentHidden(false);
		expect(frames.pending).toBe(1);
		unmount(component);
	});

	test('maps the pointer to -1 to 1 over the canvas, and clears it on leave and blur', () => {
		const { component, canvas } = render();
		canvas.getBoundingClientRect = () => ({ left: 100, top: 50, width: 400, height: 200 }) as DOMRect;

		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(0.5, 0.5, true);
		canvas.dispatchEvent(new MouseEvent('pointerenter', { clientX: 100, clientY: 250 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(-1, -1, true);
		canvas.dispatchEvent(new MouseEvent('pointerleave'));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(0, 0, false);
		renderer.setPointer.mockClear();
		window.dispatchEvent(new Event('blur'));
		expect(renderer.setPointer).toHaveBeenCalledExactlyOnceWith(0, 0, false);
		unmount(component);
	});

	test('a canvas of zero size does not divide by zero', () => {
		const { component, canvas } = render();
		canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 }) as DOMRect;
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }));
		expect(renderer.setPointer).toHaveBeenLastCalledWith(1, -1, true);
		unmount(component);
	});

	test('shows the error message when the module throws', () => {
		// The module throws for ?nogl, for a failed WebGL context, and for a failed build.
		factory.create.mockImplementation(() => {
			throw new Error('webgl disabled');
		});
		const { component, root, canvas } = render();
		expect(root.dataset.state).toBe('unavailable');
		const message = root.querySelector('.temple-night-unavailable') as HTMLParagraphElement;
		expect(message.getAttribute('role')).toBe('status');
		expect(message.textContent).toBe('WebGL is unavailable: webgl disabled.');
		expect(classesOf(canvas)).toEqual(['temple-night-canvas']);
		// Nothing runs: no frame, no observer, no listener.
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances).toHaveLength(0);
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		expect(() => unmount(component)).not.toThrow();
	});

	test('names an unknown error when the module throws something else', () => {
		factory.create.mockImplementation(() => {
			throw 'lost';
		});
		const { component, root } = render();
		expect(root.querySelector('.temple-night-unavailable')?.textContent).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('names an unsupported context when the module returns nothing', () => {
		factory.create.mockImplementation(() => undefined);
		const { component, root } = render();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.temple-night-unavailable')?.textContent).toBe(
			'WebGL is unavailable: unsupported context.'
		);
		unmount(component);
	});

	test('unmount stops the loop, the observers and the listeners, then disposes', () => {
		const addWindow = vi.spyOn(window, 'addEventListener');
		const removeWindow = vi.spyOn(window, 'removeEventListener');
		const addDocument = vi.spyOn(document, 'addEventListener');
		const removeDocument = vi.spyOn(document, 'removeEventListener');
		const { component, canvas } = render();
		expect(addWindow).toHaveBeenCalledWith('blur', expect.any(Function));
		expect(addDocument).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
		const blur = addWindow.mock.calls.find(([type]) => type === 'blur')![1];
		const visibility = addDocument.mock.calls.find(([type]) => type === 'visibilitychange')![1];

		unmount(component);
		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
		expect(removeWindow).toHaveBeenCalledWith('blur', blur);
		expect(removeDocument).toHaveBeenCalledWith('visibilitychange', visibility);
		canvas.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }));
		expect(renderer.setPointer).not.toHaveBeenCalled();
		vi.restoreAllMocks();
	});
});
