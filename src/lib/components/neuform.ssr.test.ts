import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { NEUFORM_EXPORTS } from '../test-utils/neuformExports.js';

describe('Neuform effects on the server', () => {
	test.each(NEUFORM_EXPORTS)('%s renders its root without an iframe', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(/<div[^>]*class="[^"]*frame-root[^"]*neuform-frame/);
		expect(body).not.toContain('<iframe');
	});
});
