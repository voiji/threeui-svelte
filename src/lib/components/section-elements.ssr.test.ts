import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import EditorialIntroSection from './EditorialIntroSection.svelte';

// Plan decision 4. Svelte keeps the server value of `src` when the page hydrates. So a
// prerendered page shows the URL that the server render wrote. React's
// `new URL('./assets/x.svg', import.meta.url)` gives a `file:` URL on the server.
describe('section elements on the server', () => {
	test('EditorialIntroSection writes image URLs that a browser can load', () => {
		const { body } = render(EditorialIntroSection);
		const sources = [...body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map((match) => match[1]);

		expect(sources).toHaveLength(3);
		for (const source of sources) {
			expect(source).not.toMatch(/^file:/);
			expect(source).toMatch(/^(\/|data:image\/svg\+xml,)/);
		}
	});
});
