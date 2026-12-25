<!-- The search dialog. The (site) layout mounts it only while shell.searchOpen is true, so each open starts fresh. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import {
		CATALOG_RESULTS,
		catalogResultId,
		catalogResultLabel,
		catalogResultMatchesQuery,
		catalogResultMedia,
		type CatalogResult
	} from '../catalog/catalogResults.js';
	import { shaderRoutePath } from '../routes.js';
		import HoverPreview, { previewAllowed } from './HoverPreview.svelte';
	import Icon from './Icon.svelte';
	import { getShell } from './shell.svelte.js';
	import { mediaHref, siteHref } from './siteUrl.js';

	type Tooltip = { result: CatalogResult; left: number; top: number; side: 'top' | 'bottom' };

	const TOOLTIP_WIDTH = 280;
	const TOOLTIP_HEIGHT = 96;
	const TOOLTIP_GAP = 10;
	const TOOLTIP_DISMISS_DELAY = 180;
	const MAX_TOOLTIP_TAGS = 5;

	const shell = getShell();
	// A writable derived: the reader types into it, and a new shell query replaces it.
	let query = $derived(shell.searchQuery);
	let activePreview = $state<string | null>(null);
	let tooltip = $state<Tooltip | null>(null);
	let dismissTimer: ReturnType<typeof setTimeout> | undefined;

	const results = $derived(CATALOG_RESULTS.filter((result) => catalogResultMatchesQuery(result, query)));
	const tooltipResultId = $derived(tooltip ? catalogResultId(tooltip.result) : undefined);

	const tooltipId = (id: string) => `search-result-tooltip-${id}`;

	function cancelDismiss() {
		if (dismissTimer === undefined) return;
		clearTimeout(dismissTimer);
		dismissTimer = undefined;
	}

	function clearHover() {
		cancelDismiss();
		activePreview = null;
		tooltip = null;
	}

	function scheduleDismiss(id: string) {
		cancelDismiss();
		dismissTimer = setTimeout(() => {
			dismissTimer = undefined;
			if (activePreview === id) activePreview = null;
			if (tooltipResultId === id) tooltip = null;
		}, TOOLTIP_DISMISS_DELAY);
	}

	function showResult(result: CatalogResult, trigger: HTMLButtonElement) {
		cancelDismiss();
		if (previewAllowed()) activePreview = catalogResultId(result);
		const dialog = trigger.closest('.dialog');
		if (!dialog) return;
		const triggerRect = trigger.getBoundingClientRect();
		const dialogRect = dialog.getBoundingClientRect();
		const side = triggerRect.top - dialogRect.top >= TOOLTIP_HEIGHT + TOOLTIP_GAP ? 'top' : 'bottom';
		const halfWidth = Math.min(TOOLTIP_WIDTH, dialogRect.width - 24) / 2;
		const centeredLeft = triggerRect.left + triggerRect.width / 2 - dialogRect.left;
		const left = Math.min(dialogRect.width - halfWidth - 12, Math.max(halfWidth + 12, centeredLeft));
		const top =
			side === 'top' ? triggerRect.top - dialogRect.top - TOOLTIP_GAP : triggerRect.bottom - dialogRect.top + TOOLTIP_GAP;
		tooltip = { result, left, top, side };
	}

	function select({ shader, variant }: CatalogResult) {
		shell.closeSearch();
		// The layout closes the sidebar after each navigation.
		goto(siteHref(shaderRoutePath(shader, variant?.id)));
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') shell.closeSearch();
		if (event.key === 'Enter' && results[0]) select(results[0]);
	}

	function focusOnNextFrame(node: HTMLInputElement) {
		const frame = requestAnimationFrame(() => node.focus());
		return () => cancelAnimationFrame(frame);
	}

	onDestroy(cancelDismiss);
</script>

<button class="scrim open" aria-label="Close search" onclick={() => shell.closeSearch()}></button>
<div class="dialog card open" role="dialog" aria-modal="true" aria-label="Search verified shaders">
	<div class="field">
		<Icon name="search" width={18} height={18} style="opacity: 0.6" />
		<input
			bind:value={query}
			{onkeydown}
			placeholder="Search shaders..."
			autocomplete="off"
			spellcheck={false}
			{@attach focusOnNextFrame}
		/>
		<kbd>ESC</kbd>
	</div>
	<div class="results" onscroll={clearHover}>
		{#each results as result (catalogResultId(result))}
			{@const { shader, variant } = result}
			{@const resultId = catalogResultId(result)}
			{@const media = catalogResultMedia(result)}
			<button
				aria-label="{catalogResultLabel(result)}: {variant?.description ??
					shader.description} {shader.category}, {shader.runtime}. Tags: {shader.tags.join(', ')}"
				aria-describedby={tooltipResultId === resultId ? tooltipId(resultId) : undefined}
				onmouseenter={(event) => showResult(result, event.currentTarget)}
				onmouseleave={() => scheduleDismiss(resultId)}
				onfocus={(event) => showResult(result, event.currentTarget)}
				onblur={() => scheduleDismiss(resultId)}
				onclick={() => select(result)}
			>
				<span class="search-result-thumbnail" aria-hidden="true">
					<img src={mediaHref(media.thumbnail)} alt="" width="320" height="180" decoding="async" />
					{#if activePreview === resultId}
						<HoverPreview class="search-result-preview-video" src={mediaHref(media.preview)} poster={mediaHref(media.thumbnail)} />
					{/if}
				</span>
			</button>
		{:else}
			<div class="empty">No verified shader found.</div>
		{/each}
	</div>
	{#if tooltip && tooltipResultId}
		<div
			id={tooltipId(tooltipResultId)}
			class="search-result-tooltip"
			data-side={tooltip.side}
			role="tooltip"
			style:left="{tooltip.left}px"
			style:top="{tooltip.top}px"
			onmouseenter={cancelDismiss}
			onmouseleave={() => scheduleDismiss(tooltipResultId)}
		>
			<div class="search-result-tooltip-title">
				<strong>{catalogResultLabel(tooltip.result)}</strong>
			</div>
			<div class="search-result-tooltip-tags" aria-label="Tags">
				{#each tooltip.result.shader.tags.slice(0, MAX_TOOLTIP_TAGS) as tag (tag)}
					<span>{tag}</span>
				{/each}
			</div>
		</div>
	{/if}
</div>
