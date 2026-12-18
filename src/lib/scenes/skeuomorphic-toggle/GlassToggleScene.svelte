<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';
	import { onDestroy, untrack } from 'svelte';
	import { PerspectiveCamera } from 'three';
	import { createGlassToggleScene } from './glassToggleScene.js';
	import type { ToggleMode } from './toggleMode.svelte.js';

	type Props = {
		mode: ToggleMode;
		speed: number;
		size: number;
		on: boolean;
		pointer: { x: number; y: number };
		paused: boolean;
		onfootprint: (footprint: { width: number; height: number }) => void;
	};

	let { mode, speed, size, on, pointer, paused, onfootprint }: Props = $props();

	const { renderer, scene, camera, size: stage } = useThrelte();

	// The default Threlte camera is a PerspectiveCamera. The module sets its lens.
	if (!(camera.current instanceof PerspectiveCamera)) {
		throw new Error('GlassToggleScene needs the default PerspectiveCamera of Threlte.');
	}

	// GlassToggle.tsx:69. React built the scene once, with the start values.
	const glass = createGlassToggleScene({
		renderer,
		scene,
		camera: camera.current,
		...untrack(() => ({ mode, speed, on }))
	});

	// GlassToggle.tsx:76-92. React observed the host. Threlte measures the same box.
	$effect(() => {
		glass.resize($stage.width, $stage.height);
		onfootprint(glass.measureSwitch());
	});

	// GlassToggle.tsx:100-120: the imperative handles.
	$effect(() => {
		glass.setMode(mode);
	});

	$effect(() => {
		glass.setSpeed(speed);
	});

	$effect(() => {
		glass.setSize(size);
		onfootprint(glass.measureSwitch());
	});

	$effect(() => {
		glass.setOn(on);
	});

	// GlassToggle.tsx:122-129 and 145
	$effect(() => {
		glass.setPointer(pointer.x, pointer.y);
	});

	// glassToggleScene.ts:585-620. React passed the frame timestamp, which is performance.now().
	const { start, stop } = useTask(() => {
		glass.update(performance.now());
	});

	$effect(() => {
		if (paused) stop();
		else start();
	});

	onDestroy(() => {
		glass.dispose();
	});
</script>
