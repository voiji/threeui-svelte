<script lang="ts">
	import type { Snippet } from 'svelte';
	import { created } from './fakeThrelte.js';

	// Stands for every `<T.*>` element in a scene test. It builds a plain object, gives it to
	// `oncreate`, and renders its children, like a Threlte element that has a parent.
	let {
		oncreate,
		children,
		...rest
	}: { oncreate?: (ref: unknown) => void; children?: Snippet; [key: string]: unknown } = $props();

	const ref = { rotation: { y: 0 }, position: { y: 0 } };
	created.push({
		get props() {
			return rest;
		},
		get hasOncreate() {
			return oncreate !== undefined;
		},
		ref
	});
	$effect(() => {
		oncreate?.(ref);
	});
</script>

{@render children?.()}
