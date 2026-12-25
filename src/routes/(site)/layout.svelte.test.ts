import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn(), goto: vi.fn() }));

import { afterNavigate, type AfterNavigate } from '$app/navigation';
import LayoutHost from '#site/test-utils/LayoutHost.svelte';

const probe = () => document.querySelector('[data-shell-probe]')!.textContent;
const sidebarOpen = () => document.querySelector('.sidebar')!.classList.contains('open');
const press = (init: KeyboardEventInit) => {
	const event = new KeyboardEvent('keydown', { cancelable: true, ...init });
	window.dispatchEvent(event);
	flushSync();
	return event;
};
// The callback that the layout gave to afterNavigate, called as SvelteKit calls it.
const navigate = (type: AfterNavigate['type'], from: string, to: string) => {
	const callback = vi.mocked(afterNavigate).mock.calls.at(-1)![0];
	callback({ type, from: { url: new URL(from) }, to: { url: new URL(to) } } as AfterNavigate);
	flushSync();
};

describe('the (site) layout', () => {
	let scrollTo: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		localStorage.clear();
		vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
		scrollTo = vi.fn();
		HTMLElement.prototype.scrollTo = scrollTo as unknown as HTMLElement['scrollTo'];
		vi.mocked(afterNavigate).mockClear();
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the top bar, the sidebar, the page in .pane-scroll and the footer, and applies the theme', () => {
		localStorage.setItem('threeui-theme', 'light');
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		const topbar = document.querySelector('header.topbar')!;
		expect(topbar.querySelector('button.icon-btn')!.getAttribute('aria-label')).toBe('Open navigation');
		expect(topbar.querySelector('a.topbar-brand-button')!.getAttribute('href')).toBe('/browse');
		expect(topbar.querySelector('.topbar-brand')).not.toBeNull();
		expect(topbar.querySelector('.theme-buttons.compact')).not.toBeNull();
		const scroll = document.querySelector('.app > .pane > .pane-scroll.scroll-area')!;
		expect(scroll.firstElementChild!.hasAttribute('data-page-content')).toBe(true);
		expect(scroll.lastElementChild!.matches('footer.main-content-footer')).toBe(true);
		expect(document.querySelector('.app > aside.sidebar')).not.toBeNull();
		expect(document.documentElement.dataset.theme).toBe('light');
		unmount(app);
	});

	test('opens search on Cmd or Ctrl and K, and closes search and the sidebar on Escape', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(probe()).toBe('closed');
		expect(press({ key: 'k', metaKey: true }).defaultPrevented).toBe(true);
		expect(probe()).toBe('search:');
		press({ key: 'Escape' });
		expect(probe()).toBe('closed');
		expect(press({ key: 'K', ctrlKey: true }).defaultPrevented).toBe(true);
		expect(probe()).toBe('search:');
		expect(press({ key: 'k' }).defaultPrevented).toBe(false);
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		expect(sidebarOpen()).toBe(true);
		press({ key: 'Escape' });
		expect([probe(), sidebarOpen()]).toEqual(['closed', false]);
		unmount(app);
	});

	test('stops the native drag of a link, which would take the click, and no other drag', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		const drag = (target: Element) => {
			const event = new Event('dragstart', { bubbles: true, cancelable: true });
			target.dispatchEvent(event);
			return event.defaultPrevented;
		};
		expect(drag(document.querySelector('a.topbar-brand-button')!.firstElementChild!)).toBe(true);
		expect(drag(document.querySelector('.pane-scroll')!)).toBe(false);
		unmount(app);
	});

	test('opens the sidebar from the menu button and closes it from the scrim', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(document.querySelector('.mobile-nav-scrim')).toBeNull();
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		const scrim = document.querySelector<HTMLButtonElement>('.app > button.mobile-nav-scrim')!;
		expect(scrim.getAttribute('aria-label')).toBe('Close navigation');
		scrim.click();
		flushSync();
		expect(sidebarOpen()).toBe(false);
		expect(document.querySelector('.mobile-nav-scrim')).toBeNull();
		unmount(app);
	});

	test('scrolls .pane-scroll to the top after a navigation to a new path, and closes search and the sidebar', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		navigate('enter', 'http://localhost/browse', 'http://localhost/browse');
		expect(scrollTo).not.toHaveBeenCalled();
		press({ key: 'k', metaKey: true });
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		navigate('link', 'http://localhost/browse', 'http://localhost/installation');
		expect(scrollTo).toHaveBeenCalledTimes(1);
		expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(scrollTo.mock.contexts[0]).toBe(document.querySelector('.pane-scroll'));
		expect([probe(), sidebarOpen()]).toEqual(['closed', false]);
		navigate('goto', 'http://localhost/installation', 'http://localhost/installation#usage');
		navigate('popstate', 'http://localhost/installation#usage', 'http://localhost/installation');
		expect(scrollTo).toHaveBeenCalledTimes(1);
		navigate('popstate', 'http://localhost/installation', 'http://localhost/browse');
		expect(scrollTo).toHaveBeenCalledTimes(2);
		unmount(app);
	});
});
