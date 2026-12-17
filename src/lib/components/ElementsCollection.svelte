<script lang="ts">
	import type { Component } from 'svelte';
	import type { ElementsCollectionProps, ElementsVariant } from '../iframes/elements/collection.js';
	import CondensationBackground from './CondensationBackground.svelte';
	import ElementsBackground from './ElementsBackground.svelte';
	import GenerativeTree from './GenerativeTree.svelte';

	// Static imports replace React.lazy. The three element variants share one component.
	const VARIANTS: Record<ElementsVariant, Component<any>> = {
		water: ElementsBackground,
		lightning: ElementsBackground,
		fire: ElementsBackground,
		condensation: CondensationBackground,
		'generative-tree': GenerativeTree
	};

	let { variant = 'water', ...rest }: ElementsCollectionProps = $props();

	// React sent every other value to ElementsBackground, which falls back to water.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : ElementsBackground
	);
	// Only ElementsBackground takes the variant. The other two spread unknown props onto their root.
	const variantProps = $derived(Variant === ElementsBackground ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
