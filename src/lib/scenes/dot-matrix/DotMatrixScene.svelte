<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { Vector2 } from 'three';
	import { CORE_UPLINK_FRAGMENT_SHADER, CORE_UPLINK_VERTEX_SHADER } from './dotMatrixShaders.js';
	import { pointerToTarget } from './model.js';
	import type { DotMatrixOptions } from './options.js';

	let { options, paused }: { options: DotMatrixOptions; paused: boolean } = $props();

	const { size, renderer } = useThrelte();

	// DotMatrixBackground.tsx:10 and 12. The React code started its clock when the effect ran.
	const startedAt = performance.now();
	const mouse = new Vector2();
	const target = new Vector2();
	const uniforms = {
		uTime: { value: 0 },
		uResolution: { value: new Vector2() },
		uMouse: { value: mouse },
		uGridScale: { value: 60 },
		uMouseAmount: { value: 0.04 },
		uPulseSpeed: { value: 0.4 },
		uRadius: { value: 0.15 },
		uOpacity: { value: 0.35 }
	};

	// DotMatrixBackground.tsx:13 and 16. React listened on its own canvas.
	$effect(() => {
		const canvas = renderer.domElement;
		const pointer = (event: PointerEvent) => {
			const next = pointerToTarget(event.clientX, event.clientY, canvas.getBoundingClientRect());
			target.x = next.x;
			target.y = next.y;
		};
		canvas.addEventListener('pointermove', pointer, { passive: true });
		return () => canvas.removeEventListener('pointermove', pointer);
	});

	// DotMatrixBackground.tsx:14-15. React drew once per frame, and the visible check stopped the loop.
	// Threlte sets the size and draws, so the task only sets the uniforms.
	useTask(
		() => {
			mouse.lerp(target, 0.05);
			uniforms.uResolution.value.set($size.width, $size.height);
			uniforms.uTime.value = (performance.now() - startedAt) * 0.001 * options.speed;
			uniforms.uGridScale.value = options.gridScale;
			uniforms.uMouseAmount.value = options.mouseAmount;
			uniforms.uPulseSpeed.value = options.pulseSpeed;
			uniforms.uRadius.value = options.radius;
			uniforms.uOpacity.value = options.opacity;
		},
		{ running: () => !paused }
	);
</script>

<T.OrthographicCamera makeDefault manual args={[-1, 1, 1, -1, 0.1, 10]} position.z={1} />

<T.Mesh>
	<T.PlaneGeometry args={[2, 2]} />
	<T.ShaderMaterial
		args={[
			{
				uniforms,
				vertexShader: CORE_UPLINK_VERTEX_SHADER,
				fragmentShader: CORE_UPLINK_FRAGMENT_SHADER,
				transparent: true,
				depthWrite: false
			}
		]}
	/>
</T.Mesh>
