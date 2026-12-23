import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import { TAG_ROUTE_PREFIX } from '#site/routes.js';
import type { EntryGenerator, PageLoad } from './$types';

// Each tag path is /browse/tag/<tag>, so the tag is the third segment.
export const entries: EntryGenerator = () =>
	pathParams(prerenderRoutes().tag, ['browse', 'segment', 'tag']).map(({ tag }) => ({ tag }));

export const load: PageLoad = ({ params }) =>
	loadRoute(`${TAG_ROUTE_PREFIX}/${encodeURIComponent(params.tag)}`, ['tag']);
