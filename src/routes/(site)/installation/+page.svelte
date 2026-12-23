<script lang="ts">
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
