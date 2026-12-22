import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import {
	browseCategoryRoutePath,
	browseTagRoutePath,
	browseTagsOf,
	categoryRouteSegment,
	RENAMED_SHADER_IDS,
	resolveAppRoute,
	shaderRoutePath,
	STATIC_ROUTE_PATHS
} from './routes.js';

/** The paths that the prerender step writes, one list per page kind. */
export type PrerenderRoutes = {
	browse: string[];
	installation: string[];
	category: string[];
	detail: string[];
	variant: string[];
	tag: string[];
	legacy: string[];
};

function unique(paths: readonly string[]): string[] {
	return [...new Set(paths)];
}

/**
 * Old detail URLs that still resolve to a component page. Each one becomes a prerendered page
 * that redirects in the browser. A candidate that resolves to no component page is left out.
 */
function legacyPaths(): string[] {
	const byId = new Map(READY_SHADERS.map((shader) => [shader.id, shader]));
	const candidates: string[] = [];
	const hidden = READY_SHADERS.filter((shader) => shader.variantOf);
	// A hidden entry under its own id: /<category>/<hidden id>.
	for (const shader of hidden) candidates.push(`/${categoryRouteSegment(shader.category)}/${shader.id}`);
	// The old variant order: /<category>/<hidden id>/<parent id>.
	for (const shader of hidden) {
		const parent = byId.get(shader.variantOf ?? '');
		if (parent && !parent.variantOf) {
			candidates.push(`/${categoryRouteSegment(parent.category)}/${shader.id}/${parent.id}`);
		}
	}
	// An id from before a rename.
	for (const [oldId, currentId] of Object.entries(RENAMED_SHADER_IDS)) {
		const shader = byId.get(currentId);
		if (shader) candidates.push(`/${categoryRouteSegment(shader.category)}/${oldId}`);
	}
	// A visible id that ends in "-hero". Its canonical slug drops the suffix.
	for (const shader of VISIBLE_READY_SHADERS) {
		if (shader.id.endsWith('-hero')) candidates.push(`/${categoryRouteSegment(shader.category)}/${shader.id}`);
	}
	return unique(candidates).filter((path) => {
		const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
		return route.page === 'shader' && route.legacy === true;
	});
}

export function prerenderRoutes(): PrerenderRoutes {
	return {
		browse: ['/', STATIC_ROUTE_PATHS.browse],
		installation: [STATIC_ROUTE_PATHS.installation],
		category: unique(READY_SHADERS.map((shader) => browseCategoryRoutePath(shader.category))),
		detail: VISIBLE_READY_SHADERS.map((shader) => shaderRoutePath(shader)),
		variant: VISIBLE_READY_SHADERS.flatMap((shader) =>
			(shader.variants ?? []).map((variant) => shaderRoutePath(shader, variant.id))
		),
		// A tag page exists only for a tag that at least one visible entry has (the rule is browseTagsOf).
		tag: browseTagsOf(READY_SHADERS).map(browseTagRoutePath),
		legacy: legacyPaths()
	};
}
