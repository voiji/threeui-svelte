import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { KOI_STUDIES_SOURCE_URL } from '#lib/iframes/koi-studies/koi.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import { STATIC_PAGES, staticCopyCommands, staticProps } from './staticPages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
// KoiStudies.svelte takes its default from this constant. The other nine components hold a string.
const CONSTANTS: Record<string, string> = { KOI_STUDIES_SOURCE_URL };

/** The URL prop of a component and its default, from the `$props()` line of its source. */
function urlDefault(importName: string): { prop: string; path: string } | undefined {
	const source = read(`src/lib/components/${importName}.svelte`);
	const match = source.match(/\b(sourceUrl|assetBaseUrl) = (?:'([^']+)'|(\w+))/);
	return match ? { prop: match[1], path: match[2] ?? CONSTANTS[match[3]] } : undefined;
}

describe('STATIC_PAGES', () => {
	it('lists each visible entry whose component has a URL prop, with the default of the component', () => {
		const defaults = VISIBLE_READY_SHADERS.flatMap((shader) => {
			const found = urlDefault(shader.importName);
			return found ? [[shader.id, found]] : [];
		});
		const listed = Object.entries(STATIC_PAGES).map(([id, { prop, path }]) => [id, { prop, path }]);
		expect(listed).toHaveLength(10);
		expect(Object.fromEntries(listed)).toEqual(Object.fromEntries(defaults));
	});

	it.each(Object.entries(STATIC_PAGES))('lists existing files for %s, and the page is one of them', (_id, page) => {
		for (const path of page.copies) expect(existsSync(join(root, 'static', path)), path).toBe(true);
		expect(page.copies).toContain(page.path.replace(/^\/|\/$/g, ''));
	});

	it('covers each local file that a page names', () => {
		let references = 0;
		for (const { copies } of Object.values(STATIC_PAGES)) {
			for (const html of copies.filter((path) => path.endsWith('.html'))) {
				const names = read(`static/${html}`).matchAll(
					/["'(]((?:[\w-]+\/)+[\w.-]+\.(?:png|jpe?g|webp|woff2|css|js))["')]/g
				);
				for (const [, name] of names) {
					// The import map of complete-shelf-v2.html sends these to a CDN.
					if (name.startsWith('three/addons/')) continue;
					const path = posix.join(posix.dirname(html), name);
					expect(existsSync(join(root, 'static', path)), path).toBe(true);
					expect(
						copies.some((copy) => path === copy || path.startsWith(`${copy}/`)),
						path
					).toBe(true);
					references += 1;
				}
			}
		}
		expect(references).toBeGreaterThan(20);
	});
});

describe('staticProps', () => {
	const href = (path: string) => `/base${path}`;

	it('gives the URL prop with the base path', () => {
		expect(staticProps('kage-landing-page', href)).toEqual({ sourceUrl: '/base/landing-pages/kage.html' });
		expect(staticProps('sketchbook', href)).toEqual({ assetBaseUrl: '/base/sketchbook/' });
	});

	it('gives no prop for an entry without static files', () => {
		expect(staticProps('crt', href)).toEqual({});
	});
});

describe('staticCopyCommands', () => {
	it('copies each file and folder into its parent folder', () => {
		expect(staticCopyCommands(STATIC_PAGES['kage-landing-page'])).toEqual([
			'mkdir -p static/landing-pages/',
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/',
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/secret-pathways-assets static/landing-pages/'
		]);
		expect(staticCopyCommands(STATIC_PAGES.sketchbook)).toEqual([
			'mkdir -p static/',
			'cp -R node_modules/@voiji/threeui-svelte/static/sketchbook static/'
		]);
	});
});
