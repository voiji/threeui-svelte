<script lang="ts" module>
	import type { Component } from 'svelte';
	import MatrixField from '../neuform/effects/MatrixField.svelte';
	import type { LaserCollectionProps, LaserVariant } from '../renderers/laser/collection.js';
	import LaserVariants from '../renderers/laser/LaserVariants.svelte';

	// Static imports replace React.lazy. The four WebGL variants share one component.
	const VARIANTS: Record<LaserVariant, Component<any>> = {
		'matrix-field': MatrixField,
		'atmospheric-blade': LaserVariants,
		'vanishing-array': LaserVariants,
		'prism-aperture': LaserVariants,
		'halftone-relay': LaserVariants
	};
</script>

<script lang="ts">
	let { variant = 'matrix-field', ...rest }: LaserCollectionProps = $props();

	// Plan decision 3: an unknown name, toString included, shows the default variant.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : MatrixField
	);
	// LaserCollection.tsx:24-35. Only LaserVariants gets the variant. MatrixField keeps its own.
	const variantProps = $derived(Variant === LaserVariants ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
