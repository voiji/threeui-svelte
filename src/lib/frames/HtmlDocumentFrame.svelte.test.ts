import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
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
		const component = mount(HtmlDocumentFrame, {
			target: document.body,
			props: { title: 'Demo', src: '/demo.html', frameClass: 'demo__frame', ...props }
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
});
