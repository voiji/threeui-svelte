<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		STREAM_CONVERGENCE_DEFAULTS,
		createStreamConvergenceRenderer,
		type StreamConvergenceOptions
	} from '../renderers/stream-convergence/streamConvergenceRenderer.js';
	import '../styles/background.css';

	type Props = Partial<StreamConvergenceOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof StreamConvergenceOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, STREAM_CONVERGENCE_DEFAULTS));
	const options = $derived({ ...STREAM_CONVERGENCE_DEFAULTS, ...split.options });
	// StreamConvergenceBackground.tsx:21, the canvas style.
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
	const transform = $derived(`scale(${options.scale})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'stream-convergence', className]}
	{@attach renderLoop(createStreamConvergenceRenderer, () => options, { renderOnResize: false })}
>
	<canvas style:opacity={options.opacity} style:filter style:transform></canvas>
</div>
