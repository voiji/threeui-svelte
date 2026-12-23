<!-- One prop of the live preview (React ShaderDocumentation.tsx:698-842). A control without a kind is a slider. -->
<script lang="ts">
	import type { ShaderControl } from '../catalog/data.js';
	import type { SettingValue } from '../catalog/pageState.js';
	import CheckpointControl from './CheckpointControl.svelte';
	import Slider from './Slider.svelte';

	let {
		control,
		id,
		value,
		onchange
	}: { control: ShaderControl; id: string; value: SettingValue; onchange: (value: SettingValue) => void } = $props();

	const text = $derived(String(value));
	const number = $derived(Number(value));

	const setText = (event: Event & { currentTarget: HTMLInputElement }) => onchange(event.currentTarget.value);
</script>

{#if control.kind === 'checkpoint'}
	<CheckpointControl {control} {id} value={text} {onchange} />
{:else if control.kind === 'color'}
	<div class="control color-control inset-shadow">
		<label for={id}>{control.label}</label>
		<div class="color-control-value">
			<!-- A color input takes only a full hex value. While the user types one, it shows the default. -->
			<input
				{id}
				class="color-swatch-input"
				type="color"
				value={/^#[\da-f]{6}$/i.test(text) ? text : control.default}
				oninput={setText}
			/>
			<input
				class="color-hex-input"
				type="text"
				value={text}
				maxlength={7}
				aria-label="{control.label} hex value"
				autocomplete="off"
				spellcheck={false}
				oninput={setText}
			/>
		</div>
	</div>
{:else if control.kind === 'choice'}
	<div class="control choice-control inset-shadow">
		<span class="choice-label">{control.label}</span>
		<div class="choice-options" role="group" aria-label={control.label}>
			{#each control.options as option (option.value)}
				{@const selected = option.value === text}
				<button
					type="button"
					class={['choice-option', selected && 'active']}
					aria-pressed={selected}
					onclick={() => onchange(option.value)}>{option.label}</button
				>
			{/each}
		</div>
	</div>
{:else if control.kind === 'text'}
	<div class="control text-control inset-shadow">
		<label for={id}>{control.label}</label>
		<input
			{id}
			type="text"
			value={text}
			maxlength={control.maxLength}
			placeholder={control.placeholder}
			autocomplete="off"
			spellcheck={false}
			oninput={setText}
		/>
	</div>
{:else}
	<Slider
		{id}
		label={control.label}
		min={control.min}
		max={control.max}
		step={control.step}
		value={number}
		text={number.toFixed(control.digits)}
		{onchange}
	/>
{/if}
