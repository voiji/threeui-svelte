<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import EmeraldHorizonScene from '../scenes/emerald-horizon/EmeraldHorizonScene.svelte';
	import {
		EMERALD_HORIZON_DEFAULTS,
		type EmeraldHorizonBackgroundProps
	} from '../scenes/emerald-horizon/options.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	let { class: className, ...rest }: EmeraldHorizonBackgroundProps = $props();

	const split = $derived(splitProps(rest, EMERALD_HORIZON_DEFAULTS));
	const options = $derived({ ...EMERALD_HORIZON_DEFAULTS, ...split.options });
</script>

<!-- EmeraldHorizonBackground.tsx:20 -->
<div {...split.attrs} class={['threeui-background', 'emerald-horizon', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<EmeraldHorizonScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
