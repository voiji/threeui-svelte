import type { Component } from 'svelte';
import {
	BallStudy,
	ClothStudy,
	LiquidMetalButton,
	MorphingGlyphCloud,
	OutlineTypeflow,
	RippleStudy,
	SparkBadge,
	TextPathStudies,
	UplinkLoader
} from '#lib';

/**
 * Every iframe component of stage 3b, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IFRAME_DEV_EFFECTS: Record<string, Component<any>> = {
	'spark-badge': SparkBadge,
	'liquid-metal-button': LiquidMetalButton,
	'uplink-loader': UplinkLoader,
	'globe-study': TextPathStudies,
	'outline-typeflow': OutlineTypeflow,
	'morphing-glyph-cloud': MorphingGlyphCloud,
	'cloth-study': ClothStudy,
	'ripple-study': RippleStudy,
	'ball-study': BallStudy
};
