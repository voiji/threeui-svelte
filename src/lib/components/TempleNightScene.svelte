<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { TempleNightSceneProps } from '../scenes/temple-night/props.js';
	import {
		createTempleNightRenderer,
		type TempleNightRenderer
	} from '../scenes/temple-night/templeNightRenderer.js';

	// React accepted variant and did not use it. It must not reach the DOM.
	let { class: className, variant: _variant, ...rest }: TempleNightSceneProps = $props();

	let sceneState = $state<'loading' | 'ready' | 'unavailable'>('loading');
	let errorMessage = $state('');

	// React TempleNightScene.tsx line 7, the useEffect. The attachment runs once per mount,
	// because it reads no reactive state.
	const runScene: Attachment<HTMLDivElement> = (host) =>
		untrack(() => {
			const canvas = host.querySelector<HTMLCanvasElement>('.temple-night-canvas');
			if (!canvas) return;
			let renderer: TempleNightRenderer;
			try {
				renderer = createTempleNightRenderer(canvas);
			} catch (error) {
				errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
				sceneState = 'unavailable';
				return;
			}
			if (!renderer) {
				sceneState = 'unavailable';
				return;
			}
			let frame = 0;
			let visible = true;
			let disposed = false;
			let rendered = false;
			const schedule = () => {
				if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
			};
			const render = (time: number) => {
				frame = 0;
				renderer.render(time);
				if (!rendered) {
					rendered = true;
					sceneState = 'ready';
				}
				if (!renderer.reducedMotion) schedule();
			};
			const resize = () => {
				renderer.resize();
				schedule();
			};
			const setPointer = (event: PointerEvent) => {
				const bounds = canvas.getBoundingClientRect();
				renderer.setPointer(
					((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
					1 - ((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2,
					true
				);
				schedule();
			};
			const clearPointer = () => {
				renderer.setPointer(0, 0, false);
				schedule();
			};
			const onVisibility = () => {
				if (document.hidden && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				} else schedule();
			};
			const resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);
			const intersectionObserver = new IntersectionObserver(([entry]) => {
				visible = entry?.isIntersecting ?? true;
				if (!visible && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				} else schedule();
			});
			intersectionObserver.observe(host);
			canvas.addEventListener('pointermove', setPointer, { passive: true });
			canvas.addEventListener('pointerenter', setPointer, { passive: true });
			canvas.addEventListener('pointerleave', clearPointer, { passive: true });
			window.addEventListener('blur', clearPointer);
			document.addEventListener('visibilitychange', onVisibility);
			resize();
			return () => {
				disposed = true;
				if (frame) cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				intersectionObserver.disconnect();
				canvas.removeEventListener('pointermove', setPointer);
				canvas.removeEventListener('pointerenter', setPointer);
				canvas.removeEventListener('pointerleave', clearPointer);
				window.removeEventListener('blur', clearPointer);
				document.removeEventListener('visibilitychange', onVisibility);
				renderer.dispose();
			};
		});
</script>

<!-- React TempleNightScene.tsx line 8. -->
<div {...rest} class={['temple-night-scene', className]} data-state={sceneState} {@attach runScene}>
	<canvas
		class={['temple-night-canvas', sceneState === 'ready' && 'is-ready']}
		aria-label="Interactive Kage mountain temple world after dark"
	></canvas>
	{#if sceneState === 'unavailable'}
		<p class="temple-night-unavailable" role="status">WebGL is unavailable: {errorMessage || 'unsupported context'}.</p>
	{/if}
</div>

<style>
	/* react-reference:src/shaders/community.css lines 162 to 194, verbatim. */
	.temple-night-scene,
	.temple-night-canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.temple-night-scene {
		position: relative;
		overflow: hidden;
		background: #05070a;
	}

	.temple-night-canvas {
		position: relative;
		z-index: 1;
		opacity: 0;
		touch-action: none;
	}

	.temple-night-canvas.is-ready {
		opacity: 1;
	}

	.temple-night-unavailable {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		color: #a9b2b7;
		background: #05070a;
	}
</style>
