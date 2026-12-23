<script lang="ts">
	import InstallationPage from '#site/installation/InstallationPage.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<InstallationPage />
