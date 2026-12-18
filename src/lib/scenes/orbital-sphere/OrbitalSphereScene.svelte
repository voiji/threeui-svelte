<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { BufferAttribute, BufferGeometry, type Group, type Line } from 'three';
	import { legacyColor } from '../legacyColor.js';
	import { R128_ADDITIVE_BLENDING } from '../r128Blending.js';
	import { createOrbitalSphereModel } from './model.js';
	import type { OrbitalSphereOptions } from './options.js';

	let { options, paused }: { options: OrbitalSphereOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	const model = createOrbitalSphereModel();
	const particleGeometry = new BufferGeometry();
	particleGeometry.setAttribute('position', new BufferAttribute(model.positions, 3));
	particleGeometry.setAttribute('color', new BufferAttribute(model.colors, 3));
	const orbitGeometries = model.orbits.map((orbit) => {
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new BufferAttribute(orbit.points, 3));
		return geometry;
	});
	const orbitColor = legacyColor(0x8b5cf6);
	const nodeColor = legacyColor(0xd946ef);
	const haloColor = legacyColor(0xc084fc);

	const wide = $derived($size.width >= 1024);
	const responsiveScale = $derived(wide ? 1.15 : 1);

	// Three.js objects that the frame task moves. Plain variables: no reactivity needed.
	let group: Group | undefined;
	const lines: Line[] = [];

	const { start, stop } = useTask(() => {
		if (!group) return;
		group.rotation.y += 0.0008 * options.speed;
		group.rotation.x += 0.0003 * options.speed;
		lines.forEach((line, index) => {
			line.rotation.z += 0.0004 * options.speed * ((index + 1) % 2 === 0 ? 1 : -1);
		});
	});

	$effect(() => {
		if (paused) stop();
		else start();
	});

	onDestroy(() => {
		particleGeometry.dispose();
		orbitGeometries.forEach((geometry) => geometry.dispose());
	});
</script>

<T.PerspectiveCamera makeDefault fov={45} near={0.1} far={1000} position.z={wide ? 5.5 : 6.5} />

<T.Group
	oncreate={(ref) => {
		group = ref;
	}}
	position={wide ? [2.5, 0, -2] : [0, -1, -3]}
	scale={responsiveScale * options.scale}
>
	<T.Points geometry={particleGeometry}>
		<T.PointsMaterial
			size={options.particleSize}
			vertexColors
			transparent
			opacity={options.particleOpacity}
			{...R128_ADDITIVE_BLENDING}
			depthWrite={false}
		/>
	</T.Points>

	{#each model.orbits as orbit, index (orbit)}
		<T.Line
			geometry={orbitGeometries[index]}
			rotation.x={orbit.rotationX}
			rotation.y={orbit.rotationY}
			oncreate={(ref) => {
				lines[index] = ref;
			}}
		>
			<T.LineBasicMaterial
				color={orbitColor}
				transparent
				opacity={options.orbitOpacity}
				{...R128_ADDITIVE_BLENDING}
			/>
			{#if orbit.node}
				<T.Mesh position={[orbit.node.x, orbit.node.y, 0]}>
					<T.SphereGeometry args={[0.025, 16, 16]} />
					<T.MeshBasicMaterial color={nodeColor} />
					<T.Mesh>
						<T.SphereGeometry args={[0.08, 16, 16]} />
						<T.MeshBasicMaterial
							color={haloColor}
							transparent
							opacity={options.haloOpacity}
							{...R128_ADDITIVE_BLENDING}
						/>
					</T.Mesh>
				</T.Mesh>
			{/if}
		</T.Line>
	{/each}
</T.Group>
