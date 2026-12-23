<script lang="ts">
	import LegacyQuery from '#site/shell/LegacyQuery.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<LegacyQuery pathname="/browse" />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
