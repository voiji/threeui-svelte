import { describe, expect, test } from 'vitest';
import { GALLERY_IMAGE_URLS } from './images.js';

describe('GALLERY_IMAGE_URLS', () => {
	// Gallery.tsx:5-11
	test('lists the five webp files in order', () => {
		expect(GALLERY_IMAGE_URLS).toHaveLength(5);
		GALLERY_IMAGE_URLS.forEach((url, index) => {
			expect(url).toMatch(new RegExp(`gallery-${index + 1}[^/]*\\.webp$`));
		});
	});

	test('gives URLs that a browser can load, not file: URLs', () => {
		for (const url of GALLERY_IMAGE_URLS) expect(url).not.toMatch(/^file:/);
	});
});
