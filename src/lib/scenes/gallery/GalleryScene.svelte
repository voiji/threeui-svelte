<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { CylinderGeometry, DoubleSide, SRGBColorSpace, TextureLoader, type Group } from 'three';
	import { GALLERY_IMAGE_URLS } from './images.js';
	import {
		GALLERY_CYLINDER_ARGS,
		GALLERY_PANELS,
		advanceElapsed,
		clamp,
		galleryPose
	} from './model.js';
	import type { GalleryOptions } from './options.js';

	let { options, paused }: { options: GalleryOptions; paused: boolean } = $props();

	const { renderer, invalidate } = useThrelte();

	// Gallery.tsx:76. The scene mounts only in the browser, at the time that React ran its effect.
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	let destroyed = false;

	// Gallery.tsx:68-89. One geometry for all 16 panels, and one texture for each image.
	const geometry = new CylinderGeometry(...GALLERY_CYLINDER_ARGS);
	const loader = new TextureLoader();
	const textures = GALLERY_IMAGE_URLS.map((url) => {
		// Gallery.tsx:79-85. Threlte renders a frame only when a task runs or a prop changes.
		// In reduced motion no task runs, so a loaded texture asks for a frame, as React rendered.
		const texture = loader.load(url, () => {
			if (destroyed) texture.dispose();
			else invalidate();
		});
		// React: texture.encoding = THREE.sRGBEncoding (:86)
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
		return texture;
	});

	// Gallery.tsx:108 and :113. React read the scale in every frame.
	const safeScale = $derived(clamp(options.scale, 0.7, 1.35));

	// Plain variables: the frame task moves the group and reads them. No reactivity needed.
	let group: Group | undefined;
	let elapsed = 0;
	// React set this in its first resize render (:110, :149), at mount.
	let previousTime = performance.now();

	// Gallery.tsx:106-115, without the render call, which Threlte makes after the tasks.
	const { start, stop } = useTask(() => {
		if (!group) return;
		const time = performance.now();
		elapsed = advanceElapsed(elapsed, previousTime, time, options.speed);
		previousTime = time;
		const pose = galleryPose(elapsed);
		group.rotation.y = pose.rotationY;
		group.position.y = pose.positionY;
	});

	// Gallery.tsx:117-139. In reduced motion the task never starts, so the scene stays at rest
	// (elapsed 0). React drew one still frame with render(0), after a render at performance.now().
	// That adds (0 - previousTime) / 1000 to elapsed, a negative number with no lower bound,
	// so the React still pose depends on the page age. The port cannot match it.
	// A pause resets previousTime, so the first frame after it adds no time.
	$effect(() => {
		if (reducedMotion || paused) {
			stop();
			previousTime = 0;
		} else {
			start();
		}
	});

	onDestroy(() => {
		destroyed = true;
		geometry.dispose();
		textures.forEach((texture) => texture.dispose());
	});
</script>

<!-- Gallery.tsx:61-63 -->
<T.PerspectiveCamera makeDefault fov={35} near={0.1} far={100} position.z={18} />

<!-- Gallery.tsx:65-66 and :91-104. The 16 materials share the 5 textures, as in React. -->
<T.Group
	oncreate={(ref) => {
		group = ref;
	}}
	scale={safeScale}
>
	{#each GALLERY_PANELS as panel, index (index)}
		<T.Mesh {geometry} position.y={panel.positionY} rotation.y={panel.rotationY}>
			<T.MeshBasicMaterial
				map={textures[index % textures.length]}
				opacity={0.85}
				side={DoubleSide}
				toneMapped={false}
				transparent
			/>
		</T.Mesh>
	{/each}
</T.Group>
