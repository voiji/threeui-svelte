import { expect, test } from 'vitest';

const sources = import.meta.glob(['./**/*.svelte', './**/*.css', '../site/**/*.svelte', '../site/**/*.css'], {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

// The CSS minifier of Vite can drop a standard property if its -webkit- form comes after it. It did so
// for `backdrop-filter` and `mask-composite`. Chromium then showed no blur, and a filled border mask.
test('each -webkit- property comes before its standard property', () => {
	const found: string[] = [];
	for (const [file, text] of Object.entries(sources)) {
		for (const [, block] of text.matchAll(/\{([^{}]*)\}/g)) {
			const names = [...block.matchAll(/(?:^|;|\*\/)\s*([-a-z]+)\s*:/g)].map((match) => match[1]);
			names.forEach((name, index) => {
				if (names.includes(`-webkit-${name}`, index + 1)) found.push(`${file} ${name}`);
			});
		}
	}
	expect(Object.keys(sources).length).toBeGreaterThan(100);
	expect(found).toEqual([]);
});
