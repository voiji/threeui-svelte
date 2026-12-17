<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		clamp,
		liquidMetalPlayButtonSource,
		sourceForVariant,
		type LiquidMetalButtonProps,
		type LiquidMetalButtonVariant
	} from '../iframes/liquid-metal-button/document.js';

	type Props = LiquidMetalButtonProps & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onclick'>;

	let {
		variant = 'pill',
		rendering = 'colored',
		diameter = 88,
		strokeWidth = 3,
		text,
		embedded = false,
		onClick,
		class: className,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeVariant = $derived<LiquidMetalButtonVariant>(
		variant === 'circle' || variant === 'play' ? variant : 'pill'
	);
	const safeText = $derived(
		String(
			text ?? (safeVariant === 'pill' ? 'Sign up' : safeVariant === 'circle' ? 'Add' : 'Play')
		).slice(0, 24)
	);
	const pillWidthUnits = $derived(
		safeVariant === 'pill' ? Math.min(3000, Math.max(1407, 820 + safeText.length * 94)) : undefined
	);
	const source = $derived(
		safeVariant === 'play' ? liquidMetalPlayButtonSource : sourceForVariant(safeVariant)
	);
	const title = $derived(
		safeVariant === 'circle'
			? 'Interactive liquid metal circle button'
			: safeVariant === 'play'
				? 'Interactive liquid metal play button'
				: 'Interactive liquid metal button'
	);
	// The frame posts this message after each load and after each change.
	const buttonMessage = $derived({
		liquidMetalButton: { text: safeText, pillWidthUnits, embedded }
	});
	// The play button needs a second message. React posted it right after the first one.
	const playMessage = $derived(
		safeVariant === 'play'
			? {
					liquidMetalPlayButton: {
						diameter: clamp(diameter, 72, 160, 88),
						strokeWidth: clamp(strokeWidth, 1, 8, 3),
						rendering,
						text: safeText
					}
				}
			: undefined
	);

	function postPlayConfig(target: HTMLIFrameElement | null, data: typeof playMessage) {
		if (data === undefined) return;
		target?.contentWindow?.postMessage(data, '*');
	}

	// A message sent before the page loads is lost, so onframeload posts it again.
	$effect(() => {
		postPlayConfig(frame, playMessage);
	});

	function onMessage(event: MessageEvent) {
		if (!onClick) return;
		if (event.source !== frame?.contentWindow) return;
		if (event.data?.liquidMetalButton?.type !== 'activate') return;
		onClick();
	}
</script>

<svelte:window onmessage={onMessage} />

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['liquid-metal-button', className]}
	data-variant={safeVariant}
	{title}
	srcdoc={source}
	frameClass="liquid-metal-button__frame"
	background="#070708"
	message={buttonMessage}
	onframeload={(loaded) => postPlayConfig(loaded, playMessage)}
/>
