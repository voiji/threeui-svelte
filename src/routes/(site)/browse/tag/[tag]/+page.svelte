<script lang="ts">
	import { browseFilterOf } from '#site/browse/browseResults.js';
	import BrowsePage from '#site/browse/BrowsePage.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<BrowsePage filter={browseFilterOf(data.route)} />
