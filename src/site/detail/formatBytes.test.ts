import { expect, it } from 'vitest';
import { formatBytes } from './formatBytes.js';

it.each([
	[0, '0 B'],
	[1023, '1023 B'],
	[1024, '1 KB'],
	[150_000, '146 KB'],
	[1024 * 1024 - 1, '1.0 MB'],
	[1.5 * 1024 * 1024, '1.5 MB'],
	[9.97 * 1024 * 1024, '10 MB'],
	[26 * 1024 * 1024, '26 MB']
])('formats %i bytes as %s', (bytes, text) => {
	expect(formatBytes(bytes)).toBe(text);
});
