import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import CircleButtons from './CircleButtons.svelte';
import LumenCta from './LumenCta.svelte';
import EditorialIntroSection from './EditorialIntroSection.svelte';
import NewsletterFooterSection from './NewsletterFooterSection.svelte';
import TextAnimationCollection from './TextAnimationCollection.svelte';
import RectangleButtons from './RectangleButtons.svelte';

// Every public DOM and CSS component, with a CSS selector for the root element that it renders
// with no props. Tasks 2 to 6 add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_DOM_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][] = [
	['CircleButtons', CircleButtons, '.circle-buttons'],
	['LumenCta', LumenCta, '.lumen-cta'],
	['EditorialIntroSection', EditorialIntroSection, 'section.section-element--testimonial-intro'],
	['NewsletterFooterSection', NewsletterFooterSection, 'footer.section-element--newsletter-footer'],
	['TextAnimationCollection', TextAnimationCollection, '.article-headings-component'],
	['RectangleButtons', RectangleButtons, '.section-element.section-element--glass-button'],
];

describe('public DOM components', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// A text animation runs on requestAnimationFrame. The fake runs a frame only on step().
		frames = installFakeAnimationFrames();
		// Some components read reduced motion. jsdom has no matchMedia.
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
		// unstubAllGlobals puts back the observers, the animation frames and matchMedia.
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// The table starts empty in Task 1. A suite without tests fails in Vitest, so this test
	// always runs. It also stops two rows from sharing a name.
	test('names each component once', () => {
		const names = PUBLIC_DOM_COMPONENTS.map(([name]) => name);
		expect(new Set(names).size).toBe(names.length);
	});

	test.each(PUBLIC_DOM_COMPONENTS)('%s mounts with no props and unmounts', (_name, Effect, rootSelector) => {
		const component = mount(Effect, { target: document.body, props: {} });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		frames.step(16);

		expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
		expect(() => unmount(component)).not.toThrow();
	});

	// An unknown variant, even an Object.prototype member, shows the default.
	// Each row's rootSelector matches the root of the default variant, so the same check applies.
	test.each(PUBLIC_DOM_COMPONENTS)(
		'%s shows its default for toString as variant',
		(_name, Effect, rootSelector) => {
			const component = mount(Effect, { target: document.body, props: { variant: 'toString' } });
			flushSync();
			frames.step(16);

			expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
