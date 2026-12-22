import { describe, expect, test } from 'vitest';
import { catalogLabel, catalogSlug, sortCatalogResultsByPopularity } from './catalogPresentation.js';

describe('catalogLabel', () => {
	test('strips a trailing " Hero"', () => {
		expect(catalogLabel({ label: 'Sylva Hero' })).toBe('Sylva');
		expect(catalogLabel({ label: 'Hero Section' })).toBe('Hero Section');
	});
});

describe('catalogSlug', () => {
	test('strips a trailing "-hero"', () => {
		expect(catalogSlug({ id: 'sylva-hero' })).toBe('sylva');
		expect(catalogSlug({ id: 'crt' })).toBe('crt');
	});
});

describe('sortCatalogResultsByPopularity', () => {
	const results = [{ shader: { id: 'a' } }, { shader: { id: 'b' } }, { shader: { id: 'c' } }, { shader: { id: 'd' } }];

	test('sorts by views, then copies, then the original order', () => {
		const sorted = sortCatalogResultsByPopularity(results, {
			a: { views: 1 },
			b: { views: '5', copies: 1 },
			c: { views: 5, copies: 2 },
			d: {}
		});
		expect(sorted.map((result) => result.shader.id)).toEqual(['c', 'b', 'a', 'd']);
	});

	test('counts a missing, negative or non-numeric value as 0, and floors fractions', () => {
		const sorted = sortCatalogResultsByPopularity(results, {
			a: { views: -3 },
			b: { views: 'many' },
			c: { views: 0.9 },
			d: { views: 1.5 }
		});
		expect(sorted.map((result) => result.shader.id)).toEqual(['d', 'a', 'b', 'c']);
	});

	test('does not change the input array', () => {
		sortCatalogResultsByPopularity(results, { d: { views: 9 } });
		expect(results.map((result) => result.shader.id)).toEqual(['a', 'b', 'c', 'd']);
	});
});
