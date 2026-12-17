<script lang="ts">
	import { EFFECTS, type BatchEffectComponentProps } from '../neuform/batch.js';
	import NeuformBatchEffect from '../neuform/NeuformBatchEffect.svelte';

	let props: BatchEffectComponentProps = $props();
</script>

<NeuformBatchEffect {...props} definition={EFFECTS.skeuomorphicToggle} />
