<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { splitProps } from '../attachments/splitProps.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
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
</script>

<div {...split.attrs} class={['threeui-background', 'orbital-sphere', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<OrbitalSphereScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
