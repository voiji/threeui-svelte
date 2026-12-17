import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import BallStudy from './BallStudy.svelte';
import ClothStudy from './ClothStudy.svelte';
import LiquidMetalButton from './LiquidMetalButton.svelte';
import MorphingGlyphCloud from './MorphingGlyphCloud.svelte';
import OutlineTypeflow from './OutlineTypeflow.svelte';
import RippleStudy from './RippleStudy.svelte';
import SparkBadge from './SparkBadge.svelte';
import TextPathStudies from './TextPathStudies.svelte';
import UplinkLoader from './UplinkLoader.svelte';

// Every public iframe component outside the Neuform modules, with the iframe title it shows
// with no props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_IFRAME_COMPONENTS: [name: string, component: Component<any>, title: string][] = [
	['SparkBadge', SparkBadge, 'Animated credential badge in rain'],
	['LiquidMetalButton', LiquidMetalButton, 'Interactive liquid metal button'],
	['UplinkLoader', UplinkLoader, 'SYS.LINK uplink progress loader'],
	['TextPathStudies', TextPathStudies, 'Globe interactive canvas study'],
	['OutlineTypeflow', OutlineTypeflow, 'Outline Typeflow interactive canvas study'],
	['MorphingGlyphCloud', MorphingGlyphCloud, 'Morphing Glyph Cloud interactive canvas study'],
	['ClothStudy', ClothStudy, 'Cloth interactive canvas study'],
	['RippleStudy', RippleStudy, 'Ripple interactive canvas study'],
	['BallStudy', BallStudy, 'Ball interactive canvas study']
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
