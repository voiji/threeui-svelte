<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { THREE_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';
	import '../../dom/react-base.css';

	let { data }: PageProps = $props();

	const Effect = $derived(THREE_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<svelte:head>
	<!-- The React site loads its body font here (legacy/index.html:60-64). -->
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
