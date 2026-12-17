<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		CHARACTER_CAROUSEL_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type CharacterCarouselComponentProps
	} from '../iframes/character-carousel/document.js';
	import '../styles/background.css';

	let {
		variant = DEFAULTS.variant,
		speed = DEFAULTS.speed,
		scale = DEFAULTS.scale,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: CharacterCarouselComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeSpeed = $derived(clamp(speed, 0, 2.5));
	const safeScale = $derived(clamp(scale, 0.7, 1.3));
	// React threw on an unknown variant. The port shows the default variant (plan decision 3).
	const safeVariant = $derived(variant === 'filmstrip' || variant === 'wave' ? variant : DEFAULTS.variant);
	const source = $derived(buildFocusedDocument(safeVariant));
	const isFilmstrip = $derived(safeVariant === 'filmstrip');
	const rootClass = $derived([
		'threeui-background',
		'character-carousel',
		`character-carousel--${safeVariant}`,
		className
	]);
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const background = $derived(isFilmstrip ? '#d8c9ad' : '#121212');
	const title = $derived(
		isFilmstrip ? 'Interactive character filmstrip' : 'Interactive character wave'
	);
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.65)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only a zero speed is left.
	const message = $derived({
		type: 'character-carousel-controls',
		controls: { speed: safeSpeed, scale: safeScale, paused: safeSpeed === 0 }
	});

	// The frame has no opacity prop. React put the opacity on the iframe, over an opaque root.
	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={rootClass}
	style={rootStyle}
	{title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	fadeIn={false}
/>
