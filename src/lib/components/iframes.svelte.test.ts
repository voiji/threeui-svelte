import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import BestsellersBookShowcase from './BestsellersBookShowcase.svelte';
import CompleteShelfLandingPage from './CompleteShelfLandingPage.svelte';
import KageLandingPage from './KageLandingPage.svelte';
import MengToSketchbookLandingPage from './MengToSketchbookLandingPage.svelte';
import SparkBadge from './SparkBadge.svelte';
import SylvaHero from './SylvaHero.svelte';

// Every public iframe component outside the Neuform modules, with the iframe title it shows
// with no props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_IFRAME_COMPONENTS: [name: string, component: Component<any>, title: string][] = [
	['SparkBadge', SparkBadge, 'Animated credential badge in rain'],
	['BestsellersBookShowcase', BestsellersBookShowcase, 'Field Manuals — Tools for Thought'],
	['CompleteShelfLandingPage', CompleteShelfLandingPage, 'Working Volumes — Seven Tools for Making'],
	['KageLandingPage', KageLandingPage, 'Kage — Where stillness reveals the unseen'],
	['MengToSketchbookLandingPage', MengToSketchbookLandingPage, 'Meng To — Singapore Sketchbook'],
	['SylvaHero', SylvaHero, 'Sylva — Into the living world']
];

describe('public iframe components', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// Some components follow the color scheme or reduced motion. jsdom has no matchMedia.
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(PUBLIC_IFRAME_COMPONENTS)('%s shows its iframe with its title', (_name, Effect, title) => {
		const component = mount(Effect, { target: document.body, props: {} });
		flushSync();

		const frame = document.body.querySelector('iframe');
		expect(frame).not.toBeNull();
		expect(frame!.title).toBe(title);
		unmount(component);
	});
});
