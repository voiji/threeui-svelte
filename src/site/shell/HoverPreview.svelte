<!-- The muted preview video of a hovered result. The search dialog and the browse grid share it. -->
<script lang="ts" module>
	/** React reads the setting on each hover, so a change applies at once. Call it in the browser only. */
	export function previewAllowed(): boolean {
		return !matchMedia('(prefers-reduced-motion: reduce)').matches;
	}
</script>

<script lang="ts">
	let { src, poster, class: className }: { src: string; poster: string; class?: string } = $props();

	function onloadeddata(event: Event & { currentTarget: HTMLVideoElement }) {
		event.currentTarget.dataset.ready = 'true';
		void event.currentTarget.play().catch(() => undefined);
	}
</script>

<video class={className} {src} {poster} muted loop playsinline autoplay preload="metadata" tabindex="-1" {onloadeddata}
></video>

<style>
	/* The video comes and goes with the hover. A press on it would lose its click if it goes before
	   the release, so the link below takes the press. */
	video {
		pointer-events: none;
	}
</style>
