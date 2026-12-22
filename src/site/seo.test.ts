import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';
import { buildRouteSeo, SITE_DESCRIPTION, SITE_TITLE, type SeoRoute } from './seo.js';

const ORIGIN = 'https://site.example';

// The shell adds the variant object to a shader route, as App.tsx:142 does.
function seoRoute(pathname: string): SeoRoute {
	const route = resolveAppRoute({ pathname }, READY_SHADERS);
	if (route.page !== 'shader') return route;
	return { ...route, variant: route.shader.variants?.find((variant) => variant.id === route.variantId) };
}

function seo(pathname: string, mediaOptions?: { baseUrl?: string }) {
	return buildRouteSeo(seoRoute(pathname), ORIGIN, VISIBLE_READY_SHADERS, mediaOptions);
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
		expect(result.title).toBe('Three.js Components, Templates & Interactive Shaders | ThreeUI');
		expect(result.canonical).toBe(`${ORIGIN}/browse`);
		expect(result.robots).toBe('index, follow, max-image-preview:large');
		expect(result.image).toBe('https://threeui.com/thumbnails/threeui-intro.jpg');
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
		expect(detail.title).toBe('Kage Landing Page | ThreeUI');
		expect(detail.canonical).toBe(`${ORIGIN}/landing-pages/kage-landing-page`);
		expect(detail.image).toBe('https://threeui.com/thumbnails/kage-landing-page.jpg');
		expect(detail.structuredData).toMatchObject({
			'@type': 'SoftwareSourceCode',
			codeRepository: 'https://github.com/voiji/threeui-svelte',
			runtimePlatform: 'Full HTML + DOM/CSS + Three.js'
		});

		const variant = seo('/backgrounds/portal-field/bell-field');
		expect(variant.title).toBe('Bell Field WebGL Background — Portal Field | ThreeUI');
		expect(variant.description).toBe(
			'A Chladni-inspired bell field with nodal metal patterns and rising foundry embers.'
		);
		expect(variant.image).toBe('https://threeui.com/thumbnails/bell-field.jpg');
		expect(variant.structuredData).toMatchObject({ isBasedOn: `${ORIGIN}/backgrounds/portal-field` });
	});

	it('points a legacy path at the canonical page', () => {
		expect(seo('/backgrounds/bell-field').canonical).toBe(`${ORIGIN}/backgrounds/portal-field/bell-field`);
	});

	it('describes the Svelte package on the installation page', () => {
		const result = seo('/installation');
		expect(result.title).toBe('Install ThreeUI for Svelte | ThreeUI');
		expect(result.description).toContain('@voiji/threeui-svelte');
		expect(result.structuredData).toMatchObject({ headline: 'Install ThreeUI for Svelte' });
	});

	it('does not index the not-found page or a removed page', () => {
		for (const path of ['/no-such-page', '/mcp', '/pricing', '/privacy']) {
			const result = seo(path);
			expect(result.title).toBe('Page Not Found | ThreeUI');
			expect(result.robots).toBe('noindex, nofollow');
			expect(result.structuredData).toBeUndefined();
		}
	});

	it('resolves media against the base URL option', () => {
		expect(seo('/browse', { baseUrl: 'https://media.example/' }).image).toBe(
			'https://media.example/thumbnails/threeui-intro.jpg'
		);
		expect(seo('/browse', { baseUrl: '' }).image).toBe(`${ORIGIN}/thumbnails/threeui-intro.jpg`);
	});

	it('gives clean metadata for every prerendered page', () => {
		for (const path of Object.values(prerenderRoutes()).flat()) {
			const text = JSON.stringify(seo(path));
			expect(text, path).not.toMatch(/\/undefined|for React|MengTo|designcodeio|Pro access/);
		}
	});
});
