import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATALOG_RESULTS, catalogResultId, catalogResultMedia } from './catalogResults.js';

const byId = (id: string) => CATALOG_RESULTS.find((result) => catalogResultId(result) === id)!;

describe('catalogResultMedia', () => {
	it('gives the local thumbnail and the remote preview of a variant', () => {
		const result = byId('sylva-hero--living-green');
		expect(catalogResultMedia(result)).toEqual({
			thumbnail: result.variant!.thumbnail,
			preview: `https://threeui.com${result.variant!.preview}`
		});
	});

	it('falls back to /previews/<id>.webm for a result without a preview', () => {
		const result = CATALOG_RESULTS.find((item) => !item.variant && !item.shader.preview)!;
		expect(catalogResultMedia(result).preview).toBe(`https://threeui.com/previews/${result.shader.id}.webm`);
	});

	it('falls back for a variant with an empty preview', () => {
		expect(catalogResultMedia(byId('liquid-metal-button--play-circle')).preview).toBe(
			'https://threeui.com/previews/liquid-metal-button.webm'
		);
	});

	it('has a thumbnail file and a remote preview URL for every result', () => {
		for (const result of CATALOG_RESULTS) {
			const media = catalogResultMedia(result);
			expect(existsSync(`static${media.thumbnail}`), media.thumbnail).toBe(true);
			expect(existsSync(`static${result.shader.thumbnail}`), result.shader.thumbnail).toBe(true);
			expect(media.preview, catalogResultId(result)).toMatch(/^https:\/\/threeui\.com\//);
		}
	});
});
