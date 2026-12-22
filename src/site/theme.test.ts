import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	applyAppearance,
	DARK_PALETTE_STORAGE_KEY,
	isThemeMode,
	isThemePalette,
	LIGHT_PALETTE_STORAGE_KEY,
	nextThemePalette,
	readStoredPalette,
	readStoredTheme,
	resolveScheme,
	THEME_PALETTES,
	THEME_STORAGE_KEY
} from './theme.js';

function stubPrefersDark(matches: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({ matches, media: query }))
	);
}

describe('theme', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.documentElement.removeAttribute('data-theme');
		document.documentElement.removeAttribute('data-scheme');
		document.documentElement.removeAttribute('data-palette');
	});

	it('keeps the React storage keys', () => {
		expect([THEME_STORAGE_KEY, LIGHT_PALETTE_STORAGE_KEY, DARK_PALETTE_STORAGE_KEY]).toEqual([
			'threeui-theme',
			'threeui-palette-light',
			'threeui-palette-dark'
		]);
	});

	it('checks modes and palettes', () => {
		expect(isThemeMode('system')).toBe(true);
		expect(isThemeMode('sepia')).toBe(false);
		expect(isThemeMode(null)).toBe(false);
		expect(THEME_PALETTES.every((palette) => isThemePalette(palette))).toBe(true);
		expect(isThemePalette('dark')).toBe(false);
	});

	it('cycles the five palettes', () => {
		expect(THEME_PALETTES.map(nextThemePalette)).toEqual(['sepia', 'azure', 'moss', 'mauve', 'mono']);
	});

	it('resolves the system mode from the media query', () => {
		expect(resolveScheme('light', true)).toBe('light');
		expect(resolveScheme('system', true)).toBe('dark');
		expect(resolveScheme('system', false)).toBe('light');
		stubPrefersDark(true);
		expect(resolveScheme('system')).toBe('dark');
	});

	it('writes the theme, scheme and palette on the root element', () => {
		applyAppearance('light', 'azure', 'moss', true);
		expect(document.documentElement.dataset).toMatchObject({ theme: 'light', scheme: 'light', palette: 'azure' });
		stubPrefersDark(true);
		applyAppearance('system', 'azure', 'moss');
		expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
		expect(document.documentElement.dataset).toMatchObject({ scheme: 'dark', palette: 'moss' });
	});

	it('reads stored values and falls back to dark and mono', () => {
		expect(readStoredTheme()).toBe('dark');
		expect(readStoredPalette(LIGHT_PALETTE_STORAGE_KEY)).toBe('mono');
		localStorage.setItem(THEME_STORAGE_KEY, 'system');
		localStorage.setItem(LIGHT_PALETTE_STORAGE_KEY, 'sepia');
		localStorage.setItem(DARK_PALETTE_STORAGE_KEY, 'rainbow');
		expect(readStoredTheme()).toBe('system');
		expect(readStoredPalette(LIGHT_PALETTE_STORAGE_KEY)).toBe('sepia');
		expect(readStoredPalette(DARK_PALETTE_STORAGE_KEY)).toBe('mono');
	});

	it('falls back when storage throws', () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked');
		});
		expect(readStoredTheme()).toBe('dark');
		expect(readStoredPalette(DARK_PALETTE_STORAGE_KEY)).toBe('mono');
	});
});
