import { readFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import BrandMark from './BrandMark.svelte';

describe('BrandMark', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('renders the sidebar logo and the compact top bar mark, both hidden from screen readers', () => {
		const logo = mount(BrandMark, { target: document.body });
		const compact = mount(BrandMark, { target: document.body, props: { compact: true } });
		flushSync();
		const [first, second] = [...document.body.children];
		expect(first.className).toBe('logo');
		expect(second.className).toBe('topbar-brand');
		const icon = readFileSync('static/threeui-svelte-mark.svg', 'utf8');
		for (const mark of document.querySelectorAll('.brand-mark > path')) {
			expect(icon).toContain(`d="${mark.getAttribute('d')}"`);
		}
		expect(document.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(4);
		unmount(logo);
		unmount(compact);
	});
});
