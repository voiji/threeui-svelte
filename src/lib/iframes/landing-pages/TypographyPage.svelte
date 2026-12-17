<script lang="ts">
	import LandingPageFrame from './LandingPageFrame.svelte';
	import {
		usePageTypography,
		type PageTypographyProps,
		type PageTypographyRecipe
	} from './pageTypography.js';
	import type { LandingPageProps } from './props.js';

	type Props = LandingPageProps &
		PageTypographyProps & {
			recipe: PageTypographyRecipe;
			title: string;
			sourceUrl: string;
		};

	// The eight control props build the customization. The rest go to the frame,
	// as splitTypographyProps did in LandingPages.tsx:19.
	let {
		recipe,
		headingFont,
		bodyFont,
		headingWeight,
		bodyWeight,
		primaryColor,
		headingSize,
		bodySize,
		headingLetterSpacing,
		...frame
	}: Props = $props();

	const customization = $derived(
		usePageTypography(recipe, {
			headingFont,
			bodyFont,
			headingWeight,
			bodyWeight,
			primaryColor,
			headingSize,
			bodySize,
			headingLetterSpacing
		})
	);
</script>

<LandingPageFrame {...frame} {customization} />
