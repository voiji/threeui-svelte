<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import uplinkLoaderSource from '../iframes/uplink-loader/sources/uplink-loader.html?raw';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

	let { class: className, ...attrs }: Props = $props();
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['uplink-loader', className]}
	title="SYS.LINK uplink progress loader"
	srcdoc={uplinkLoaderSource}
	background="#030806"
	pauseOffscreen={false}
	fadeIn={false}
/>
