import { SITE_ROOT } from '#site/shell/siteUrl.js';
import { sitemapXml } from '#site/sitemap.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(sitemapXml(SITE_ROOT), { headers: { 'content-type': 'application/xml' } });
