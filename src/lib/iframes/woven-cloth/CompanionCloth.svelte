<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import {
		NEUFORM_CRAFT_DEFAULTS as DEFAULTS,
		type CraftEffectComponentProps
	} from '../../neuform/craft.js';
	import { gradeFilter } from '../../neuform/gradeFilter.js';
	import type { CompanionDefinition } from './companions.js';

	type Props = CraftEffectComponentProps & { definition: CompanionDefinition };

	let {
		definition,
		// WovenCloth.tsx:52-59 ignores the mode. Taking it here keeps it off the root element.
		mode: _mode,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	// The same clamps and the same neutral case as WovenCloth.tsx:60-65.
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const title = $derived(definition.title);
	const source = $derived(definition.source);
	const background = $derived(definition.background);
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['woven-cloth-companion', className]}
	{title}
	srcdoc={source}
	{background}
	{filter}
	sandbox="allow-scripts"
	pauseOffscreen={false}
	fadeIn={false}
/>
