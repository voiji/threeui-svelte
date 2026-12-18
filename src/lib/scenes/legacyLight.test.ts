import { describe, expect, test } from 'vitest';
import { legacyLightIntensity } from './legacyLight.js';

describe('legacyLightIntensity', () => {
	test('multiplies the intensity by PI, as the legacy light mode of r128 and r149 did', () => {
		expect(legacyLightIntensity(1)).toBeCloseTo(Math.PI, 12);
		expect(legacyLightIntensity(1.9)).toBeCloseTo(1.9 * Math.PI, 12);
		expect(legacyLightIntensity(0.45)).toBeCloseTo(0.45 * Math.PI, 12);
	});

	test('keeps a light that is off at 0', () => {
		expect(legacyLightIntensity(0)).toBe(0);
	});
});
