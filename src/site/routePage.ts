import { error } from '@sveltejs/kit';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { resolveAppRoute, type AppRoute } from './routes.js';

/** The kind of page that a route file renders. */
export type RouteKind = 'browse' | 'category' | 'tag' | 'installation' | 'detail' | 'legacy';

/** The data of every site page: page.data in the shell. */
export type RoutePageData = { route: AppRoute; kind: RouteKind };

/** The kind of page that a resolved route renders. */
export function routeKind(route: AppRoute): RouteKind | 'not-found' {
	if (route.page === 'not-found') return 'not-found';
	// "/" is a legacy browse route too, but it renders the browse page. Only a legacy detail path redirects.
	if (route.page === 'shader') return route.legacy ? 'legacy' : 'detail';
	if (route.page === 'installation') return 'installation';
	if (route.browseCategory) return 'category';
	if (route.browseTag) return 'tag';
	return 'browse';
}

/**
 * Resolve a path for a route file. The path has no base path. A path that resolves to nothing, or
 * to a kind that the file does not render, gives 404.
 */
export function loadRoute(pathname: string, kinds: readonly RouteKind[]): RoutePageData {
	const route = resolveAppRoute({ pathname }, READY_SHADERS);
	const kind = routeKind(route);
	if (kind === 'not-found' || !kinds.includes(kind)) error(404, 'Not found');
	return { route, kind };
}

/** Split each path into the params of a route file. A missing segment gives ''. */
export function pathParams<K extends string>(paths: readonly string[], names: readonly K[]): Record<K, string>[] {
	return paths.map((path) => {
		const segments = path.slice(1).split('/').map(decodeURIComponent);
		return Object.fromEntries(names.map((name, index) => [name, segments[index] ?? ''])) as Record<K, string>;
	});
}
