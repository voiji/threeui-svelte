import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import type { EntryGenerator, PageLoad } from './$types';

// A 2-segment path gives variant: '', which SvelteKit reads as "no variant".
export const entries: EntryGenerator = () => {
	const { detail, variant, legacy } = prerenderRoutes();
	return pathParams([...detail, ...variant, ...legacy], ['category', 'slug', 'variant']);
};

export const load: PageLoad = ({ params }) => {
	const segments = [params.category, params.slug, params.variant].filter((segment): segment is string =>
		Boolean(segment)
	);
	return loadRoute(`/${segments.map(encodeURIComponent).join('/')}`, ['detail', 'legacy']);
};
