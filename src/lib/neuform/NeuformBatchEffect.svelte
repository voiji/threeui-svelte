<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { AutomaticMode } from './automaticMode.svelte.js';
	import {
		NEUFORM_BATCH_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		resolveBackground,
		resolveMode,
		type BatchEffectComponentProps,
		type EffectDefinition
	} from './batch.js';
	import { gradeFilter } from './gradeFilter.js';

	type Props = BatchEffectComponentProps & { definition: EffectDefinition };

	let {
		definition,
		variant = 'cube',
		mode,
		speed = DEFAULTS.speed,
		size = DEFAULTS.size,
		gap = DEFAULTS.gap,
		length = DEFAULTS.length,
		density = DEFAULTS.density,
		strokeWidth = DEFAULTS.strokeWidth,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	const automatic = new AutomaticMode();

	const requestedMode = $derived(mode ?? definition.defaultMode ?? DEFAULTS.mode);
	const resolvedMode = $derived(
		requestedMode === 'auto' ? automatic.current : resolveMode(requestedMode, DEFAULTS.mode)
	);
	const background = $derived(resolveBackground(definition.background, resolvedMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const safeSpeed = $derived(clamp(speed, 0, 3));
	// Size accepts both multipliers (most effects) and absolute pixels (override grid).
	const safeSize = $derived(clamp(size, 0.05, 200));
	const safeGap = $derived(clamp(gap, 0, 64));
	const safeLength = $derived(clamp(length, 0.35, 2.5));
	const safeDensity = $derived(clamp(density, 0.25, 2.5));
	const safeStrokeWidth = $derived(clamp(strokeWidth, 0.25, 8));
	const safeOpacity = $derived(clamp(opacity, 0.05, 1));

	// The page is rebuilt when a baked control changes. Speed and opacity stay live
	// through the message and the time wrap, so the page bakes their defaults.
	const source = $derived(
		buildFocusedDocument(definition, {
			variant,
			mode: resolvedMode,
			speed: DEFAULTS.speed,
			size: safeSize,
			gap: safeGap,
			length: safeLength,
			density: safeDensity,
			strokeWidth: safeStrokeWidth,
			opacity: DEFAULTS.opacity
		})
	);

	const message = $derived({
		type: 'threeui-controls',
		controls: {
			mode: resolvedMode,
			speed: safeSpeed,
			size: safeSize,
			gap: safeGap,
			length: safeLength,
			density: safeDensity,
			strokeWidth: safeStrokeWidth,
			opacity: safeOpacity
		}
	});
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['neuform-frame', className]}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	pauseOffscreen={false}
	fadeIn={false}
/>
