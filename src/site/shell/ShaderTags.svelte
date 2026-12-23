<!-- The tags of one entry (React ShaderTags.tsx). The first 5 show, and a button shows the others. -->
<script lang="ts">
	import { browseTagRoutePath } from '../routes.js';
	import Icon from './Icon.svelte';
	import { getShell } from './shell.svelte.js';
	import { siteHref } from './siteUrl.js';

	const COLLAPSED_TAG_COUNT = 5;

	let { tags }: { tags: readonly string[] } = $props();

	const shell = getShell();
	let expanded = $state(false);
	const visibleTags = $derived(expanded ? tags : tags.slice(0, COLLAPSED_TAG_COUNT));
	const hiddenTagCount = $derived(tags.length - COLLAPSED_TAG_COUNT);

	// A plain click opens search, as in React. The href keeps the tag page for the crawler and for a new tab.
	function searchTag(event: MouseEvent, tag: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		shell.openSearch(tag);
	}
</script>

{#each visibleTags as tag (tag)}
	<a
		class="tag search-tag tag-link"
		aria-label="Browse components tagged {tag}"
		href={siteHref(browseTagRoutePath(tag))}
		onclick={(event) => searchTag(event, tag)}>{tag}</a
	>
{/each}
{#if hiddenTagCount > 0}
	<button
		type="button"
		class="tag tag-toggle"
		aria-expanded={expanded}
		aria-label={expanded ? `Hide ${hiddenTagCount} additional tags` : `Show ${hiddenTagCount} additional tags`}
		onclick={() => (expanded = !expanded)}
	>
		<Icon name="ellipsis" />
	</button>
{/if}
