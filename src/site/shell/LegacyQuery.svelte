<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { READY_SHADERS } from '../catalog/publicShaders.js';
	import { resolveAppRoute } from '../routes.js';
	import { siteHref } from './siteUrl.js';

	// The "/" and "/browse" pages. The legacy query URLs ?page=, ?shader= and ?variant=, and "/"
	// itself, move to their canonical path, as React does. location.search is read on mount only,
	// because a prerendered page cannot read the query.
	let { pathname }: { pathname: '/' | '/browse' } = $props();

	onMount(() => {
		const route = resolveAppRoute({ pathname, search: location.search }, READY_SHADERS);
		if (route.page !== 'not-found' && route.legacy) {
			goto(siteHref(route.canonicalPath), { replaceState: true });
		}
	});
</script>
