import { describe, expect, it } from 'vitest';
import {
	BROWSE_CATEGORIES,
	browseCategoryContent,
	browseRouteContent,
	browseRouteFaqs,
	browseTagContent,
	browseTagLabel,
	INDEXABLE_BROWSE_TAGS,
	isIndexableBrowseTag
} from './browseTaxonomy.js';

describe('browseTaxonomy', () => {
	it('lists the categories that have their own content', () => {
		expect(BROWSE_CATEGORIES).toEqual([
			'Landing Pages',
			'Hero',
			'Three.js',
			'Backgrounds',
			'Buttons',
			'Text Animation',
			'UI Elements',
			'CSS',
			'Motion Design'
		]);
	});

	it('falls back to the default content for a category without its own', () => {
		expect(browseCategoryContent('Sections')).toBe(browseRouteContent({}));
		expect(browseCategoryContent('Hero').heading).toBe('Three.js hero sections and templates');
	});

	it('labels tags with the known tokens', () => {
		expect(browseTagLabel('webgl')).toBe('WebGL');
		expect(browseTagLabel('flow field')).toBe('Flow Field');
		expect(browseTagLabel(' 3d  ui ')).toBe('3D UI');
	});

	it('marks the 27 indexable tags, case and space blind', () => {
		expect(INDEXABLE_BROWSE_TAGS).toHaveLength(27);
		expect(isIndexableBrowseTag('WebGL ')).toBe(true);
		expect(isIndexableBrowseTag('mcp')).toBe(false);
		expect(isIndexableBrowseTag(undefined)).toBe(false);
	});

	it('builds tag content with the result count', () => {
		expect(browseTagContent('glsl', 12).description).toContain('Explore 12 threeui-svelte components');
		expect(browseTagContent('glsl').description).toContain('Explore threeui-svelte components');
		expect(browseRouteContent({ browseTag: 'glsl', browseCategory: 'Hero' }, 3).title).toBe(
			'GLSL Components & Templates'
		);
	});

	it('gives FAQs only on a category page', () => {
		expect(browseRouteFaqs({ browseCategory: 'Hero' })).toHaveLength(4);
		expect(browseRouteFaqs({ browseCategory: 'Hero', browseTag: 'glsl' })).toEqual([]);
		expect(browseRouteFaqs({ browseCategory: 'Buttons' })).toEqual([]);
		expect(browseRouteFaqs({})).toEqual([]);
	});

	it('describes the Svelte package in the FAQ text, not React or Pro access', () => {
		const text = JSON.stringify(BROWSE_CATEGORIES.flatMap((category) => browseRouteFaqs({ browseCategory: category })));
		expect(text).not.toMatch(/React|Next\.js|Pro access|marked Pro/);
		expect(text).toContain('@voiji/threeui-svelte');
	});
});
