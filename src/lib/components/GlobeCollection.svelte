<script lang="ts">
	import type { Component } from 'svelte';
	import EnergyOrb from '../renderers/energy-orb/EnergyOrb.svelte';
	import type { GlobeCollectionProps, GlobeVariant } from '../renderers/globe/collection.js';

	// A static import replaces React.lazy. The Suspense fallback <div> is gone, because nothing loads late.
	const VARIANTS: Record<GlobeVariant, Component<any>> = {
		'energy-orb': EnergyOrb
	};

	let { variant = 'energy-orb', ...rest }: GlobeCollectionProps = $props();

	// React ignored the variant and always rendered EnergyOrb. An unknown name falls back to it.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : EnergyOrb
	);
</script>

<Variant {...rest} />
