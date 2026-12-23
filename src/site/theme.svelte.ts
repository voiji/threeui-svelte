import { createContext } from 'svelte';
import { MediaQuery } from 'svelte/reactivity';
import {
	applyAppearance,
	DARK_PALETTE_STORAGE_KEY,
	LIGHT_PALETTE_STORAGE_KEY,
	nextThemePalette,
	readStoredPalette,
	readStoredTheme,
	resolveScheme,
	THEME_PALETTE_LABELS,
	THEME_STORAGE_KEY,
	type ThemeMode,
	type ThemePalette
} from './theme.js';

function store(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// The choice still applies when storage is unavailable, as in React.
	}
}

/** The site theme: the mode, one palette for each scheme, and the system scheme. */
export class Theme {
	mode = $state<ThemeMode>('dark');
	lightPalette = $state<ThemePalette>('mono');
	darkPalette = $state<ThemePalette>('mono');
	// On the server, MediaQuery gives the fallback, so the server renders the dark scheme.
	#prefersDark = new MediaQuery('(prefers-color-scheme: dark)', false);

	scheme = $derived(resolveScheme(this.mode, this.#prefersDark.current));
	palette = $derived(this.scheme === 'dark' ? this.darkPalette : this.lightPalette);
	paletteLabel = $derived(THEME_PALETTE_LABELS[this.palette]);

	/** Reads localStorage. Call it in the browser only. The server keeps the defaults. */
	load() {
		this.mode = readStoredTheme();
		this.lightPalette = readStoredPalette(LIGHT_PALETTE_STORAGE_KEY);
		this.darkPalette = readStoredPalette(DARK_PALETTE_STORAGE_KEY);
	}

	/** A click on a theme button. A click on the active light or dark button cycles its palette. */
	select(mode: ThemeMode) {
		if (mode !== 'system' && mode === this.mode) {
			if (mode === 'light') {
				this.lightPalette = nextThemePalette(this.lightPalette);
				store(LIGHT_PALETTE_STORAGE_KEY, this.lightPalette);
			} else {
				this.darkPalette = nextThemePalette(this.darkPalette);
				store(DARK_PALETTE_STORAGE_KEY, this.darkPalette);
			}
			return;
		}
		this.mode = mode;
		store(THEME_STORAGE_KEY, mode);
	}

	/** Writes data-theme, data-scheme and data-palette on <html>, as the script in app.html does. */
	apply() {
		applyAppearance(this.mode, this.lightPalette, this.darkPalette, this.#prefersDark.current);
	}
}

export const [getTheme, setTheme] = createContext<Theme>();
