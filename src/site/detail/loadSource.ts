import type { SourceFile } from '../catalog/sources.js';
import { siteHref } from '../shell/siteUrl.js';

/** The page does not show a file over this size. Four pages in `static/` have 2.4 to 16.8 MB. */
export const MAX_SHOWN_SOURCE_BYTES = 1_000_000;

// Each file is a lazy chunk. The files in static/ are not here, because the build already serves them.
const LIBRARY_SOURCES = import.meta.glob<string>(
	['#lib/**/*.{svelte,ts,js,html,css,svg}', '!#lib/**/*.test.*', '!#lib/test-utils/**'],
	{ query: '?raw', import: 'default' }
);

const loads = new Map<string, Promise<string>>();

export function isShown(file: Pick<SourceFile, 'bytes'>): boolean {
	return file.bytes <= MAX_SHOWN_SOURCE_BYTES;
}

async function readSource(file: SourceFile): Promise<string> {
	if (file.url) {
		const response = await fetch(siteHref(file.url));
		if (!response.ok) throw new Error(`${file.path}: the request failed with status ${response.status}`);
		return response.text();
	}
	const load = LIBRARY_SOURCES[`/${file.path}`];
	if (!load) throw new Error(`${file.path}: no such source file in the site`);
	return load();
}

/** The text of a source file. A second call gives the same text without a request. A failed load can run again. */
export function loadSource(file: SourceFile): Promise<string> {
	const running = loads.get(file.path);
	if (running) return running;
	const load = readSource(file);
	loads.set(file.path, load);
	load.catch(() => loads.delete(file.path));
	return load;
}
