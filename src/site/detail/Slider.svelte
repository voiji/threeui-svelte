<!--
	The slider of a range or a checkpoint control. The range input is invisible and takes no pointer
	(site.css). It gives the keyboard and the screen reader support. The control sets the value from
	the pointer position. If both took the pointer, each move would report two different values.
-->
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	// Half of the space that .slider-fill leaves free: 6px on each side.
	const TRACK_INSET = 6;

	type Props = {
		id: string;
		label: string;
		min: number;
		max: number;
		step: number;
		value: number;
		/** The value as text, which the control shows and a screen reader reads. */
		text: string;
		class?: ClassValue;
		onchange: (value: number) => void;
	};
	let { id, label, min, max, step, value, text, class: className, onchange }: Props = $props();

	let input: HTMLInputElement;
	const progress = $derived(max > min ? (value - min) / (max - min) : 0);

	function setFromPointer(event: PointerEvent & { currentTarget: HTMLElement }) {
		const bounds = event.currentTarget.getBoundingClientRect();
		const width = Math.max(1, bounds.width - 2 * TRACK_INSET);
		const position = Math.min(1, Math.max(0, (event.clientX - bounds.left - TRACK_INSET) / width));
		// The steps count from min, as in the range input. The rounding removes float noise such as 0.30000000000000004.
		const steps = Math.min(Math.round((position * (max - min)) / step), Math.floor((max - min) / step + 1e-6));
		const next = Number((min + steps * step).toFixed(6));
		if (next !== value) onchange(next);
	}
</script>

<div
	class={['control', 'slider-control', 'inset-shadow', className]}
	style:--slider-progress={progress}
	role="presentation"
	onpointerdown={(event) => {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		setFromPointer(event);
	}}
	onmousedown={(event) => {
		// The default action would take the focus from the input again, and select text.
		event.preventDefault();
		// Script focus would show the focus ring, so focusVisible: false keeps the ring hidden for a mouse press.
		input.focus({ focusVisible: false });
	}}
	onpointermove={(event) => {
		if (event.currentTarget.hasPointerCapture(event.pointerId)) setFromPointer(event);
	}}
>
	<span class="slider-fill card" aria-hidden="true"><span class="slider-knob"></span></span>
	<label for={id}>{label}</label>
	<span class="slider-value" aria-hidden="true">{text}</span>
	<input
		bind:this={input}
		{id}
		type="range"
		{min}
		{max}
		{step}
		{value}
		aria-valuetext={text}
		oninput={(event) => onchange(Number(event.currentTarget.value))}
	/>
</div>
