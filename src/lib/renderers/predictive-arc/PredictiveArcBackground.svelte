<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		PREDICTIVE_ARC_DEFAULTS,
		createPredictiveArcRenderer,
		type PredictiveArcOptions
	} from './predictiveArcRenderer.js';
	import '../../styles/background.css';

	// PredictiveArcCanvas.tsx:41-99, the React function PredictiveArcRenderer.
	type Props = Partial<PredictiveArcOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof PredictiveArcOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, PREDICTIVE_ARC_DEFAULTS));
	const options = $derived({ ...PREDICTIVE_ARC_DEFAULTS, ...split.options });
	// PredictiveArcCanvas.tsx:95. React used the raw mode for the class and the data attribute.
	const filter = $derived(`hue-rotate(${options.hue}deg) saturate(${options.saturation})`);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'predictive-arc', `predictive-arc--${options.mode}`, className]}
	data-mode={options.mode}
	{@attach renderLoop(createPredictiveArcRenderer, () => options)}
>
	<canvas style:filter></canvas>
</div>

<style>
	/* community.css:141-144 */
	.threeui-background.predictive-arc--light {
		background: #f3f6f1;
	}
</style>
