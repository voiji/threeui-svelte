<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { KOI_STUDIES_SOURCE_URL } from '../iframes/koi-studies/koi.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of synthralos-halftone.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/synthralos-halftone.html` into your public folder,
		 * or set this prop to the URL of your copy. The React version had no such prop.
		 */
		sourceUrl?: string;
	};

	let { sourceUrl = KOI_STUDIES_SOURCE_URL, class: className, style, ...attrs }: Props = $props();

	// React put `pointer-events: auto` in the inline style, before the style of the user.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
</script>

<HtmlDocumentFrame
	aria-label="Interactive stack of three Japanese koi studies"
	{...attrs}
	class={['threeui-background', 'koi-studies', className]}
	style={rootStyle}
	title="Koi Studies — Interactive Card Stack"
	src={sourceUrl}
	allow="autoplay"
	background="#10100e"
	pauseOffscreen={false}
	fadeIn={false}
/>
