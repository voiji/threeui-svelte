import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';

describe('srcdoc components on the server', () => {
	test.each([
		['LiquidMetalButton', 'liquid-metal-button'],
		['UplinkLoader', 'uplink-loader'],
		['TextPathStudies', 'text-path-study'],
		['OutlineTypeflow', 'text-path-study'],
		['MorphingGlyphCloud', 'text-path-study'],
		['ClothStudy', 'text-path-study'],
		['RippleStudy', 'text-path-study'],
		['BallStudy', 'text-path-study'],
		['Sketchbook', 'sketchbook'],
		['SylvaLivingWorldScene', 'sylva-living-world-scene']
	])('%s renders its root without an iframe', (name, rootClass) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(new RegExp(`<div[^>]*class="[^"]*frame-root[^"]*${rootClass}`));
		expect(body).not.toContain('<iframe');
	});
});
