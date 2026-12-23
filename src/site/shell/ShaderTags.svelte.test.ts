import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
import WithShell from '../test-utils/WithShell.svelte';
import ShaderTags from './ShaderTags.svelte';
import { Shell } from './shell.svelte.js';

const TAGS = ['webgl', 'glsl', 'flow field', 'noise', 'hover', 'particles', 'canvas'];

function render(tags: readonly string[]) {
	const shell = new Shell();
	const app = mount(WithShell, { target: document.body, props: { shell, component: ShaderTags, props: { tags } } });
	flushSync();
	return { shell, app };
}

const links = () => [...document.querySelectorAll<HTMLAnchorElement>('a.tag.search-tag.tag-link')];
const toggle = () => document.querySelector<HTMLButtonElement>('button.tag.tag-toggle');

describe('ShaderTags', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('links the first 5 tags to their tag pages', () => {
		const { app } = render(TAGS);
		expect(links().map((link) => link.getAttribute('href'))).toEqual([
			'/browse/tag/webgl',
			'/browse/tag/glsl',
			'/browse/tag/flow-field',
			'/browse/tag/noise',
			'/browse/tag/hover'
		]);
		expect(links()[2].getAttribute('aria-label')).toBe('Browse components tagged flow field');
		unmount(app);
	});

	it('shows the other tags after a click on the toggle, and hides them again', () => {
		const { app } = render(TAGS);
		expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
		expect(toggle()?.getAttribute('aria-label')).toBe('Show 2 additional tags');
		toggle()!.click();
		flushSync();
		expect(links()).toHaveLength(7);
		expect(toggle()?.getAttribute('aria-expanded')).toBe('true');
		expect(toggle()?.getAttribute('aria-label')).toBe('Hide 2 additional tags');
		toggle()!.click();
		flushSync();
		expect(links()).toHaveLength(5);
		unmount(app);
	});

	it('has no toggle for 5 tags or fewer', () => {
		const { app } = render(TAGS.slice(0, 5));
		expect(toggle()).toBeNull();
		unmount(app);
	});

	it('opens search with the tag on a click, and does not follow the link', () => {
		const { shell, app } = render(TAGS);
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		links()[1].dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
		expect(shell.searchOpen).toBe(true);
		expect(shell.searchQuery).toBe('glsl');
		unmount(app);
	});

	it('leaves a modified click to the browser, so the tag page opens in a new tab', () => {
		const { shell, app } = render(TAGS);
		const event = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });
		links()[1].dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});
});
