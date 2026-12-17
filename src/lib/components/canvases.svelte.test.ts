import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import CondensationBackground from './CondensationBackground.svelte';
import BellFieldBackground from './BellFieldBackground.svelte';
import PortalFieldCollection from './PortalFieldCollection.svelte';
import RibbonFieldBackground from './RibbonFieldBackground.svelte';
import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';
import LiquidFormBackground from './LiquidFormBackground.svelte';
import CrtBackground from './CrtBackground.svelte';
import TypographyVortexCanvas from './TypographyVortexCanvas.svelte';
import GlobeCollection from './GlobeCollection.svelte';
import LaserCollection from './LaserCollection.svelte';
import PredictiveArcCanvas from './PredictiveArcCanvas.svelte';

// Every public canvas and raw WebGL component, with the class that its root <div> has with no
// props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_CANVAS_COMPONENTS: [name: string, component: Component<any>, rootClass: string][] = [
	['CondensationBackground', CondensationBackground, 'condensation'],
	['RibbonFieldBackground', RibbonFieldBackground, 'ribbon-field'],
	['StreamConvergenceBackground', StreamConvergenceBackground, 'stream-convergence'],
	['BellFieldBackground', BellFieldBackground, 'bell-field'],
	['PortalFieldCollection', PortalFieldCollection, 'neuform-frame'],
	['LiquidFormBackground', LiquidFormBackground, 'liquid-form'],
	['CrtBackground', CrtBackground, 'crt'],
	['TypographyVortexCanvas', TypographyVortexCanvas, 'typography-vortex-component'],
	['GlobeCollection', GlobeCollection, 'energy-orb'],
	['LaserCollection', LaserCollection, 'neuform-frame'],
	['PredictiveArcCanvas', PredictiveArcCanvas, 'predictive-arc'],
];

describe('public canvas components', () => {
	let contexts: RecordingContext[];
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// Some renderers read reduced motion. jsdom has no matchMedia.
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
		// restoreAllMocks puts back getContext. unstubAllGlobals puts back the observers,
		// the animation frames and matchMedia. Neither one does the work of the other.
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(PUBLIC_CANVAS_COMPONENTS)(
		'%s mounts with no props, renders frames, and unmounts',
		(_name, Effect, rootClass) => {
			const component = mount(Effect, { target: document.body, props: {} });
			// mount() does not run attachments. flushSync() runs them.
			flushSync();
			frames.step(16);
			frames.step(32);

			const root = document.body.querySelector(':scope > div');
			expect(root).not.toBeNull();
			expect(root!.classList.contains(rootClass)).toBe(true);
			expect(root!.querySelector('canvas, iframe')).not.toBeNull();
			// A canvas component asked for a context. An iframe variant asks for none.
			if (root!.querySelector('canvas')) expect(contexts.length).toBeGreaterThan(0);
			expect(() => unmount(component)).not.toThrow();
		}
	);

	// Plan decision 6: an unknown name, even an Object.prototype member, shows the default.
	// Each row's rootClass is the class of its default variant, so the same check applies.
	test.each(PUBLIC_CANVAS_COMPONENTS)(
		'%s shows its default for toString as variant and mode',
		(_name, Effect, rootClass) => {
			const props = { variant: 'toString', mode: 'toString' };
			const component = mount(Effect, { target: document.body, props });
			flushSync();
			frames.step(16);

			const root = document.body.querySelector(':scope > div');
			expect(root).not.toBeNull();
			expect(root!.classList.contains(rootClass)).toBe(true);
			expect(root!.querySelector('canvas, iframe')).not.toBeNull();
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
