import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	clamp,
	createToggleMode,
	readAutomaticToggleMode,
	type ToggleMode,
	type ToggleModePreference
} from './toggleMode.svelte.js';

type MediaListener = () => void;

// A matchMedia stub for "(prefers-color-scheme: dark)" that a test can change.
function installColorScheme(dark: boolean) {
	const listeners = new Set<MediaListener>();
	const media = {
		get matches() {
			return dark;
		},
		media: '(prefers-color-scheme: dark)',
		addEventListener: vi.fn((_type: string, listener: MediaListener) => listeners.add(listener)),
		removeEventListener: vi.fn((_type: string, listener: MediaListener) => listeners.delete(listener))
	};
	vi.stubGlobal(
		'matchMedia',
		vi.fn(() => media)
	);
	return {
		media,
		listeners,
		set(next: boolean) {
			dark = next;
			listeners.forEach((listener) => listener());
		}
	};
}

// MutationObserver callbacks run as microtasks.
const nextMicrotask = () => new Promise<void>((done) => queueMicrotask(done));

function resetRoot() {
	const root = document.documentElement;
	delete root.dataset.theme;
	delete root.dataset.scheme;
	root.className = '';
}

describe('readAutomaticToggleMode', () => {
	beforeEach(resetRoot);
	afterEach(() => {
		vi.unstubAllGlobals();
		resetRoot();
	});

	test('reads data-theme first, then data-scheme', () => {
		installColorScheme(true);
		document.documentElement.dataset.scheme = 'dark';
		document.documentElement.dataset.theme = 'light';
		expect(readAutomaticToggleMode()).toBe('light');

		delete document.documentElement.dataset.theme;
		expect(readAutomaticToggleMode()).toBe('dark');
	});

	test('reads the light and dark classes of the root', () => {
		installColorScheme(true);
		document.documentElement.classList.add('light');
		expect(readAutomaticToggleMode()).toBe('light');

		document.documentElement.className = 'dark';
		expect(readAutomaticToggleMode()).toBe('dark');
	});

	test('falls back to the system color scheme', () => {
		installColorScheme(false);
		expect(readAutomaticToggleMode()).toBe('light');

		installColorScheme(true);
		expect(readAutomaticToggleMode()).toBe('dark');
	});
});

describe('createToggleMode', () => {
	let destroy: (() => void) | undefined;

	beforeEach(resetRoot);
	afterEach(() => {
		destroy?.();
		destroy = undefined;
		vi.unstubAllGlobals();
		resetRoot();
	});

	// $effect needs an owner. In a component, the component is the owner.
	function create(getPreference: () => ToggleModePreference) {
		let mode: { readonly current: ToggleMode } | undefined;
		destroy = $effect.root(() => {
			mode = createToggleMode(getPreference);
		});
		flushSync();
		return mode!;
	}

	test('returns a fixed preference and adds no listener', () => {
		const scheme = installColorScheme(true);
		const observe = vi.spyOn(MutationObserver.prototype, 'observe');

		const mode = create(() => 'light');

		expect(mode.current).toBe('light');
		expect(scheme.media.addEventListener).not.toHaveBeenCalled();
		expect(observe).not.toHaveBeenCalled();
		observe.mockRestore();
	});

	test('follows the system color scheme for "auto"', () => {
		const scheme = installColorScheme(true);
		const mode = create(() => 'auto');
		expect(mode.current).toBe('dark');

		scheme.set(false);
		flushSync();

		expect(mode.current).toBe('light');
	});

	test('follows the data-theme attribute of the root for "auto"', async () => {
		installColorScheme(true);
		const mode = create(() => 'auto');

		document.documentElement.dataset.theme = 'light';
		await nextMicrotask();
		flushSync();

		expect(mode.current).toBe('light');
	});

	test('removes the listeners when the preference leaves "auto"', () => {
		const scheme = installColorScheme(true);
		const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
		let preference = $state<ToggleModePreference>('auto');
		const mode = create(() => preference);
		expect(scheme.listeners.size).toBe(1);

		preference = 'light';
		flushSync();

		expect(mode.current).toBe('light');
		expect(scheme.listeners.size).toBe(0);
		expect(disconnect).toHaveBeenCalledTimes(1);
		disconnect.mockRestore();
	});

	test('removes the listeners when its owner is destroyed', () => {
		const scheme = installColorScheme(true);
		create(() => 'auto');
		expect(scheme.listeners.size).toBe(1);

		destroy?.();
		destroy = undefined;

		expect(scheme.listeners.size).toBe(0);
	});
});

describe('clamp', () => {
	test('keeps a value between the minimum and the maximum', () => {
		expect(clamp(-1, 0, 1)).toBe(0);
		expect(clamp(0.4, 0, 1)).toBe(0.4);
		expect(clamp(2, 0, 1)).toBe(1);
	});
});
