<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		COUNTRY_LABELS,
		buildTowerSource,
		type TowerCountry
	} from '../iframes/japanese-tower/tower.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of japanese-tower.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/japanese-tower.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** The tower to build. The page reads it from the `country` query parameter. */
		country?: TowerCountry;
	};

	let {
		sourceUrl = '/japanese-tower.html',
		country = 'japan',
		class: className,
		...attrs
	}: Props = $props();

	const frameSource = $derived(buildTowerSource(sourceUrl, country));
	const title = $derived(`${COUNTRY_LABELS[country]} in a procedural landscape`);
	// React keys the iframe by country, and it sets `ready` to false after each URL change.
	// The {#key} block below does both: each new URL gets a new frame in the loading state.
</script>

{#key frameSource}
	<HtmlDocumentFrame
		{...attrs}
		class={['japanese-tower-landscape', className]}
		{title}
		src={frameSource}
		frameClass="japanese-tower-landscape__frame"
		background="#ecdcbc"
		pauseOffscreen={false}
	/>
{/key}
