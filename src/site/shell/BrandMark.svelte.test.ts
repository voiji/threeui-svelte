import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import BrandMark from './BrandMark.svelte';

describe('BrandMark', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('renders the sidebar logo and the compact top bar mark with different mask ids', () => {
		const logo = mount(BrandMark, { target: document.body });
		const compact = mount(BrandMark, { target: document.body, props: { compact: true } });
		flushSync();
		const [first, second] = [...document.body.children];
		expect(first.className).toBe('logo');
		expect(second.className).toBe('topbar-brand');
		const ids = [...document.querySelectorAll('mask')].map((mask) => mask.id);
		expect(ids).toEqual(['threeui-mark', 'threeui-mark-compact']);
		expect(second.querySelector('.brand-mark > rect')!.getAttribute('mask')).toBe('url(#threeui-mark-compact)');
		expect(document.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(4);
		unmount(logo);
		unmount(compact);
	});
});
