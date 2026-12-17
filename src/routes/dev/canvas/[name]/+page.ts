import { error } from '@sveltejs/kit';
import { CANVAS_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(CANVAS_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(CANVAS_DEV_EFFECTS, params.name)) {
		error(404, `Unknown canvas component: ${params.name}`);
	}
	return { name: params.name };
};
