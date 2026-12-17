import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';
import type { NeuformMode } from './batch.js';

/** The page theme from `data-scheme` or `data-theme`, else the system color scheme. */
export function readAutomaticMode(): NeuformMode {
	if (typeof document === 'undefined' || typeof window === 'undefined') return 'dark';
	const root = document.documentElement;
	const declared = root.dataset.scheme ?? root.dataset.theme;
	if (declared === 'light' || declared === 'dark') return declared;
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export type AutomaticModeOptions = {
	/** Reads the current mode. The default is `readAutomaticMode`. */
	read?: () => NeuformMode;
	/** Attributes of the root element that change the mode. */
	attributes?: string[];
};

/**
 * Replaces the React hook `useAutomaticMode`. An effect that reads `current` runs again
 * when the page theme or the system color scheme changes. The listeners exist only
 * while such an effect exists, so a host in a fixed mode adds no listeners.
 * BrandOrbs passes its own reader and attributes, because its React hook differed.
 */
export class AutomaticMode {
	#read: () => NeuformMode;
	#subscribe: () => void;

	constructor({
		read = readAutomaticMode,
		attributes = ['data-scheme', 'data-theme']
	}: AutomaticModeOptions = {}) {
		this.#read = read;
		this.#subscribe = createSubscriber((update) => {
			const observer = new MutationObserver(update);
			observer.observe(document.documentElement, {
				attributes: true,
				attributeFilter: attributes
			});
			const off = on(window.matchMedia('(prefers-color-scheme: dark)'), 'change', update);
			return () => {
				observer.disconnect();
				off();
			};
		});
	}

	get current(): NeuformMode {
		this.#subscribe();
		return this.#read();
	}
}
