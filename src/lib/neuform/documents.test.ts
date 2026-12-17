import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import * as batch from './batch.js';
import * as craft from './craft.js';
import * as isolated from './isolated.js';

const MODES = ['dark', 'light'] as const;
const KNOBS = { variant: 'cube', size: 1, gap: 2, length: 1, density: 1, strokeWidth: 1, speed: 1, opacity: 1 };

// A source adapter throws if the authored page changed. Building every document finds that.
describe('batch documents', () => {
	const cases = Object.entries(batch.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = batch.buildFocusedDocument(definition, { ...KNOBS, mode });
		expect(html).toContain('<script data-threeui-controls>');
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	test.each(['cube', 'cylinders', 'sphere'])('wireframe forms builds the %s variant', (variant) => {
		const html = batch.buildFocusedDocument(batch.EFFECTS.wireframeForms, {
			...KNOBS,
			variant,
			mode: 'dark'
		});
		expect(html).toContain('<script data-threeui-focus>');
	});

	test('uses 18 distinct source pages', () => {
		const sources = new Set(Object.values(batch.EFFECTS).map((definition) => definition.source));
		expect(sources.size).toBe(18);
	});
});

describe('craft documents', () => {
	const cases = Object.entries(craft.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = craft.buildFocusedDocument(definition, mode);
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	test('uses 7 distinct source pages', () => {
		const sources = new Set(Object.values(craft.EFFECTS).map((definition) => definition.source));
		expect(sources.size).toBe(7);
	});
});

describe('source folder', () => {
	test('holds the 53 authored pages', () => {
		const files = readdirSync(join(dirname(fileURLToPath(import.meta.url)), 'sources')).filter((file) =>
			file.endsWith('.html')
		);
		expect(files).toHaveLength(53);
	});
});

describe('isolated documents', () => {
	const cases = Object.entries(isolated.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = isolated.buildFocusedDocument(definition, mode);
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	const galleries = Object.entries(isolated.GALLERY_HEADING_VARIANTS).flatMap(([variant, configuration]) =>
		MODES.map((mode) => ({ variant, mode, configuration }))
	);

	test.each(galleries)('gallery heading builds $variant in $mode mode', ({ configuration, mode }) => {
		const html = isolated.transformGalleryHeadingSource(isolated.EFFECTS.galleryHeading.source, mode, configuration);
		expect(html).not.toBe(isolated.EFFECTS.galleryHeading.source);
	});
});

describe('all three modules', () => {
	test('use each of the 53 source pages', () => {
		const sources = new Set(
			[...Object.values(batch.EFFECTS), ...Object.values(craft.EFFECTS), ...Object.values(isolated.EFFECTS)].map(
				(definition) => definition.source
			)
		);
		expect(sources.size).toBe(53);
	});
});
