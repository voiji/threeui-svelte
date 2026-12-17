<script lang="ts">
	import { EFFECTS, type CraftEffectComponentProps } from '../neuform/craft.js';
	import NeuformCraftEffect from '../neuform/NeuformCraftEffect.svelte';

	let props: CraftEffectComponentProps = $props();
</script>

<NeuformCraftEffect {...props} definition={EFFECTS.engravedCertificate} />
