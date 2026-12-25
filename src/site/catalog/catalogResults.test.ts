import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATALOG_RESULTS, catalogResultId, catalogResultMedia } from './catalogResults.js';

const byId = (id: string) => CATALOG_RESULTS.find((result) => catalogResultId(result) === id)!;

describe('catalogResultMedia', () => {
	it('gives the thumbnail and the preview of a variant', () => {
		const result = byId('sylva-hero--living-green');
		expect(catalogResultMedia(result)).toEqual({
			thumbnail: result.variant!.thumbnail,
			preview: result.variant!.preview
		});
	});

	it('falls back to /previews/<id>.webm for a result without a preview', () => {
		const result = CATALOG_RESULTS.find((item) => !item.variant && !item.shader.preview)!;
		expect(catalogResultMedia(result).preview).toBe(`/previews/${result.shader.id}.webm`);
	});

	it('falls back for a variant with an empty preview', () => {
		expect(catalogResultMedia(byId('liquid-metal-button--play-circle')).preview).toBe(
			'/previews/liquid-metal-button.webm'
		);
	});

	it('has a thumbnail file and a preview file for every result', () => {
		for (const result of CATALOG_RESULTS) {
			const media = catalogResultMedia(result);
			expect(existsSync(`static${media.thumbnail}`), media.thumbnail).toBe(true);
			expect(existsSync(`static${result.shader.thumbnail}`), result.shader.thumbnail).toBe(true);
			expect(existsSync(`static${media.preview}`), media.preview).toBe(true);
		}
	});
});
