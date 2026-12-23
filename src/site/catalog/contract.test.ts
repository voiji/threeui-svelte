import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { pageStates, renderCatalogContract } from './contract.js';
import { READY_SHADERS } from './data.js';
import { UNUSED_CONTROL_KEYS } from './pageState.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import { COMPONENT_LOADERS } from './loaders.js';

const catalogFolder = dirname(fileURLToPath(import.meta.url));
const componentsFolder = join(catalogFolder, '../../lib/components');

describe('the contract file', () => {
	test('matches the catalog. If it fails, run npm run catalog:contract', () => {
		const committed = readFileSync(join(catalogFolder, 'contract.generated.ts'), 'utf8');
		expect(committed).toBe(renderCatalogContract(READY_SHADERS));
	});

	test('has one object for each of the 176 page states', () => {
		const states = pageStates(READY_SHADERS);
		expect(states).toHaveLength(176);
		expect(states.filter((state) => state.variant === null)).toHaveLength(13);
		expect(new Set(states.map((state) => `${state.id}/${state.variant}`)).size).toBe(176);
	});
});

describe('UNUSED_CONTROL_KEYS', () => {
	test('lists 14 keys of 3 entries', () => {
		expect(Object.keys(UNUSED_CONTROL_KEYS)).toEqual(['sylva-hero', 'meng-to-sketchbook-landing-page', 'spark-badge']);
		expect(Object.values(UNUSED_CONTROL_KEYS).flatMap((entry) => entry.keys)).toHaveLength(14);
	});

	test('lists only keys that a page of the entry still passes', () => {
		const states = pageStates(READY_SHADERS);
		for (const [id, { keys }] of Object.entries(UNUSED_CONTROL_KEYS)) {
			const passed = new Set(states.filter((state) => state.id === id).flatMap((state) => Object.keys(state.props)));
			expect(
				keys.filter((key) => !passed.has(key)),
				id
			).toEqual([]);
		}
	});
});

describe('COMPONENT_LOADERS', () => {
	test('has a loader for each visible id, and no other id', () => {
		expect(Object.keys(COMPONENT_LOADERS).sort()).toEqual(VISIBLE_READY_SHADERS.map((shader) => shader.id).sort());
		expect(Object.values(COMPONENT_LOADERS).every((loader) => typeof loader === 'function')).toBe(true);
	});

	test("imports the entry's component from a file in src/lib/components", () => {
		// The text, not the functions: Vite rewrites the dynamic imports.
		const source = readFileSync(join(catalogFolder, 'loaders.ts'), 'utf8');
		const imports = [
			...source.matchAll(/^\t'?([a-z0-9-]+)'?: \(\) => import\('#lib\/components\/(\w+)\.svelte'\),?$/gm)
		];
		expect(imports).toHaveLength(43);
		const importNames = new Map(VISIBLE_READY_SHADERS.map((shader) => [shader.id, shader.importName]));
		for (const [, id, component] of imports) {
			expect(component, id).toBe(importNames.get(id));
			expect(existsSync(join(componentsFolder, `${component}.svelte`)), component).toBe(true);
		}
	});
});
