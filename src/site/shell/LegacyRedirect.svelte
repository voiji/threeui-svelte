<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { siteHref } from './siteUrl.js';

	// A legacy detail path. The page has the canonical link of the target, which Seo writes.
	// With JavaScript on, goto moves to the target without a new history entry and without a second
	// document load. With JavaScript off, the <noscript> meta refresh moves. A plain meta refresh
	// would fire with JavaScript on too, and load the target a second time (measurement A4).
	let { canonicalPath }: { canonicalPath: string } = $props();

	const href = $derived(siteHref(canonicalPath));

	onMount(() => {
		goto(href, { replaceState: true });
	});
</script>

<svelte:head>
	<noscript><meta http-equiv="refresh" content="0; url={href}" /></noscript>
</svelte:head>
