import { describe, expect, it } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes, type PrerenderRoutes } from './routeEntries.js';
import { browseTagRoutePath, resolveAppRoute } from './routes.js';

const routes = prerenderRoutes();
const resolve = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);

describe('prerenderRoutes', () => {
	it('gives the measured count of each page kind', () => {
		const counts = Object.fromEntries(Object.entries(routes).map(([kind, paths]) => [kind, paths.length]));
		expect(counts).toEqual({
			browse: 2,
			installation: 1,
			category: 9,
			detail: 43,
			variant: 163,
			tag: 475,
			legacy: 119
		});
		expect(Object.values(routes).flat()).toHaveLength(812);
	});

	it('gives no path twice', () => {
		const all = Object.values(routes).flat();
		expect(new Set(all).size).toBe(all.length);
	});

	it('gives the static pages', () => {
		expect(routes.browse).toEqual(['/', '/browse']);
		expect(routes.installation).toEqual(['/installation']);
	});

	it('gives the nine category pages', () => {
		expect(routes.category.toSorted()).toEqual([
			'/backgrounds',
			'/buttons',
			'/css',
			'/hero',
			'/landing-pages',
			'/sections',
			'/text-animation',
			'/three-js',
			'/ui-elements'
		]);
	});

	const expectedPage: Record<keyof PrerenderRoutes, string> = {
		browse: 'browse',
		installation: 'installation',
		category: 'browse',
		detail: 'shader',
		variant: 'shader',
		tag: 'browse',
		legacy: 'shader'
	};

	it.each(Object.keys(expectedPage) as (keyof PrerenderRoutes)[])('resolves every %s path to its page kind', (kind) => {
		for (const path of routes[kind]) expect(resolve(path).page, path).toBe(expectedPage[kind]);
	});

	it('keeps canonical paths canonical and marks every legacy path as legacy', () => {
		for (const path of [...routes.category, ...routes.detail, ...routes.variant, ...routes.tag]) {
			const route = resolve(path);
			expect(route.canonicalPath, path).toBe(path);
			expect('legacy' in route && route.legacy, path).toBeFalsy();
		}
		for (const path of routes.legacy) {
			const route = resolve(path);
			expect(route.page === 'shader' && route.legacy, path).toBe(true);
			expect(route.canonicalPath, path).not.toBe(path);
		}
	});

	it('gives a tag page only for a tag that a visible entry has', () => {
		for (const path of routes.tag) {
			const route = resolve(path);
			const tag = route.page === 'browse' ? route.browseTag : undefined;
			expect(tag, path).toBeDefined();
			expect(
				VISIBLE_READY_SHADERS.some((shader) => shader.tags.includes(tag!)),
				path
			).toBe(true);
		}
	});

	it('prerenders every tag URL that resolves to a browse page', () => {
		const resolved = new Set<string>();
		for (const tag of READY_SHADERS.flatMap((shader) => shader.tags)) {
			const path = browseTagRoutePath(tag);
			if (resolve(path).page === 'browse') resolved.add(path);
		}
		expect(resolved.size).toBeGreaterThan(0);
		for (const path of resolved) expect(routes.tag, path).toContain(path);
	});

	it('leaves out the legacy candidates that resolve to no page', () => {
		for (const path of [
			'/sections/editorial-intro',
			'/sections/newsletter-footer',
			'/text-animation/neon-sign',
			'/text-animation/neon-sign/article-headings'
		]) {
			expect(routes.legacy).not.toContain(path);
			expect(resolve(path).page).toBe('not-found');
		}
	});
});
