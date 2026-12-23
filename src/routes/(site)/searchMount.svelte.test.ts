import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn(), goto: vi.fn() }));

import LayoutHost from '#site/test-utils/LayoutHost.svelte';

const dialog = () => document.querySelector('.dialog[role="dialog"]');
const press = (init: KeyboardEventInit) => {
	window.dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, ...init }));
	flushSync();
};

describe('the search dialog in the (site) layout', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => new Promise(() => {}))
		);
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
		);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('opens on Cmd and K, and closes on Escape', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(dialog()).toBeNull();
		press({ key: 'k', metaKey: true });
		expect(dialog()?.getAttribute('aria-label')).toBe('Search verified shaders');
		press({ key: 'Escape' });
		expect(dialog()).toBeNull();
		unmount(app);
	});
});
