<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { Vector2 } from 'three';
	import { LUMINA_FRAGMENT_SHADER, LUMINA_VERTEX_SHADER } from './emeraldHorizonShaders.js';
	import type { EmeraldHorizonOptions } from './options.js';

	let { options, paused }: { options: EmeraldHorizonOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	// EmeraldHorizonBackground.tsx:12 and 14. The React code started its clock when the effect ran.
	const start = performance.now();
	const uniforms = {
		u_time: { value: 0 },
		u_resolution: { value: new Vector2(1, 1) },
		u_wave_scale: { value: 1 },
		u_variation: { value: 1 },
		u_glow: { value: 1 },
		u_vignette: { value: 1 }
	};

	// EmeraldHorizonBackground.tsx:15-16. React drew once per frame, and the visible check stopped the loop.
	// Threlte sets the size and draws, so the task only sets the uniforms.
	useTask(
		() => {
			uniforms.u_resolution.value.set($size.width, $size.height);
			uniforms.u_time.value = (performance.now() - start) * 0.001 * options.speed;
			uniforms.u_wave_scale.value = options.waveScale;
			uniforms.u_variation.value = options.variation;
			uniforms.u_glow.value = options.glow;
			uniforms.u_vignette.value = options.vignette;
		},
		{ running: () => !paused }
	);
</script>

<T.OrthographicCamera makeDefault manual args={[-1, 1, 1, -1, 0, 1]} />

<T.Mesh>
	<T.PlaneGeometry args={[2, 2]} />
	<T.ShaderMaterial
		args={[
			{
				vertexShader: LUMINA_VERTEX_SHADER,
				fragmentShader: LUMINA_FRAGMENT_SHADER,
				uniforms,
				depthWrite: false,
				depthTest: false
			}
		]}
	/>
</T.Mesh>
