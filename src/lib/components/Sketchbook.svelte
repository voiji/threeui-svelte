<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { createSketchbookDocument } from '../iframes/sketchbook/sketchbookDocument.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of the folder with the sketchbook images and fonts. Copy the folder from
		 * `@voiji/threeui-svelte/assets/sketchbook/` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		assetBaseUrl?: string;
	};

	let { assetBaseUrl = '/sketchbook/', class: className, ...attrs }: Props = $props();

	const source = $derived(createSketchbookDocument(assetBaseUrl));
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['sketchbook', className]}
	title="Interactive Singapore sketchbook"
	srcdoc={source}
	frameClass="sketchbook__frame"
	background="#ece7dc"
	pauseOffscreen={false}
/>
