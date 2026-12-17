import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import HtmlDocumentFrame from './HtmlDocumentFrame.svelte';

describe('HtmlDocumentFrame', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown> = {}) {
		const defaults = { title: 'Demo', src: '/demo.html', frameClass: 'demo__frame' };
		for (const [key, value] of Object.entries(defaults)) {
			if (!(key in props)) props[key] = value;
		}
		const component = mount(HtmlDocumentFrame, {
			target: document.body,
			props: props as { title: string }
		});
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		return component;
	}

	test('renders a sandboxed iframe in the loading state', () => {
		const component = render();
		const root = document.body.querySelector('div')!;
		const frame = document.body.querySelector('iframe')!;

		expect(root.dataset.state).toBe('loading');
		expect(frame.getAttribute('src')).toBe('/demo.html');
		expect(frame.title).toBe('Demo');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.classList.contains('demo__frame')).toBe(true);
		unmount(component);
	});

	test('switches to the ready state after the iframe loads', () => {
		const component = render();
		const frame = document.body.querySelector('iframe')!;

		frame.dispatchEvent(new Event('load'));
		flushSync();

		expect(document.body.querySelector('div')!.dataset.state).toBe('ready');
		expect(frame.classList.contains('is-ready')).toBe(true);
		unmount(component);
	});

	test('removes the iframe while hidden and loads it again when visible', () => {
		const component = render();
		document.body.querySelector('iframe')!.dispatchEvent(new Event('load'));
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('div')!.dataset.state).toBe('paused');

		observer.emit(true);
		flushSync();
		expect(document.body.querySelector('iframe')).not.toBeNull();
		expect(document.body.querySelector('div')!.dataset.state).toBe('loading');
		unmount(component);
	});

	test('observes with an 80 pixel root margin', () => {
		const component = render();

		expect(FakeIntersectionObserver.instances[0].options).toEqual({ rootMargin: '80px' });
		unmount(component);
	});

	test('passes srcdoc instead of src', () => {
		const component = render({ src: undefined, srcdoc: '<p>inline</p>' });

		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).toBe('<p>inline</p>');
		unmount(component);
	});

	test('keeps the iframe mounted when pauseOffscreen is false', () => {
		const component = render({ pauseOffscreen: false });

		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		expect(document.body.querySelector('iframe')).not.toBeNull();
		unmount(component);
	});

	test('shows the iframe without a fade when fadeIn is false', () => {
		const component = render({ fadeIn: false });

		expect(document.body.querySelector('iframe')!.classList.contains('no-fade')).toBe(true);
		unmount(component);
	});

	test('puts the filter on the iframe', () => {
		const component = render({ filter: 'hue-rotate(30deg)' });

		expect(document.body.querySelector('iframe')!.style.filter).toBe('hue-rotate(30deg)');
		unmount(component);
	});

	test('posts the message after each load and after each change', () => {
		const props = $state<Record<string, unknown>>({ message: { speed: 1 } });
		const component = render(props);
		const frame = document.body.querySelector('iframe')!;
		const { postMessage } = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith({ speed: 1 }, '*');

		props.message = { speed: 2 };
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith({ speed: 2 }, '*');
		expect(postMessage).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('posts nothing without a message', () => {
		const component = render();
		const frame = document.body.querySelector('iframe')!;
		const { postMessage } = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});

	test('calls onframeload after each load, after it posts the message', () => {
		const calls: string[] = [];
		const onframeload = vi.fn(() => calls.push('onframeload'));
		const component = render({ message: { speed: 1 }, onframeload });
		const frame = document.body.querySelector('iframe')!;
		const stub = stubFrameWindow(frame);
		stub.postMessage.mockImplementation(() => calls.push('post'));

		frame.dispatchEvent(new Event('load'));
		expect(onframeload).toHaveBeenCalledWith(frame);
		expect(calls).toEqual(['post', 'onframeload']);
		flushSync();
		expect(document.body.querySelector('div')!.dataset.state).toBe('ready');

		frame.dispatchEvent(new Event('load'));
		expect(onframeload).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('passes allow to the iframe', () => {
		const component = render({ allow: 'autoplay' });

		expect(document.body.querySelector('iframe')!.getAttribute('allow')).toBe('autoplay');
		unmount(component);
	});

	test('sets no allow attribute by default', () => {
		const component = render();

		expect(document.body.querySelector('iframe')!.hasAttribute('allow')).toBe(false);
		unmount(component);
	});
});
