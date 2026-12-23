import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_ORIGIN, siteAddress, siteRoot, stripBasePath } from './siteAddress.js';

describe('siteAddress', () => {
	it('gives the local defaults when no setting is present', () => {
		expect(siteAddress({})).toEqual({ basePath: '', origin: DEFAULT_SITE_ORIGIN });
		expect(siteAddress({ BASE_PATH: '', SITE_ORIGIN: '' })).toEqual({ basePath: '', origin: 'http://localhost:4173' });
	});

	it('keeps a base path and an origin, without a trailing slash', () => {
		expect(siteAddress({ BASE_PATH: '/threeui-svelte/', SITE_ORIGIN: 'https://example.test/' })).toEqual({
			basePath: '/threeui-svelte',
			origin: 'https://example.test'
		});
		expect(siteAddress({ BASE_PATH: '/a/b' }).basePath).toBe('/a/b');
	});

	it('refuses a base path without a leading slash', () => {
		expect(() => siteAddress({ BASE_PATH: 'threeui-svelte' })).toThrow(/BASE_PATH/);
		expect(() => siteAddress({ BASE_PATH: '/a?b' })).toThrow(/BASE_PATH/);
	});

	it('refuses an origin with a path or without a scheme', () => {
		expect(() => siteAddress({ SITE_ORIGIN: 'example.test' })).toThrow(/SITE_ORIGIN/);
		expect(() => siteAddress({ SITE_ORIGIN: 'https://example.test/threeui-svelte' })).toThrow(/SITE_ORIGIN/);
	});
});

describe('siteRoot', () => {
	it('joins the origin and the base path', () => {
		expect(siteRoot(siteAddress({ BASE_PATH: '/threeui-svelte', SITE_ORIGIN: 'https://example.test' }))).toBe(
			'https://example.test/threeui-svelte'
		);
		expect(siteRoot(siteAddress({}))).toBe('http://localhost:4173');
	});
});

describe('stripBasePath', () => {
	it('removes the base path from a browser path', () => {
		expect(stripBasePath('/threeui-svelte/mcp', '/threeui-svelte')).toBe('/mcp');
		expect(stripBasePath('/threeui-svelte', '/threeui-svelte')).toBe('/');
		expect(stripBasePath('/mcp', '')).toBe('/mcp');
	});

	it('leaves a path that only starts with the same letters', () => {
		expect(stripBasePath('/threeui-svelte-old/mcp', '/threeui-svelte')).toBe('/threeui-svelte-old/mcp');
	});
});
