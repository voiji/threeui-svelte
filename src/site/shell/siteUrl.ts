import { BASE_PATH, SITE_ORIGIN } from '$app/env/public';
import { resolve } from '$app/paths';
import { siteRoot, stripBasePath } from '../siteAddress.js';

/**
 * The absolute site root with the base path, for example https://example.test/threeui-svelte.
 * It comes from build constants. page.url.origin is the real browser origin after a client navigation.
 */
export const SITE_ROOT = siteRoot({ origin: SITE_ORIGIN, basePath: BASE_PATH });

/** A path of the browser URL without the base path, as routes.ts expects it. */
export function appPathname(pathname: string): string {
	return stripBasePath(pathname, BASE_PATH);
}

/**
 * The href of a site path from the catalog or routes.ts, such as /hero/sylva.
 * resolve() reads an argument with a leading "/" as a route id, so the "/" goes first.
 */
export function siteHref(path: string): string {
	return resolve(path.replace(/^\/+/, ''));
}

/** The URL of a thumbnail or a video: a path of this site gets the base path, and a URL of another host stays. */
export function mediaHref(url: string): string {
	return url.startsWith('/') ? siteHref(url) : url;
}
