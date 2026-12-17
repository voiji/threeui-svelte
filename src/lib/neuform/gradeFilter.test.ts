import { describe, expect, test } from 'vitest';
import { gradeFilter } from './gradeFilter.js';

describe('gradeFilter', () => {
	test('returns no filter for the neutral values', () => {
		expect(gradeFilter(0, 1, 1)).toBeUndefined();
	});

	test('builds the filter in the React order', () => {
		expect(gradeFilter(30, 1.5, 0.8)).toBe('hue-rotate(30deg) saturate(1.5) brightness(0.8)');
	});

	test('clamps each value to the React range', () => {
		expect(gradeFilter(400, 3, 0.1)).toBe('hue-rotate(180deg) saturate(2) brightness(0.35)');
		expect(gradeFilter(-400, -1, 9)).toBe('hue-rotate(-180deg) saturate(0) brightness(1.65)');
	});
});
