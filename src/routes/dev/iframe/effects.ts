import type { Component } from 'svelte';
import { BrandOrbs, CharacterCarousel, CharacterFilmstrip, CharacterWave, SparkBadge } from '#lib';

/**
 * Every iframe component of stage 3b, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IFRAME_DEV_EFFECTS: Record<string, Component<any>> = {
	'spark-badge': SparkBadge,
	'brand-orbs': BrandOrbs,
	'character-carousel': CharacterCarousel,
	'character-filmstrip': CharacterFilmstrip,
	'character-wave': CharacterWave
};
