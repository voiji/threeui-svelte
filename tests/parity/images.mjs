import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

// A pixel belongs to the foreground when its brightest channel is above this level.
const FOREGROUND_LEVEL = 8;

/** A blank image compared with a blank image scores 0%. The parity tool treats it as a failed render. */
export function isBlank(png) {
	const { data } = PNG.sync.read(png);
	for (let i = 4; i < data.length; i += 4) {
		if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2] || data[i + 3] !== data[3]) return false;
	}
	return true;
}

/**
 * Compares two screenshots.
 * - `frameRatio`: changed pixels divided by all pixels.
 * - `foregroundRatio`: changed pixels divided by the pixels that are above the foreground
 *   level in either image. A dark background then does not hide errors in thin lines.
 *   If no pixel is in the foreground, it is 0. The blank-image guard fails such pairs.
 */
export function compareImages(referencePng, portPng) {
	const a = PNG.sync.read(referencePng);
	const b = PNG.sync.read(portPng);
	if (a.width !== b.width || a.height !== b.height) {
		return {
			frameRatio: 1,
			foregroundRatio: 1,
			diff: null,
			note: `size ${a.width}x${a.height} vs ${b.width}x${b.height}`
		};
	}
	const diff = new PNG({ width: a.width, height: a.height });
	const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
	let foreground = 0;
	for (let i = 0; i < a.data.length; i += 4) {
		const brightest = Math.max(a.data[i], a.data[i + 1], a.data[i + 2], b.data[i], b.data[i + 1], b.data[i + 2]);
		if (brightest > FOREGROUND_LEVEL) foreground += 1;
	}
	return {
		frameRatio: changed / (a.width * a.height),
		foregroundRatio: foreground ? changed / foreground : 0,
		diff: PNG.sync.write(diff),
		note: ''
	};
}
