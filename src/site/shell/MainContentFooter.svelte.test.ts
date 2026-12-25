import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import MainContentFooter from './MainContentFooter.svelte';

describe('MainContentFooter', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('links the kept pages and the Svelte repository only', () => {
		const app = mount(MainContentFooter, { target: document.body });
		flushSync();
		const footer = document.querySelector('footer.main-content-footer')!;
		expect(footer.hasAttribute('data-main-content-footer')).toBe(true);
		expect(footer.getAttribute('aria-label')).toBe('threeui-svelte footer');
		const links = [...footer.querySelectorAll('a')].map((a) => [a.textContent?.trim(), a.getAttribute('href')]);
		expect(links).toEqual([
			['', '/browse'],
			['Meng To', 'https://mengto.com/'],
			['voiji', 'https://voiji.dev'],
			['Browse', '/browse'],
			['Installation', '/installation'],
			['Three.js Components', '/three-js'],
			['Landing Page Templates', '/landing-pages'],
			['Hero Sections', '/hero'],
			['WebGL Backgrounds', '/backgrounds'],
			['GitHub', 'https://github.com/voiji/threeui-svelte']
		]);
		expect(footer.querySelector('.main-content-footer__identity')!.textContent!.replace(/\s+/g, ' ')).toContain(
			'Built by Meng To. Ported to Svelte by voiji.'
		);
		const brand = footer.querySelector('.main-content-footer__identity > a')!;
		expect(brand.getAttribute('aria-label')).toBe('Browse threeui-svelte');
		expect(brand.querySelector('.brand-wordmark')).not.toBeNull();
		expect([...footer.querySelectorAll('nav')].map((nav) => nav.getAttribute('aria-label'))).toEqual([
			'Product',
			'Explore',
			'More'
		]);
		expect(footer.textContent).not.toMatch(/MCP|Pricing|Affiliates|Privacy|Terms/);
		expect(footer.querySelector('.main-content-footer__meta')!.textContent).toContain(
			`© ${new Date().getFullYear()} threeui-svelte`
		);
		unmount(app);
	});
});
