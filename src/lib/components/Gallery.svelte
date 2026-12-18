<script lang="ts">
	import { SRGBColorSpace } from 'three';
	import { splitProps } from '../attachments/splitProps.js';
	import GalleryScene from '../scenes/gallery/GalleryScene.svelte';
	import { galleryCanvasStyle } from '../scenes/gallery/model.js';
	import { GALLERY_DEFAULTS, type GalleryProps } from '../scenes/gallery/options.js';
	import ThreeCanvas from '../scenes/ThreeCanvas.svelte';
	import '../styles/background.css';

	// Gallery.tsx:37-46 and :184-203. The <style> block is gallery.css, verbatim.
	let { class: className, ...rest }: GalleryProps = $props();

	const split = $derived(splitProps(rest, GALLERY_DEFAULTS));
	const options = $derived({ ...GALLERY_DEFAULTS, ...split.options });
	const canvasStyle = $derived(galleryCanvasStyle(options));
</script>

<div
	data-mode="light"
	role="img"
	aria-label="Rotating cylindrical image gallery"
	{...split.attrs}
	class={['threeui-background', 'gallery', className]}
>
	<div class="gallery__canvas" aria-hidden="true" style={canvasStyle}>
		<ThreeCanvas colorSpace={SRGBColorSpace}>
			{#snippet children({ paused })}
				<GalleryScene {options} {paused} />
			{/snippet}
		</ThreeCanvas>
	</div>
</div>

<style>
.threeui-background.gallery {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background-color: #f1f1ef;
  background-image: radial-gradient(rgba(13, 13, 13, 0.13) 1px, transparent 1px);
  background-size: 28px 28px;
  pointer-events: none;
}

.gallery__canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
</style>
