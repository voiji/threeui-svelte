import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { CANVAS_EXPORTS } from '../test-utils/canvasExports.js';

describe('canvas components on the server', () => {
	test('lists 10 names', () => {
		expect(new Set(CANVAS_EXPORTS).size).toBe(10);
	});

	test.each(CANVAS_EXPORTS)('%s renders its root without a window', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toContain('<div');
		expect(body).not.toContain('<iframe');
	});
});
