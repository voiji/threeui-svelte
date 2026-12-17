import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import CondensationBackground from './CondensationBackground.svelte';
import OrbitalSphereBackground from './OrbitalSphereBackground.svelte';
import SparkBadge from './SparkBadge.svelte';

// Prerender renders components on the server. These tests do the same, so a component
// that reads window or document during render fails here.
describe('server render', () => {
	test('runs without a window', () => {
		expect(typeof window).toBe('undefined');
		expect(typeof document).toBe('undefined');
	});

	test('CondensationBackground renders its root and canvas', () => {
		const { body } = render(CondensationBackground);
		expect(body).toMatch(/<div[^>]*class="[^"]*threeui-background[^"]*condensation/);
		expect(body).toContain('<canvas');
	});

	test('SparkBadge renders its root without an iframe', () => {
		const { body } = render(SparkBadge);
		expect(body).toMatch(/<div[^>]*class="[^"]*frame-root[^"]*spark-badge/);
		expect(body).not.toContain('<iframe');
	});

	test('OrbitalSphereBackground renders its root without a canvas', () => {
		const { body } = render(OrbitalSphereBackground);
		expect(body).toMatch(/<div[^>]*class="[^"]*threeui-background[^"]*orbital-sphere/);
		expect(body).not.toContain('<canvas');
	});
});
