<script lang="ts">
	import {
		PERFORMANCE_GAUGES_DEFAULTS,
		PERFORMANCE_GAUGE_VARIANTS,
		type IsolatedEffectComponentProps,
		type PerformanceGaugesVariant
	} from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	type Props = IsolatedEffectComponentProps & { variant?: PerformanceGaugesVariant };

	let { variant = PERFORMANCE_GAUGES_DEFAULTS.variant, ...props }: Props = $props();

	const definition = $derived(
		PERFORMANCE_GAUGE_VARIANTS[variant] ?? PERFORMANCE_GAUGE_VARIANTS.tachometer
	);
</script>

<NeuformIsolatedEffect {...props} {definition} />
