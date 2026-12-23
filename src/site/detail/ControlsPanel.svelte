<!-- The props of the live preview and the renderer facts (React ShaderDocumentation.tsx:682-855). -->
<script lang="ts">
	import type { ReadyShader, ShaderControl } from '../catalog/data.js';
	import type { PreviewSettings, SettingValue } from '../catalog/pageState.js';
	import Icon from '../shell/Icon.svelte';
	import Control from './Control.svelte';
	import { formatBytes } from './formatBytes.js';

	type Props = {
		shader: ReadyShader;
		controls: readonly ShaderControl[];
		/** Makes the ids of the inputs unique in the page, and new for each variant. */
		idPrefix: string;
		settings: PreviewSettings;
		bundleSize: { codeBytes: number; assetBytes: number };
		onchange: (key: string, value: SettingValue) => void;
		onreset: () => void;
	};
	let { shader, controls, idPrefix, settings, bundleSize, onchange, onreset }: Props = $props();

	const facts = $derived([
		// The text after the dash is a note about the passes.
		{ label: 'Passes', value: shader.passes.split(' — ')[0] },
		{ label: 'Runtime', value: shader.runtime },
		{ label: 'Assets', value: assetsFact(shader.assetCount, bundleSize) }
	]);

	function assetsFact(count: number, { codeBytes, assetBytes }: Props['bundleSize']): string {
		const assetSize = assetBytes ? ` (${formatBytes(assetBytes)})` : '';
		return `${count} ${count === 1 ? 'image' : 'images'}${assetSize} · code (${formatBytes(codeBytes)})`;
	}
</script>

<div class="panel card">
	<div class="panel-head">
		<h2>{controls.length ? 'Props' : 'Renderer'}</h2>
		{#if controls.length}
			<button type="button" class="icon-btn inset-shadow" aria-label="Reset {shader.label} props" onclick={onreset}>
				<Icon name="restart" />
			</button>
		{:else}
			<span class="panel-ready"><span class="status-dot"></span>READY</span>
		{/if}
	</div>
	{#if controls.length}
		<div class="controls shader-controls">
			<!-- The prefix in the key gives each variant new inputs, because its ranges can differ. -->
			{#each controls as control (`${idPrefix}-${control.key}`)}
				<Control
					{control}
					id="{idPrefix}-{control.key}"
					value={settings[control.key] ?? control.default}
					onchange={(value) => onchange(control.key, value)}
				/>
			{/each}
		</div>
	{/if}
	<div class="controls renderer-facts" role="group" aria-label="Renderer facts">
		{#each facts as fact (fact.label)}
			<div class="control inset-shadow">
				<span>{fact.label}</span><strong title={fact.value}>{fact.value}</strong>
			</div>
		{/each}
	</div>
</div>
