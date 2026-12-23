<!--
	The Usage and Code tabs of a detail page (React ShaderDocumentation.tsx:857-916). React also had a
	Skill.md tab, which the port removes.
-->
<script lang="ts">
	import type { SourceAsset, SourceFile, SourceRole } from '../catalog/sources.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import TabList from '../shell/TabList.svelte';
	import type { Toast } from '../shell/toast.svelte.js';
	import { formatBytes } from './formatBytes.js';
	import { isShown, loadSource } from './loadSource.js';

	type Props = {
		usage: string;
		sources: { files: readonly SourceFile[]; assets: readonly SourceAsset[] };
		toast: Toast;
		onusagecopy: () => void;
	};

	const TABS = [
		{ id: 'usage', label: 'Usage' },
		{ id: 'code', label: 'Code' }
	] as const;
	const ROLE_LABELS: Record<SourceRole, string> = {
		component: 'Component',
		renderer: 'Renderer',
		page: 'HTML page',
		style: 'Styles',
		support: 'Support file'
	};

	let { usage, sources, toast, onusagecopy }: Props = $props();

	const uid = $props.id();
	let tab = $state<(typeof TABS)[number]['id']>('usage');
	// Another entry starts with its own first file. A new list of the same entry keeps the selection.
	const firstPath = $derived(sources.files[0]?.path ?? '');
	let selectedPath = $derived(firstPath);
	const file = $derived(sources.files.find((item) => item.path === selectedPath) ?? sources.files[0]);
	// Only an open Code tab loads a file. {#await} drops the result of an earlier promise.
	const code = $derived(tab === 'code' && file && isShown(file) ? loadSource(file) : undefined);

	async function copySource() {
		if (tab === 'usage') {
			if (await toast.copy(usage, 'Copied')) onusagecopy();
			return;
		}
		let text: string | undefined;
		try {
			text = await code;
		} catch {
			// The panel shows the error of the load.
		}
		if (text === undefined) toast.notify('Code unavailable');
		else await toast.copy(text, 'Copied');
	}
</script>

<div class="code-card card source-card">
	<div class="tabbar">
		<TabList tabs={TABS} selected={tab} label="Source details" baseId={uid} onselect={(id) => (tab = id)} />
		<!-- A file over the limit has no text to copy. -->
		{#if tab === 'usage' || code}
			<button
				class="icon-btn inset-shadow"
				type="button"
				aria-label={tab === 'usage' ? 'Copy usage' : 'Copy file'}
				onclick={copySource}
			>
				<Icon name="copy" />
			</button>
		{/if}
	</div>
	<div role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-{tab}" tabindex="0">
		{#if tab === 'usage'}
			<pre class="code source-code"><HighlightedCode code={usage} language="svelte" /></pre>
		{:else if file}
			<div class="source-filebar">
				<select
					class="source-file-select"
					aria-label="Source file"
					bind:value={() => file.path, (path) => (selectedPath = path)}
				>
					{#each sources.files as item (item.path)}
						<option value={item.path}>{item.path}</option>
					{/each}
				</select>
				<span class="source-file-meta">
					<strong>{ROLE_LABELS[file.role]}</strong>
					<span>{file.language} · {file.lines.toLocaleString()} lines · {file.sha256.slice(0, 10)}</span>
				</span>
			</div>
			{#if code}
				{#await code}
					<p class="code source-code stored-source" role="status">Loading the file…</p>
				{:then text}
					<pre class="code source-code stored-source"><HighlightedCode code={text} language={file.language} /></pre>
				{:catch error}
					<p class="code source-code stored-source" role="alert">
						The file did not load. {error instanceof Error ? error.message : String(error)}
					</p>
				{/await}
			{:else}
				<p class="code source-code stored-source">
					This file is too large to show here: {formatBytes(file.bytes)}.
					{#if file.url}<a href={siteHref(file.url)} target="_blank" rel="noreferrer">Open the raw file</a>{/if}
				</p>
			{/if}
		{/if}
	</div>
</div>
