<script lang="ts">
	import ShaderDetail from '#site/detail/ShaderDetail.svelte';
	import LegacyRedirect from '#site/shell/LegacyRedirect.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
{#if data.kind === 'legacy'}
	<LegacyRedirect canonicalPath={data.route.canonicalPath} />
{/if}
<!-- Both kinds of this file, detail and legacy, resolve to a shader route. -->
{#if data.route.page === 'shader'}
	<!-- Another entry starts with its own settings, tab and menu. A change of variant keeps them. -->
	{#key data.route.shader.id}
		<ShaderDetail shader={data.route.shader} variantId={data.route.variantId} />
	{/key}
{/if}
