<script lang="ts">
	import {
		SKEUOMORPHIC_TOGGLE_COMPONENTS,
		resolveSkeuomorphicToggleVariant,
		skeuomorphicToggleProps,
		type SkeuomorphicToggleCollectionProps
	} from '../scenes/skeuomorphic-toggle/collection.js';

	// SkeuomorphicToggleCollection.tsx:50-57
	let {
		variant = 'skeuomorphic-toggle',
		onChange,
		defaultOn,
		label,
		speed,
		...props
	}: SkeuomorphicToggleCollectionProps = $props();

	// An unknown name, toString included, shows the packaged toggle, as in React.
	const safeVariant = $derived(resolveSkeuomorphicToggleVariant(variant));
	const Variant = $derived(SKEUOMORPHIC_TOGGLE_COMPONENTS[safeVariant]);
	const variantProps = $derived(skeuomorphicToggleProps(safeVariant, { defaultOn, label, speed, onChange }, props));
</script>

<!-- SkeuomorphicToggleCollection.tsx:58-86. React showed an empty `threeui-background` <div>
	while the variant code loaded. The port has no fallback, because the imports are static. -->
<Variant {...variantProps} />
