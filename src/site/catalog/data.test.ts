import { describe, expect, test } from 'vitest';
import * as data from './data.js';
import { READY_SHADERS } from './data.js';
import * as publicShaders from './publicShaders.js';
import { READY_SHADER_COLLECTION_COUNT, VISIBLE_READY_SHADERS, getReadyShader } from './publicShaders.js';
import { CATALOG_RESULTS, catalogResultId } from './catalogResults.js';
import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';

// Every thumbnail and preview of the catalog, on the entries and on their variants.
const mediaFields = READY_SHADERS.flatMap((shader) => [
	shader.thumbnail,
	...(shader.preview === undefined ? [] : [shader.preview]),
	...(shader.variants ?? []).flatMap((variant) => [variant.thumbnail, variant.preview])
]);

describe('catalog data', () => {
	test('holds the React counts: 104 entries, 43 visible, 163 variants', () => {
		expect(READY_SHADERS).toHaveLength(104);
		expect(VISIBLE_READY_SHADERS).toHaveLength(43);
		expect(READY_SHADERS.filter((shader) => shader.variantOf)).toHaveLength(61);
		expect(READY_SHADERS.reduce((total, shader) => total + (shader.variants?.length ?? 0), 0)).toBe(163);
		expect(READY_SHADER_COLLECTION_COUNT).toBe(176);
	});

	test('references no component', () => {
		expect(READY_SHADERS.filter((shader) => 'component' in shader)).toEqual([]);
	});

	test('holds media paths, not threeui.com URLs', () => {
		expect(JSON.stringify(READY_SHADERS)).not.toContain('threeui.com');
		expect(mediaFields.filter((value) => value.startsWith('/thumbnails/'))).toHaveLength(267);
		expect(mediaFields.filter((value) => value.startsWith('/previews/'))).toHaveLength(162);
		// The variant play-circle of liquid-metal-button has an empty preview in React too.
		expect(mediaFields.filter((value) => value === '')).toHaveLength(1);
		expect(mediaFields).toHaveLength(267 + 162 + 1);
	});

	test('names no React renderer', () => {
		const rows = READY_SHADERS.flatMap((shader) => shader.contract.map((row) => `${shader.id}: ${row.value}`));
		expect(rows.filter((row) => /react/i.test(row))).toEqual([]);
	});

	test('getReadyShader finds an entry by id, and falls back to the first entry as React did', () => {
		expect(getReadyShader('crt').importName).toBe('CrtBackground');
		expect(getReadyShader('no-such-id')).toBe(publicShaders.READY_SHADERS[0]);
	});

	test('the #site alias resolves to the same module', async () => {
		expect(await import('#site/catalog/data.js')).toBe(data);
	});
});

describe('publicShaders', () => {
	test('keeps every entry, and the label pass changes no label today', () => {
		expect(publicShaders.READY_SHADERS).toHaveLength(104);
		expect(publicShaders.READY_SHADERS.map((shader) => shader.label)).toEqual(
			READY_SHADERS.map((shader) => shader.label)
		);
		expect(publicShaders.VISIBLE_READY_SHADERS).toHaveLength(43);
		expect(publicShaders.READY_SHADER_COLLECTION_COUNT).toBe(176);
	});
});

describe('catalogResults', () => {
	test('lists one result for each visible entry without variants and for each variant', () => {
		expect(CATALOG_RESULTS).toHaveLength(176);
		expect(new Set(CATALOG_RESULTS.map(catalogResultId)).size).toBe(176);
	});
});

describe('communityOrder', () => {
	test('lists 12 visible ids', () => {
		const visibleIds = new Set(VISIBLE_READY_SHADERS.map((shader) => shader.id));
		expect(COMMUNITY_NEWEST_SHADER_IDS).toHaveLength(12);
		expect(COMMUNITY_NEWEST_SHADER_IDS.filter((id) => !visibleIds.has(id))).toEqual([]);
	});
});
