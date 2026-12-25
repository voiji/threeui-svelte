<!--
	The preview box of a detail page (React ShaderDocumentation.tsx:593-611). The server and the first
	client render show the thumbnail. After mount, the page loads the component of this entry only.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import { catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import { COMPONENT_LOADERS } from '../catalog/loaders.js';
	import { ISOLATED_PAGE_IDS, staticProps } from '../catalog/staticPages.js';
	import Icon from '../shell/Icon.svelte';
	import { mediaHref, siteHref } from '../shell/siteUrl.js';
	import PreviewFpsMeter from './PreviewFpsMeter.svelte';

	type Props = {
		shader: ReadyShader;
		variant?: ShaderVariant;
		props: Record<string, unknown>;
		/** The visitor changed a control of this entry. */
		customized?: boolean;
	};

	let { shader, variant, props, customized = false }: Props = $props();

	// These landing pages block their process while they start. Isolated, they cannot hold up a
	// click or the back button of the site. The typography controls need the same origin, so the
	// first change of a control loads the page again without the isolation.
	const isolation = $derived(ISOLATED_PAGE_IDS.has(shader.id) ? { isolated: !customized } : {});

	const tall = $derived(shader.category === 'Landing Pages' || shader.category === 'Hero');

	// The derived id keeps a change of variant or of a setting from loading again.
	const shaderId = $derived(shader.id);
	// Preview is undefined after a failed load. The id tells which entry the result belongs to.
	let loaded = $state.raw<{ id: string; Preview?: Component<any> }>();
	let restarts = $state(0);
	const instance = $derived(`${shader.id}:${variant?.id ?? 'default'}:${restarts}`);

	// An attachment never runs on the server, so the server never calls a loader.
	function load(id: string) {
		return () => {
			let current = true;
			COMPONENT_LOADERS[id]().then(
				(module) => {
					if (current) loaded = { id, Preview: module.default };
				},
				(error: unknown) => {
					console.error(error);
					if (current) loaded = { id };
				}
			);
			return () => {
				current = false;
			};
		};
	}
</script>

<div
	class={['preview', 'shader-preview', shader.id, tall && 'tall-page-preview']}
	data-variant={variant?.id}
	{@attach load(shaderId)}
>
	{#if loaded?.id !== shader.id}
		<img
			class="preview-thumbnail"
			src={mediaHref(catalogResultMedia({ shader, variant }).thumbnail)}
			alt="{catalogResultLabel({ shader, variant })} preview"
			width="1280"
			height="720"
		/>
	{:else if loaded.Preview}
		{@const Preview = loaded.Preview}
		<!-- A new key mounts the component again. A change of a setting only updates its props. -->
		{#key instance}
			<svelte:boundary onerror={(error) => console.error(error)}>
				<Preview {...props} {...staticProps(shader.id, siteHref)} {...isolation} />
				<PreviewFpsMeter sampleKey={instance} />
				{#snippet failed()}
					<div class="preview-loading" role="status">The preview stopped because of an error.</div>
				{/snippet}
			</svelte:boundary>
		{/key}
		<div class="tools">
			<button
				type="button"
				class="icon-btn inset-shadow"
				aria-label="Restart animation"
				onclick={() => (restarts += 1)}
			>
				<Icon name="restart" />
			</button>
		</div>
	{:else}
		<div class="preview-loading" role="status">The preview could not load. Reload the page to try again.</div>
	{/if}
</div>
