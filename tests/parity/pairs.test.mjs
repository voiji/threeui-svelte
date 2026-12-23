import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VISIBLE_READY_SHADERS, READY_SHADERS } from '../../src/site/catalog/publicShaders.js';
import { resolveAppRoute } from '../../src/site/routes.js';

const pairs = JSON.parse(readFileSync('tests/parity/pairs.json', 'utf8'));

it('has a pair for each visible component state', () => {
	const covered = new Set(
		pairs.map((pair) => {
			const { shader, variantId } = resolveAppRoute({ pathname: pair.port, search: '' }, READY_SHADERS);
			return `${shader?.id}:${variantId ?? shader?.variants?.[0]?.id}`;
		})
	);
	const states = VISIBLE_READY_SHADERS.flatMap((shader) =>
		(shader.variants?.length ? shader.variants : [undefined]).map((variant) => `${shader.id}:${variant?.id}`)
	);
	expect(states.filter((state) => !covered.has(state))).toEqual([]);
});

it('uses each name once', () => {
	const names = pairs.map((pair) => pair.name);
	expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});
