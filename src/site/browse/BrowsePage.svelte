<!-- The browse, category and tag pages (React BrowsePage.tsx). The query and the sort stay in component state. -->
<script lang="ts">
	import { browseRouteContent, browseRouteFaqs, type BrowseRouteFilter } from '../browseTaxonomy.js';
	import { catalogResultId, catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import { browseCategoryRoutePath, browseTagRoutePath, shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import HoverPreview, { previewAllowed } from '../shell/HoverPreview.svelte';
	import Icon from '../shell/Icon.svelte';
	import { mediaHref, siteHref } from '../shell/siteUrl.js';
	import {
		BROWSE_CATEGORY_CHIPS,
		BROWSE_SORT_MODES,
		browseResults,
		routeResultCount,
		type BrowseSortMode
	} from './browseResults.js';

	const MAX_VISIBLE_TAGS = 3;

	let { filter }: { filter: BrowseRouteFilter } = $props();

	let query = $state('');
	let sortMode = $state<BrowseSortMode>('popular');
	let activePreview = $state<string | null>(null);

	const results = $derived(browseResults(filter, query, sortMode));
	const resultCount = $derived(routeResultCount(filter));
	const content = $derived(browseRouteContent(filter, resultCount));
	// The same call as the FAQPage of seo.ts, so the visible questions match the structured data.
	const faqs = $derived(browseRouteFaqs(filter));
	const browseHref = siteHref(STATIC_ROUTE_PATHS.browse);

	function beginPreview(id: string) {
		if (previewAllowed()) activePreview = id;
	}

	function endPreview() {
		activePreview = null;
	}

	/** A press on one card blurs another. That blur must not end the preview of the pressed card. */
	function endPreviewOf(id: string) {
		if (activePreview === id) activePreview = null;
	}
</script>

<main class={['browse-page', faqs.length > 0 && 'browse-page--with-faq']} aria-labelledby="browse-title">
	<header class="browse-header">
		<div class="browse-heading-row">
			<div>
				<h1 id="browse-title">{content.heading}</h1>
				<p class="lede">{content.description}</p>
				{#if filter.browseTag}
					<a class="browse-active-filter" href={browseHref}>Tagged {filter.browseTag} <span aria-hidden="true">×</span></a>
				{/if}
			</div>
		</div>
		<div class="browse-controls-row">
			<div class="browse-category-filters" role="group" aria-label="Filter components by category">
				{#each BROWSE_CATEGORY_CHIPS as category (category)}
					{@const isActive = filter.browseCategory === category}
					<a
						aria-current={isActive ? 'page' : undefined}
						href={isActive ? browseHref : siteHref(browseCategoryRoutePath(category))}
						title={isActive ? 'Show all categories' : `Filter by ${category}`}
						onclick={endPreview}>{category}</a
					>
				{/each}
			</div>
			<div class="browse-search-controls">
				<label class="browse-filter">
					<Icon name="search" />
					<input
						type="search"
						bind:value={query}
						placeholder="Search {resultCount} components"
						aria-label="Search {resultCount} components"
						autocomplete="off"
						spellcheck={false}
						oninput={endPreview}
					/>
				</label>
				<div class="browse-sort-toggle" role="group" aria-label="Sort components">
					{#each BROWSE_SORT_MODES as mode (mode.id)}
						<button
							type="button"
							aria-pressed={sortMode === mode.id}
							onclick={() => {
								sortMode = mode.id;
								endPreview();
							}}>{mode.label}</button
						>
					{/each}
				</div>
			</div>
		</div>
	</header>

	{#if results.length > 0}
		<div class="browse-grid">
			{#each results as result, index (catalogResultId(result))}
				{@const { shader, variant } = result}
				{@const resultId = catalogResultId(result)}
				{@const label = catalogResultLabel(result)}
				{@const media = catalogResultMedia(result)}
				{@const tags = shader.tags.slice(0, MAX_VISIBLE_TAGS)}
				<article class="browse-item" style:--browse-index={index}>
					<a
						class="browse-item-link"
						href={siteHref(shaderRoutePath(shader, variant?.id))}
						aria-label="{label}. {tags.join(', ')}. Community component."
						onpointerenter={() => beginPreview(resultId)}
						onpointerleave={() => endPreviewOf(resultId)}
						onfocus={() => beginPreview(resultId)}
						onblur={() => endPreviewOf(resultId)}
					>
						<span class="browse-media" aria-hidden="true">
							<img
								src={mediaHref(media.thumbnail)}
								alt=""
								width="640"
								height="360"
								loading={index < 6 ? 'eager' : 'lazy'}
								decoding="async"
							/>
							{#if activePreview === resultId}
								<HoverPreview src={mediaHref(media.preview)} poster={mediaHref(media.thumbnail)} />
							{/if}
						</span>
						<span class="browse-details">
							<span class="browse-title-row">
								<strong>{label}</strong>
							</span>
						</span>
					</a>
					<nav class="browse-tags" aria-label="{label} tags">
						{#each tags as tag (tag)}
							<a href={siteHref(browseTagRoutePath(tag))} onclick={endPreview}>{tag}</a>
						{/each}
					</nav>
				</article>
			{/each}
		</div>
	{:else}
		<div class="browse-empty" role="status">
			<strong>{query ? `No components match “${query}”.` : 'No components match this category.'}</strong>
			<span>Try another title, tag, category, or technology.</span>
		</div>
	{/if}

	{#if faqs.length > 0}
		<section class="browse-faq" aria-labelledby="browse-faq-title">
			<div class="browse-faq__intro">
				<span>FAQ</span>
				<h2 id="browse-faq-title">Frequently asked questions about {content.heading}</h2>
			</div>
			<div class="browse-faq__items">
				{#each faqs as faq (faq.question)}
					<details>
						<summary
							>{faq.question}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary
						>
						<p>{faq.answer}</p>
					</details>
				{/each}
			</div>
		</section>
	{/if}
</main>
