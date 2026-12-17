<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		SEMANTIC_BLOOM_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type SemanticBloomComponentProps
	} from '../iframes/semantic-bloom/document.js';
	import '../styles/background.css';

	let {
		text = DEFAULTS.text,
		mode = DEFAULTS.mode,
		size = DEFAULTS.size,
		opacity = DEFAULTS.opacity,
		class: className,
		style,
		...attrs
	}: SemanticBloomComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeMode = $derived(mode === 'light' ? 'light' : 'dark');
	const source = $derived(buildFocusedDocument(safeMode));
	const shownText = $derived(text.trim() || DEFAULTS.text);
	const rootClass = $derived([
		'threeui-background',
		'semantic-bloom',
		`semantic-bloom--${safeMode}`,
		className
	]);
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const background = $derived(safeMode === 'light' ? '#f4f4f2' : '#030303');
	const title = $derived(`Semantic Bloom: ${shownText}`);
	const frameOpacity = $derived(String(clamp(opacity, 0.1, 1)));
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so the page never pauses while it shows.
	// As in React, this first message also ends the reduced-motion pause of the page.
	const message = $derived({
		type: 'semantic-bloom-controls',
		controls: { text: shownText, size: clamp(size, 0.55, 1.6), paused: false }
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
	data-mode={safeMode}
	style={rootStyle}
	{title}
	srcdoc={source}
	{background}
	{message}
	fadeIn={false}
/>
