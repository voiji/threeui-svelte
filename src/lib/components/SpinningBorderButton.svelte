<script lang="ts">
	import { EFFECTS, type IsolatedEffectComponentProps } from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	let props: IsolatedEffectComponentProps = $props();
</script>

<NeuformIsolatedEffect {...props} definition={EFFECTS.spinningBorderButton} />
