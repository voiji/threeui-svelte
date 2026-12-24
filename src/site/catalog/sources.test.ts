import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
	catalogSources,
	languageOf,
	PAGE_HOSTS,
	pageIndex,
	parseModule,
	renderCatalogSources,
	resolveImport,
	roleOf,
	styleImports
} from '../../../scripts/catalog-sources.mjs';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import { entrySources } from './sources.js';
import { STATIC_PAGES } from './staticPages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const pathsOf = (id: string) => entrySources(id).files.map((file) => file.path);
const neuformPages = (id: string) =>
	pathsOf(id)
		.filter((path) => path.startsWith('src/lib/neuform/sources/'))
		.map((path) => path.slice('src/lib/neuform/sources/'.length));

/** The number of files and of assets. If a change of a component is right, update its line. */
const COUNTS: Record<string, [files: number, assets: number]> = {
	'kage-landing-page': [11, 14],
	'complete-shelf-landing-page': [9, 0],
	'bestsellers-book-showcase': [9, 0],
	'sylva-hero': [10, 3],
	'meng-to-sketchbook-landing-page': [7, 17],
	'predictive-arc': [33, 0],
	'liquid-form': [7, 0],
	crt: [8, 0],
	'energy-orb': [9, 0],
	'spark-badge': [4, 0],
	elements: [15, 0],
	'typography-vortex': [6, 1],
	'semantic-bloom': [6, 0],
	'globe-study': [7, 0],
	'gallery-heading': [7, 0],
	'star-portal': [19, 0],
	'rectangle-buttons': [33, 0],
	'circle-buttons': [3, 0],
	'liquid-metal-button': [5, 0],
	'character-carousel': [7, 0],
	gallery: [10, 5],
	'sylva-living-world': [6, 0],
	'temple-night': [7, 0],
	landscape: [5, 0],
	'japanese-tower': [5, 0],
	bookshelf: [6, 0],
	'structure-flow': [53, 0],
	'warp-field': [13, 0],
	'engraved-certificate': [7, 0],
	'woven-cloth': [13, 0],
	'performance-gauges': [7, 0],
	'uplink-loader': [4, 0],
	'koi-studies': [5, 0],
	'article-headings': [22, 1],
	'animated-top-dock': [14, 1],
	sketchbook: [5, 17],
	'constellation-field': [24, 0],
	'portal-field': [25, 0],
	'diagnostics-panel': [8, 0],
	'skeuomorphic-toggle': [27, 0],
	'matrix-field': [16, 0],
	'wireframe-forms': [8, 0],
	'brand-orbs': [7, 0]
};

describe('the source lists', () => {
	it('match the source files. If it fails, run npm run catalog:sources', () => {
		const committed = read('src/site/catalog/sources.generated.ts');
		expect(committed === renderCatalogSources(catalogSources()), 'run npm run catalog:sources').toBe(true);
		// This walks and renders every source file, which takes about 3 s; the default limit is 5000 ms.
	}, 30_000);

	it('hold the pinned number of files for each of the 43 visible entries', () => {
		expect(Object.keys(COUNTS)).toHaveLength(43);
		const counts = VISIBLE_READY_SHADERS.map(({ id }) => {
			const { files, assets } = entrySources(id);
			return [id, [files.length, assets.length]];
		});
		expect(Object.fromEntries(counts)).toEqual(COUNTS);
	});

	it('start with the component file, and name no file twice', () => {
		for (const { id, importName } of VISIBLE_READY_SHADERS) {
			const { files, assets } = entrySources(id);
			expect(files[0].path).toBe(`src/lib/components/${importName}.svelte`);
			expect(files[0].role).toBe('component');
			const paths = [...files, ...assets].map((file) => file.path);
			expect(new Set(paths).size, id).toBe(paths.length);
			expect(paths.filter((path) => /\.test\.|test-utils/.test(path))).toEqual([]);
		}
	});

	it('list only the pages that a component uses from a host module', () => {
		expect(neuformPages('wireframe-forms')).toEqual(['wireframe-forms.html']);
		expect(neuformPages('performance-gauges')).toEqual(['performance-gauges.html']);
		expect(neuformPages('gallery-heading')).toEqual(['gallery-heading.html']);
		expect(neuformPages('star-portal')).toHaveLength(6);
		expect(neuformPages('structure-flow')).toHaveLength(9);
		// CrtBackground.svelte imports no host module.
		expect(neuformPages('crt')).toEqual([]);
	});

	it('give the site path of a static file, and no url for a library file', () => {
		const files = entrySources('spark-badge').files;
		expect(files.find((file) => file.path === 'static/spark-badge.html')?.url).toBe('/spark-badge.html');
		expect(files[0]).not.toHaveProperty('url');
	});

	it('hold the files and the binary files of each static entry', () => {
		for (const [id, { copies }] of Object.entries(STATIC_PAGES)) {
			const { files, assets } = entrySources(id);
			const paths = [...files, ...assets].map((file) => file.path);
			for (const copy of copies) {
				expect(
					paths.some((path) => path === `static/${copy}` || path.startsWith(`static/${copy}/`)),
					copy
				).toBe(true);
			}
		}
		expect(entrySources('sketchbook').assets.map((asset) => asset.mimeType)).toContain('font/woff2');
	});

	it('throw for an entry without a list', () => {
		expect(() => entrySources('orbital-sphere')).toThrow('No source list for the entry orbital-sphere');
	});
});

