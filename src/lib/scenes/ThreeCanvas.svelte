<script module lang="ts">
	import { WebGLRenderer } from 'three';

	// The renderer of the React scenes: a transparent canvas with antialiasing.
	function createDefaultRenderer(canvas: HTMLCanvasElement) {
		return new WebGLRenderer({ canvas, alpha: true, antialias: true });
	}
</script>

<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import { LinearSRGBColorSpace, NoToneMapping, type ColorSpace, type ToneMapping } from 'three';
	import { observeVisibility } from '../attachments/observeVisibility.js';
	import ViewportFloor from './ViewportFloor.svelte';

	type Props = {
		/** The canvas color space. The default gives the look of an r128 scene. */
		colorSpace?: ColorSpace;
		toneMapping?: ToneMapping;
		/** The React scenes use `Math.min(devicePixelRatio, 2)`. */
		dpr?: number | [number, number];
		createRenderer?: (canvas: HTMLCanvasElement) => WebGLRenderer;
		/** For the host <div>. */
		class?: ClassValue;
		/** For the host <div>, for example the CSS filter that React put on its canvas. */
		style?: string;
		/** The scene. `paused` is true while the host is off screen or the document is hidden. */
		children: Snippet<[{ paused: boolean }]>;
	};

	let {
		colorSpace = LinearSRGBColorSpace,
		toneMapping = NoToneMapping,
		dpr = [1, 2],
		createRenderer = createDefaultRenderer,
		class: className,
		style,
		children
	}: Props = $props();

	// The canvas mounts only in the browser, after mount, so prerender never runs WebGL code.
	let mounted = $state(false);
	let visible = $state(true);

	function track(host: HTMLElement) {
		mounted = true;
		return observeVisibility(host, (next) => (visible = next));
	}
</script>

<div class={['three-canvas', className]} {style} {@attach track}>
	{#if mounted}
		<Canvas {createRenderer} {toneMapping} {colorSpace} {dpr}>
			<ViewportFloor />
			{@render children({ paused: !visible })}
		</Canvas>
	{/if}
</div>

<style>
	.three-canvas {
		position: absolute;
		inset: 0;
	}
</style>
