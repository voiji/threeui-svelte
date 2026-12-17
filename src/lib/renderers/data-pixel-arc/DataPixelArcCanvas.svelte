<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		DATA_PIXEL_ARC_DEFAULTS,
		createDataPixelArcRenderer,
		type DataPixelArcOptions
	} from './dataPixelArcRenderer.js';
	import '../../styles/background.css';

	// DataPixelArcCanvas.tsx:6-43.
	type Props = Partial<DataPixelArcOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof DataPixelArcOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, DATA_PIXEL_ARC_DEFAULTS));
	const options = $derived({ ...DATA_PIXEL_ARC_DEFAULTS, ...split.options });
	// DataPixelArcCanvas.tsx:40. React used the raw mode for the class and the data attribute.
	const filter = $derived(`hue-rotate(${options.hue}deg) saturate(${options.saturation})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'data-pixel-arc', `data-pixel-arc--${options.mode}`, className]}
	data-mode={options.mode}
	{@attach renderLoop(createDataPixelArcRenderer, () => options)}
>
	<canvas style:filter></canvas>
</div>

<style>
	/* community.css:141-144 */
	.threeui-background.data-pixel-arc--light {
		background: #f3f6f1;
	}
</style>
