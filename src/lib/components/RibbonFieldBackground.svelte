<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		RIBBON_FIELD_DEFAULTS,
		createRibbonFieldRenderer,
		type RibbonFieldOptions
	} from '../renderers/ribbon-field/ribbonFieldRenderer.js';
	import '../styles/background.css';

	type Props = Partial<RibbonFieldOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof RibbonFieldOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, RIBBON_FIELD_DEFAULTS));
	const options = $derived({ ...RIBBON_FIELD_DEFAULTS, ...split.options });
	// RibbonFieldBackground.tsx:21, the canvas style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'ribbon-field', className]}
	{@attach renderLoop(createRibbonFieldRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:opacity={options.opacity} style:filter></canvas>
</div>
