<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { untrack } from 'svelte';
	import { AdditiveBlending, BufferAttribute, BufferGeometry, type Object3D } from 'three';
	import { legacyColor } from '../legacyColor.js';
	import { buildStructureFlowPositions } from './model.js';
	import type { StructureFlowOptions } from './options.js';

	let { options, paused }: { options: StructureFlowOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	// structureFlowRenderer.ts:13 and 26.
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(buildStructureFlowPositions(), 3));

	// Plain variable: the frame task moves the object. No reactivity needed.
	let points: Object3D | undefined;

	// structureFlowRenderer.ts:38-39. React moved the rotation in render(), so each call advanced it.
	function advance() {
		if (!points) return;
		points.rotation.y += 0.0008 * options.speed;
		points.rotation.z += 0.0002 * options.speed;
	}

	// StructureFlowBackground.tsx:11 and 14. The React resize handler called render(), so each resize advanced
	// the rotation too. React called it twice at mount: once by hand and once for the first
	// ResizeObserver report. It called it once more for each later size change.
	const width = $derived($size.width);
	const height = $derived($size.height);
	let mounted = false;
	$effect(() => {
		void [width, height];
		untrack(() => {
			advance();
			if (!mounted) advance();
			mounted = true;
		});
	});

	// StructureFlowBackground.tsx:12. React drew once per frame, and the visible check stopped the loop.
	useTask(advance, { running: () => !paused });
</script>

<T.PerspectiveCamera makeDefault fov={60} near={0.1} far={1000} position.y={5} position.z={30} />

<T.Points
	{geometry}
	oncreate={(ref) => {
		points = ref;
	}}
>
	<T.PointsMaterial
		size={options.pointSize}
		color={legacyColor(0xffffff)}
		transparent
		opacity={options.opacity}
		blending={AdditiveBlending}
		depthWrite={false}
	/>
</T.Points>
