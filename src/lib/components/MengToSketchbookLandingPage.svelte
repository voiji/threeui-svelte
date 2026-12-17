<script lang="ts">
	import LandingPageFrame from '../iframes/landing-pages/LandingPageFrame.svelte';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';

	type Props = LandingPageProps & {
		/**
		 * URL of meng-to-sketchbook.html. Copy `landing-pages/meng-to-sketchbook.html` and the
		 * folder `landing-pages/meng-to-sketchbook/` from `@voiji/threeui-svelte/assets/` into
		 * your public folder, or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
	};

	let { sourceUrl = '/landing-pages/meng-to-sketchbook.html', ...props }: Props = $props();
</script>

<LandingPageFrame {...props} title="Meng To — Singapore Sketchbook" {sourceUrl} />
