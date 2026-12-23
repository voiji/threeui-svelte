import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => pathParams(prerenderRoutes().category, ['category']);

export const load: PageLoad = ({ params }) => loadRoute(`/${encodeURIComponent(params.category)}`, ['category']);
