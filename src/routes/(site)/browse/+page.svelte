<script lang="ts">
	import { browseFilterOf } from '#site/browse/browseResults.js';
	import BrowsePage from '#site/browse/BrowsePage.svelte';
	import LegacyQuery from '#site/shell/LegacyQuery.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<LegacyQuery pathname="/browse" />
<BrowsePage filter={browseFilterOf(data.route)} />
