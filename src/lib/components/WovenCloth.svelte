<script lang="ts">
	import CompanionCloth from '../iframes/woven-cloth/CompanionCloth.svelte';
	import { COMPANIONS, type WovenClothVariant } from '../iframes/woven-cloth/companions.js';
	import type { CraftEffectComponentProps } from '../neuform/craft.js';
	import NeuformWovenCloth from '../neuform/effects/NeuformWovenCloth.svelte';

	type Props = CraftEffectComponentProps & { variant?: WovenClothVariant };

	let { variant = 'woven-cloth', ...props }: Props = $props();

	// WovenCloth.tsx:88-91. A name that is not a companion shows the packaged craft effect.
	const definition = $derived(
		variant !== 'woven-cloth' && Object.hasOwn(COMPANIONS, variant) ? COMPANIONS[variant] : undefined
	);
</script>

{#if definition}
	<!-- WovenCloth.tsx:93 gives the companion key={variant}, so a new variant mounts a new iframe. -->
	{#key variant}
		<CompanionCloth {...props} {definition} />
	{/key}
{:else}
	<NeuformWovenCloth {...props} />
{/if}
