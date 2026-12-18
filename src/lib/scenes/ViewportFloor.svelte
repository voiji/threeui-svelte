<script lang="ts">
	import { useTask, useThrelte } from '@threlte/core';

	// r187 setSize() rounds the viewport: a canvas of 619.875 px gets a 620-row viewport on a
	// 619-row buffer, and the image moves up by about half a pixel. r128 and r149 floored it.
	// setRenderTarget(null) sets the floored viewport again. This task runs right before
	// Threlte draws each frame. It does not ask for frames, so an on-demand scene stays idle.
	const { renderer, autoRenderTask } = useThrelte();

	useTask(() => renderer.setRenderTarget(null), { before: autoRenderTask, autoInvalidate: false });
</script>
