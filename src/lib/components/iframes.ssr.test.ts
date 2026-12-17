import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { IFRAME_EXPORTS } from '../test-utils/iframeExports.js';

describe('iframe components on the server', () => {
	test('lists 29 names', () => {
		expect(new Set(IFRAME_EXPORTS).size).toBe(29);
	});

	test.each(IFRAME_EXPORTS)('%s renders its frame root without an iframe', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(/<div[^>]*class="[^"]*frame-root/);
		expect(body).not.toContain('<iframe');
	});
});
