import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrowseRouteFilter } from '../browseTaxonomy.js';
import BrowsePage from './BrowsePage.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

function stubReducedMotion(reduce: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((media: string) => ({
			matches: reduce && media === '(prefers-reduced-motion: reduce)',
			media,
			addEventListener: () => {},
			removeEventListener: () => {}
		}))
	);
}

function render(filter: BrowseRouteFilter = {}) {
	const app = mount(BrowsePage, { target: document.body, props: { filter } });
	flushSync();
	return app;
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const tiles = () => all('.browse-grid article.browse-item');
const chips = () => all<HTMLAnchorElement>('.browse-category-filters a');
const search = () => one<HTMLInputElement>('.browse-filter input')!;

function type(text: string) {
	search().value = text;
	search().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

describe('BrowsePage', () => {
	beforeEach(() => stubReducedMotion(false));
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	it('renders the browse header, the 8 category chips and every result', () => {
		const app = render();
		expect(one('main.browse-page')?.getAttribute('aria-labelledby')).toBe('browse-title');
		expect(one('#browse-title')?.textContent).toBe('Three.js components, templates and interactive shaders');
		expect(chips().map((chip) => chip.getAttribute('href'))).toEqual([
			'/landing-pages',
			'/hero',
			'/three-js',
			'/backgrounds',
			'/buttons',
			'/text-animation',
			'/ui-elements',
			'/css'
		]);
		expect(chips().filter((chip) => chip.hasAttribute('aria-current'))).toHaveLength(0);
		expect(search().placeholder).toBe('Search 176 components');
		expect(search().getAttribute('aria-label')).toBe('Search 176 components');
		expect(tiles()).toHaveLength(176);
		expect(one('.browse-faq')).toBeNull();
		unmount(app);
	});

	it('links each tile to its detail page and its first 3 tags to their tag pages', () => {
		const app = render();
		const [first] = tiles();
		const link = first.querySelector('a.browse-item-link')!;
		expect(link.getAttribute('href')).toBe('/hero/sylva/living-green');
		expect(link.getAttribute('aria-label')).toMatch(/^Sylva — Living Green\. .+\. Community component\.$/);
		expect(first.getAttribute('style')).toBe('--browse-index: 0;');
		const tags = [...first.querySelectorAll('nav.browse-tags a')];
		expect(tags).toHaveLength(3);
		for (const tag of tags) expect(tag.getAttribute('href')).toMatch(/^\/browse\/tag\/[a-z0-9-]+$/);
		unmount(app);
	});

	it('loads every thumbnail from the site itself, the first 6 eagerly', () => {
		const app = render();
		const images = all<HTMLImageElement>('.browse-media img');
		for (const img of images) expect(img.getAttribute('src')).toMatch(/^\/thumbnails\//);
		expect(images.slice(0, 6).every((img) => img.getAttribute('loading') === 'eager')).toBe(true);
		expect(images[6].getAttribute('loading')).toBe('lazy');
		unmount(app);
	});

	it('marks the active category chip, links it back to /browse, and shows the FAQ block', () => {
		const app = render({ browseCategory: 'Backgrounds' });
		expect(one('#browse-title')?.textContent).toBe('Animated Three.js and WebGL backgrounds');
		const active = chips().find((chip) => chip.getAttribute('aria-current') === 'page')!;
		expect(active.textContent).toBe('Backgrounds');
		expect(active.getAttribute('href')).toBe('/browse');
		expect(active.getAttribute('title')).toBe('Show all categories');
		expect(tiles()).toHaveLength(37);
		expect(one('main.browse-page')?.classList.contains('browse-page--with-faq')).toBe(true);
		expect(one('.browse-faq h2')?.textContent).toBe(
			'Frequently asked questions about Animated Three.js and WebGL backgrounds'
		);
		expect(all('.browse-faq__items details')).toHaveLength(4);
		expect(one('.browse-faq__items summary')?.textContent).toBe('What is a Three.js background?');
		unmount(app);
	});

	it('shows the tag heading and a link that clears the tag', () => {
		const app = render({ browseTag: 'glsl' });
		expect(one('#browse-title')?.textContent).toBe('GLSL components and templates');
		expect(one('.lede')?.textContent).toContain('Explore 47 threeui-svelte components');
		const clear = one('a.browse-active-filter')!;
		expect(clear.getAttribute('href')).toBe('/browse');
		expect(clear.textContent).toBe('Tagged glsl ×');
		expect(tiles()).toHaveLength(47);
		expect(one('.browse-faq')).toBeNull();
		unmount(app);
	});

	it('filters by the query and shows the empty state', () => {
		const app = render();
		type('glow');
		expect(tiles()).toHaveLength(20);
		type('zzzz');
		expect(tiles()).toHaveLength(0);
		expect(one('.browse-empty')?.getAttribute('role')).toBe('status');
		expect(one('.browse-empty strong')?.textContent).toBe('No components match “zzzz”.');
		unmount(app);
	});

	it('shows the category empty state for a category without visible entries', () => {
		const app = render({ browseCategory: 'Sections' });
		expect(tiles()).toHaveLength(0);
		expect(one('.browse-empty strong')?.textContent).toBe('No components match this category.');
		unmount(app);
	});

	it('sorts by Popular first and by Recent after a click', () => {
		const app = render();
		const [popular, recent] = all<HTMLButtonElement>('.browse-sort-toggle button');
		expect(popular.getAttribute('aria-pressed')).toBe('true');
		recent.click();
		flushSync();
		expect(recent.getAttribute('aria-pressed')).toBe('true');
		expect(popular.getAttribute('aria-pressed')).toBe('false');
		expect(tiles()[0].querySelector('a')?.getAttribute('href')).toBe('/landing-pages/meng-to-sketchbook-landing-page');
		unmount(app);
	});

	it('plays the hover video of one tile', () => {
		const app = render();
		const link = tiles()[0].querySelector('a.browse-item-link')!;
		link.dispatchEvent(new Event('pointerenter'));
		flushSync();
		const video = link.querySelector('video')!;
		expect(video.getAttribute('src')).toMatch(/^\/previews\//);
		expect(video.getAttribute('poster')).toMatch(/^\/thumbnails\//);
		expect(all('.browse-media video')).toHaveLength(1);
		link.dispatchEvent(new Event('pointerleave'));
		flushSync();
		expect(link.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('keeps the video of the pressed tile when the press blurs another tile', () => {
		const app = render();
		const [first, second] = tiles().map((tile) => tile.querySelector('a.browse-item-link')!);
		first.dispatchEvent(new FocusEvent('focus'));
		second.dispatchEvent(new Event('pointerenter'));
		flushSync();
		const video = second.querySelector('video');
		expect(video).not.toBeNull();

		first.dispatchEvent(new FocusEvent('blur'));
		flushSync();
		expect(second.querySelector('video')).toBe(video);
		unmount(app);
	});

	it('plays no hover video when the reader prefers reduced motion', () => {
		stubReducedMotion(true);
		const app = render();
		const link = tiles()[0].querySelector('a.browse-item-link')!;
		link.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		expect(link.querySelector('video')).toBeNull();
		unmount(app);
	});
});
