import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VISIBLE_READY_SHADERS, READY_SHADERS } from '../../src/site/catalog/publicShaders.js';
import { resolveAppRoute } from '../../src/site/routes.js';

const pairs = JSON.parse(readFileSync('tests/parity/pairs.json', 'utf8'));

// The component state that a path shows. A path that is not a detail page gives `undefined:undefined`.
const stateOf = (pathname) => {
	const { shader, variantId } = resolveAppRoute({ pathname, search: '' }, READY_SHADERS);
	return `${shader?.id}:${variantId ?? shader?.variants?.[0]?.id}`;
};

it('compares the same component state on both sides', () => {
	const different = pairs.filter((pair) => stateOf(pair.reference) !== stateOf(pair.port));
	expect(different.map((pair) => pair.name)).toEqual([]);
});

it('has a pair for each visible component state', () => {
	const covered = new Set(pairs.map((pair) => stateOf(pair.port)));
	const states = VISIBLE_READY_SHADERS.flatMap((shader) =>
		(shader.variants?.length ? shader.variants : [undefined]).map((variant) => `${shader.id}:${variant?.id}`)
	);
	expect(states.filter((state) => !covered.has(state))).toEqual([]);
});

it('uses each name once', () => {
	const names = pairs.map((pair) => pair.name);
	expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});

it('gives each known difference an accepted maximum, and only those', () => {
	const wrong = pairs.filter((pair) => Boolean(pair.knownDifference) !== (pair.knownMaximum > 0 && pair.knownMaximum < 1));
	expect(wrong.map((pair) => pair.name)).toEqual([]);
});
