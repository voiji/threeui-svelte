<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { READY_SHADERS } from '../catalog/publicShaders.js';
	import { resolveAppRoute } from '../routes.js';
	import { siteHref } from './siteUrl.js';

	// The "/" and "/browse" pages. The legacy query URLs ?page=, ?shader= and ?variant= move to
	// their canonical path. location.search is read on mount only, because a prerendered page cannot
	// read the query. A query that resolves to browse, and "/" itself, stay: the page already shows
	// browse, and a navigation would replace every card and lose a click that is in progress.
	let { pathname }: { pathname: '/' | '/browse' } = $props();

	onMount(() => {
		const route = resolveAppRoute({ pathname, search: location.search }, READY_SHADERS);
		if (route.page !== 'not-found' && route.page !== 'browse' && route.legacy) {
			goto(siteHref(route.canonicalPath), { replaceState: true });
		}
	});
</script>
