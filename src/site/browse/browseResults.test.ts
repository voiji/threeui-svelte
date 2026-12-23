import { describe, expect, it } from 'vitest';
import { browseRouteFaqs } from '../browseTaxonomy.js';
import { catalogResultId } from '../catalog/catalogResults.js';
import { RECENT_SHADERS } from '../catalog/newestOrder.js';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { prerenderRoutes } from '../routeEntries.js';
import { resolveAppRoute } from '../routes.js';
import { buildRouteSeo } from '../seo.js';
import {
	BROWSE_CATEGORY_CHIPS,
	BROWSE_RESULTS,
	browseFilterOf,
	browseResults,
	routeResultCount
} from './browseResults.js';

const ids = (mode: 'popular' | 'recent', count: number) =>
	browseResults({}, '', mode).slice(0, count).map(catalogResultId);

describe('browse results', () => {
	it('lists the 12 newest entries first, then the other 164 results', () => {
		expect(RECENT_SHADERS).toHaveLength(12);
		expect(BROWSE_RESULTS.slice(0, 1).map(({ shader }) => shader)).toEqual(RECENT_SHADERS.slice(0, 1));
		expect(BROWSE_RESULTS).toHaveLength(176);
		expect(new Set(BROWSE_RESULTS.map(catalogResultId)).size).toBe(176);
	});

	it('sorts by the fixed popularity list, or keeps the recent order', () => {
		expect(ids('popular', 8)).toEqual([
			'sylva-hero--living-green',
			'meng-to-sketchbook-landing-page',
			'kage-landing-page',
			'complete-shelf-landing-page',
			'predictive-arc--predictive',
			'predictive-arc--data-pixel',
			'predictive-arc--signal-particles',
			'predictive-arc--override-grid'
		]);
		expect(ids('recent', 8)).toEqual([
			'meng-to-sketchbook-landing-page',
			'koi-studies',
			'sylva-hero--living-green',
			'kage-landing-page',
			'complete-shelf-landing-page',
			'bestsellers-book-showcase',
			'sylva-living-world--living-green',
			'circle-buttons--play'
		]);
	});

	it('filters by category, by tag and by the search query', () => {
		expect(browseResults({ browseCategory: 'Backgrounds' }, '', 'popular')).toHaveLength(37);
		expect(browseResults({ browseTag: 'glsl' }, '', 'popular')).toHaveLength(47);
		expect(browseResults({}, 'glow', 'popular')).toHaveLength(20);
		expect(browseResults({ browseCategory: 'Sections' }, '', 'popular')).toHaveLength(0);
	});

	it('counts the results of a route without the query', () => {
		expect(routeResultCount({})).toBe(176);
		expect(routeResultCount({ browseCategory: 'Backgrounds' })).toBe(37);
		expect(routeResultCount({ browseTag: 'glsl' })).toBe(47);
	});

	it('gives a chip for each category of BROWSE_CATEGORIES that has a visible entry', () => {
		expect(BROWSE_CATEGORY_CHIPS).toEqual([
			'Landing Pages',
			'Hero',
			'Three.js',
			'Backgrounds',
			'Buttons',
			'Text Animation',
			'UI Elements',
			'CSS'
		]);
	});

	// Ruling R1: a page shows the FAQ block if and only if its structured data holds an FAQPage.
	it('gives the same questions as the FAQPage of the structured data, on every browse route', () => {
		const { browse, category, tag } = prerenderRoutes();
		let pagesWithFaqs = 0;
		for (const pathname of [...browse, ...category, ...tag]) {
			const route = resolveAppRoute({ pathname }, READY_SHADERS);
			const data = buildRouteSeo(route, 'https://example.test', VISIBLE_READY_SHADERS).structuredData as {
				hasPart: { '@type': string; mainEntity?: { name: string }[] }[];
			};
			const structured = data.hasPart.find((part) => part['@type'] === 'FAQPage')?.mainEntity ?? [];
			const visible = browseRouteFaqs(browseFilterOf(route));
			expect(
				visible.map((faq) => faq.question),
				pathname
			).toEqual(structured.map((item) => item.name));
			if (visible.length > 0) pagesWithFaqs += 1;
		}
		expect(pagesWithFaqs).toBe(5);
	});

	// The tiles and the structured data derive the result set separately, so compare them.
	it('shows as many results as numberOfItems of the structured data, on every browse route', () => {
		const { browse, category, tag } = prerenderRoutes();
		for (const pathname of [...browse, ...category, ...tag]) {
			const route = resolveAppRoute({ pathname }, READY_SHADERS);
			const data = buildRouteSeo(route, 'https://example.test', VISIBLE_READY_SHADERS).structuredData as {
				mainEntity: { numberOfItems: number };
			};
			const filter = browseFilterOf(route);
			const shown = [routeResultCount(filter), browseResults(filter, '', 'popular').length];
			expect(shown, pathname).toEqual([data.mainEntity.numberOfItems, data.mainEntity.numberOfItems]);
		}
	});

	it('takes the filter from a browse route, and no filter from any other route', () => {
		const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
		expect(browseFilterOf(route('/'))).toEqual({});
		expect(browseFilterOf(route('/browse'))).toEqual({});
		expect(browseFilterOf(route('/backgrounds'))).toEqual({ browseCategory: 'Backgrounds' });
		expect(browseFilterOf(route('/browse/tag/flow-field'))).toEqual({ browseTag: 'flow field' });
		expect(browseFilterOf(route('/installation'))).toEqual({});
	});
});
