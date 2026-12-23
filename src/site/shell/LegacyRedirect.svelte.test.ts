import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import LegacyRedirect from './LegacyRedirect.svelte';

describe('LegacyRedirect', () => {
	afterEach(() => {
		document.head.innerHTML = '';
		vi.mocked(goto).mockClear();
	});

	it('moves to the canonical path on mount, without a new history entry', () => {
		const app = mount(LegacyRedirect, { target: document.body, props: { canonicalPath: '/hero/sylva' } });
		flushSync();
		expect(goto).toHaveBeenCalledTimes(1);
		// A local .env can set BASE_PATH, so the href may start with a base path.
		expect(goto).toHaveBeenCalledWith(expect.stringMatching(/^(\/[^/]+)*\/hero\/sylva$/), { replaceState: true });
		unmount(app);
	});
});
