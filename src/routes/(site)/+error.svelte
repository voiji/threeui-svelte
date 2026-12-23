<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#site/shell/Seo.svelte';
	import { appPathname } from '#site/shell/siteUrl.js';

	// page.url.pathname holds the base path. routes.ts and the canonical URL need the path without it.
	const route = $derived({ page: 'not-found' as const, canonicalPath: appPathname(page.url.pathname) });
</script>

<Seo {route} />
<h1 data-route-kind="not-found">{page.status}</h1>
