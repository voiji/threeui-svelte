import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DATA_PIXEL_ARC_DEFAULTS } from '../renderers/data-pixel-arc/dataPixelArcRenderer.js';
import { PREDICTIVE_ARC_DEFAULTS } from '../renderers/predictive-arc/predictiveArcRenderer.js';
import { installRecordingContexts } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ kind: string; getOptions: () => unknown }>
}));

// The mocks run the real renderers. They only record each renderer that the components create.
vi.mock('../renderers/predictive-arc/predictiveArcRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/predictive-arc/predictiveArcRenderer.js')>();
	return {
		...actual,
		createPredictiveArcRenderer: vi.fn(
			(...args: Parameters<typeof actual.createPredictiveArcRenderer>) => {
				created.push({ kind: 'predictive', getOptions: args[1] });
				return actual.createPredictiveArcRenderer(...args);
			}
		)
	};
});

vi.mock('../renderers/data-pixel-arc/dataPixelArcRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/data-pixel-arc/dataPixelArcRenderer.js')>();
	return {
		...actual,
		createDataPixelArcRenderer: vi.fn(
			(...args: Parameters<typeof actual.createDataPixelArcRenderer>) => {
				created.push({ kind: 'data-pixel', getOptions: args[1] });
				return actual.createDataPixelArcRenderer(...args);
			}
		)
	};
});

import PredictiveArcCanvasComponent from './PredictiveArcCanvas.svelte';

// The tests pass names that the props type does not allow, such as toString.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PredictiveArcCanvas = PredictiveArcCanvasComponent as Component<any>;

function root() {
	return document.body.querySelector('div')!;
}

describe('PredictiveArcCanvas', () => {
	beforeEach(() => {
		created.length = 0;
		installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		installFakeAnimationFrames();
		// The Neuform variants follow the color scheme. jsdom has no matchMedia.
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
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the predictive canvas by default', () => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: {} });
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'predictive-arc', 'predictive-arc--dark'])
		);
		expect(root().dataset.mode).toBe('dark');
		expect(root().querySelector('canvas')!.style.filter).toBe('hue-rotate(0deg) saturate(1)');
		expect(created.map((entry) => entry.kind)).toEqual(['predictive']);
		expect(created[0].getOptions()).toEqual(PREDICTIVE_ARC_DEFAULTS);
		unmount(component);
	});

	test('sets the mode class, the data attribute and the canvas filter from the props', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { mode: 'light', hue: 30, saturation: 0.5, class: 'hero' }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'predictive-arc', 'predictive-arc--light', 'hero'])
		);
		expect(root().dataset.mode).toBe('light');
		expect(root().querySelector('canvas')!.style.filter).toBe('hue-rotate(30deg) saturate(0.5)');
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<Record<string, unknown>>({ speed: 2 });
		const component = mount(PredictiveArcCanvas, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toEqual({ ...PREDICTIVE_ARC_DEFAULTS, speed: 3 });
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps the variant and the options off it', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'predictive', id: 'arc', speed: 2 }
		});
		flushSync();

		expect(root().id).toBe('arc');
		expect(root().hasAttribute('variant')).toBe(false);
		expect(root().hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('renders the data pixel canvas without the variant', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'data-pixel', mode: 'light', pixelSize: 12 }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'data-pixel-arc', 'data-pixel-arc--light'])
		);
		expect(root().hasAttribute('variant')).toBe(false);
		expect(created.map((entry) => entry.kind)).toEqual(['data-pixel']);
		expect(created[0].getOptions()).toEqual({
			...DATA_PIXEL_ARC_DEFAULTS,
			mode: 'light',
			pixelSize: 12
		});
		unmount(component);
	});

	test('renders the ribbon field without a 2D renderer', () => {
		const component = mount(PredictiveArcCanvas, {
			target: document.body,
			props: { variant: 'ribbon-field' }
		});
		flushSync();

		expect([...root().classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'ribbon-field'])
		);
		expect(root().querySelector('canvas')).not.toBeNull();
		expect(created).toEqual([]);
		unmount(component);
	});

	test.each([
		['signal-particles', 'Signal Particles'],
		['override-grid', 'Override Grid'],
		['void-field', 'Void Field shader background'],
		['halftone-flow', 'Nexus unified halftone flow'],
		['amber-halftone', 'Amber Halftone']
	])('renders the %s effect in its frame', (variant, title) => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: { variant } });
		flushSync();

		expect(root().classList.contains('neuform-frame')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(title);
		expect(created).toEqual([]);
		unmount(component);
	});

	// Plan 3b decision 3: an unknown name, even an Object.prototype member, shows the default.
	test.each(['toString', 'unknown'])('renders the predictive canvas for %s as variant', (variant) => {
		const component = mount(PredictiveArcCanvas, { target: document.body, props: { variant } });
		flushSync();

		expect(root().classList.contains('predictive-arc')).toBe(true);
		expect(root().hasAttribute('variant')).toBe(false);
		expect(created.map((entry) => entry.kind)).toEqual(['predictive']);
		unmount(component);
	});

	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'predictive' });
		const component = mount(PredictiveArcCanvas, { target: document.body, props });
		flushSync();

		props.variant = 'data-pixel';
		flushSync();

		expect(root().classList.contains('data-pixel-arc')).toBe(true);
		expect(created.map((entry) => entry.kind)).toEqual(['predictive', 'data-pixel']);
		unmount(component);
	});
});
