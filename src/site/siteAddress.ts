/**
 * The site address (owner decision O1). vite.config.ts and src/env.ts both read the two build
 * settings through this one function, so the defaults and the checks exist in one place.
 */
export type SiteAddressEnv = { BASE_PATH?: string; SITE_ORIGIN?: string };

export type SiteAddress = {
	/** '' or a path such as /threeui-svelte, with a leading "/" and no trailing "/". */
	basePath: '' | `/${string}`;
	/** An origin such as https://example.test, with no path and no trailing "/". */
	origin: string;
};

export const DEFAULT_SITE_ORIGIN = 'http://localhost:4173';

export function siteAddress(env: SiteAddressEnv): SiteAddress {
	const basePath = (env.BASE_PATH ?? '').trim().replace(/\/+$/, '');
	if (basePath && !/^\/[^/?#\s]+(\/[^/?#\s]+)*$/.test(basePath)) {
		throw new Error(`BASE_PATH must be empty or start with "/", for example /threeui-svelte. Got "${env.BASE_PATH}".`);
	}
	const rawOrigin = (env.SITE_ORIGIN ?? '').trim() || DEFAULT_SITE_ORIGIN;
	let url: URL;
	try {
		url = new URL(rawOrigin);
	} catch {
		throw new Error(`SITE_ORIGIN must be an absolute URL, for example https://example.test. Got "${rawOrigin}".`);
	}
	if (url.origin === 'null' || url.href.replace(/\/$/, '') !== url.origin) {
		throw new Error(
			`SITE_ORIGIN must be an origin with no path, for example https://example.test. Got "${rawOrigin}".`
		);
	}
	return { basePath: basePath as SiteAddress['basePath'], origin: url.origin };
}

/** The absolute site root, for example https://example.test/threeui-svelte. */
export function siteRoot(address: SiteAddress): string {
	return `${address.origin}${address.basePath}`;
}

/** A browser path without the base path, as routes.ts expects it. */
export function stripBasePath(pathname: string, basePath: string): string {
	if (!basePath) return pathname;
	if (pathname === basePath) return '/';
	return pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname;
}
