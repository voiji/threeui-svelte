<script lang="ts">
	import type { Snippet } from 'svelte';

	// Stands in for the Threlte <Canvas> in jsdom, which has no WebGL. It shows the props that
	// it got as data attributes and renders its children.
	let {
		colorSpace,
		toneMapping,
		dpr,
		createRenderer,
		children
	}: {
		colorSpace?: string;
		toneMapping?: number;
		dpr?: number | [number, number];
		createRenderer?: unknown;
		children?: Snippet;
	} = $props();
</script>

<div
	data-fake-threlte-canvas
	data-color-space={colorSpace}
	data-tone-mapping={toneMapping}
	data-dpr={String(dpr)}
	data-create-renderer={typeof createRenderer}
>
	{@render children?.()}
</div>
