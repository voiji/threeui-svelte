<script lang="ts">
	import { page } from '$app/state';
	import { STATIC_ROUTE_PATHS } from '#site/routes.js';
	import Seo from '#site/shell/Seo.svelte';
	import { appPathname, siteHref } from '#site/shell/siteUrl.js';

	// page.url.pathname holds the base path. routes.ts and the canonical URL need the path without it.
	const route = $derived({ page: 'not-found' as const, canonicalPath: appPathname(page.url.pathname) });
</script>

<Seo {route} />
<main class="browse-page" aria-labelledby="not-found-title">
	<header class="browse-header">
		<h1 id="not-found-title">Page not found</h1>
		<p class="lede">This ThreeUI URL does not match a component, variant, or documentation page.</p>
		<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>Browse all components</a>
	</header>
</main>
