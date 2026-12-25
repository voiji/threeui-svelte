import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	BESTSELLERS_TYPOGRAPHY,
	COMPLETE_SHELF_TYPOGRAPHY,
	KAGE_TYPOGRAPHY,
	SYLVA_TYPOGRAPHY
} from '../iframes/landing-pages/pageRecipes.js';
import {
	usePageTypography,
	type PageTypographyRecipe
} from '../iframes/landing-pages/pageTypography.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import BestsellersBookShowcase from './BestsellersBookShowcase.svelte';
import CompleteShelfLandingPage from './CompleteShelfLandingPage.svelte';
import KageLandingPage from './KageLandingPage.svelte';
import MengToSketchbookLandingPage from './MengToSketchbookLandingPage.svelte';
import SylvaHero from './SylvaHero.svelte';

// LandingPages.tsx:7. The only sandbox in the package with allow-same-origin.
const SANDBOX =
	'allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts';
// pageTypography.ts:290-291.
const STYLE_ID = 'threeui-page-typography';
const FONT_LINK_ID = 'threeui-page-typography-fonts';
const GEIST_HREF = 'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap';
const INLINE_PAGE =
	'<!doctype html><html><head></head><body><h1 class="h-hero">Kage</h1></body></html>';

// Each page with typography controls: its page URL and the recipe that styles it.
const TYPOGRAPHY_PAGES: [string, Component<any>, string, PageTypographyRecipe][] = [
	[
		'BestsellersBookShowcase',
		BestsellersBookShowcase,
		'/landing-pages/bestsellers-book-showcase.html',
		BESTSELLERS_TYPOGRAPHY
	],
	[
		'CompleteShelfLandingPage',
		CompleteShelfLandingPage,
		'/landing-pages/complete-shelf-v2.html',
		COMPLETE_SHELF_TYPOGRAPHY
	],
	['KageLandingPage', KageLandingPage, '/landing-pages/kage.html', KAGE_TYPOGRAPHY],
	['SylvaHero', SylvaHero, '/landing-pages/inner-green-3d.html', SYLVA_TYPOGRAPHY]
];

function render(Page: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Page, { target: document.body, props });
	flushSync();
	return {
		component,
		root: document.body.querySelector('.landing-page-frame') as HTMLElement,
		frame: document.body.querySelector('iframe')!
	};
}

// jsdom does not fetch a src page, so the document of a src frame has no head. A same-origin
// page load gives the frame a new document with a head. This gives it one, then fires the load.
function loadPage(frame: HTMLIFrameElement) {
	// No title argument, so the head starts empty.
	const page = document.implementation.createHTMLDocument();
	Object.defineProperty(frame, 'contentDocument', { configurable: true, value: page });
	frame.dispatchEvent(new Event('load'));
	// The load handler sets the ready state. Svelte writes it to the DOM on the next flush.
	flushSync();
	return page;
}

