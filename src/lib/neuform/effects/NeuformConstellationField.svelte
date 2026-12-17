<script lang="ts">
	import { EFFECTS, type BatchEffectComponentProps } from '../batch.js';
	import NeuformBatchEffect from '../NeuformBatchEffect.svelte';

	let props: BatchEffectComponentProps = $props();
</script>

<NeuformBatchEffect {...props} definition={EFFECTS.constellationField} />
