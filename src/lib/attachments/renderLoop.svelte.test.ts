import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import { renderLoop, type FrameRenderer } from './renderLoop.js';

function makeHost(width = 300, height = 150) {
	const host = document.createElement('div');
	host.append(document.createElement('canvas'));
	host.getBoundingClientRect = () =>
		({ width, height, top: 0, left: 0, right: width, bottom: height, x: 0, y: 0, toJSON() {} }) as DOMRect;
	document.body.append(host);
	return host;
}

function fakeRenderer() {
	return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() } satisfies FrameRenderer;
}

describe('renderLoop', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('creates the renderer with the canvas, sizes it, and renders once', () => {
		const renderer = fakeRenderer();
		const create = vi.fn(() => renderer);
		const getOptions = () => ({ speed: 1 });
		const host = makeHost(300, 150);

		renderLoop(create, getOptions)(host);

		expect(create).toHaveBeenCalledWith(host.querySelector('canvas'), getOptions);
		expect(renderer.resize).toHaveBeenCalledWith(300, 150);
		expect(renderer.render).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(1);
	});

	test('renders on each animation frame', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());

		frames.step(16);
		frames.step(32);

		expect(renderer.render).toHaveBeenLastCalledWith(32);
		expect(renderer.render).toHaveBeenCalledTimes(3);
	});

	test('pauses while the host is off screen and resumes when it returns', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		expect(frames.pending).toBe(0);

		observer.emit(true);
		expect(frames.pending).toBe(1);
	});

	test('resizes when the host size changes', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());

		FakeResizeObserver.instances[0].emit();

		expect(renderer.resize).toHaveBeenCalledTimes(2);
	});

	test('disposes the renderer and stops observing on cleanup', () => {
		const renderer = fakeRenderer();
		const cleanup = renderLoop(() => renderer, () => ({}))(makeHost()) as () => void;

		cleanup();

		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
	});

	test('throws when the host has no canvas', () => {
		const host = document.createElement('div');

		expect(() => renderLoop(() => fakeRenderer(), () => ({}))(host)).toThrow(/canvas/);
	});

	test('does not track state that the renderer reads during setup', () => {
		const create = vi.fn((_canvas: HTMLCanvasElement, getOptions: () => { speed: number }) => {
			getOptions();
			return fakeRenderer();
		});
		let speed = $state(1);
		const host = makeHost();

		const destroy = $effect.root(() => {
			$effect(() => renderLoop(create, () => ({ speed }))(host) ?? undefined);
		});
		flushSync();
		speed = 2;
		flushSync();

		expect(create).toHaveBeenCalledTimes(1);
		destroy();
	});
});
