import { existsSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';
import { buildRouteSeo, SITE_DESCRIPTION, SITE_IMAGE, SITE_TITLE } from './seo.js';

const ORIGIN = 'https://site.example';

function seo(pathname: string, mediaOptions?: { baseUrl?: string }) {
	return buildRouteSeo(resolveAppRoute({ pathname }, READY_SHADERS), ORIGIN, VISIBLE_READY_SHADERS, mediaOptions);
}

// A local .env file must not change these results.
beforeEach(() => {
	vi.stubEnv('VITE_MEDIA_BASE_URL', '');
	vi.stubEnv('VITE_MEDIA_CACHE_NONCE', '');
});
afterEach(() => {
	vi.unstubAllEnvs();
});

describe('buildRouteSeo', () => {
	it('keeps the site title and description', () => {
		expect(SITE_TITLE).toBe('Three.js Components & Interactive Shaders');
		expect(SITE_DESCRIPTION).toContain('Three.js hero components');
	});

	it('builds the browse page with every visible item', () => {
		const result = seo('/browse');
		expect(result.title).toBe('Three.js Components, Templates & Interactive Shaders | threeui-svelte');
		expect(result.canonical).toBe(`${ORIGIN}/browse`);
		expect(result.robots).toBe('index, follow, max-image-preview:large');
		expect(result.image).toBe(`${ORIGIN}/threeui-svelte-preview.jpg`);
		const data = result.structuredData as {
			hasPart: { name: string; url: string }[];
			mainEntity: { numberOfItems: number };
		};
		expect(data.hasPart).toEqual([{ '@type': 'TechArticle', name: 'Installation', url: `${ORIGIN}/installation` }]);
		expect(data.mainEntity.numberOfItems).toBe(176);
	});

	it('adds the FAQ to a category page that has one', () => {
		const data = seo('/hero').structuredData as { name: string; hasPart: { '@type': string }[] };
		expect(data.name).toBe('Three.js hero sections and templates');
		expect(data.hasPart.map((part) => part['@type'])).toEqual(['TechArticle', 'FAQPage']);
	});

	it('indexes only the listed tags', () => {
		expect(seo('/browse/tag/webgl').robots).toBe('index, follow, max-image-preview:large');
		expect(seo('/browse/tag/japanese').robots).toBe('noindex, follow');
	});

	it('indexes 20 of the prerendered tag pages', () => {
		const indexed = prerenderRoutes().tag.filter((path) => seo(path).robots.startsWith('index'));
		expect(indexed).toHaveLength(20);
	});

	it('builds a detail page and a variant page', () => {
		const detail = seo('/landing-pages/kage-landing-page');
		expect(detail.title).toBe('Kage Landing Page | threeui-svelte');
		expect(detail.canonical).toBe(`${ORIGIN}/landing-pages/kage-landing-page`);
		expect(detail.image).toBe('https://threeui.com/thumbnails/kage-landing-page.jpg');
		expect(detail.structuredData).toMatchObject({
			'@type': 'SoftwareSourceCode',
			codeRepository: 'https://github.com/voiji/threeui-svelte',
			runtimePlatform: 'Full HTML + DOM/CSS + Three.js'
		});

		const variant = seo('/backgrounds/portal-field/bell-field');
		expect(variant.title).toBe('Bell Field WebGL Background — Portal Field | threeui-svelte');
		expect(variant.description).toBe(
			'A Chladni-inspired bell field with nodal metal patterns and rising foundry embers.'
		);
		expect(variant.image).toBe('https://threeui.com/thumbnails/bell-field.jpg');
		expect(variant.structuredData).toMatchObject({ isBasedOn: `${ORIGIN}/backgrounds/portal-field` });
	});

	it('takes the variant and the canonical path from the resolved route alone', () => {
		const route = resolveAppRoute({ pathname: '/backgrounds/portal-field/bell-field' }, READY_SHADERS);
		const label = READY_SHADERS.find((shader) => shader.id === 'portal-field')?.variants?.find(
			(variant) => variant.id === 'bell-field'
		)?.label;
		expect(label).toBeTruthy();
		const result = buildRouteSeo(route, ORIGIN, VISIBLE_READY_SHADERS);
		expect(result.canonical.endsWith('/backgrounds/portal-field/bell-field')).toBe(true);
		expect(result.title).toContain(label);
	});

	it('points a legacy path at the canonical page', () => {
		expect(seo('/backgrounds/bell-field').canonical).toBe(`${ORIGIN}/backgrounds/portal-field/bell-field`);
	});

	it('describes the Svelte package on the installation page', () => {
		const result = seo('/installation');
		expect(result.title).toBe('Install ThreeUI for Svelte | threeui-svelte');
		expect(result.description).toBe(
			'Install @voiji/threeui-svelte, check the requirements, and copy a usage example.'
		);
		expect(result.structuredData).toMatchObject({ headline: 'Install ThreeUI for Svelte' });
	});

	it('does not index the not-found page or a removed page', () => {
		for (const path of ['/no-such-page', '/mcp', '/pricing', '/privacy']) {
			const result = seo(path);
			expect(result.title).toBe('Page Not Found | threeui-svelte');
			expect(result.robots).toBe('noindex, nofollow');
			expect(result.structuredData).toBeUndefined();
		}
	});

	it('resolves media against the base URL option', () => {
		const page = '/three-js/bookshelf';
		expect(seo(page, { baseUrl: 'https://media.example/' }).image).toMatch(/^https:\/\/media\.example\/thumbnails\//);
		expect(seo(page, { baseUrl: '' }).image).toMatch(/^https:\/\/site\.example\/thumbnails\//);
	});

	it('serves the default link preview from the site, whatever the media base URL is', () => {
		expect(seo('/browse', { baseUrl: 'https://media.example/' }).image).toBe(`${ORIGIN}${SITE_IMAGE}`);
		expect(existsSync(`static${SITE_IMAGE}`)).toBe(true);
	});

	it('keeps the base path of a site root in every absolute URL', () => {
		const root = 'https://example.test/threeui-svelte';
		const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
		const browse = buildRouteSeo(route('/browse'), root, VISIBLE_READY_SHADERS, { baseUrl: '' });
		expect(browse.canonical).toBe(`${root}/browse`);
		expect(browse.image).toBe(`${root}/threeui-svelte-preview.jpg`);
		expect(JSON.stringify(browse.structuredData)).toContain(`"url":"${root}/installation"`);
		expect(JSON.stringify(browse.structuredData)).not.toContain('"url":"https://example.test/installation"');
		expect(buildRouteSeo(route('/hero/sylva-hero'), root).canonical).toBe(`${root}/hero/sylva`);
		expect(buildRouteSeo(route('/browse'), `${root}/`).canonical).toBe(`${root}/browse`);
	});

	it('gives clean metadata for every prerendered page', () => {
		for (const path of Object.values(prerenderRoutes()).flat()) {
			const text = JSON.stringify(seo(path));
			expect(text, path).not.toMatch(/\/undefined|for React|MengTo|designcodeio|Pro access/);
		}
	});
});
