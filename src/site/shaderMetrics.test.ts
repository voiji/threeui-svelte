import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readShaderMetrics, recordShaderCopy, recordShaderView, THREEUI_METRICS_STORAGE_KEY } from './shaderMetrics.js';

describe('shaderMetrics', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => vi.restoreAllMocks());

	it('keeps the React storage key', () => {
		expect(THREEUI_METRICS_STORAGE_KEY).toBe('threeui-metrics-v1');
	});

	it('starts at zero and counts views and copies', () => {
		expect(readShaderMetrics('kage-landing-page')).toEqual({ views: 0, copies: 0 });
		expect(recordShaderView('kage-landing-page')).toEqual({ views: 1, copies: 0 });
		expect(recordShaderView('kage-landing-page')).toEqual({ views: 2, copies: 0 });
		expect(recordShaderCopy('kage-landing-page')).toEqual({ views: 2, copies: 1 });
		expect(JSON.parse(localStorage.getItem(THREEUI_METRICS_STORAGE_KEY)!)).toEqual({
			'kage-landing-page': { views: 2, copies: 1 }
		});
	});

	it('cleans stored counts and survives bad JSON', () => {
		localStorage.setItem(THREEUI_METRICS_STORAGE_KEY, JSON.stringify({ a: { views: 2.7, copies: -3 }, b: 'x' }));
		expect(readShaderMetrics('a')).toEqual({ views: 2, copies: 0 });
		expect(readShaderMetrics('b')).toEqual({ views: 0, copies: 0 });
		localStorage.setItem(THREEUI_METRICS_STORAGE_KEY, '{not json');
		expect(readShaderMetrics('a')).toEqual({ views: 0, copies: 0 });
	});

	it('still returns the increment when storage fails', () => {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		expect(recordShaderView('a')).toEqual({ views: 1, copies: 0 });
	});
});
