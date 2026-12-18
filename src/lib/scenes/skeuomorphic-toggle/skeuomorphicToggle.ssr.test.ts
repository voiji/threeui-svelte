import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import ModernToggle from './ModernToggle.svelte';
import ShaderToggle from './ShaderToggle.svelte';

// The server has no window and no document. The mode falls back to dark, as in React
// (toggleMode.ts:7). The thumb has no transform and the switch has no inline size, so the CSS
// default applies until the browser takes over.
describe('the toggle companions on the server', () => {
	test('ModernToggle renders its stage, switch and caption', () => {
		const { body } = render(ModernToggle);
		const markup = body.replace(/<!--[\s\S]*?-->/g, '').trimStart();

		expect(markup).toMatch(/^<div\s[^>]*class="modern-toggle[ "]/);
		expect(markup).toContain('data-mode="dark"');
		expect(markup).toContain('data-state="on"');
		expect(markup).toContain('role="switch"');
		expect(markup).toContain('aria-checked="true"');
		expect(markup).toContain('modern-toggle__thumb');
		expect(markup).toContain('Live Sync');
		expect(markup).not.toContain('transform');
	});

	test('ShaderToggle renders its canvas, switch and caption, and no fallback', () => {
		const { body } = render(ShaderToggle);
		const markup = body.replace(/<!--[\s\S]*?-->/g, '').trimStart();

		expect(markup).toMatch(/^<div\s[^>]*class="shader-toggle[ "]/);
		expect(markup).toContain('data-mode="dark"');
		expect(markup).toContain('data-state="on"');
		expect(markup).toContain('<canvas');
		expect(markup).toContain('role="switch"');
		expect(markup).toContain('Live Sync');
		expect(markup).not.toContain('shader-toggle__fallback');
		// The footprint is unknown on the server, so the switch has no inline width or height.
		expect(markup).not.toMatch(/<button[^>]*style=/);
	});

	test('both render with defaultOn false', () => {
		for (const Toggle of [ModernToggle, ShaderToggle] as Component<{ defaultOn?: boolean }>[]) {
			const { body } = render(Toggle, { props: { defaultOn: false } });

			expect(body).toContain('data-state="off"');
			expect(body).toContain('aria-checked="false"');
			expect(body).toContain('Off');
		}
	});
});
