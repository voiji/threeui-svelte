<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { NEUFORM_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Effect = $derived(NEUFORM_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
