import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import SparkBadge from './SparkBadge.svelte';

describe('SparkBadge', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('loads the badge page with the same classes as the React version', () => {
		const component = mount(SparkBadge, { target: document.body, props: { class: 'hero' } });
		// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
		flushSync();
		const root = document.body.querySelector('div')!;
		const frame = document.body.querySelector('iframe')!;

		expect(root.classList.contains('spark-badge')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.variant).toBe('badge');
		expect(frame.getAttribute('src')).toBe('/spark-badge.html');
		expect(frame.title).toBe('Animated credential badge in rain');
		expect(frame.classList.contains('spark-badge__frame')).toBe(true);
		unmount(component);
	});

	test('uses a custom source URL', () => {
		const component = mount(SparkBadge, {
			target: document.body,
			props: { sourceUrl: '/assets/spark-badge.html' }
		});
		flushSync();

		expect(document.body.querySelector('iframe')!.getAttribute('src')).toBe(
			'/assets/spark-badge.html'
		);
		unmount(component);
	});
});
