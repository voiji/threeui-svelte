<script lang="ts">
	import {
		STRUCTURE_FLOW_COMPONENTS,
		resolveStructureFlowVariant,
		type StructureFlowCollectionProps
	} from '../scenes/structure-flow/collection.js';

	// StructureFlowCollection.tsx:92
	let { variant = 'structure-flow', ...props }: StructureFlowCollectionProps = $props();

	// An unknown name, toString included, shows the first variant, as in React.
	const Variant = $derived(STRUCTURE_FLOW_COMPONENTS[resolveStructureFlowVariant(variant)]);
</script>

<!-- StructureFlowCollection.tsx:93-144. Every variant gets the props except `variant`. React
	showed an empty `threeui-background` <div> while the variant code loaded. The port has no
	fallback, because the imports are static. -->
<Variant {...props} />
