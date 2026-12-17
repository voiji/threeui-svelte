<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		buildSceneDocument,
		type SylvaLivingWorldVariant
	} from '../iframes/sylva-living-world/document.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** The only variant. Kept for parity with the catalog. */
		variant?: SylvaLivingWorldVariant;
	};

	let {
		variant: _variant = 'living-green',
		class: className,
		style,
		...attrs
	}: Props = $props();

	// Not the shared `prefersReducedMotion` from svelte/motion: it calls matchMedia when the
	// module loads, so an import fails where matchMedia does not exist.
	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');

	const source = $derived(buildSceneDocument(reducedMotion.current));
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
</script>

{#key reducedMotion.current}
	<HtmlDocumentFrame
		{...attrs}
		class={['threeui-background', 'sylva-living-world-scene', className]}
		role="img"
		aria-label="Sylva Living Green with ferns, flowers, pollen, and a butterfly"
		data-variant="living-green"
		style={rootStyle}
		title="Sylva Living Green"
		srcdoc={source}
		background="#4a4d44"
		rootMargin="0px"
		fadeIn={false}
	/>
{/key}
