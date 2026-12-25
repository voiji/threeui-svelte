import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import Seo from './Seo.svelte';

const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute('content');

describe('Seo', () => {
	afterEach(() => {
		document.head.innerHTML = '';
	});

	it('writes every tag of React applyRouteSeo for a detail page', () => {
		const app = mount(Seo, { target: document.body, props: { route: route('/hero/sylva') } });
		flushSync();
		const canonical = 'http://localhost:4173/hero/sylva';
		expect(document.title).toMatch(/\| threeui-svelte$/);
		expect(document.head.querySelectorAll('title')).toHaveLength(1);
		expect(meta('meta[name="description"]')).toBeTruthy();
		expect(meta('meta[name="robots"]')).toBe('index, follow, max-image-preview:large');
		expect(meta('meta[property="og:type"]')).toBe('website');
		expect(meta('meta[property="og:site_name"]')).toBe('threeui-svelte');
		expect(meta('meta[property="og:title"]')).toBe(document.title);
		expect(meta('meta[property="og:description"]')).toBe(meta('meta[name="description"]'));
		expect(meta('meta[property="og:url"]')).toBe(canonical);
		expect(meta('meta[property="og:image"]')).toMatch(/^http:\/\/localhost:4173\/thumbnails\//);
		expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
		expect(meta('meta[name="twitter:title"]')).toBe(document.title);
		expect(meta('meta[name="twitter:description"]')).toBe(meta('meta[name="description"]'));
		expect(meta('meta[name="twitter:image"]')).toBe(meta('meta[property="og:image"]'));
		expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonical);
		const jsonLd = document.head.querySelector('script#threeui-structured-data');
		expect(jsonLd?.getAttribute('type')).toBe('application/ld+json');
		expect(JSON.parse(jsonLd!.textContent!)).toMatchObject({ '@type': 'SoftwareSourceCode' });
		unmount(app);
	});

	it('writes noindex and no structured data for the not-found page', () => {
		const app = mount(Seo, { target: document.body, props: { route: { page: 'not-found', canonicalPath: '/mcp' } } });
		flushSync();
		expect(document.title).toBe('Page Not Found | threeui-svelte');
		expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
		expect(document.head.querySelector('script#threeui-structured-data')).toBeNull();
		unmount(app);
	});
});
