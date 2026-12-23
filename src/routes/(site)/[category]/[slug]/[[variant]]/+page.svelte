<script lang="ts">
	import LegacyRedirect from '#site/shell/LegacyRedirect.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
{#if data.kind === 'legacy'}
	<LegacyRedirect canonicalPath={data.route.canonicalPath} />
{/if}
<h1 data-route-kind={data.kind}>{data.kind}</h1>
