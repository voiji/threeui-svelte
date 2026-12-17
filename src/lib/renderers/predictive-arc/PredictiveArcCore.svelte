<script lang="ts">
	import type { Component } from 'svelte';
	import OverrideGrid from '../../neuform/effects/OverrideGrid.svelte';
	import SignalParticles from '../../neuform/effects/SignalParticles.svelte';
	import DataPixelArcCanvas from '../data-pixel-arc/DataPixelArcCanvas.svelte';
	import type { PredictiveArcCoreProps, PredictiveArcCoreVariant } from './collection.js';
	import PredictiveArcBackground from './PredictiveArcBackground.svelte';

	// PredictiveArcCanvas.tsx:101-127. Static imports replace React.lazy and Suspense.
	const VARIANTS: Record<PredictiveArcCoreVariant, Component<any>> = {
		predictive: PredictiveArcBackground,
		'data-pixel': DataPixelArcCanvas,
		'signal-particles': SignalParticles,
		'override-grid': OverrideGrid
	};

	let { variant = 'predictive', ...rest }: PredictiveArcCoreProps = $props();

	// React sent every other value to the predictive canvas (PredictiveArcCanvas.tsx:125-126).
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : PredictiveArcBackground
	);
</script>

<!-- Every branch of React removed the variant before the spread, so no variant gets it. -->
<Variant {...rest} />
