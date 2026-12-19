import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { DEFAULT_TIMEOUT_MS, pairOptions, readySelector } from './options.mjs';

describe('pairOptions', () => {
	const pair = { name: 'some-pair' };

	test('gives the default timeout and no ready selector to a pair without the fields', () => {
		expect(pairOptions(pair)).toEqual({ timeout: 30_000, waitFor: null });
		expect(DEFAULT_TIMEOUT_MS).toBe(30_000);
	});

	test('takes the timeout of the pair', () => {
		expect(pairOptions({ ...pair, timeout: 600_000 }).timeout).toBe(600_000);
	});

	test('takes the ready selector of the pair', () => {
		expect(pairOptions({ ...pair, waitFor: '[data-state="ready"]' }).waitFor).toBe('[data-state="ready"]');
	});

	test('rejects a timeout of 0, because Playwright reads 0 as no limit', () => {
		expect(() => pairOptions({ ...pair, timeout: 0 })).toThrow(
			'some-pair: "timeout" must be a positive number of milliseconds'
		);
	});

	test('rejects a negative timeout and a timeout that is not a number', () => {
		expect(() => pairOptions({ ...pair, timeout: -1 })).toThrow('"timeout" must be a positive number');
		expect(() => pairOptions({ ...pair, timeout: '600000' })).toThrow('"timeout" must be a positive number');
		expect(() => pairOptions({ ...pair, timeout: Infinity })).toThrow('"timeout" must be a positive number');
	});

	test('rejects an empty ready selector and one that is not a string', () => {
		expect(() => pairOptions({ ...pair, waitFor: '' })).toThrow(
			'some-pair: "waitFor" must be a non-empty selector string'
		);
		expect(() => pairOptions({ ...pair, waitFor: true })).toThrow('"waitFor" must be a non-empty selector string');
	});

	test('accepts every pair in pairs.json', () => {
		const pairs = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pairs.json'), 'utf8'));
		for (const each of pairs) expect(() => pairOptions(each)).not.toThrow();
	});
});

describe('readySelector', () => {
	test('joins the part to the root as one compound selector on the React side', () => {
		expect(readySelector('.shader-preview .bookshelf', '[data-state="ready"]')).toBe(
			'.shader-preview .bookshelf[data-state="ready"]'
		);
	});

	test('joins the part to the root as one compound selector on the port side', () => {
		expect(readySelector('.bookshelf', '[data-state="ready"]')).toBe('.bookshelf[data-state="ready"]');
	});

	test('keeps a leading space, which makes the part match an element inside the root', () => {
		expect(readySelector('.orbital-sphere', ' canvas')).toBe('.orbital-sphere canvas');
	});
});
