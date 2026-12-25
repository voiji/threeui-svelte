<!-- The variants of one entry as links to their pages (React ShaderDocumentation.tsx:613-680). -->
<script lang="ts">
	import { catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import { shaderRoutePath } from '../routes.js';
	import HoverPreview, { previewAllowed } from '../shell/HoverPreview.svelte';
	import { mediaHref, siteHref } from '../shell/siteUrl.js';

	let { shader, variant: active }: { shader: ReadyShader; variant: ShaderVariant } = $props();

	const variants = $derived(shader.variants ?? []);
	let previewId = $state<string>();
	let edgeMask = $state<'none' | 'left' | 'right' | 'both'>('none');

	function updateEdgeMask(rail: HTMLElement) {
		const left = rail.scrollLeft > 1;
		const right = rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 1;
		edgeMask = left ? (right ? 'both' : 'left') : right ? 'right' : 'none';
	}

	// The observer also reports once at the start, which sets the first mask.
	function watchWidth(rail: HTMLElement) {
		const observer = new ResizeObserver(() => updateEdgeMask(rail));
		observer.observe(rail);
		return () => observer.disconnect();
	}

	function beginPreview(id: string) {
		if (previewAllowed()) previewId = id;
	}

	function endPreview(id: string) {
		if (previewId === id) previewId = undefined;
	}

	function onclick(event: MouseEvent & { currentTarget: HTMLElement }) {
		// A modified click opens another tab, and this page stays as it is.
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.currentTarget.scrollIntoView({
			behavior: previewAllowed() ? 'smooth' : 'auto',
			block: 'nearest',
			inline: 'center'
		});
	}
</script>

<!-- SvelteKit resets the focus after a navigation. reset="false" leaves it on the tile, which stays in the page. -->
<nav class="variant-picker card" aria-label="{shader.label} variants" data-sveltekit-reset="false">
	<div class="variant-picker-head">{variants.length} variants</div>
	<!-- Another entry gets a new rail, so its scroll position and its mask start again. -->
	{#key shader.id}
		<div
			class="variant-options"
			data-edge-mask={edgeMask}
			onscroll={(event) => updateEdgeMask(event.currentTarget)}
			{@attach watchWidth}
		>
			{#each variants as variant (variant.id)}
				{@const selected = variant.id === active.id}
				{@const media = catalogResultMedia({ shader, variant })}
				<a
					class={['variant-option', 'inset-shadow', selected && 'active']}
					href={siteHref(shaderRoutePath(shader, variant.id))}
					aria-current={selected ? 'page' : undefined}
					aria-label="{variant.label}. {variant.description}"
					{onclick}
					onpointerenter={() => beginPreview(variant.id)}
					onpointerleave={() => endPreview(variant.id)}
					onfocus={() => beginPreview(variant.id)}
					onblur={() => endPreview(variant.id)}
				>
					<span class="variant-option-thumbnail" aria-hidden="true">
						<img src={mediaHref(media.thumbnail)} alt="" width="640" height="360" loading="lazy" decoding="async" />
						{#if previewId === variant.id && variant.preview}
							<HoverPreview class="variant-option-preview-video" src={mediaHref(media.preview)} poster={mediaHref(media.thumbnail)} />
						{/if}
					</span>
					<span class="variant-option-label">
						<span>{variant.label}</span>
					</span>
				</a>
			{/each}
		</div>
	{/key}
</nav>