describe('landing pages', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(TYPOGRAPHY_PAGES)(
		'%s loads its page by URL in the same-origin sandbox',
		(_name, Page, url) => {
			const { component, root, frame } = render(Page);

			expect(frame.getAttribute('src')).toBe(url);
			expect(frame.hasAttribute('srcdoc')).toBe(false);
			expect(frame.getAttribute('sandbox')).toBe(SANDBOX);
			expect(frame.getAttribute('loading')).toBe('eager');
			expect(frame.classList.contains('no-fade')).toBe(true);
			expect(root.classList.contains('threeui-background')).toBe(true);
			expect(root.style.getPropertyValue('--frame-background')).toBe('#080808');
			expect(root.style.pointerEvents).toBe('auto');
			expect(root.dataset.state).toBe('loading');
			unmount(component);
		}
	);

	test.each(TYPOGRAPHY_PAGES)(
		'%s writes its authored typography into the page on load',
		(_name, Page, _url, recipe) => {
			const { component, root, frame } = render(Page);
			const page = loadPage(frame);
			const style = page.getElementById(STYLE_ID)!;

			expect(root.dataset.state).toBe('ready');
			expect(style.tagName).toBe('STYLE');
			expect(style.textContent).toBe(usePageTypography(recipe, {}).css);
			expect(page.head.lastElementChild).toBe(style);
			// Each authored face is in the page, so the defaults fetch no font.
			expect(page.getElementById(FONT_LINK_ID)).toBeNull();
			unmount(component);
		}
	);

	test('KageLandingPage follows prop changes and fetches only a chosen face', () => {
		// Each key that the test changes exists from the start.
		const props = $state<Record<string, unknown>>({
			headingFont: 'onest',
			primaryColor: '#e0231c'
		});
		const { component, frame } = render(KageLandingPage, props);
		const page = loadPage(frame);
		const css = () => page.getElementById(STYLE_ID)!.textContent;

		expect(css()).toContain('--vermilion: #e0231c;');
		expect(css()).toContain(".h-hero { font-size: clamp(26px, 3.05vw, 46px); }");
		expect(page.getElementById(FONT_LINK_ID)).toBeNull();

		props.headingFont = 'geist';
		props.primaryColor = '#00ff00';
		flushSync();
		const link = page.getElementById(FONT_LINK_ID) as HTMLLinkElement;
		expect(link.rel).toBe('stylesheet');
		expect(link.getAttribute('href')).toBe(GEIST_HREF);
		expect(css()).toContain('--vermilion: #00ff00;');
		expect(css()).toContain('font-family: "Geist", system-ui');

		props.headingFont = 'onest';
		flushSync();
		expect(page.getElementById(FONT_LINK_ID)).toBeNull();
		unmount(component);
	});

	test('KageLandingPage styles each new page that the frame loads', () => {
		const { component, frame } = render(KageLandingPage, { headingFont: 'geist' });
		loadPage(frame);
		const next = loadPage(frame);

		expect(next.getElementById(STYLE_ID)!.textContent).toContain('"Geist"');
		expect(next.getElementById(FONT_LINK_ID)!.getAttribute('href')).toBe(GEIST_HREF);
		unmount(component);
	});

	test('puts class and style on the root, and a user style wins over pointer-events', () => {
		const { component, root } = render(KageLandingPage, {
			class: 'hero',
			style: 'height: 400px; pointer-events: none'
		});

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.classList.contains('landing-page-frame')).toBe(true);
		expect(root.style.height).toBe('400px');
		expect(root.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('drops only the same origin from the sandbox while isolated, and loads the page again on a change', () => {
		const props = $state({ isolated: true });
		const { component, frame } = render(SylvaHero, props);
		expect(frame.getAttribute('sandbox')).toBe(SANDBOX.replace(' allow-same-origin', ''));

		props.isolated = false;
		flushSync();
		const next = document.body.querySelector('iframe')!;
		expect(next).not.toBe(frame);
		expect(next.getAttribute('sandbox')).toBe(SANDBOX);
		unmount(component);
	});

	test('loads a copy of the page from sourceUrl', () => {
		const { component, frame } = render(KageLandingPage, { sourceUrl: '/copies/kage.html' });

		expect(frame.getAttribute('src')).toBe('/copies/kage.html');
		unmount(component);
	});

	test('shows srcDoc in place of the URL and styles the same-origin document', () => {
		const { component, frame } = render(KageLandingPage, {
			srcDoc: INLINE_PAGE,
			sourceUrl: '/ignored.html'
		});
		const stub = stubFrameWindow(frame);

		expect(frame.getAttribute('srcdoc')).toBe(INLINE_PAGE);
		expect(frame.hasAttribute('src')).toBe(false);
		expect(frame.getAttribute('sandbox')).toBe(SANDBOX);

		// jsdom does not parse srcdoc. It gives the frame a same-origin about:blank document
		// with a head, as a browser gives a srcdoc frame with allow-same-origin. So this test
		// uses the real frame document. Remove the style, then prove that a load writes it again.
		const page = frame.contentDocument!;
		page.getElementById(STYLE_ID)?.remove();
		frame.dispatchEvent(new Event('load'));

		expect(page.getElementById(STYLE_ID)!.textContent).toContain('--vermilion: #e0231c;');
		// React never used the message bridge of pageTypography.ts, so the frame posts nothing.
		expect(stub.postMessage).not.toHaveBeenCalled();
		unmount(component);
	});

	test('treats an empty srcDoc as absent, as React did', () => {
		const { component, frame } = render(KageLandingPage, { srcDoc: '' });

		expect(frame.getAttribute('src')).toBe('/landing-pages/kage.html');
		expect(frame.hasAttribute('srcdoc')).toBe(false);
		unmount(component);
	});

	test('MengToSketchbookLandingPage loads its page and writes no typography', () => {
		const { component, frame } = render(MengToSketchbookLandingPage);

		expect(frame.getAttribute('src')).toBe('/landing-pages/meng-to-sketchbook.html');
		expect(frame.getAttribute('sandbox')).toBe(SANDBOX);
		const page = loadPage(frame);
		expect(page.head.children).toHaveLength(0);
		unmount(component);
	});

	test('MengToSketchbookLandingPage shows srcDoc in place of the URL', () => {
		const { component, frame } = render(MengToSketchbookLandingPage, { srcDoc: INLINE_PAGE });

		expect(frame.getAttribute('srcdoc')).toBe(INLINE_PAGE);
		expect(frame.hasAttribute('src')).toBe(false);
		unmount(component);
	});
});
