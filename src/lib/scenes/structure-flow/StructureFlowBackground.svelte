<script lang="ts">
	import { splitProps } from '../../attachments/splitProps.js';
	import ThreeCanvas from '../ThreeCanvas.svelte';
	import { structureFlowMask } from './model.js';
	import StructureFlowScene from './StructureFlowScene.svelte';
	import {
		STRUCTURE_FLOW_DEFAULTS,
		type StructureFlowBackgroundProps
	} from './options.js';
	import '../../styles/background.css';

	let { class: className, style, ...rest }: StructureFlowBackgroundProps = $props();

	const split = $derived(splitProps(rest, STRUCTURE_FLOW_DEFAULTS));
	const options = $derived({ ...STRUCTURE_FLOW_DEFAULTS, ...split.options });

	// StructureFlowBackground.tsx:17-18. One style string. A user style comes first, so that the
	// opacity and the mask of the component win.
	const mask = $derived(structureFlowMask(options.maskStart, options.maskSolid));
	const rootStyle = $derived(
		[style, `opacity: 0.8; -webkit-mask-image: ${mask}; mask-image: ${mask}`].filter(Boolean).join('; ')
	);
</script>

<!-- StructureFlowBackground.tsx:19 -->
<div {...split.attrs} class={['threeui-background', 'structure-flow', className]} style={rootStyle}>
	<ThreeCanvas>
		{#snippet children({ paused })}
			<StructureFlowScene {options} {paused} />
		{/snippet}
	</ThreeCanvas>
</div>
