<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let width = $state(960);
	let height = $state(540);
	let ready = $state(false);

	// Prerender forbids reading search parameters, so this runs only in the browser.
	// The children mount once, at their final size. With ?parity, they mount when the
	// parity tool sends the `parity:mount` event, after it resets the random seed.
	function setup() {
		const params = new URLSearchParams(window.location.search);
		width = Number(params.get('w')) || 960;
		height = Number(params.get('h')) || 540;
		if (!params.has('parity')) {
			ready = true;
			return;
		}
		const mount = () => (ready = true);
		window.addEventListener('parity:mount', mount, { once: true });
		return () => window.removeEventListener('parity:mount', mount);
	}
</script>

<div class="dev-stage" style:width="{width}px" style:height="{height}px" {@attach setup}>
	{#if ready}
		{@render children()}
	{/if}
</div>

<style>
	:global(body) {
		margin: 0;
	}

	.dev-stage {
		position: relative;
		background: #000;
	}
</style>
