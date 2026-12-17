<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		NEUFORM_CRAFT_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		resolveBackground,
		type CraftEffectComponentProps,
		type EffectDefinition,
		type EffectMode
	} from './craft.js';
	import { gradeFilter } from './gradeFilter.js';

	type Props = CraftEffectComponentProps & { definition: EffectDefinition };

	let {
		definition,
		mode = 'dark',
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	const safeMode = $derived<EffectMode>(mode === 'light' ? 'light' : 'dark');
	const background = $derived(resolveBackground(definition, safeMode));
	const source = $derived(buildFocusedDocument(definition, safeMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['neuform-frame', className]}
	data-mode={safeMode}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	pauseOffscreen={false}
	fadeIn={false}
/>
