<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		ENERGY_ORB_DEFAULTS,
		createEnergyOrbRenderer,
		type EnergyOrbOptions
	} from './energyOrbRenderer.js';
	import '../../styles/background.css';

	type Props = EnergyOrbOptions & Omit<HTMLAttributes<HTMLDivElement>, keyof EnergyOrbOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, ENERGY_ORB_DEFAULTS));
	const options = $derived({ ...ENERGY_ORB_DEFAULTS, ...split.options });
	// EnergyOrb.tsx:249 sets these on the shader canvas.
	const shaderFilter = $derived(`brightness(${options.brightness})`);
	const shaderTransform = $derived(`scale(${options.scale})`);
</script>

<!-- renderLoop hands the first canvas, the star canvas, to the renderer. The renderer finds the shader canvas by its class. -->
<div
	{...split.attrs}
	class={['threeui-background', 'energy-orb', className]}
	style:background="#05030e"
	{@attach renderLoop(createEnergyOrbRenderer, () => options, { renderOnResize: false })}
>
	<canvas class="energy-orb__stars" aria-hidden="true" style:z-index="0" style:pointer-events="none"></canvas>
	<canvas
		class="energy-orb__shader"
		aria-hidden="true"
		style:z-index="1"
		style:opacity={options.opacity}
		style:filter={shaderFilter}
		style:transform={shaderTransform}
		style:pointer-events="none"
	></canvas>
</div>
