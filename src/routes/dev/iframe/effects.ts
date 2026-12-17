import type { Component } from 'svelte';
import {
	BallStudy,
	BestsellersBookShowcase,
	BrandOrbs,
	CharacterCarousel,
	CharacterFilmstrip,
	CharacterWave,
	ClothStudy,
	CompleteShelfLandingPage,
	ConstellationField,
	ElementsBackground,
	ElementsCollection,
	GenerativeTree,
	SemanticBloom,
	JapaneseTowerLandscape,
	KageLandingPage,
	KoiStudies,
	LandscapeScene,
	LiquidMetalButton,
	MengToSketchbookLandingPage,
	MorphingGlyphCloud,
	OutlineTypeflow,
	RippleStudy,
	ShaderButtons,
	SparkBadge,
	SylvaHero,
	TextPathStudies,
	UplinkLoader,
	WovenCloth
} from '#lib';

/**
 * Every iframe component of stage 3b, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IFRAME_DEV_EFFECTS: Record<string, Component<any>> = {
	'spark-badge': SparkBadge,
	'constellation-field': ConstellationField,
	'star-portal': ShaderButtons,
	'woven-cloth': WovenCloth,
	'brand-orbs': BrandOrbs,
	'character-carousel': CharacterCarousel,
	'character-filmstrip': CharacterFilmstrip,
	'character-wave': CharacterWave,
	'liquid-metal-button': LiquidMetalButton,
	'uplink-loader': UplinkLoader,
	'globe-study': TextPathStudies,
	'outline-typeflow': OutlineTypeflow,
	'morphing-glyph-cloud': MorphingGlyphCloud,
	'cloth-study': ClothStudy,
	'ripple-study': RippleStudy,
	'ball-study': BallStudy,
	'japanese-tower': JapaneseTowerLandscape,
	landscape: LandscapeScene,
	'koi-studies': KoiStudies,
	'bestsellers-book-showcase': BestsellersBookShowcase,
	'complete-shelf-landing-page': CompleteShelfLandingPage,
	'kage-landing-page': KageLandingPage,
	'meng-to-sketchbook-landing-page': MengToSketchbookLandingPage,
	'sylva-hero': SylvaHero,
	'elemental-water': ElementsBackground,
	'elemental-lightning': ElementsBackground,
	'elemental-flame': ElementsBackground,
	'generative-tree': GenerativeTree,
	elements: ElementsCollection,
	'semantic-bloom': SemanticBloom
};
