import { flushSync } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { AutomaticMode, readAutomaticMode } from './automaticMode.svelte.js';

// jsdom has no matchMedia. This fake is a real EventTarget, because the listener that
// `on()` from svelte/events adds reads the dispatched event.
function stubColorScheme(dark: boolean) {
	const query = Object.assign(new EventTarget(), { matches: dark });
	const added = vi.spyOn(query, 'addEventListener');
	const removed = vi.spyOn(query, 'removeEventListener');
	vi.stubGlobal('matchMedia', () => query);
	return {
		set(next: boolean) {
			query.matches = next;
			query.dispatchEvent(new Event('change'));
		},
		openListeners: () => added.mock.calls.length - removed.mock.calls.length
	};
}

const waitForObservers = () => new Promise((resolve) => setTimeout(resolve));

describe('automatic mode', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		delete document.documentElement.dataset.theme;
		delete document.documentElement.dataset.scheme;
	});

	test('reads data-theme first, then the system setting', () => {
		stubColorScheme(false);
		expect(readAutomaticMode()).toBe('light');
		document.documentElement.dataset.theme = 'dark';
		expect(readAutomaticMode()).toBe('dark');
	});

	test('follows changes of data-theme and of the system setting', async () => {
		const scheme = stubColorScheme(true);
		const mode = new AutomaticMode();
		const seen: string[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(mode.current);
			});
		});
		flushSync();

		document.documentElement.dataset.theme = 'light';
		await waitForObservers();
		flushSync();
		delete document.documentElement.dataset.theme;
		await waitForObservers();
		flushSync();
		scheme.set(false);
		flushSync();

		expect(seen).toEqual(['dark', 'light', 'dark', 'light']);
		stop();
		// createSubscriber runs its cleanup after a tick, so that a new reader can keep the listeners.
		await waitForObservers();
		expect(scheme.openListeners()).toBe(0);
	});

	test('takes its own reader and the attributes to watch', async () => {
		stubColorScheme(true);
		const root = document.documentElement;
		const mode = new AutomaticMode({
			read: () => (root.classList.contains('light') ? 'light' : 'dark'),
			attributes: ['class']
		});
		const seen: string[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(mode.current);
			});
		});
		flushSync();

		root.classList.add('light');
		await waitForObservers();
		flushSync();
		root.classList.remove('light');
		await waitForObservers();
		flushSync();

		expect(seen).toEqual(['dark', 'light', 'dark']);
		stop();
	});
});
