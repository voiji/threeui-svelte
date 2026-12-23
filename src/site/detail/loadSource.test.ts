import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { entrySources, type SourceFile } from '../catalog/sources.js';
import { siteHref } from '../shell/siteUrl.js';
import { isShown, loadSource, MAX_SHOWN_SOURCE_BYTES } from './loadSource.js';

const badge = entrySources('spark-badge').files.find((file) => file.url)!;
// The module keeps each loaded text, so every test takes a file with its own path.
const staticFile = (name: string): SourceFile => ({ ...badge, path: `static/${name}`, url: `/${name}` });

function stubFetch(...responses: Response[]) {
	const fetch = vi.fn(async (_url: string) => responses.shift()!);
	vi.stubGlobal('fetch', fetch);
	return fetch;
}

const files = new Map(
	VISIBLE_READY_SHADERS.flatMap(({ id }) => entrySources(id).files).map((file) => [file.path, file])
);

describe('isShown', () => {
	it('shows a file up to the limit', () => {
		expect(isShown({ bytes: MAX_SHOWN_SOURCE_BYTES })).toBe(true);
		expect(isShown({ bytes: MAX_SHOWN_SOURCE_BYTES + 1 })).toBe(false);
	});

	it('hides four pages of static/, and no file of the library', () => {
		expect(
			[...files.values()]
				.filter((file) => !isShown(file))
				.map((file) => file.path)
				.sort()
		).toEqual([
			'static/japanese-tower.html',
			'static/landing-pages/bestsellers-book-showcase.html',
			'static/landscape.html',
			'static/synthralos-halftone.html'
		]);
	});
});

describe('loadSource', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('loads each library file of the 43 entries, with the size of its list entry', async () => {
		// Vitest gives an empty text for a stylesheet (its option test.css), so this test leaves out the two.
		const library = [...files.values()].filter((file) => !file.url && file.language !== 'css');
		expect(library.length).toBeGreaterThan(250);
		for (const file of library) {
			const text = await loadSource(file);
			expect(new TextEncoder().encode(text).length, file.path).toBe(file.bytes);
		}
		// The loop awaits about 300 imports one by one; on a cold cache it can pass the default 5000 ms.
	}, 30_000);

	it('fetches a static file once, from its site path', async () => {
		const fetch = stubFetch(new Response('<p>page</p>'));
		const file = staticFile('once.html');
		expect(await Promise.all([loadSource(file), loadSource(file)])).toEqual(['<p>page</p>', '<p>page</p>']);
		expect(await loadSource(file)).toBe('<p>page</p>');
		expect(fetch.mock.calls).toEqual([[siteHref('/once.html')]]);
	});

	it('throws for a response that is not ok, and requests the file again on the next call', async () => {
		const fetch = stubFetch(new Response('gone', { status: 404 }), new Response('back'));
		const file = staticFile('retry.html');
		await expect(loadSource(file)).rejects.toThrow('static/retry.html: the request failed with status 404');
		expect(await loadSource(file)).toBe('back');
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it('throws for a library file that the site does not hold', async () => {
		const file = { ...entrySources('crt').files[0], path: 'src/lib/components/Gone.svelte' };
		await expect(loadSource(file)).rejects.toThrow('src/lib/components/Gone.svelte: no such source file in the site');
	});
});
