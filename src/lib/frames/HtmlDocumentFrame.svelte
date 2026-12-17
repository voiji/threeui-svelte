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
	};

	let {
		title,
		src,
		srcdoc,
		frameClass,
		background = '#000',
		sandbox = 'allow-scripts',
		rootMargin = '80px',
		class: className,
		...attrs
	}: Props = $props();

	// The iframe mounts only in the browser, so server render and prerender do not load the page.
	let mounted = $state(false);
	let ready = $state(false);

	const frameState = $derived(!mounted ? 'paused' : ready ? 'ready' : 'loading');

	function trackVisibility(host: HTMLElement) {
		// observeVisibility reports only changes, and its first value is `true`.
		mounted = true;
		return observeVisibility(
			host,
			(visible) => {
				mounted = visible;
				if (!visible) ready = false;
			},
			// rootMargin is read once per mount, so a change does not re-run the attachment.
			{ rootMargin: untrack(() => rootMargin) }
		);
	}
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
			class={[frameClass, ready && 'is-ready']}
			{title}
			{src}
			{srcdoc}
			{sandbox}
			loading="eager"
			onload={() => (ready = true)}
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
</style>
