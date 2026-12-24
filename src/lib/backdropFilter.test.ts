import { expect, test } from 'vitest';

const sources = import.meta.glob(['./**/*.svelte', './**/*.css', '../site/**/*.svelte', '../site/**/*.css'], {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

// The CSS minifier of Vite drops `backdrop-filter` if `-webkit-backdrop-filter` with the same value
// comes after it. Chromium does not read the prefixed name, so the blur is then gone from a build.
test('no rule has -webkit-backdrop-filter after backdrop-filter', () => {
	const wrongOrder = /(?<!-webkit-)backdrop-filter\s*:[^;{}]*;[^{}]*-webkit-backdrop-filter\s*:/g;
	const found = Object.entries(sources).flatMap(([file, text]) => (text.match(wrongOrder) ?? []).map(() => file));
	expect(Object.keys(sources).length).toBeGreaterThan(100);
	expect(found).toEqual([]);
});
