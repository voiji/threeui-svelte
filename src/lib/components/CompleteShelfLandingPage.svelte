<script lang="ts">
	import { COMPLETE_SHELF_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of complete-shelf-v2.html. Copy `landing-pages/complete-shelf-v2.html` from
			 * `@voiji/threeui-svelte/assets/` into your public folder, or set this prop to the
			 * URL of your copy. The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/complete-shelf-v2.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={COMPLETE_SHELF_TYPOGRAPHY}
	title="Working Volumes — Seven Tools for Making"
	{sourceUrl}
/>