describe('parseModule', () => {
	const imports = (path: string, text: string) => parseModule(path, text).imports;

	it('finds the imports of a Svelte file, and marks the type names', () => {
		const text = [
			'<script lang="ts" module>',
			"	import type { A } from './a.js';",
			'</script>',
			'<script lang="ts">',
			"	import { b as c, type D } from './b.js';",
			"	import page from './page.html?raw';",
			'</script>',
			'<style>.x { background: url("./x.png"); }</style>'
		].join('\n');
		expect(imports('src/lib/X.svelte', text)).toEqual([
			{ specifier: './x.png', names: null },
			{ specifier: './a.js', names: [] },
			{ specifier: './b.js', names: [{ imported: 'b', local: 'c' }] },
			{ specifier: './page.html?raw', names: [{ imported: 'default', local: 'page' }] }
		]);
	});

	it('finds import(), new URL(), an export from a module and an import type', () => {
		const text = [
			"const load = () => import('./lazy.js');",
			"const url = new URL('./image.webp', import.meta.url);",
			"export { x } from './x.js';",
			"export type T = import('./types.js').T;",
			"const html = '</script>';"
		].join('\n');
		expect(imports('src/lib/x.ts', text).map((item) => item.specifier)).toEqual([
			'./lazy.js',
			'./image.webp',
			'./x.js',
			'./types.js'
		]);
	});

	it('throws for an import() without a fixed path', () => {
		expect(() => imports('src/lib/x.ts', 'const load = (name: string) => import(name);')).toThrow(
			'src/lib/x.ts: an import() without a fixed path'
		);
	});

	it('finds the local files of a stylesheet', () => {
		const css = [
			"@import './base.css';",
			'/* url(./comment.png) */',
			".a { src: url(fonts/a.woff2) format('woff2'); background: url( './b.png' ) }",
			'.b { background: url("data:image/svg+xml,%3Csvg xmlns=\'x\'%3E"), url(#cut), url(https://x.test/c.png) }'
		].join('\n');
		expect(styleImports(css).map((item) => item.specifier)).toEqual(['./base.css', './fonts/a.woff2', './b.png']);
	});
});

describe('resolveImport', () => {
	const exists = (path: string) => ['src/lib/a/x.ts', 'src/lib/b.svelte.ts', 'src/lib/c.html'].includes(path);

	it('resolves .js to .ts, #lib and a query', () => {
		expect(resolveImport('src/lib/a/y.ts', './x.js', exists)).toBe('src/lib/a/x.ts');
		expect(resolveImport('src/lib/a/y.ts', '../b.svelte.js', exists)).toBe('src/lib/b.svelte.ts');
		expect(resolveImport('src/lib/a/y.ts', '#lib/c.html?raw', exists)).toBe('src/lib/c.html');
	});

	it('gives null for a package, and throws for a missing file', () => {
		expect(resolveImport('src/lib/a/y.ts', 'three', exists)).toBeNull();
		expect(() => resolveImport('src/lib/a/y.ts', './gone.js', exists)).toThrow('src/lib/a/y.ts: cannot find ./gone.js');
	});
});

describe('pageIndex', () => {
	const host = PAGE_HOSTS[1];
	const pages = pageIndex(host, read(host));

	it('follows an export to its effects and to their pages', () => {
		const gauges = ['src/lib/neuform/sources/performance-gauges.html'];
		expect([...pages('PERFORMANCE_GAUGE_VARIANTS')]).toEqual(gauges);
		expect([...pages('EFFECTS.performanceGaugesBoost')]).toEqual(gauges);
		expect([...pages('buildFocusedDocument')]).toEqual([]);
	});

	it('throws for an unknown effect, an unknown export and a use of all effects', () => {
		expect(() => pages('EFFECTS.gone')).toThrow(`${host}: no declaration of EFFECTS.gone`);
		expect(() => pages('GONE')).toThrow(`${host}: no declaration of GONE`);
		const text = 'export const EFFECTS = {} as const;\nexport const ALL = Object.keys(EFFECTS);';
		expect(() => pageIndex(host, text)('ALL')).toThrow(`${host}: ALL uses all of EFFECTS`);
	});
});

describe('roles and languages', () => {
	it.each([
		['src/lib/components/CrtBackground.svelte', 'component'],
		['src/lib/renderers/crt/crtRenderer.ts', 'renderer'],
		['src/lib/neuform/sources/flow-field.html', 'page'],
		['static/landing-pages/secret-pathways-assets/fonts.css', 'style'],
		['static/landing-pages/secret-pathways-assets/three.min.js', 'support'],
		['src/lib/attachments/splitProps.ts', 'support']
	])('gives %s the role %s', (path, role) => {
		expect(roleOf(path)).toBe(role);
	});

	it('marks a library script with GLSL, and no other file', () => {
		const glsl = 'const shader = `void main() { gl_FragColor = vec4(1.0); }`;';
		expect(languageOf('src/lib/renderers/a.ts', glsl)).toBe('shader-javascript');
		expect(languageOf('src/lib/renderers/a.ts', 'const a = 1;')).toBe('typescript');
		expect(languageOf('src/lib/components/A.svelte', glsl)).toBe('svelte');
		expect(languageOf('static/three.min.js', glsl)).toBe('javascript');
	});
});
