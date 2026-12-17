<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		GENERATIVE_TREE_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type GenerativeTreeComponentProps
	} from '../iframes/elements/generativeTree.js';
	import '../styles/background.css';

	let {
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
	}: GenerativeTreeComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeSpeed = $derived(clamp(speed, 0, 3));
	const source = $derived(buildFocusedDocument(size, particleAmount));
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.8)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only a zero speed is left.
	const message = $derived({
		type: 'generative-tree-controls',
		controls: { speed: safeSpeed, paused: safeSpeed === 0 }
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
	class={['threeui-background', 'generative-tree', className]}
	style={rootStyle}
	title="Generative Tree background"
	srcdoc={source}
	background="#0a0a0a"
	{filter}
	{message}
	fadeIn={false}
/>
