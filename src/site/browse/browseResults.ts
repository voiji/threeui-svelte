import { BROWSE_CATEGORIES, type BrowseRouteFilter } from '../browseTaxonomy.js';
import {
	CATALOG_RESULTS,
	catalogResultMatchesQuery,
	createCatalogResults,
	type CatalogResult
} from '../catalog/catalogResults.js';
import type { ReadyShaderCategory } from '../catalog/data.js';
import { RECENT_SHADERS } from '../catalog/newestOrder.js';
import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { sortCatalogResultsByPopularity } from '../catalogPresentation.js';
import type { AppRoute } from '../routes.js';

export type BrowseSortMode = 'popular' | 'recent';

export const BROWSE_SORT_MODES: readonly { id: BrowseSortMode; label: string }[] = [
	{ id: 'popular', label: 'Popular' },
	{ id: 'recent', label: 'Recent' }
];

// The public snapshot of the live Popular order of React (BrowsePage.tsx:41-59).
const COMMUNITY_POPULAR_SHADER_IDS = [
	'sylva-hero',
	'meng-to-sketchbook-landing-page',
	'kage-landing-page',
	'complete-shelf-landing-page',
	'predictive-arc',
	'sylva-living-world',
	'structure-flow',
	'koi-studies',
	'japanese-tower',
	'character-carousel',
	'bestsellers-book-showcase',
	'circle-buttons',
	'brand-orbs',
	'energy-orb',
	'crt',
	'temple-night',
	'rectangle-buttons'
] as const;

const COMMUNITY_POPULARITY = Object.fromEntries(
	COMMUNITY_POPULAR_SHADER_IDS.map((id, index) => [
		id,
		{ views: COMMUNITY_POPULAR_SHADER_IDS.length - index, copies: 0 }
	])
);

const RECENT_SHADER_IDS = new Set(RECENT_SHADERS.map((shader) => shader.id));

/** The "Recent" order: the results of the recent entries, then all other results. */
export const BROWSE_RESULTS: readonly CatalogResult[] = [
	...createCatalogResults(RECENT_SHADERS),
	...CATALOG_RESULTS.filter(({ shader }) => !RECENT_SHADER_IDS.has(shader.id))
];

const SORTED_RESULTS: Readonly<Record<BrowseSortMode, readonly CatalogResult[]>> = {
	popular: sortCatalogResultsByPopularity(BROWSE_RESULTS, COMMUNITY_POPULARITY),
	recent: BROWSE_RESULTS
};

/** The category chips: React's BROWSE_CATEGORIES order, without a category that has no visible entry. */
export const BROWSE_CATEGORY_CHIPS: readonly ReadyShaderCategory[] = (
	BROWSE_CATEGORIES as readonly ReadyShaderCategory[]
).filter((category) => VISIBLE_READY_SHADERS.some((shader) => shader.category === category));

/** The category or tag filter of a browse route. Any other route gives no filter. */
export function browseFilterOf(route: AppRoute): BrowseRouteFilter {
	if (route.page !== 'browse') return {};
	if (route.browseCategory) return { browseCategory: route.browseCategory };
	if (route.browseTag) return { browseTag: route.browseTag };
	return {};
}

function inRoute({ shader }: CatalogResult, { browseCategory, browseTag }: BrowseRouteFilter): boolean {
	return (!browseCategory || shader.category === browseCategory) && (!browseTag || shader.tags.includes(browseTag));
}

/** The results of a route without the search query. The search placeholder and the tag description show it. */
export function routeResultCount(filter: BrowseRouteFilter): number {
	return BROWSE_RESULTS.filter((result) => inRoute(result, filter)).length;
}

/** The tiles of a browse page: the route filter, the search query and the sort. */
export function browseResults(filter: BrowseRouteFilter, query: string, mode: BrowseSortMode): CatalogResult[] {
	return SORTED_RESULTS[mode].filter((result) => inRoute(result, filter) && catalogResultMatchesQuery(result, query));
}
