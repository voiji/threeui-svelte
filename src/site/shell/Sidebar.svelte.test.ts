import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('../test-utils/fakePage.svelte.js');
	return { page: fakePage };
});

import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import { fakePage } from '../test-utils/fakePage.svelte.js';
import SidebarHost from '../test-utils/SidebarHost.svelte';
import { Shell } from './shell.svelte.js';

const routeOf = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
const current = () =>
	[...document.querySelectorAll('.sidebar [aria-current="page"]')].map((a) => a.textContent?.trim());
const navLinks = () => [...document.querySelectorAll<HTMLAnchorElement>('.sb-nav a.nav-link')];

describe('Sidebar', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
		fakePage.data = { route: routeOf('/browse'), kind: 'browse' };
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders every item as a link, so the crawler and a reader without JavaScript reach each page', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const links = navLinks();
		expect(links).toHaveLength(2 + 43);
		expect(links.slice(0, 2).map((a) => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
			['Browse', '/browse'],
			['Installation', '/installation']
		]);
		expect(links[2].getAttribute('href')).toBe('/landing-pages/meng-to-sketchbook-landing-page');
		expect(document.querySelector('a.brand-button')!.getAttribute('href')).toBe('/browse');
		expect(document.querySelector('.sidebar')!.textContent).not.toMatch(/MCP|Get Pro|Upgrade/);
		expect(document.querySelectorAll('.nav-block')).toHaveLength(8);
		unmount(app);
	});

	test('marks the active item from page.data.route', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		expect(current()).toEqual(['Browse']);
		fakePage.data = { route: routeOf('/installation'), kind: 'installation' };
		flushSync();
		expect(current()).toEqual(['Installation']);
		fakePage.data = { route: routeOf('/backgrounds/portal-field/bell-field'), kind: 'detail' };
		flushSync();
		const active = document.querySelector('.sb-nav a.nav-link.active')!;
		expect(active.getAttribute('href')).toBe('/backgrounds/portal-field');
		expect(current()).toHaveLength(1);
		fakePage.data = {};
		flushSync();
		expect(current()).toEqual([]);
		unmount(app);
	});

	test('shows the variant count for an entry with more than one variant', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const portal = navLinks().find((a) => a.getAttribute('href') === '/backgrounds/portal-field')!;
		const count = portal.querySelector('.variant-count')!;
		expect(count.getAttribute('aria-label')).toBe(`${count.textContent} variants`);
		expect(Number(count.textContent)).toBeGreaterThan(1);
		unmount(app);
	});

	test('folds the section and each category', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const section = document.querySelector<HTMLButtonElement>('.nav-section-toggle')!;
		expect(section.getAttribute('aria-expanded')).toBe('true');
		section.click();
		flushSync();
		expect(section.getAttribute('aria-expanded')).toBe('false');
		expect(section.closest('.nav-section')!.querySelector('.nav-children')!.classList.contains('is-open')).toBe(false);
		const group = document.querySelector<HTMLButtonElement>('.nav-group')!;
		expect(group.textContent?.trim()).toBe('Landing Pages');
		group.click();
		flushSync();
		expect(group.getAttribute('aria-expanded')).toBe('false');
		expect(group.nextElementSibling!.classList.contains('is-open')).toBe(false);
		group.click();
		flushSync();
		expect(group.nextElementSibling!.classList.contains('is-open')).toBe(true);
		unmount(app);
	});

	test('opens search and follows the shell for the open class', () => {
		const shell = new Shell();
		const app = mount(SidebarHost, { target: document.body, props: { shell } });
		flushSync();
		document.querySelector<HTMLButtonElement>('button.search')!.click();
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, '']);
		expect(document.querySelector('.sidebar')!.classList.contains('open')).toBe(false);
		shell.toggleSidebar();
		flushSync();
		expect(document.querySelector('.sidebar')!.classList.contains('open')).toBe(true);
		unmount(app);
	});

	test('shows the hover thumbnail outside .sb-scroll, through the media base URL', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const link = navLinks()[2];
		link.dispatchEvent(new PointerEvent('pointerenter'));
		flushSync();
		const tooltip = document.querySelector<HTMLElement>('.sidebar-preview-tooltip')!;
		expect(tooltip.parentElement!.classList.contains('sidebar')).toBe(true);
		expect(tooltip.getAttribute('aria-hidden')).toBe('true');
		expect(tooltip.style.getPropertyValue('--sidebar-preview-top')).toBe('12px');
		expect(tooltip.querySelector('img')!.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		link.dispatchEvent(new PointerEvent('pointerleave'));
		flushSync();
		expect(document.querySelector('.sidebar-preview-tooltip')).toBeNull();
		link.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		document.querySelector('.sb-scroll')!.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(document.querySelector('.sidebar-preview-tooltip')).toBeNull();
		unmount(app);
	});
});
