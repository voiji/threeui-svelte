<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		ELEMENTS_DEFAULTS as DEFAULTS,
		ELEMENT_VARIANTS,
		VARIANT_LABELS,
		buildFocusedDocument,
		clamp,
		type ElementsBackgroundComponentProps
	} from '../iframes/elements/elementsBackground.js';
	import '../styles/background.css';

	let {
		variant = DEFAULTS.variant,
		speed = DEFAULTS.speed,
		size = DEFAULTS.size,
		particleAmount = DEFAULTS.particleAmount,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: ElementsBackgroundComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeVariant = $derived(ELEMENT_VARIANTS.includes(variant) ? variant : DEFAULTS.variant);
	const safeSpeed = $derived(clamp(speed, 0, 3));
	const source = $derived(buildFocusedDocument(safeVariant, size, particleAmount));
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const title = $derived(`${VARIANT_LABELS[safeVariant]} element background`);
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.8)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so the page never pauses while it shows.
	const message = $derived({
		type: 'elements-controls',
		controls: { speed: safeSpeed, paused: false }
	});

	// The frame has no props for these. React set them on the iframe, over an opaque root.
	$effect(() => {
		frame?.setAttribute('aria-hidden', 'true');
		frame?.setAttribute('tabindex', '-1');
	});

	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['threeui-background', 'elements', className]}
	data-element={safeVariant}
	style={rootStyle}
	{title}
	srcdoc={source}
	background="#060708"
	{filter}
	{message}
	fadeIn={false}
/>
