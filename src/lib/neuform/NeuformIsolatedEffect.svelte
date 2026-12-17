<script lang="ts">
	import { on } from 'svelte/events';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { gradeFilter } from './gradeFilter.js';
	import {
		NEUFORM_ISOLATED_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		effectBackground,
		type EffectDefinition,
		type EffectMode,
		type IsolatedEffectComponentProps
	} from './isolated.js';

	type Props = IsolatedEffectComponentProps & {
		definition: EffectDefinition;
		/** Continuous values for the page. A rebuilt page restarts its animation, so these go by message. */
		runtime?: Readonly<Record<string, number | string>>;
		/** Tell the page when the pointer leaves it. Only the gallery heading uses this. */
		trackPointerHover?: boolean;
	};

	let {
		definition,
		mode = DEFAULTS.mode,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		runtime,
		trackPointerHover = false,
		class: className,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeMode = $derived<EffectMode>(mode === 'light' ? 'light' : 'dark');
	const background = $derived(effectBackground(definition, safeMode));
	const source = $derived(buildFocusedDocument(definition, safeMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const message = $derived(runtime ? { threeuiRuntime: runtime } : undefined);

	// The leave edge is a handshake. The page announces that the pointer arrived, because
	// this document sees no pointer moves while the pointer is over the iframe. Then this
	// document reports the first move outside the iframe, because a sandboxed iframe in
	// another process does not always get a pointerleave event.
	let inside = false;

	function leave() {
		if (!inside) return;
		inside = false;
		frame?.contentWindow?.postMessage({ threeuiRuntime: { hover: 0 } }, '*');
	}

	function onMessage(event: MessageEvent) {
		if (!trackPointerHover || !frame) return;
		if (event.source === frame.contentWindow && event.data?.threeuiPointerOver) inside = true;
	}

	function onPointerMove(event: PointerEvent) {
		if (!inside || !frame) return;
		const bounds = frame.getBoundingClientRect();
		const outside =
			event.clientX < bounds.left ||
			event.clientX > bounds.right ||
			event.clientY < bounds.top ||
			event.clientY > bounds.bottom;
		if (outside) leave();
	}

	// The iframe is outside this component's markup, so its listener goes on here.
	$effect(() => {
		if (!trackPointerHover || !frame) return;
		return on(frame, 'pointerleave', leave);
	});
</script>

<svelte:window onmessage={onMessage} onpointermovecapture={onPointerMove} onblur={leave} />
<svelte:document onmouseleave={leave} />

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['neuform-frame', className]}
	data-mode={safeMode}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	pauseOffscreen={false}
	fadeIn={false}
/>
