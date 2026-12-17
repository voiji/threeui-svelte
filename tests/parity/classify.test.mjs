import { describe, expect, test } from 'vitest';
import { classify } from './classify.mjs';

describe('classify', () => {
	const pair = { tolerance: 0.02 };

	test('gives match at or below the tolerance', () => {
		expect(classify(0, pair)).toBe('match');
		expect(classify(0.02, pair)).toBe('match');
	});

	test('gives review above the tolerance and up to three times the tolerance', () => {
		expect(classify(0.03, pair)).toBe('review');
		expect(classify(0.06, pair)).toBe('review');
	});

	test('gives fail above three times the tolerance', () => {
		expect(classify(0.061, pair)).toBe('fail');
		expect(classify(1, pair)).toBe('fail');
	});
});
