import { error } from '@sveltejs/kit';

// A path that matches no other route still gets the shell and the not-found SEO of (site)/+error.svelte.
// Without this route, SvelteKit renders the root error page, with no shell (measurement A1).
export const prerender = false;

export function load(): never {
	error(404, 'Not found');
}
