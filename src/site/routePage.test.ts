import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { loadRoute, pathParams, routeKind } from './routePage.js';
import { resolveAppRoute } from './routes.js';

const kindOf = (pathname: string) => routeKind(resolveAppRoute({ pathname }, READY_SHADERS));

describe('routeKind', () => {
	it('gives the kind of each page', () => {
		expect(kindOf('/')).toBe('browse');
		expect(kindOf('/browse')).toBe('browse');
		expect(kindOf('/installation')).toBe('installation');
		expect(kindOf('/three-js')).toBe('category');
		expect(kindOf('/browse/tag/webgl')).toBe('tag');
		expect(kindOf('/hero/sylva')).toBe('detail');
		expect(kindOf('/backgrounds/portal-field/bell-field')).toBe('detail');
		expect(kindOf('/hero/sylva-hero')).toBe('legacy');
		expect(kindOf('/mcp')).toBe('not-found');
	});
});

describe('loadRoute', () => {
	it('gives the route and the kind', () => {
		const data = loadRoute('/hero/sylva-hero', ['detail', 'legacy']);
		expect(data.kind).toBe('legacy');
		expect(data.route.canonicalPath).toBe('/hero/sylva');
	});
});

describe('pathParams', () => {
	it('splits and decodes each path, with "" for a missing segment', () => {
		expect(
			pathParams(['/hero/sylva', '/backgrounds/portal-field/bell-field'], ['category', 'slug', 'variant'])
		).toEqual([
			{ category: 'hero', slug: 'sylva', variant: '' },
			{ category: 'backgrounds', slug: 'portal-field', variant: 'bell-field' }
		]);
		expect(pathParams(['/browse/tag/a%20b'], ['browse', 'segment', 'tag'])).toEqual([
			{ browse: 'browse', segment: 'tag', tag: 'a b' }
		]);
	});
});
