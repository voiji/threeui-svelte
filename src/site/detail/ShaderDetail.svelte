<!-- The detail page of one entry (React ShaderDocumentation.tsx), without the parts about Pro and Skill.md. -->
<script lang="ts">
	import type { ReadyShader } from '../catalog/data.js';
	import {
		controlsOf,
		defaultSettings,
		previewProps,
		settingsKey,
		type PreviewSettings,
		type SettingValue
	} from '../catalog/pageState.js';
	import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
	import { entrySources } from '../catalog/sources.js';
	import { STATIC_PAGES } from '../catalog/staticPages.js';
	import InstallationSteps from '../installation/InstallationSteps.svelte';
	import { shaderRoutePath } from '../routes.js';
	import { recordShaderCopy, recordShaderView, type ShaderMetrics } from '../shaderMetrics.js';
	import { siteHref } from '../shell/siteUrl.js';
	import { Toast } from '../shell/toast.svelte.js';
	import ToastMessage from '../shell/ToastMessage.svelte';
	import CodeCard from './CodeCard.svelte';
	import ControlsPanel from './ControlsPanel.svelte';
	import DetailHeader from './DetailHeader.svelte';
	import ExportControl from './ExportControl.svelte';
	import ShaderPreview from './ShaderPreview.svelte';
	import Toc from './Toc.svelte';
	import { usageText } from './usage.js';
	import VariantPicker from './VariantPicker.svelte';

	const TOC_ITEMS = [
		{ id: 'usage', label: 'Usage' },
		{ id: 'contract', label: 'Renderer contract' },
		{ id: 'installation', label: 'Installation' },
		{ id: 'integrity', label: 'Source integrity' }
	];

	let { shader, variantId }: { shader: ReadyShader; variantId?: string } = $props();

	const toast = new Toast();

	// A route without a variant shows the first variant, as React did.
	const variant = $derived(shader.variants?.find((item) => item.id === variantId) ?? shader.variants?.[0]);
	const controls = $derived(controlsOf(shader, variant));
	const pageKey = $derived(settingsKey(shader, variant));

	// The changed settings of each variant, so a visitor who comes back to a variant finds them again.
	let changed = $state<Record<string, PreviewSettings>>({});
	const settings = $derived(changed[pageKey] ?? defaultSettings(controls));
	const usage = $derived(usageText(shader, variant, settings));

	const sources = $derived(entrySources(shader.id));
	const bundleSize = $derived({ codeBytes: totalBytes(sources.files), assetBytes: totalBytes(sources.assets) });

	const index = $derived(VISIBLE_READY_SHADERS.findIndex((item) => item.id === shader.id));
	const previous = $derived(VISIBLE_READY_SHADERS[index - 1]);
	const next = $derived(VISIBLE_READY_SHADERS[index + 1]);

	// The server renders 0, and the browser then reads localStorage.
	let metrics = $state<ShaderMetrics>({ views: 0, copies: 0 });
	// The derived id keeps a change of variant from recording a second view.
	const shaderId = $derived(shader.id);
	$effect(() => {
		metrics = recordShaderView(shaderId);
	});

	function totalBytes(files: readonly { bytes: number }[]): number {
		return files.reduce((total, file) => total + file.bytes, 0);
	}

	function changeSetting(key: string, value: SettingValue) {
		changed[pageKey] = { ...settings, [key]: value };
	}

	function recordCopy() {
		metrics = recordShaderCopy(shader.id);
	}
</script>

<div class="pane-inner">
	<main class="doc" id="doc">
		<DetailHeader {shader} {metrics}>
			{#snippet actions()}
				<ExportControl {shader} {variant} {usage} {sources} {toast} onpromptcopy={recordCopy} />
			{/snippet}
		</DetailHeader>

		<section class="demo inset-shadow" id="usage" aria-label="Usage">
			<ShaderPreview {shader} {variant} props={previewProps(shader, variant, settings)} customized={pageKey in changed} />
			{#if variant && shader.variants && shader.variants.length > 1}
				<VariantPicker {shader} {variant} />
			{/if}
			<ControlsPanel
				{shader}
				{controls}
				idPrefix={pageKey.replace(':', '-')}
				{settings}
				{bundleSize}
				onchange={changeSetting}
				onreset={() => delete changed[pageKey]}
			/>
			<CodeCard {usage} {sources} {toast} onusagecopy={recordCopy} />
		</section>

		<h2 id="contract">Renderer contract</h2>
		<div class="table-wrap card">
			<table>
				<thead><tr><th>Field</th><th>Type</th><th class="col-default">Value</th></tr></thead>
				<tbody>
					{#each shader.contract as row (row.name)}
						<tr>
							<td><span class="mono-chip">{row.name}</span></td>
							<td><span class="mono-chip">{row.type}</span></td>
							<td class="col-default">{row.value}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<h2 id="installation">Installation</h2>
		<InstallationSteps importName={shader.importName} staticPage={STATIC_PAGES[shader.id]} {toast} />

		<h2 id="integrity">Source integrity</h2>
		<div class="integrity card">
			<span class="integrity-icon"><span class="status-dot"></span></span>
			<div>
				<strong>Each source file has a SHA-256 hash</strong>
				<p>
					The Code tab lists the text files that this component uses, with the start of each hash. A test of the project
					fails if a file changes and its hash in the list does not.
				</p>
			</div>
		</div>

		<nav class="pager" aria-label="Component pagination">
			{#if previous}
				<a class="card" href={siteHref(shaderRoutePath(previous))}>
					<span class="k">Previous</span><span class="v">{previous.label}</span>
				</a>
			{:else}
				<span></span>
			{/if}
			{#if next}
				<a class="card next" href={siteHref(shaderRoutePath(next))}>
					<span class="k">Next</span><span class="v">{next.label}</span>
				</a>
			{/if}
		</nav>
	</main>

	<aside class="rail"><Toc items={TOC_ITEMS} /></aside>
</div>
<ToastMessage {toast} />
