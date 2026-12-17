<script lang="ts">
	import type { Component } from 'svelte';
	import type {
		PredictiveArcCanvasProps,
		PredictiveArcVariant
	} from '../renderers/predictive-arc/collection.js';
	import PredictiveArcCore from '../renderers/predictive-arc/PredictiveArcCore.svelte';
	import AmberHalftone from './AmberHalftone.svelte';
	import HalftoneFlow from './HalftoneFlow.svelte';
	import RibbonFieldBackground from './RibbonFieldBackground.svelte';
	import VoidField from './VoidField.svelte';

	// PredictiveArcCollection.tsx:56-78. Static imports replace React.lazy and Suspense.
	const VARIANTS: Record<PredictiveArcVariant, Component<any>> = {
		predictive: PredictiveArcCore,
		'data-pixel': PredictiveArcCore,
		'signal-particles': PredictiveArcCore,
		'override-grid': PredictiveArcCore,
		'ribbon-field': RibbonFieldBackground,
		'void-field': VoidField,
		'halftone-flow': HalftoneFlow,
		'amber-halftone': AmberHalftone
	};

	let { variant = 'predictive', ...rest }: PredictiveArcCanvasProps = $props();

	// React sent every other value to the core (PredictiveArcCollection.tsx:77).
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : PredictiveArcCore
	);
	// Only the core takes the variant. React removed it for the other four (:58, :63, :68, :73).
	const variantProps = $derived(Variant === PredictiveArcCore ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
