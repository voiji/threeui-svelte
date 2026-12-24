<script lang="ts">
	import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
	import type { AppRoute } from '../routes.js';
	import { buildRouteSeo, SITE_NAME } from '../seo.js';
	import { jsonLdScript } from './jsonLd.js';
	import { SITE_ROOT } from './siteUrl.js';

	let { route }: { route: AppRoute } = $props();

	// The tags of React applyRouteSeo (react-reference:src/seo.js:262-298), written into the prerendered head.
	const seo = $derived(buildRouteSeo(route, SITE_ROOT, VISIBLE_READY_SHADERS));
	const jsonLd = $derived(jsonLdScript(seo.structuredData));
</script>

<svelte:head>
	<title>{seo.title}</title>
	<meta name="description" content={seo.description} />
	<meta name="robots" content={seo.robots} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={seo.title} />
	<meta property="og:description" content={seo.description} />
	<meta property="og:url" content={seo.canonical} />
	<meta property="og:image" content={seo.image} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={seo.title} />
	<meta name="twitter:description" content={seo.description} />
	<meta name="twitter:image" content={seo.image} />
	<link rel="canonical" href={seo.canonical} />
	{#if jsonLd}
		<!-- jsonLdScript escapes every "<" of the data, so this HTML holds exactly one element. -->
		{@html jsonLd}
	{/if}
</svelte:head>
