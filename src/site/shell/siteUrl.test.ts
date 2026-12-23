import { describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { appPathname, SITE_ROOT, siteHref } from './siteUrl.js';

describe('siteUrl', () => {
	it('builds the site root from the two settings', () => {
		expect(SITE_ROOT).toBe('http://localhost:4173');
	});

	it('keeps a path without a base path as it is', () => {
		expect(appPathname('/mcp')).toBe('/mcp');
	});

	it('gives an href for a catalog path and for the root, under the base path', () => {
		// The root href is the base path and a "/": "/" here, "/threeui-svelte/" in a sub-path build.
		const root = siteHref('/');
		expect(root).toMatch(/^(\/[^/]+)*\/$/);
		expect(siteHref('/hero/sylva')).toBe(`${root}hero/sylva`);
		expect(siteHref('/browse/tag/webgl')).toBe(`${root}browse/tag/webgl`);
	});
});
