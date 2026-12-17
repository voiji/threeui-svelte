<script lang="ts" module>
	import type { Component } from 'svelte';
	import type { ConstellationFieldVariant } from '../iframes/constellation-field/variants.js';
	import type { BatchEffectComponentProps } from '../neuform/batch.js';
	import NeuformConstellationField from '../neuform/effects/NeuformConstellationField.svelte';
	import ConnectivityGraph from './ConnectivityGraph.svelte';
	import DefenseLines from './DefenseLines.svelte';
	import GatewayFlow from './GatewayFlow.svelte';
	import InterfaceLines from './InterfaceLines.svelte';
	import ParticleDrift from './ParticleDrift.svelte';
	import ParticleNetwork from './ParticleNetwork.svelte';
	import TopoField from './TopoField.svelte';

	// ConstellationField.tsx:29-38
	const VARIANT_COMPONENTS: Record<ConstellationFieldVariant, Component<BatchEffectComponentProps>> = {
		'constellation-field': NeuformConstellationField,
		'particle-drift': ParticleDrift,
		'particle-network': ParticleNetwork,
		'gateway-flow': GatewayFlow,
		'connectivity-graph': ConnectivityGraph,
		'interface-lines': InterfaceLines,
		'defense-lines': DefenseLines,
		'topo-field': TopoField
	};
</script>

<script lang="ts">
	type Props = Omit<BatchEffectComponentProps, 'variant'> & { variant?: ConstellationFieldVariant };

	// The effect does not get `variant`, as in React. Its batch host keeps its own default.
	let { variant = 'constellation-field', ...props }: Props = $props();

	// React threw on an unknown name. The port shows the default variant.
	const Variant = $derived(
		Object.hasOwn(VARIANT_COMPONENTS, variant)
			? VARIANT_COMPONENTS[variant]
			: VARIANT_COMPONENTS['constellation-field']
	);
</script>

<Variant {...props} />
