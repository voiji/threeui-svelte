<script lang="ts" module>
	import type { Component } from 'svelte';
	import PortalField from '../neuform/effects/PortalField.svelte';
	import type {
		PortalFieldCollectionProps,
		PortalFieldVariant
	} from '../renderers/portal-field/collection.js';
	import BellFieldBackground from './BellFieldBackground.svelte';
	import CloudField from './CloudField.svelte';
	import FlowField from './FlowField.svelte';
	import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';

	// Static imports replace React.lazy and Suspense. The variants differ in their props, so the record is loose.
	const VARIANT_COMPONENTS: Record<PortalFieldVariant, Component<any>> = {
		'portal-field': PortalField,
		'flow-field': FlowField,
		'cloud-field': CloudField,
		'bell-field': BellFieldBackground,
		'stream-convergence': StreamConvergenceBackground
	};
</script>

<script lang="ts">
	// React took `variant` out of the props before it rendered the variant. The port does the same.
	let { variant = 'portal-field', ...rest }: PortalFieldCollectionProps = $props();

	// PortalFieldCollection.tsx:85-86: React rendered the portal field for every other value.
	const Variant = $derived(
		Object.hasOwn(VARIANT_COMPONENTS, variant)
			? VARIANT_COMPONENTS[variant]
			: VARIANT_COMPONENTS['portal-field']
	);
</script>

<Variant {...rest} />
