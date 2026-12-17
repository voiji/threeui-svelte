import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './isolated.js';
import NeuformIsolatedEffect from './NeuformIsolatedEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test button',
	source: '<!doctype html><html><head></head><body><button id="go">Go</button></body></html>',
	background: '#050505',
	theme: { lightBackground: '#fafafa', darkBackground: '#050505' },
	targets: [{ selector: '#go', role: 'button' }]
};

describe('NeuformIsolatedEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown>) {
		if (!('definition' in props)) props.definition = DEFINITION;
		const component = mount(NeuformIsolatedEffect, {
			target: document.body,
			props: props as { definition: EffectDefinition }
		});
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		const contentWindow = { postMessage };
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: contentWindow });
		return { component, frame, postMessage, contentWindow };
	}

	test('shows the focused page in the theme background', () => {
		const { component, frame } = render({ mode: 'light' });
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;

		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#fafafa');
		expect(frame.title).toBe('Test button');
		expect(frame.getAttribute('srcdoc')).toContain('color-scheme: light');
		unmount(component);
	});

	test('posts runtime values after each load and each change', () => {
		const props = $state<Record<string, unknown>>({ runtime: { weight: '400' } });
		const { component, frame, postMessage } = render(props);

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith({ threeuiRuntime: { weight: '400' } }, '*');

		props.runtime = { weight: '700' };
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith({ threeuiRuntime: { weight: '700' } }, '*');
		unmount(component);
	});

	test('posts nothing without runtime values', () => {
		const { component, frame, postMessage } = render({});

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});

	// jsdom accepts only a real window as the source of a MessageEvent, so set it afterward.
	function announcePointer(source: unknown) {
		const event = new MessageEvent('message', { data: { threeuiPointerOver: true } });
		Object.defineProperty(event, 'source', { value: source });
		window.dispatchEvent(event);
	}

	const BOUNDS = { left: 0, top: 0, right: 100, bottom: 100 } as DOMRect;

	test('ends the hover after the pointer arrived and then left the frame', () => {
		const { component, frame, postMessage, contentWindow } = render({ trackPointerHover: true });
		frame.getBoundingClientRect = () => BOUNDS;

		// The page announces the pointer. Only a message from this frame counts.
		announcePointer(null);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).not.toHaveBeenCalled();

		announcePointer(contentWindow);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 }));
		expect(postMessage).not.toHaveBeenCalled();
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).toHaveBeenCalledExactlyOnceWith({ threeuiRuntime: { hover: 0 } }, '*');

		// A second leave without a new arrival sends nothing.
		window.dispatchEvent(new Event('blur'));
		expect(postMessage).toHaveBeenCalledOnce();
		unmount(component);
	});

	test('ignores the pointer when trackPointerHover is off', () => {
		const { component, frame, postMessage, contentWindow } = render({});
		frame.getBoundingClientRect = () => BOUNDS;

		announcePointer(contentWindow);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});
});
