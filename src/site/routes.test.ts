import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from './catalog/publicShaders.js';
import {
	browseCategoryRoutePath,
	browseTagRoutePath,
	categoryRouteSegment,
	resolveAppRoute,
	shaderRoutePath,
	STATIC_ROUTE_PATHS,
	tagRouteSegment,
	type AppRoute
} from './routes.js';

function resolve(url: string): AppRoute {
	const [pathname, search = ''] = url.split('?');
	return resolveAppRoute({ pathname, search: search ? `?${search}` : '' }, READY_SHADERS);
}

function shaderId(route: AppRoute): string | undefined {
	return route.page === 'shader' ? route.shader.id : undefined;
}

describe('path helpers', () => {
	it('builds the path segments from labels', () => {
		expect(categoryRouteSegment('Three.js')).toBe('three-js');
		expect(categoryRouteSegment('Landing Pages')).toBe('landing-pages');
		expect(tagRouteSegment('flow field')).toBe('flow-field');
		expect(tagRouteSegment('three.js')).toBe('three-js');
		expect(browseCategoryRoutePath('UI Elements')).toBe('/ui-elements');
		expect(browseTagRoutePath('point cloud')).toBe('/browse/tag/point-cloud');
	});

	it('builds detail paths from the catalog slug', () => {
		const sylva = READY_SHADERS.find((shader) => shader.id === 'sylva-hero')!;
		const portal = READY_SHADERS.find((shader) => shader.id === 'portal-field')!;
		expect(shaderRoutePath(sylva)).toBe('/hero/sylva');
		expect(shaderRoutePath(portal, 'bell-field')).toBe('/backgrounds/portal-field/bell-field');
	});

	it('keeps only the two static pages of the Svelte site', () => {
		expect(STATIC_ROUTE_PATHS).toEqual({ browse: '/browse', installation: '/installation' });
	});
});

describe('resolveAppRoute: canonical URLs', () => {
	it('resolves the browse pages', () => {
		expect(resolve('/')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
		expect(resolve('/browse')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: false });
	});

	it('resolves the installation page, with or without a trailing slash', () => {
		expect(resolve('/installation')).toEqual({ page: 'installation', canonicalPath: '/installation' });
		expect(resolve('/installation/')).toEqual({ page: 'installation', canonicalPath: '/installation' });
	});

	it('resolves a category page', () => {
		expect(resolve('/three-js')).toEqual({ page: 'browse', browseCategory: 'Three.js', canonicalPath: '/three-js' });
		expect(resolve('/sections')).toEqual({ page: 'browse', browseCategory: 'Sections', canonicalPath: '/sections' });
	});

	it('resolves a tag page', () => {
		expect(resolve('/browse/tag/webgl')).toEqual({
			page: 'browse',
			browseTag: 'webgl',
			canonicalPath: '/browse/tag/webgl'
		});
	});

	it('resolves a detail page and a variant page', () => {
		const detail = resolve('/landing-pages/kage-landing-page');
		expect(detail).toMatchObject({
			page: 'shader',
			variantId: undefined,
			canonicalPath: '/landing-pages/kage-landing-page'
		});
		expect(shaderId(detail)).toBe('kage-landing-page');
		expect(detail).not.toHaveProperty('legacy');

		const variant = resolve('/backgrounds/portal-field/bell-field');
		expect(variant).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field'
		});
		expect(shaderId(variant)).toBe('portal-field');
		expect(variant).not.toHaveProperty('legacy');
	});
});

describe('resolveAppRoute: not found', () => {
	it.each([
		'/mcp',
		'/pricing',
		'/purchase/success',
		'/claim/designcode',
		'/sponsorship',
		'/privacy',
		'/terms',
		'/affiliates',
		'/oauth/consent'
	])('gives not-found for the removed path %s', (path) => {
		expect(resolve(path)).toEqual({ page: 'not-found', canonicalPath: path });
	});

	it.each([
		'/motion-design',
		'/browse/tag/no-such-tag',
		'/browse/tag/isometric',
		'/browse/tag/physics',
		'/backgrounds/kage-landing-page',
		'/landing-pages/kage-landing-page/no-such-variant',
		'/landing-pages/no-such-entry',
		'/a/b/c/d',
		'/text-animation/neon-sign'
	])('gives not-found for %s', (path) => {
		expect(resolve(path)).toEqual({ page: 'not-found', canonicalPath: path });
	});
});

describe('resolveAppRoute: legacy paths', () => {
	it('redirects a hidden entry to its variant of the parent', () => {
		const route = resolve('/backgrounds/bell-field');
		expect(route).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
		expect(shaderId(route)).toBe('portal-field');
	});

	it('redirects the old variant order', () => {
		expect(resolve('/backgrounds/bell-field/portal-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
	});

	it('redirects a renamed id, as a slug and as a variant', () => {
		const expected = {
			page: 'shader',
			variantId: 'thinking-button',
			canonicalPath: '/buttons/star-portal/thinking-button',
			legacy: true
		};
		expect(resolve('/buttons/uploading-button')).toMatchObject(expected);
		expect(resolve('/buttons/star-portal/uploading-button')).toMatchObject(expected);
	});

	it('redirects an id that ends in -hero to its slug', () => {
		const route = resolve('/hero/sylva-hero');
		expect(route).toMatchObject({ page: 'shader', canonicalPath: '/hero/sylva', legacy: true });
		expect(shaderId(route)).toBe('sylva-hero');
		expect(resolve('/hero/sylva')).not.toHaveProperty('legacy');
	});
});

describe('resolveAppRoute: legacy query URLs', () => {
	it('redirects ?page= on / and /browse', () => {
		expect(resolve('/?page=installation')).toEqual({
			page: 'installation',
			canonicalPath: '/installation',
			legacy: true
		});
		expect(resolve('/browse?page=browse')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
	});

	it('sends ?page= of a removed page to browse', () => {
		for (const page of ['mcp', 'pricing', 'sponsorship']) {
			expect(resolve(`/?page=${page}`)).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
		}
	});

	it('redirects ?shader= and ?variant=', () => {
		expect(resolve('/?shader=kage-landing-page')).toMatchObject({
			page: 'shader',
			canonicalPath: '/landing-pages/kage-landing-page',
			legacy: true
		});
		expect(resolve('/browse?shader=portal-field&variant=bell-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
		expect(resolve('/?shader=bell-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
	});

	it('falls back to browse for an unknown ?shader=', () => {
		expect(resolve('/?shader=no-such-entry')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
	});

	it('ignores the query on other pages', () => {
		expect(resolve('/installation?page=browse')).toEqual({ page: 'installation', canonicalPath: '/installation' });
	});
});
