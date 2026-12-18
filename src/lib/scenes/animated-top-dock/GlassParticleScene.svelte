<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { createGlassParticleField, type GlassParticleOptions } from './glassParticleField.js';
	import type { FieldPointer } from './shaderField.js';

	let {
		getOptions,
		pointer,
		paused
	}: {
		/** Read on each frame, as React read its options ref (AnimatedTopDock.tsx:210-220). */
		getOptions: () => GlassParticleOptions;
		/** Written by the host on pointer moves. Read on each frame. */
		pointer: FieldPointer;
		paused: boolean;
	} = $props();

	const { renderer, autoRender, size } = useThrelte();

	// Threlte's auto render draws one scene with one camera. The field draws the backdrop into a
	// render target, then to the canvas, then the beads on top, with its own two cameras. So the
	// field draws every frame itself, and the auto render stays off.
	autoRender.set(false);

	const field = createGlassParticleField(renderer, () => getOptions());

	// AnimatedTopDock.tsx:151-153: React's tick sized the field from the host box, then rendered
	// it with the frame time. The ThreeCanvas box is the host box. performance.now() is the frame
	// time: the parity frame clock gives the requestAnimationFrame callback the same value.
	useTask(
		() => {
			field.resize(size.current.width, size.current.height);
			field.setPointer(pointer.x, pointer.y);
			field.render(performance.now());
		},
		{ running: () => !paused }
	);

	onDestroy(() => field.dispose());
</script>
