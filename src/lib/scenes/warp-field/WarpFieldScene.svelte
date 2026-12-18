<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import type { PerspectiveCamera } from 'three';
	import { createWarpFieldRenderer, type WarpFieldOptions } from './warpFieldRenderer.js';

	let { options, paused }: { options: WarpFieldOptions; paused: boolean } = $props();

	const { scene, camera, dom, renderer } = useThrelte();

	// The module reads the options once per frame through this getter, as React read optionsRef.
	const field = createWarpFieldRenderer(scene, camera.current as PerspectiveCamera, () => options);

	// React WarpFieldBackground.tsx line 7: resize() runs once at mount and then on each
	// ResizeObserver delivery. Each call moves every layer by one frame and draws it.
	// Threlte sizes the renderer and the camera in its own frame loop.
	function resize() {
		const bounds = dom.getBoundingClientRect();
		field.resize(bounds.width, bounds.height);
		field.update();
		renderer.render(scene, camera.current);
	}
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(dom);

	// React tick(): one update per animation frame, stopped off screen and in a hidden tab.
	useTask(
		() => {
			field.update();
		},
		{ running: () => !paused }
	);

	onDestroy(() => {
		resizeObserver.disconnect();
		field.dispose();
	});
</script>
