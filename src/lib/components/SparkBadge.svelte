<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of spark-badge.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/spark-badge.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** The only variant. Kept for parity with the catalog. */
		variant?: 'badge';
	};

	let {
		sourceUrl = '/spark-badge.html',
		variant: _variant = 'badge',
		class: className,
		...attrs
	}: Props = $props();
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['spark-badge', className]}
	data-variant="badge"
	title="Animated credential badge in rain"
	src={sourceUrl}
	frameClass="spark-badge__frame"
	background="#000"
/>
