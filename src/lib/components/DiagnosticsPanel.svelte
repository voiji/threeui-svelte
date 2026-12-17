<script lang="ts">
	import {
		DIAGNOSTICS_PANEL_DEFAULTS,
		DIAGNOSTICS_PANEL_VARIANTS,
		type BatchEffectComponentProps,
		type DiagnosticsPanelVariant
	} from '../neuform/batch.js';
	import NeuformBatchEffect from '../neuform/NeuformBatchEffect.svelte';

	type Props = Omit<BatchEffectComponentProps, 'variant'> & { variant?: DiagnosticsPanelVariant };

	let { variant = DIAGNOSTICS_PANEL_DEFAULTS.variant, ...props }: Props = $props();

	const definition = $derived(
		DIAGNOSTICS_PANEL_VARIANTS[variant] ?? DIAGNOSTICS_PANEL_VARIANTS.layers
	);
</script>

<NeuformBatchEffect {...props} {definition} />
