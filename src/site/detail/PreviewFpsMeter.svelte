<!--
	The frame rate of the page while a live preview runs (React PreviewFpsMeter.tsx). A new
	sampleKey starts a new measurement. It pauses off screen and in a hidden tab.
-->
<script lang="ts">
	const SAMPLE_MS = 1000;
	const SLOW_FRAME_MS = 25;

	let { sampleKey }: { sampleKey: string } = $props();

	let sample = $state.raw<{ fps: number; slowFrames: number }>();
	const rating = $derived(!sample ? 'pending' : sample.fps >= 55 ? 'good' : sample.fps >= 45 ? 'watch' : 'slow');

	function measure(meter: HTMLElement) {
		let frame = 0;
		let visible = true;
		let startedAt: number | undefined;
		let previousAt = 0;
		let frames = 0;
		let slowFrames = 0;

		function update(now: number) {
			if (startedAt === undefined) {
				startedAt = now;
				frames = 0;
				slowFrames = 0;
			} else {
				frames += 1;
				if (now - previousAt > SLOW_FRAME_MS) slowFrames += 1;
				const elapsed = now - startedAt;
				if (elapsed >= SAMPLE_MS) {
					sample = { fps: (frames * 1000) / elapsed, slowFrames };
					startedAt = undefined;
				}
			}
			previousAt = now;
			frame = requestAnimationFrame(update);
		}

		// A pause drops the open sample, so the time off screen does not count as slow frames.
		function sync() {
			const run = visible && !document.hidden;
			if (run && !frame) {
				startedAt = undefined;
				frame = requestAnimationFrame(update);
			} else if (!run && frame) {
				cancelAnimationFrame(frame);
				frame = 0;
			}
		}

		const observer = new IntersectionObserver((entries) => {
			visible = entries.at(-1)?.isIntersecting ?? true;
			sync();
		});

		sample = undefined;
		observer.observe(meter);
		document.addEventListener('visibilitychange', sync);
		sync();

		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
			cancelAnimationFrame(frame);
		};
	}
</script>

<!-- An <output> is a live region. aria-live="off" keeps a screen reader from reading it each second. -->
{#key sampleKey}
	<output
		class="preview-fps-meter"
		aria-label="Live preview frame rate"
		aria-live="off"
		data-rating={rating}
		title={sample
			? `Live preview frame rate: ${Math.round(sample.fps)} FPS; ${sample.slowFrames} frames over ${SLOW_FRAME_MS} ms in the last sample.`
			: undefined}
		{@attach measure}>{sample ? Math.round(sample.fps) : '--'} FPS</output
	>
{/key}
