import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});

import ErrorPage from './+error.svelte';

describe('the (site) error page', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		document.head.innerHTML = '';
	});

	test('shows the not-found text of React and a link to the browse page', () => {
		const app = mount(ErrorPage, { target: document.body });
		flushSync();
		const main = document.querySelector('main.browse-page')!;
		expect(main.getAttribute('aria-labelledby')).toBe('not-found-title');
		expect(main.querySelector('header.browse-header h1#not-found-title')?.textContent).toBe('Page not found');
		expect(main.querySelector('p.lede')?.textContent).toBe(
			'This ThreeUI URL does not match a component, variant, or documentation page.'
		);
		const link = main.querySelector('a')!;
		expect(link.getAttribute('href')).toBe('/browse');
		expect(link.textContent).toBe('Browse all components');
		unmount(app);
	});
});
