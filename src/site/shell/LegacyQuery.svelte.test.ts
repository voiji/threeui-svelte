import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import LegacyQuery from './LegacyQuery.svelte';

function open(url: string, pathname: '/' | '/browse') {
	window.history.replaceState(null, '', url);
	const app = mount(LegacyQuery, { target: document.body, props: { pathname } });
	flushSync();
	return app;
}

describe('LegacyQuery', () => {
	afterEach(() => {
		vi.mocked(goto).mockClear();
		window.history.replaceState(null, '', '/');
	});

	it.each([
		['/', '/', '/browse'],
		['/?shader=sylva-hero', '/', '/hero/sylva'],
		['/browse?page=installation', '/browse', '/installation'],
		['/?page=mcp', '/', '/browse']
	] as const)('moves %s on the %s page to %s', (url, pathname, target) => {
		const app = open(url, pathname);
		// A local .env can set BASE_PATH, so the href may start with a base path.
		expect(goto).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`^(/[^/]+)*${target}$`)), {
			replaceState: true
		});
		unmount(app);
	});

	it.each([
		['/browse', '/browse'],
		['/browse?shader=nope', '/browse']
	] as const)('leaves %s where it is', (url, pathname) => {
		const app = open(url, pathname);
		expect(goto).not.toHaveBeenCalled();
		unmount(app);
	});
});
