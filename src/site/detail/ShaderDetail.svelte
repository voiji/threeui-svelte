<!--
	The detail page of one entry. Plan 4b shows the header and the thumbnail. Plan 4c puts the live
	preview inside .shader-preview, and adds the variant picker and the panels after section.demo.
-->
<script lang="ts">
	import { catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader } from '../catalog/data.js';
	import { recordShaderView, type ShaderMetrics } from '../shaderMetrics.js';
	import DetailHeader from './DetailHeader.svelte';

	let { shader, variantId }: { shader: ReadyShader; variantId?: string } = $props();

	// A route without a variant shows the first variant, as React did.
	const variant = $derived(shader.variants?.find((item) => item.id === variantId) ?? shader.variants?.[0]);
	const tall = $derived(shader.category === 'Landing Pages' || shader.category === 'Hero');

	// The server renders 0, and the browser then reads localStorage.
	let metrics = $state<ShaderMetrics>({ views: 0, copies: 0 });
	// The derived id keeps a change of variant from recording a second view.
	const shaderId = $derived(shader.id);
	$effect(() => {
		metrics = recordShaderView(shaderId);
	});
</script>

<div class="pane-inner">
	<main class="doc" id="doc">
		<DetailHeader {shader} {metrics} />
		<section class="demo inset-shadow" id="usage" aria-label="Usage">
			<div class={['preview', 'shader-preview', shader.id, tall && 'tall-page-preview']} data-variant={variant?.id}>
				<img
					class="preview-thumbnail"
					src={catalogResultMedia({ shader, variant }).thumbnail}
					alt="{catalogResultLabel({ shader, variant })} preview"
					width="1280"
					height="720"
				/>
			</div>
		</section>
	</main>
</div>
