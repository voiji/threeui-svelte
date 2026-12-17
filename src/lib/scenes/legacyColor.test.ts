import { Color } from 'three';
import { describe, expect, test } from 'vitest';
import { legacyColor } from './legacyColor.js';

describe('legacyColor', () => {
	test('reads the hex value as linear RGB, as Three.js r128 did', () => {
		const color = legacyColor(0xa78bfa);

		expect(color.r).toBeCloseTo(0xa7 / 255, 6);
		expect(color.g).toBeCloseTo(0x8b / 255, 6);
		expect(color.b).toBeCloseTo(0xfa / 255, 6);
	});

	test('differs from new Color(hex), which converts from sRGB', () => {
		expect(new Color(0xa78bfa).r).not.toBeCloseTo(legacyColor(0xa78bfa).r, 3);
	});
});
