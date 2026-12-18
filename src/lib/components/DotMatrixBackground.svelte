<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import {
		DOT_MATRIX_DEFAULTS,
		type DotMatrixBackgroundProps
	} from '../scenes/dot-matrix/options.js';
	import DotMatrixScene from '../scenes/dot-matrix/DotMatrixScene.svelte';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	let { class: className, ...rest }: DotMatrixBackgroundProps = $props();

	const split = $derived(splitProps(rest, DOT_MATRIX_DEFAULTS));
	const options = $derived({ ...DOT_MATRIX_DEFAULTS, ...split.options });
</script>

<!-- DotMatrixBackground.tsx:18 -->
<div {...split.attrs} class={['threeui-background', 'dot-matrix', className]}>
	<ThreeCanvas style="filter: hue-rotate({options.hue}deg)">
		{#snippet children({ paused })}
			<DotMatrixScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
