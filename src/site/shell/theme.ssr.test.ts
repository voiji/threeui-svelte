import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import ThemeHost from '../test-utils/ThemeHost.svelte';

test('the theme buttons render on the server with the defaults', () => {
	const { body } = render(ThemeHost, { props: { load: false } });
	expect(body).toContain('dark Monotone');
	expect(body).toMatch(/aria-label="Dark mode, Monotone. Click to cycle palette" aria-pressed="true"/);
	expect(body).toContain('aria-label="Use light mode" aria-pressed="false"');
});
