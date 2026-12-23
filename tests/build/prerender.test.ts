import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from '#site/catalog/publicShaders.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import { resolveAppRoute } from '#site/routes.js';
import { siteAddress, siteRoot } from '#site/siteAddress.js';

const BUILD = 'build';
// The build reads the same settings in the same way (vite.config.ts), so the two cannot disagree.
const address = siteAddress(loadEnv('production', process.cwd(), ''));
const root = siteRoot(address);
const routes = prerenderRoutes();
const allPaths = Object.values(routes).flat();
const fileOf = (path: string) => join(BUILD, path === '/' ? 'index.html' : `${decodeURIComponent(path)}.html`);
const html = (path: string) => readFileSync(fileOf(path), 'utf8');
const canonical = (text: string) => /<link rel="canonical" href="([^"]*)"/.exec(text)?.[1];
const robots = (text: string) => /<meta name="robots" content="([^"]*)"/.exec(text)?.[1];

if (!existsSync(join(BUILD, 'index.html'))) {
	throw new Error('build/index.html is missing. Run npm run build first, with the same BASE_PATH and SITE_ORIGIN.');
}

function htmlFiles(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return htmlFiles(path);
		return name.endsWith('.html') ? [path] : [];
	});
}

/** An href that leaves the site, or stays inside the base path. */
function insideSite(href: string): boolean {
	if (href.startsWith('./') || href.startsWith('../') || href.startsWith('#')) return true;
	if (/^https?:\/\//.test(href))
		return !href.startsWith(address.origin) || href === root || href.startsWith(`${root}/`);
	if (href.startsWith('/'))
		return !address.basePath || href === address.basePath || href.startsWith(`${address.basePath}/`);
	return true;
}

describe('the prerendered site', () => {
	it('writes one file for each of the 812 paths, plus the 404 fallback', () => {
		expect(allPaths).toHaveLength(812);
		for (const path of allPaths) expect(existsSync(fileOf(path)), path).toBe(true);
		expect(existsSync(join(BUILD, '404.html'))).toBe(true);
	});

	it('writes no page outside the lists, except /dev and the static HTML files', () => {
		const expected = new Set([...allPaths.map(fileOf), join(BUILD, '404.html')]);
		const staticHtml = new Set(htmlFiles('static').map((path) => join(BUILD, path.slice('static/'.length))));
		const extra = htmlFiles(BUILD).filter(
			(path) => !expected.has(path) && !staticHtml.has(path) && !/^build\/dev(\/|\.html$)/.test(path)
		);
		expect(extra).toEqual([]);
	});

	it('gives each page the canonical URL of its route', () => {
		for (const path of allPaths) {
			const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
			expect(canonical(html(path)), path).toBe(`${root}${route.canonicalPath}`);
		}
	});

	it('keeps every href of every page inside the base path', () => {
		for (const path of allPaths) {
			const outside = [...html(path).matchAll(/href="([^"]*)"/g)]
				.map((match) => match[1])
				.filter((href) => !insideSite(href));
			expect(outside, path).toEqual([]);
		}
	});

	it('marks 20 tag pages as indexable and the other 455 as noindex', () => {
		const indexable = routes.tag.filter((path) => robots(html(path))?.startsWith('index'));
		expect(indexable).toHaveLength(20);
		expect(robots(html('/browse/tag/webgl'))).toBe('index, follow, max-image-preview:large');
	});

	it('moves a legacy page with a <noscript> meta refresh only', () => {
		const page = html('/hero/sylva-hero');
		expect(canonical(page)).toBe(`${root}/hero/sylva`);
		expect(page).toMatch(/<noscript><meta http-equiv="refresh" content="0; url=[^"]*hero\/sylva"\/?><\/noscript>/);
		expect(page.replace(/<noscript>.*?<\/noscript>/gs, '')).not.toContain('http-equiv="refresh"');
	});

	it('lists 237 URLs in the sitemap, without / and without a legacy path', () => {
		const sitemap = readFileSync(join(BUILD, 'sitemap.xml'), 'utf8');
		const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
		expect(locs).toHaveLength(237);
		expect(locs.every((loc) => loc.startsWith(`${root}/`))).toBe(true);
		expect(locs).not.toContain(`${root}/`);
		for (const path of routes.legacy) expect(locs).not.toContain(`${root}${path}`);
	});

	it('points robots.txt at the sitemap', () => {
		expect(readFileSync(join(BUILD, 'robots.txt'), 'utf8')).toBe(
			`User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`
		);
	});
});
