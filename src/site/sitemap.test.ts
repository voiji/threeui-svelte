import { describe, expect, it } from 'vitest';
import { prerenderRoutes } from './routeEntries.js';
import { robotsTxt, sitemapPaths, sitemapXml } from './sitemap.js';

describe('sitemapPaths', () => {
	const paths = sitemapPaths();
	const routes = prerenderRoutes();

	it('lists 237 indexable pages: 1 browse, 1 installation, 9 categories, 43 details, 163 variants, 20 tags', () => {
		expect(paths).toHaveLength(237);
		expect(new Set(paths).size).toBe(237);
		expect(paths.filter((path) => path.startsWith('/browse/tag/'))).toHaveLength(20);
	});

	it('leaves out "/", the legacy paths and the noindex tags', () => {
		expect(paths).not.toContain('/');
		expect(paths).toContain('/browse');
		for (const path of routes.legacy) expect(paths).not.toContain(path);
		expect(paths).toContain('/browse/tag/webgl');
	});
});

describe('sitemapXml and robotsTxt', () => {
	it('writes each path under the site root', () => {
		const xml = sitemapXml('https://example.test/threeui-svelte');
		expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true);
		expect(xml).toContain('<url><loc>https://example.test/threeui-svelte/hero/sylva</loc></url>');
		expect(xml.match(/<loc>/g)).toHaveLength(237);
	});

	it('points robots.txt at the sitemap', () => {
		expect(robotsTxt('https://example.test/threeui-svelte')).toBe(
			'User-agent: *\nAllow: /\n\nSitemap: https://example.test/threeui-svelte/sitemap.xml\n'
		);
	});
});
