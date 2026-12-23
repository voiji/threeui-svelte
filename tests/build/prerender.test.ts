import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { describe, expect, it } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from '#site/catalog/publicShaders.js';
import { entrySources } from '#site/catalog/sources.js';
import { STATIC_PAGES } from '#site/catalog/staticPages.js';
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

/** An href or src that leaves the site, or resolves from its page to a URL inside the base path. */
function insideSite(value: string, pageUrl: string): boolean {
	const url = new URL(value, pageUrl);
	if (url.origin !== address.origin) return true;
	return !address.basePath || url.pathname === address.basePath || url.pathname.startsWith(`${address.basePath}/`);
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

	it('keeps every href and src of every page inside the base path', () => {
		for (const path of allPaths) {
			const pageUrl = `${root}${path}`;
			const outside = [...html(path).matchAll(/\s(?:href|src)="([^"]*)"/g)]
				.map((match) => match[1])
				.filter((value) => !insideSite(value, pageUrl));
			expect(outside, path).toEqual([]);
		}
	});

	it('marks 20 tag pages as indexable and the other 455 as noindex', () => {
		const indexable = routes.tag.filter((path) => robots(html(path))?.startsWith('index'));
		expect(indexable).toHaveLength(20);
		expect(robots(html('/browse/tag/webgl'))).toBe('index, follow, max-image-preview:large');
	});

	it('writes the whole detail page of each entry and variant, with the thumbnail and without the component', () => {
		for (const path of [...routes.detail, ...routes.variant]) {
			const page = html(path);
			const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
			if (route.page !== 'shader') throw new Error(`${path} is not a detail page`);
			for (const id of ['usage', 'contract', 'installation', 'integrity']) {
				expect(page.split(` id="${id}"`), `${path}#${id}`).toHaveLength(2);
			}
			expect(page, path).toContain('class="preview-thumbnail"');
			expect(page, path).not.toContain('preview-fps-meter');
			const contract = page.slice(page.indexOf(' id="contract"'), page.indexOf(' id="installation"'));
			expect(contract.match(/<tr>/g), path).toHaveLength(route.shader.contract.length + 1);
		}
	});

	it('writes the sections of the installation page', () => {
		const page = html('/installation');
		for (const id of ['package', 'example', 'requirements', 'three', 'static-files']) {
			expect(page, id).toContain(` id="${id}"`);
		}
	});

	it('serves each static file that a preview, a copy command or the Code tab names', () => {
		const urls = VISIBLE_READY_SHADERS.flatMap((shader) =>
			entrySources(shader.id).files.flatMap((file) => (file.url ? [file.url] : []))
		);
		const pages = Object.values(STATIC_PAGES).flatMap((page) => [page.path, ...page.copies.map((copy) => `/${copy}`)]);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of [...urls, ...pages]) expect(existsSync(join(BUILD, url)), url).toBe(true);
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
