<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		LANDSCAPE_STATES,
		buildLandscapeSource,
		type LandscapeVariant
	} from '../iframes/landscape/landscape.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of landscape.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/landscape.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** Time of day and weather. The page reads them from the query string. */
		variant?: LandscapeVariant;
	};

	let {
		sourceUrl = '/landscape.html',
		variant = 'sunrise',
		class: className,
		...attrs
	}: Props = $props();

	// React threw on an unknown variant. The port shows the default variant (plan decision 3).
	const safeVariant = $derived(Object.hasOwn(LANDSCAPE_STATES, variant) ? variant : 'sunrise');
	const frameSource = $derived(buildLandscapeSource(sourceUrl, safeVariant));
	const title = $derived(`Procedural landscape at ${LANDSCAPE_STATES[safeVariant].label}`);
	// React keys the iframe by variant, and it sets `ready` to false after each URL change.
	// The {#key} block below does both: each new URL gets a new frame in the loading state.
</script>

{#key frameSource}
	<HtmlDocumentFrame
		{...attrs}
		class={['landscape-scene', className]}
		data-variant={safeVariant}
		{title}
		src={frameSource}
		frameClass="landscape-scene__frame"
		background="#ecdcbc"
		pauseOffscreen={false}
	/>
{/key}

<style>
	/* The iframe belongs to HtmlDocumentFrame, so this rule must be global. */
	:global(.landscape-scene__frame) {
		touch-action: none;
	}
</style>
