import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import GitHubStars from './GitHubStars.svelte';
import { formatStars } from './github.js';

const link = () => document.querySelector<HTMLAnchorElement>('a.github-stars')!;
// Lets the fetch promise chain of the component finish.
const settle = () => new Promise((done) => setTimeout(done, 0));

describe('GitHubStars', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('formats the count as React does', () => {
		expect([formatStars(0), formatStars(950), formatStars(1234), formatStars(25_000)]).toEqual([
			'0',
			'950',
			'1.2K',
			'25K'
		]);
	});

	test('links the Svelte repository and shows its star count', async () => {
		const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ stargazers_count: 1234 }) }));
		vi.stubGlobal('fetch', fetch);
		const app = mount(GitHubStars, { target: document.body });
		flushSync();
		expect(link().textContent?.trim()).toBe('0');
		await settle();
		flushSync();
		expect(fetch).toHaveBeenCalledWith(
			'https://api.github.com/repos/voiji/threeui-svelte',
			expect.objectContaining({ headers: { Accept: 'application/vnd.github+json' } })
		);
		expect(link().href).toBe('https://github.com/voiji/threeui-svelte');
		expect(link().target).toBe('_blank');
		expect(link().rel).toBe('noreferrer');
		expect(link().getAttribute('aria-label')).toBe('View threeui-svelte on GitHub, 1234 stars');
		expect(link().textContent?.trim()).toBe('1.2K');
		unmount(app);
	});

	test('keeps 0 when the request fails, and aborts it on unmount', async () => {
		let signal: AbortSignal | undefined;
		vi.stubGlobal(
			'fetch',
			vi.fn(async (_: string, init: RequestInit) => {
				signal = init.signal ?? undefined;
				return { ok: false, json: async () => ({}) };
			})
		);
		const app = mount(GitHubStars, { target: document.body });
		flushSync();
		await settle();
		flushSync();
		expect(link().getAttribute('aria-label')).toBe('View threeui-svelte on GitHub, 0 stars');
		unmount(app);
		expect(signal?.aborted).toBe(true);
	});
});
