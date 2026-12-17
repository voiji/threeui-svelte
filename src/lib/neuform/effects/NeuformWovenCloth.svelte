<script lang="ts">
	import { EFFECTS, type CraftEffectComponentProps } from '../craft.js';
	import NeuformCraftEffect from '../NeuformCraftEffect.svelte';

	let props: CraftEffectComponentProps = $props();
</script>

<NeuformCraftEffect {...props} definition={EFFECTS.luminaWeaversCloth} />
