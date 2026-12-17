<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import {
		TEXT_PATH_STUDY_DEFAULTS as DEFAULTS,
		clamp,
		focusedDocument,
		type StudyDefinition,
		type TextPathStudyComponentProps
	} from './studies.js';

	type Props = TextPathStudyComponentProps & { definition: StudyDefinition };

	let {
		definition,
		mode = DEFAULTS.mode,
		scale = DEFAULTS.scale,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: Props = $props();

	const safeMode = $derived(mode === 'light' ? 'light' : 'dark');
	const source = $derived(focusedDocument(definition, safeMode));
	const surface = $derived(safeMode === 'light' ? '#f3f5f8' : '#08090a');
	const title = $derived(`${definition.title} interactive canvas study`);
	const boundedScale = $derived(clamp(scale, 0.65, 1.5));
	const boundedOpacity = $derived(clamp(opacity, 0.1, 1));
	const boundedHue = $derived(clamp(hue, -180, 180));
	const boundedSaturation = $derived(clamp(saturation, 0, 2));
	const boundedBrightness = $derived(clamp(brightness, 0.4, 1.8));
	const filter = $derived(
		boundedHue === 0 && boundedSaturation === 1 && boundedBrightness === 1
			? undefined
			: `hue-rotate(${boundedHue}deg) saturate(${boundedSaturation}) brightness(${boundedBrightness})`
	);
	// React put opacity and the filter on the root, and the user style after them.
	// The scale goes to the iframe through a custom property, because the iframe is in the frame.
	const rootStyle = $derived(
		[
			`opacity: ${boundedOpacity}`,
			filter && `filter: ${filter}`,
			boundedScale !== 1 && `--text-path-study-transform: scale(${boundedScale})`,
			style
		]
			.filter(Boolean)
			.join('; ')
	);
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['text-path-study', `text-path-study--${safeMode}`, className]}
	data-mode={safeMode}
	style={rootStyle}
	{title}
	srcdoc={source}
	frameClass="text-path-study-frame"
	background={surface}
	pauseOffscreen={false}
	fadeIn={false}
/>

<style>
	:global(.text-path-study > .text-path-study-frame) {
		transform: var(--text-path-study-transform, none);
	}
</style>
