<script lang="ts">
	import '#site/styles/site.css';
	import '#site/styles/browse-sort-toggle.css';
	import type { Snippet } from 'svelte';
	import { browser } from '$app/env';
	import { afterNavigate } from '$app/navigation';
	import BrandMark from '#site/shell/BrandMark.svelte';
	import Icon from '#site/shell/Icon.svelte';
	import MainContentFooter from '#site/shell/MainContentFooter.svelte';
	import SearchDialog from '#site/shell/SearchDialog.svelte';
	import Sidebar from '#site/shell/Sidebar.svelte';
	import ThemeButtons from '#site/shell/ThemeButtons.svelte';
	import { Shell, setShell } from '#site/shell/shell.svelte.js';
	import { siteHref } from '#site/shell/siteUrl.js';
	import { STATIC_ROUTE_PATHS } from '#site/routes.js';
	import { Theme, setTheme } from '#site/theme.svelte.js';

	let { children }: { children: Snippet } = $props();

	const theme = setTheme(new Theme());
	const shell = setShell(new Shell());
	// The inline script of app.html already set the attributes from storage. Loading here, before
	// the first effect, keeps them as they are. The server renders the defaults.
	if (browser) theme.load();
	// Svelte has no element for the attributes of <html>, so one effect writes them.
	$effect(() => theme.apply());

	let paneScroll: HTMLElement | undefined;

	// The page scrolls inside .pane-scroll, not the window, and SvelteKit restores only the window.
	afterNavigate(({ type, from, to }) => {
		shell.closeSearch();
		shell.closeSidebar();
		if (type === 'enter' || !from || !to) return;
		// A hash change keeps the pathname, so it does not scroll.
		if (from.url.pathname === to.url.pathname) return;
		paneScroll?.scrollTo({ top: 0, behavior: 'smooth' });
	});

	function onkeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			shell.openSearch();
		}
		if (event.key === 'Escape') {
			shell.closeSearch();
			shell.closeSidebar();
		}
	}

	// A press that moves a few pixels starts a native drag of the link, and then no click follows.
	function ondragstart(event: DragEvent) {
		if (event.target instanceof Element && event.target.closest('a[href]')) event.preventDefault();
	}
</script>

<svelte:window {onkeydown} {ondragstart} />

<header class="topbar">
	<button class="icon-btn" type="button" aria-label="Open navigation" onclick={() => shell.toggleSidebar()}>
		<Icon name="menu" />
	</button>
	<a class="topbar-brand-button" href={siteHref(STATIC_ROUTE_PATHS.browse)} aria-label="Browse threeui-svelte">
		<BrandMark compact />
	</a>
	<div class="topbar-actions">
		<ThemeButtons compact />
	</div>
</header>
<div class="app">
	<Sidebar />
	{#if shell.sidebarOpen}
		<button
			class="mobile-nav-scrim"
			type="button"
			aria-label="Close navigation"
			onclick={() => shell.closeSidebar()}
		></button>
	{/if}
	<div class="pane">
		<div class="pane-scroll scroll-area" bind:this={paneScroll}>
			{@render children()}
			<MainContentFooter />
		</div>
	</div>
</div>
{#if shell.searchOpen}<SearchDialog />{/if}
