<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	// Replaces ThreeCanvas in component tests, because jsdom has no WebGL. It renders the host
	// <div> with the class and style that ThreeCanvas would get, and no scene. It also shows the
	// color space and the tone mapping, so a test can check them. Use it with vi.mock, as
	// src/lib/components/three.svelte.test.ts shows.
	let {
		class: className,
		style,
		colorSpace,
		toneMapping
	}: {
		class?: ClassValue;
		style?: string;
		colorSpace?: string;
		toneMapping?: number;
		[key: string]: unknown;
	} = $props();
</script>

<div
	data-three-canvas
	class={className}
	{style}
	data-color-space={colorSpace}
	data-tone-mapping={toneMapping}
></div>
