<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { untrack } from 'svelte';
	import { observeVisibility } from '../attachments/observeVisibility.js';
	import { createBookshelfRenderer, type BookshelfRenderer } from '../scenes/bookshelf/bookshelfRenderer.js';
	import type { BookshelfSceneProps } from '../scenes/bookshelf/props.js';

	let { class: className, ...rest }: BookshelfSceneProps = $props();

	// React BookshelfScene.tsx lines 17-18.
	let sceneState: 'loading' | 'ready' | 'unavailable' = $state('loading');
	let errorMessage = $state('');

	// React BookshelfScene.tsx lines 20-59: one effect that runs once, after the first render.
	// untrack keeps the attachment free of reactive reads, so it never runs again.
	const mountRenderer: Attachment<HTMLDivElement> = (host) =>
		untrack(() => {
			const canvas = host.querySelector<HTMLCanvasElement>(':scope > canvas.bookshelf__canvas');
			if (!canvas) return;

			let disposed = false;
			let renderer: BookshelfRenderer;
			try {
				renderer = createBookshelfRenderer(host, canvas, {
					onReady: () => {
						if (!disposed) sceneState = 'ready';
					},
					onError: (message: string) => {
						if (!disposed) {
							errorMessage = message;
							sceneState = 'unavailable';
						}
					}
				});
				void renderer.ready.catch((error: unknown) => {
					if (!disposed) {
						errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
						sceneState = 'unavailable';
					}
				});
			} catch (error) {
				errorMessage = error instanceof Error ? error.message : 'Unknown renderer error';
				sceneState = 'unavailable';
				return;
			}

			const resizeObserver = new ResizeObserver(() => renderer.resize());
			resizeObserver.observe(host);
			// The margin starts the loop just before the scene scrolls into view.
			const stopVisibility = observeVisibility(host, (visible) => renderer.setVisible(visible), {
				rootMargin: '80px'
			});

			return () => {
				disposed = true;
				resizeObserver.disconnect();
				stopVisibility();
				renderer.dispose();
			};
		});
</script>

<!-- React BookshelfScene.tsx lines 62-112. React made the root focusable for the keyboard controls of the module. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div {...rest} class={['bookshelf', className]} data-state={sceneState} tabindex="0" {@attach mountRenderer}>
	<canvas
		class={['bookshelf__canvas', sceneState === 'ready' && 'is-ready']}
		aria-label="Interactive Bookshelf collection"
	></canvas>

	<!-- The module fills these elements. The empty buttons are hidden, as in React. -->
	<!-- svelte-ignore a11y_consider_explicit_label -->
	<div class="bookshelf__source-controls" aria-hidden="true">
		<div id="loading" hidden></div>
		<p id="fallback-status"></p>
		<section id="browse-ui"></section>
		<aside id="detail-panel">
			<div class="detail-controls"><p class="microcopy"></p></div>
		</aside>
		<span id="selection-title"></span>
		<span id="selection-note"></span>
		<span id="counter"></span>
		<span id="palette-label"></span>
		<div id="markers"></div>
		<button id="previous" type="button"></button>
		<button id="next" type="button"></button>
		<button id="inspect" type="button"></button>
		<button id="close-detail" type="button"></button>
		<button id="reset-view" type="button"></button>
		<button id="toggle-book" type="button"></button>
		<button id="previous-page" type="button"></button>
		<button id="next-page" type="button"></button>
		<span id="page-label"></span>
		<span id="page-counter"></span>
		<span id="detail-eyebrow"></span>
		<span id="detail-title"></span>
		<span id="detail-deck"></span>
		<span id="detail-binding"></span>
		<span id="detail-format"></span>
		<span id="detail-theme"></span>
		<span id="detail-motif"></span>
		<span id="live-region"></span>
		<span id="pointer-label"><span id="pointer-label-index"></span><span id="pointer-label-title"></span></span>
	</div>

	{#if sceneState === 'unavailable'}
		<p class="bookshelf__unavailable" role="status">
			WebGL is unavailable: {errorMessage || 'unsupported context'}.
		</p>
	{/if}
</div>

<style>
	/* community.css lines 196-203, without the .sketchbook selectors of another component. */
	.bookshelf,
	.bookshelf__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* community.css lines 205-211. */
	.bookshelf {
		position: relative;
		container-type: inline-size;
		overflow: hidden;
		background: #171a24;
		outline: none;
	}

	/* community.css lines 213-218. */
	.bookshelf__canvas {
		position: absolute;
		inset: 0;
		opacity: 0;
		touch-action: none;
	}

	/* community.css lines 220-222. */
	.bookshelf__canvas.is-ready {
		opacity: 1;
	}

	/* community.css lines 224-226. */
	.bookshelf__source-controls {
		display: none;
	}

	/* community.css lines 228-237. */
	.bookshelf__unavailable {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		margin: 0;
		padding: 24px;
		color: #f4eee6;
		text-align: center;
	}
</style>
