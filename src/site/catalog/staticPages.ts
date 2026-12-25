// scripts/catalog-sources.mjs (plan 4c Task 2) loads this module in plain Node, so the value import names the .ts file.
import { PACKAGE_NAME } from './packageEntry.ts';

/** An entry whose component loads files from the public folder of the app. */
export type StaticPage = {
	/** The prop that holds the URL. */
	prop: 'sourceUrl' | 'assetBaseUrl';
	/** The default value of the prop, for an app at the root of its host. */
	path: string;
	/** The files and folders under `static/` that an app must copy. */
	copies: readonly string[];
};

export const STATIC_PAGES: Readonly<Record<string, StaticPage>> = {
	'kage-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/kage.html',
		copies: ['landing-pages/kage.html', 'landing-pages/secret-pathways-assets']
	},
	'complete-shelf-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/complete-shelf-v2.html',
		copies: ['landing-pages/complete-shelf-v2.html']
	},
	'bestsellers-book-showcase': {
		prop: 'sourceUrl',
		path: '/landing-pages/bestsellers-book-showcase.html',
		copies: ['landing-pages/bestsellers-book-showcase.html']
	},
	'sylva-hero': {
		prop: 'sourceUrl',
		path: '/landing-pages/inner-green-3d.html',
		copies: ['landing-pages/inner-green-3d.html', 'landing-pages/inner-green-assets']
	},
	'meng-to-sketchbook-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/meng-to-sketchbook.html',
		copies: ['landing-pages/meng-to-sketchbook.html', 'landing-pages/meng-to-sketchbook']
	},
	'spark-badge': { prop: 'sourceUrl', path: '/spark-badge.html', copies: ['spark-badge.html'] },
	landscape: { prop: 'sourceUrl', path: '/landscape.html', copies: ['landscape.html'] },
	'japanese-tower': { prop: 'sourceUrl', path: '/japanese-tower.html', copies: ['japanese-tower.html'] },
	'koi-studies': { prop: 'sourceUrl', path: '/synthralos-halftone.html', copies: ['synthralos-halftone.html'] },
	sketchbook: { prop: 'assetBaseUrl', path: '/sketchbook/', copies: ['sketchbook'] }
};

/**
 * The landing pages that the site previews with the `isolated` prop, because their start blocks the
 * main thread for 0.3 to 0.8 seconds. Kage blocks it too, but an isolated page cannot give its images to
 * WebGL, so it would lose its cloth cards. The other two pages do not block it.
 */
export const ISOLATED_PAGE_IDS: ReadonlySet<string> = new Set(['complete-shelf-landing-page', 'sylva-hero']);

/** The URL prop with the base path of the site. Without it, the frame of the entry gives a 404 under a base path. */
export function staticProps(id: string, href: (path: string) => string): Record<string, string> {
	const page = STATIC_PAGES[id];
	return page ? { [page.prop]: href(page.path) } : {};
}

/** The shell commands that copy the files of a page from the installed package into `static/` of the app. */
export function staticCopyCommands(page: StaticPage): string[] {
	const folders = page.copies.map((path) => `static/${path.slice(0, path.lastIndexOf('/') + 1)}`);
	return [
		...new Set(folders.map((folder) => `mkdir -p ${folder}`)),
		// The target is the parent folder. If the target folder exists, "cp -R a/b c/b" makes c/b/b.
		...page.copies.map((path, index) => `cp -R node_modules/${PACKAGE_NAME}/static/${path} ${folders[index]}`)
	];
}
