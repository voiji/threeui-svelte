<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		BELL_FIELD_DEFAULTS,
		createBellFieldRenderer,
		type BellFieldOptions
	} from '../renderers/bell-field/bellFieldRenderer.js';
	import '../styles/background.css';

	type Props = Partial<BellFieldOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof BellFieldOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, BELL_FIELD_DEFAULTS));
	const options = $derived({ ...BELL_FIELD_DEFAULTS, ...split.options });
	// BellFieldBackground.tsx:27, the root style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<!-- renderLoop draws the field on the first canvas. The renderer finds the second canvas, for the embers, in the host. -->
<div
	{...split.attrs}
	class={['threeui-background', 'bell-field', className]}
	style:background="#08100f"
	style:opacity={options.opacity}
	style:filter
	{@attach renderLoop(createBellFieldRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:z-index="0"></canvas>
	<canvas style:z-index="1" style:pointer-events="none"></canvas>
</div>
