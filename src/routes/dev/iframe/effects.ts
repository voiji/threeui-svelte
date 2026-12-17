import type { Component } from 'svelte';
import {
	BestsellersBookShowcase,
	CompleteShelfLandingPage,
	KageLandingPage,
	MengToSketchbookLandingPage,
	SparkBadge,
	SylvaHero
} from '#lib';

/**
 * Every iframe component of stage 3b, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IFRAME_DEV_EFFECTS: Record<string, Component<any>> = {
	'spark-badge': SparkBadge,
	'bestsellers-book-showcase': BestsellersBookShowcase,
	'complete-shelf-landing-page': CompleteShelfLandingPage,
	'kage-landing-page': KageLandingPage,
	'meng-to-sketchbook-landing-page': MengToSketchbookLandingPage,
	'sylva-hero': SylvaHero
};
