import { SITE_ROOT } from '#site/shell/siteUrl.js';
import { robotsTxt } from '#site/sitemap.js';
import type { RequestHandler } from './$types';

// A static file cannot read SITE_ORIGIN, so robots.txt is a prerendered route (measurement A8).
export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(robotsTxt(SITE_ROOT), { headers: { 'content-type': 'text/plain' } });
