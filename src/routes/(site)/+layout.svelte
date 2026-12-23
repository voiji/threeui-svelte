<script lang="ts">
	import '#site/styles/site.css';
	import '#site/styles/browse-sort-toggle.css';
	import type { Snippet } from 'svelte';
	import { VISIBLE_READY_SHADERS } from '#site/catalog/publicShaders.js';
	import { prerenderRoutes } from '#site/routeEntries.js';
	import { shaderRoutePath, STATIC_ROUTE_PATHS } from '#site/routes.js';
	import { siteHref } from '#site/shell/siteUrl.js';

	let { children }: { children: Snippet } = $props();

	const categories = prerenderRoutes().category;
</script>

<!-- Task 1 shell: Task 5 replaces this whole file with the real layout. -->
<nav data-shell="sidebar">
	<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>Browse</a>
	<a href={siteHref(STATIC_ROUTE_PATHS.installation)}>Installation</a>
	{#each categories as path (path)}
		<a href={siteHref(path)}>{path}</a>
	{/each}
	{#each VISIBLE_READY_SHADERS as shader (shader.id)}
		<a href={siteHref(shaderRoutePath(shader))}>{shader.label}</a>
	{/each}
</nav>
<main data-shell="main">{@render children()}</main>
