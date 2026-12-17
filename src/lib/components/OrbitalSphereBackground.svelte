<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { HTMLAttributes } from 'svelte/elements';
	import { LinearSRGBColorSpace, NoToneMapping, WebGLRenderer } from 'three';
	import { observeVisibility } from '../attachments/observeVisibility.js';
	import { splitProps } from '../attachments/splitProps.js';
	import OrbitalSphereScene from '../scenes/orbital-sphere/OrbitalSphereScene.svelte';
	import {
		ORBITAL_SPHERE_DEFAULTS,
		type OrbitalSphereOptions
	} from '../scenes/orbital-sphere/options.js';
	import '../styles/background.css';

	type Props = Partial<OrbitalSphereOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof OrbitalSphereOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, ORBITAL_SPHERE_DEFAULTS));
	const options = $derived({ ...ORBITAL_SPHERE_DEFAULTS, ...split.options });

	// The canvas mounts only in the browser, so prerender never runs WebGL code.
	let mounted = $state(false);
	let visible = $state(true);

	function track(host: HTMLElement) {
		mounted = true;
		return observeVisibility(host, (next) => (visible = next));
	}

	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, alpha: true, antialias: true });
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'orbital-sphere', className]}
	{@attach track}
>
	{#if mounted}
		<div class="orbital-sphere__canvas" style:filter="hue-rotate({options.hue}deg)">
			<Canvas
				{createRenderer}
				toneMapping={NoToneMapping}
				colorSpace={LinearSRGBColorSpace}
				dpr={[1, 2]}
			>
				<OrbitalSphereScene {options} paused={!visible} />
			</Canvas>
		</div>
	{/if}
</div>

<style>
	.orbital-sphere__canvas {
		position: absolute;
		inset: 0;
	}
</style>
