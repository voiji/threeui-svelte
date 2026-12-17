<script lang="ts">
	import { KAGE_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of kage.html. Copy `landing-pages/kage.html` and the folder
			 * `landing-pages/secret-pathways-assets/` from `@voiji/threeui-svelte/assets/`
			 * into your public folder, or set this prop to the URL of your copy.
			 * The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/kage.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={KAGE_TYPOGRAPHY}
	title="Kage — Where stillness reveals the unseen"
	{sourceUrl}
/>
