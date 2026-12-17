import { describe, expect, test } from 'vitest';
import { PNG } from 'pngjs';
import { compareImages, isBlank } from './images.mjs';

/** Builds a black PNG and paints the given [x, y, [r, g, b]] pixels. */
function png(width, height, pixels = []) {
	const image = new PNG({ width, height });
	for (let i = 0; i < image.data.length; i += 4) image.data.set([0, 0, 0, 255], i);
	for (const [x, y, rgb] of pixels) image.data.set([...rgb, 255], (y * width + x) * 4);
	return PNG.sync.write(image);
}

/** Lists the pixels of a filled rectangle. */
function block(x0, y0, size, rgb) {
	const pixels = [];
	for (let y = y0; y < y0 + size; y += 1) for (let x = x0; x < x0 + size; x += 1) pixels.push([x, y, rgb]);
	return pixels;
}

describe('isBlank', () => {
	test('gives true for an all-black image', () => {
		expect(isBlank(png(3, 3))).toBe(true);
	});

	test('gives false when one pixel differs', () => {
		expect(isBlank(png(3, 3, [[2, 1, [1, 0, 0]]]))).toBe(false);
	});
});

describe('compareImages', () => {
	// 10x10, black. The reference has a white 4x4 square (16 px).
	// The port has the same square with a black 2x2 hole (4 changed px),
	// plus a new grey 2x2 block elsewhere (4 changed px).
	// Foreground: 16 + 4 = 20 px. Changed: 8 px. Frame: 100 px.
	const white = [255, 255, 255];
	const reference = png(10, 10, block(0, 0, 4, white));
	const port = png(10, 10, [
		...block(0, 0, 4, white).filter(([x, y]) => !(x >= 2 && y >= 2)),
		...block(6, 6, 2, [200, 200, 200])
	]);

	test('divides changed pixels by the foreground and by the frame', () => {
		const result = compareImages(reference, port);
		expect(result.foregroundRatio).toBe(8 / 20);
		expect(result.frameRatio).toBe(8 / 100);
		expect(result.diff).not.toBeNull();
	});

	test('ignores pixels at or below the foreground level', () => {
		const dim = png(10, 10, block(0, 0, 4, [8, 8, 8]));
		const result = compareImages(dim, png(10, 10));
		expect(result.foregroundRatio).toBe(0);
	});

	test('gives ratio 1 when the sizes differ', () => {
		const result = compareImages(png(2, 2), png(3, 2));
		expect(result).toMatchObject({ frameRatio: 1, foregroundRatio: 1, diff: null, note: 'size 2x2 vs 3x2' });
	});
});
