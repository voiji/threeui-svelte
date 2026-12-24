import { describe, expect, test } from 'vitest';
import { classify, seedGuard } from './classify.mjs';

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

	describe('with a known difference', () => {
		const known = { ...pair, knownDifference: 'the reason', knownMaximum: 0.22 };

		test('gives known up to the accepted maximum', () => {
			expect(classify(0.061, known)).toBe('known');
			expect(classify(0.22, known)).toBe('known');
		});

		test('gives fail above the accepted maximum', () => {
			expect(classify(0.221, known)).toBe('fail');
		});

		test('gives fail if the pair has no accepted maximum', () => {
			expect(classify(0.1, { ...pair, knownDifference: 'the reason' })).toBe('fail');
		});

		test('still gives match and review for a small difference', () => {
			expect(classify(0.02, known)).toBe('match');
			expect(classify(0.06, known)).toBe('review');
		});
	});
});

describe('seedGuard', () => {
	const seeded = { random: 'seeded' };

	test('passes a seeded pair whose random-call counts are equal', () => {
		expect(seedGuard(seeded, { reference: 333, port: 333 })).toEqual({ note: '', fail: false });
	});

	test('fails a seeded pair whose random-call counts differ', () => {
		expect(seedGuard(seeded, { reference: 30048, port: 30068 })).toEqual({
			note: 'random calls differ: result not valid',
			fail: true
		});
	});

	test('notes the difference but passes when the pair turns the guard off', () => {
		expect(seedGuard({ ...seeded, randomGuard: false }, { reference: 30048, port: 30068 })).toEqual({
			note: 'random calls differ (30048 / 30068), guard off for this pair',
			fail: false
		});
	});

	test('keeps the guard on for randomGuard: true', () => {
		expect(seedGuard({ ...seeded, randomGuard: true }, { reference: 1, port: 2 }).fail).toBe(true);
	});

	test('ignores the counts of a pair with a constant random value', () => {
		expect(seedGuard({ random: 0.37 }, { reference: 197, port: 333 })).toEqual({ note: '', fail: false });
	});
});
