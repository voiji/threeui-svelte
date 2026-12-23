import { readFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import ThemeHost from './test-utils/ThemeHost.svelte';

type Listener = (event: Event) => void;

// A matchMedia stub for prefers-color-scheme. Svelte's listener needs an event object.
function installColorScheme(dark: boolean) {
	const listeners = new Set<Listener>();
	const media = {
		get matches() {
			return dark;
		},
		media: '(prefers-color-scheme: dark)',
		addEventListener: (_: string, listener: Listener) => listeners.add(listener),
		removeEventListener: (_: string, listener: Listener) => listeners.delete(listener)
	};
	vi.stubGlobal('matchMedia', vi.fn(() => media));
	return {
		set(next: boolean) {
			dark = next;
			listeners.forEach((listener) => listener(new Event('change')));
		}
	};
}

const root = document.documentElement;
const attrs = () => [root.dataset.theme, root.dataset.scheme, root.dataset.palette];
const clearAttrs = () => {
	delete root.dataset.theme;
	delete root.dataset.scheme;
	delete root.dataset.palette;
};
const button = (label: string) =>
	[...document.querySelectorAll('button')].find((element) => element.textContent?.trim() === label)!;
const output = () => document.querySelector('output')!.textContent;

// The inline script of src/app.html, run as the browser runs it before the first paint.
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('src/app.html', 'utf8'))![1];
const runInlineScript = () => new Function(inlineScript)();

describe('Theme', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		clearAttrs();
	});

	test('defaults to dark mono and writes the attributes', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(['dark', 'dark', 'mono']);
		expect(output()).toBe('dark Monotone');
		unmount(app);
	});

	test('reads the stored mode and palettes', () => {
		installColorScheme(false);
		localStorage.setItem('threeui-theme', 'light');
		localStorage.setItem('threeui-palette-light', 'moss');
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'moss']);
		expect(output()).toBe('light Moss');
		unmount(app);
	});

	test('a click on the active button cycles its palette and stores it', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		button('Dark').click();
		flushSync();
		expect(attrs()).toEqual(['dark', 'dark', 'sepia']);
		expect(localStorage.getItem('threeui-palette-dark')).toBe('sepia');
		button('Light').click();
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'mono']);
		expect(localStorage.getItem('threeui-theme')).toBe('light');
		unmount(app);
	});

	test('system mode follows prefers-color-scheme and removes data-theme', () => {
		const scheme = installColorScheme(false);
		localStorage.setItem('threeui-palette-dark', 'azure');
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		button('System').click();
		flushSync();
		expect(attrs()).toEqual([undefined, 'light', 'mono']);
		scheme.set(true);
		flushSync();
		expect(attrs()).toEqual([undefined, 'dark', 'azure']);
		expect(output()).toBe('dark Azure');
		expect(button('System').getAttribute('aria-pressed')).toBe('true');
		unmount(app);
	});

	test('a storage error keeps the choice for the page', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		button('Light').click();
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'mono']);
		vi.restoreAllMocks();
		unmount(app);
	});
});

describe('the inline script of app.html', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		clearAttrs();
	});

	const cases: [string, Record<string, string>, boolean][] = [
		['nothing stored', {}, false],
		['light with a palette', { 'threeui-theme': 'light', 'threeui-palette-light': 'moss' }, false],
		['dark with a palette', { 'threeui-theme': 'dark', 'threeui-palette-dark': 'mauve' }, false],
		['system on a dark screen', { 'threeui-theme': 'system', 'threeui-palette-dark': 'azure' }, true],
		['system on a light screen', { 'threeui-theme': 'system', 'threeui-palette-light': 'sepia' }, false],
		['values that are not valid', { 'threeui-theme': 'blue', 'threeui-palette-dark': 'pink' }, false]
	];

	test.each(cases)('writes the same attributes as the Theme class: %s', (_, stored, dark) => {
		installColorScheme(dark);
		for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value);
		runInlineScript();
		const fromScript = attrs();
		clearAttrs();
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(fromScript);
		unmount(app);
	});

	test('falls back to dark mono when storage throws', () => {
		installColorScheme(false);
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('denied');
		});
		runInlineScript();
		expect(attrs()).toEqual(['dark', 'dark', 'mono']);
		vi.restoreAllMocks();
	});
});
