<script lang="ts">
	import { SYLVA_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of inner-green-3d.html. Copy `landing-pages/inner-green-3d.html` and the folder
			 * `landing-pages/inner-green-assets/` from `@voiji/threeui-svelte/assets/` into your
			 * public folder, or set this prop to the URL of your copy.
			 * The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/inner-green-3d.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={SYLVA_TYPOGRAPHY}
	title="Sylva — Into the living world"
	{sourceUrl}
/>
