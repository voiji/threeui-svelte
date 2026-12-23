import { isIndexableBrowseTag } from './browseTaxonomy.js';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';

/**
 * The indexable pages (owner decision O2). "/" is left out, because its canonical is /browse.
 * The legacy paths and the noindex tag pages are left out too.
 */
export function sitemapPaths(): string[] {
	const routes = prerenderRoutes();
	const indexableTags = routes.tag.filter((path) => {
		const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
		return route.page === 'browse' && isIndexableBrowseTag(route.browseTag);
	});
	return [
		...routes.browse.filter((path) => path !== '/'),
		...routes.installation,
		...routes.category,
		...routes.detail,
		...routes.variant,
		...indexableTags
	];
}

/** The sitemap XML. root is the absolute site root, such as https://example.test/threeui-svelte. */
export function sitemapXml(root: string): string {
	const urls = sitemapPaths().map((path) => `  <url><loc>${root}${path}</loc></url>`);
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
		''
	].join('\n');
}

/** The robots.txt text. It points at the sitemap of this site. */
export function robotsTxt(root: string): string {
	return `User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`;
}
