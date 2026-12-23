<!--
	The head of a detail page (React ShaderDocumentation.tsx:545-591). The page puts the export
	control into `actions`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ReadyShader } from '../catalog/data.js';
	import { browseCategoryRoutePath } from '../routes.js';
	import type { ShaderMetrics } from '../shaderMetrics.js';
	import Icon from '../shell/Icon.svelte';
	import ShaderTags from '../shell/ShaderTags.svelte';
	import { siteHref } from '../shell/siteUrl.js';

	let { shader, metrics, actions }: { shader: ReadyShader; metrics: ShaderMetrics; actions?: Snippet } = $props();

	const viewLabel = $derived(`${metrics.views.toLocaleString()} ${metrics.views === 1 ? 'view' : 'views'}`);
	const copyLabel = $derived(
		`${metrics.copies.toLocaleString()} ${metrics.copies === 1 ? 'prompt copy' : 'prompt copies'}`
	);
</script>

<!-- The crumb stays outside .doc-intro, which is a two-column grid from 1024px to 1535px. -->
<div class="crumb"><a href={siteHref(browseCategoryRoutePath(shader.category))}>{shader.category}</a></div>
<div class="doc-intro">
	<div class="doc-topline">
		<h1>{shader.label}</h1>
		{#if actions}<div class="doc-actions">{@render actions()}</div>{/if}
	</div>
	<!-- The spaces stay outside the span of the dot, because Svelte trims the spaces inside an element. -->
	<p class="lede"><span>{shader.category}</span> <span aria-hidden="true">•</span> {shader.description}</p>
	<div class="tagrow">
		<!-- A new entry starts with collapsed tags, as React's key={shader.id} did. -->
		{#key shader.id}
			<ShaderTags tags={shader.tags} />
		{/key}
		<span class="metric-tag" role="img" title={viewLabel} aria-label={viewLabel}>
			<Icon name="eye" />{metrics.views.toLocaleString()}
		</span>
		<span class="metric-tag" role="img" title={copyLabel} aria-label={copyLabel}>
			<Icon name="copy" />{metrics.copies.toLocaleString()}
		</span>
	</div>
</div>
