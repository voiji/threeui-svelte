<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		CONDENSATION_DEFAULTS,
		createCondensationRenderer,
		type CondensationOptions
	} from '../renderers/condensation/condensationRenderer.js';
	import '../styles/background.css';

	type Props = Partial<CondensationOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof CondensationOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, CONDENSATION_DEFAULTS));
	const options = $derived({ ...CONDENSATION_DEFAULTS, ...split.options });
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'condensation', className]}
	style:opacity={options.opacity}
	{@attach renderLoop(createCondensationRenderer, () => options)}
>
	<canvas></canvas>
</div>

<style>
	.condensation {
		background: transparent;
	}
</style>
