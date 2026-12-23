<!-- A slider that stops at named options (React CheckpointSliderControl.tsx). -->
<script lang="ts">
	import type { CheckpointControl } from '../catalog/data.js';
	import Slider from './Slider.svelte';

	let {
		control,
		id,
		value,
		onchange
	}: { control: CheckpointControl; id: string; value: string; onchange: (value: string) => void } = $props();

	// An unknown value shows the first option, as in React.
	const index = $derived(
		Math.max(
			0,
			control.options.findIndex((option) => option.value === value)
		)
	);
</script>

<Slider
	{id}
	class="checkpoint-control"
	label={control.label}
	min={0}
	max={control.options.length - 1}
	step={1}
	value={index}
	text={control.options[index].label}
	onchange={(next) => onchange(control.options[next].value)}
/>
