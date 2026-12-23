import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import { installFakeAnimationFrames } from '#lib/test-utils/observers.js';
import { CATALOG_RESULTS, catalogResultMatchesQuery } from '../catalog/catalogResults.js';
import { shaderRoutePath } from '../routes.js';
import WithShell from '../test-utils/WithShell.svelte';
import SearchDialog from './SearchDialog.svelte';
import { Shell } from './shell.svelte.js';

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

function render(query = '') {
	const shell = new Shell();
	shell.openSearch(query);
	shell.sidebarOpen = true;
	const app = mount(WithShell, { target: document.body, props: { shell, component: SearchDialog, props: {} } });
	flushSync();
	return { shell, app };
}

const input = () => document.querySelector<HTMLInputElement>('.dialog .field input')!;
const results = () => [...document.querySelectorAll<HTMLButtonElement>('.dialog .results button')];
const expected = (query: string) => CATALOG_RESULTS.filter((result) => catalogResultMatchesQuery(result, query));

function type(text: string) {
	input().value = text;
	input().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

function key(name: string) {
	input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
	flushSync();
}

describe('SearchDialog', () => {
	beforeEach(() => stubReducedMotion(false));
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		vi.mocked(goto).mockClear();
		document.body.innerHTML = '';
	});

	it('renders the scrim and the dialog, with every visible result for an empty query', () => {
		const { app } = render();
		expect(document.querySelector('button.scrim.open')?.getAttribute('aria-label')).toBe('Close search');
		const dialog = document.querySelector('.dialog.card.open')!;
		expect(dialog.getAttribute('role')).toBe('dialog');
		expect(dialog.getAttribute('aria-modal')).toBe('true');
		expect(dialog.getAttribute('aria-label')).toBe('Search verified shaders');
		expect(input().placeholder).toBe('Search shaders...');
		expect(results()).toHaveLength(176);
		unmount(app);
	});

	it('starts with the query of the shell and filters as the reader types', () => {
		const { app } = render('glow');
		expect(input().value).toBe('glow');
		expect(results()).toHaveLength(expected('glow').length);
		type('no such shader at all');
		expect(results()).toHaveLength(0);
		expect(document.querySelector('.dialog .empty')?.textContent).toBe('No verified shader found.');
		unmount(app);
	});

	it('takes a new query of the shell while it is open', () => {
		const { shell, app } = render('glow');
		shell.openSearch();
		flushSync();
		expect(input().value).toBe('');
		expect(results()).toHaveLength(176);
		unmount(app);
	});

	it('focuses the field on the next animation frame', () => {
		const frames = installFakeAnimationFrames();
		const { app } = render();
		expect(document.activeElement).not.toBe(input());
		frames.step();
		expect(document.activeElement).toBe(input());
		unmount(app);
	});

	it('loads each thumbnail from the media host', () => {
		const { app } = render();
		for (const img of document.querySelectorAll('.search-result-thumbnail img')) {
			expect(img.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		}
		unmount(app);
	});

	it('goes to the first result on Enter and closes search', () => {
		const { shell, app } = render('sylva');
		const [first] = expected('sylva');
		key('Enter');
		expect(goto).toHaveBeenCalledWith(shaderRoutePath(first.shader, first.variant?.id));
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});

	it('goes to a result on a click', () => {
		const { shell, app } = render('koi');
		const [first] = expected('koi');
		results()[0].click();
		expect(goto).toHaveBeenCalledWith(shaderRoutePath(first.shader, first.variant?.id));
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});

	it('closes on Escape in the field and on a click on the scrim', () => {
		const { shell, app } = render();
		key('Escape');
		expect(shell.searchOpen).toBe(false);
		shell.openSearch();
		document.querySelector<HTMLButtonElement>('button.scrim')!.click();
		expect(shell.searchOpen).toBe(false);
		expect(goto).not.toHaveBeenCalled();
		unmount(app);
	});

	it('plays the preview and shows the tooltip on hover, and hides both 180 ms after the pointer leaves', () => {
		vi.useFakeTimers();
		const { app } = render('koi');
		const [button] = results();
		button.dispatchEvent(new MouseEvent('mouseenter'));
		flushSync();
		const video = button.querySelector('video.search-result-preview-video')!;
		expect(video.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/previews\//);
		expect(video.getAttribute('poster')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		const tooltip = document.querySelector('.search-result-tooltip')!;
		expect(tooltip.getAttribute('role')).toBe('tooltip');
		expect(button.getAttribute('aria-describedby')).toBe(tooltip.id);
		expect(tooltip.querySelector('strong')?.textContent).toBe(expected('koi')[0].shader.label);
		expect(tooltip.querySelectorAll('.search-result-tooltip-tags span').length).toBeLessThanOrEqual(5);
		button.dispatchEvent(new MouseEvent('mouseleave'));
		vi.advanceTimersByTime(179);
		flushSync();
		expect(document.querySelector('.search-result-tooltip')).not.toBeNull();
		vi.advanceTimersByTime(1);
		flushSync();
		expect(document.querySelector('.search-result-tooltip')).toBeNull();
		expect(button.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('shows the tooltip but no video when the reader prefers reduced motion', () => {
		stubReducedMotion(true);
		const { app } = render('koi');
		const [button] = results();
		button.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		expect(button.querySelector('video')).toBeNull();
		expect(document.querySelector('.search-result-tooltip')).not.toBeNull();
		unmount(app);
	});
});
