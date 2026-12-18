import type { HTMLAttributes } from 'svelte/elements';

// EmeraldHorizonBackground.tsx:5-6. The React `as const` becomes a typed object, as in the orbital sphere.
export type EmeraldHorizonOptions = {
	speed: number;
	waveScale: number;
	variation: number;
	glow: number;
	vignette: number;
	hue: number;
};

export const EMERALD_HORIZON_DEFAULTS: EmeraldHorizonOptions = {
	speed: 1,
	waveScale: 1,
	variation: 1,
	glow: 1,
	vignette: 1,
	hue: 0
};

/** The React props, with `class` for `className` and the root attributes. */
export type EmeraldHorizonBackgroundProps = Partial<EmeraldHorizonOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof EmeraldHorizonOptions>;
