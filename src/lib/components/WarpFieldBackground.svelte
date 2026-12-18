<script lang="ts">
	import { WebGLRenderer } from 'three';
	import { splitProps } from '../attachments/splitProps.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import WarpFieldScene from '../scenes/warp-field/WarpFieldScene.svelte';
	import type { WarpFieldBackgroundProps } from '../scenes/warp-field/props.js';
	import { WARP_FIELD_DEFAULTS } from '../scenes/warp-field/warpFieldRenderer.js';
	import '../styles/background.css';

	let { class: className, ...rest }: WarpFieldBackgroundProps = $props();

	const split = $derived(splitProps(rest, WARP_FIELD_DEFAULTS));
	const options = $derived({ ...WARP_FIELD_DEFAULTS, ...split.options });
	// React WarpFieldBackground.tsx line 8 put this filter on the <canvas>.
	const canvasStyle = $derived(
		`filter: hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);

	// React warpFieldRenderer.ts line 449 created its renderer with these options.
	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
</script>

<div {...split.attrs} class={['threeui-background', 'warp-field', className]}>
	<ThreeCanvas {createRenderer} style={canvasStyle}>
		{#snippet children({ paused })}
			<WarpFieldScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
