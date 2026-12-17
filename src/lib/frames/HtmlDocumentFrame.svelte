<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { observeVisibility } from '../attachments/observeVisibility.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** Accessible title of the iframe. */
		title: string;
		/** URL of the page. Pass `src` or `srcdoc`. */
		src?: string;
		/** Inline HTML of the page. */
		srcdoc?: string;
		/** Extra class for the iframe. The iframe also gets `is-ready` after it loads. */
		frameClass?: string;
		/** Color behind the page while it loads. */
		background?: string;
		sandbox?: string;
		rootMargin?: string;
		/** Remove the iframe while it is off screen or the page is hidden. Read once per mount. */
		pauseOffscreen?: boolean;
		/** Fade the iframe in after it loads. */
		fadeIn?: boolean;
		/** CSS filter on the iframe. */
		filter?: string;
		/** A value that the frame posts to the page after each load and after each change. */
		message?: unknown;
		/** The iframe, while it is mounted. */
		frame?: HTMLIFrameElement | null;
		/** Called after each load, after the frame posts `message`. */
		onframeload?: (frame: HTMLIFrameElement) => void;
		/** The iframe `allow` attribute, for example `autoplay`. */
		allow?: string;
	};

	let {
		title,
		src,
		srcdoc,
		frameClass,
		background = '#000',
		sandbox = 'allow-scripts',
		rootMargin = '80px',
		pauseOffscreen = true,
		fadeIn = true,
		filter,
		message,
		frame = $bindable(null),
		onframeload,
		allow,
		class: className,
		...attrs
	}: Props = $props();

	// The iframe mounts only in the browser, so server render and prerender do not load the page.
	let mounted = $state(false);
	let ready = $state(false);

	const frameState = $derived(!mounted ? 'paused' : ready ? 'ready' : 'loading');

	function trackVisibility(host: HTMLElement) {
		mounted = true;
		// Both values are read once per mount, so a change does not re-run the attachment.
		const options = untrack(() => ({ pause: pauseOffscreen, rootMargin }));
		if (!options.pause) return;
		// observeVisibility reports only changes, and its first value is `true`.
		return observeVisibility(
			host,
			(visible) => {
				mounted = visible;
				if (!visible) ready = false;
			},
			{ rootMargin: options.rootMargin }
		);
	}

	function post(target: HTMLIFrameElement | null, data: unknown) {
		if (data === undefined) return;
		target?.contentWindow?.postMessage(data, '*');
	}

	// A message sent before the page loads goes to the old window and is lost.
	// So the frame posts after each change here, and again after each load.
	$effect(() => {
		post(frame, $state.snapshot(message));
	});
</script>

<div
	{...attrs}
	class={['frame-root', className]}
	style:--frame-background={background}
	data-state={frameState}
	{@attach trackVisibility}
>
	{#if mounted}
		<iframe
			bind:this={frame}
			class={[frameClass, ready && 'is-ready', !fadeIn && 'no-fade']}
			style:filter
			{title}
			{src}
			{srcdoc}
			{sandbox}
			{allow}
			loading="eager"
			onload={() => {
				ready = true;
				post(frame, $state.snapshot(message));
				if (frame) onframeload?.(frame);
			}}
		></iframe>
	{/if}
</div>

<style>
	.frame-root {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		isolation: isolate;
		background: var(--frame-background);
	}

	iframe {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		background: var(--frame-background);
		opacity: 0;
		transition: opacity 180ms ease-out;
	}

	iframe.is-ready {
		opacity: 1;
	}

	iframe.no-fade {
		opacity: 1;
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		iframe {
			transition: none;
		}
	}
</style>
