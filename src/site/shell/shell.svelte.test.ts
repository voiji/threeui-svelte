import { flushSync } from 'svelte';
import { describe, expect, test } from 'vitest';
import { Shell } from './shell.svelte.js';

describe('Shell', () => {
	test('starts with search and the sidebar closed', () => {
		const shell = new Shell();
		expect([shell.searchOpen, shell.searchQuery, shell.sidebarOpen]).toEqual([false, '', false]);
	});

	test('opens search with a query, and with an empty query by default', () => {
		const shell = new Shell();
		shell.openSearch('glsl');
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, 'glsl']);
		shell.closeSearch();
		expect(shell.searchOpen).toBe(false);
		shell.openSearch();
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, '']);
	});

	test('toggles and closes the sidebar', () => {
		const shell = new Shell();
		shell.toggleSidebar();
		expect(shell.sidebarOpen).toBe(true);
		shell.toggleSidebar();
		expect(shell.sidebarOpen).toBe(false);
		shell.toggleSidebar();
		shell.closeSidebar();
		expect(shell.sidebarOpen).toBe(false);
	});

	test('is reactive state', () => {
		const shell = new Shell();
		const seen: boolean[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(shell.searchOpen);
			});
		});
		flushSync();
		shell.openSearch();
		flushSync();
		expect(seen).toEqual([false, true]);
		stop();
	});
});
