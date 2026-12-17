<script lang="ts">
	import { EFFECTS, type IsolatedEffectComponentProps } from '../isolated.js';
	import NeuformIsolatedEffect from '../NeuformIsolatedEffect.svelte';

	let props: IsolatedEffectComponentProps = $props();
</script>

<NeuformIsolatedEffect {...props} definition={EFFECTS.starfield} />
