<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		LIQUID_FORM_DEFAULTS,
		createLiquidFormRenderer,
		type LiquidFormOptions
	} from '../renderers/liquid-form/liquidFormRenderer.js';
	import '../styles/background.css';

	type Props = Partial<LiquidFormOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof LiquidFormOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, LIQUID_FORM_DEFAULTS));
	const options = $derived<LiquidFormOptions>({ ...LIQUID_FORM_DEFAULTS, ...split.options });
	const tintFilter = $derived(
		options.tintAmount > 0
			? ` sepia(${options.tintAmount}) saturate(${1 + options.tintAmount * 5}) hue-rotate(${options.tintHue - 35}deg)`
			: ''
	);
	const filter = $derived(tintFilter.trim() || undefined);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'liquid-form', className]}
	{@attach renderLoop(createLiquidFormRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:filter></canvas>
</div>
