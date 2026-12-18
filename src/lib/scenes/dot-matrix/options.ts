import type { HTMLAttributes } from 'svelte/elements';

// DotMatrixBackground.tsx:4-5. The React `as const` becomes a typed object, as in the orbital sphere.
export type DotMatrixOptions = {
	speed: number;
	gridScale: number;
	mouseAmount: number;
	pulseSpeed: number;
	radius: number;
	opacity: number;
	hue: number;
};

export const DOT_MATRIX_DEFAULTS: DotMatrixOptions = {
	speed: 1,
	gridScale: 60,
	mouseAmount: 0.04,
	pulseSpeed: 0.4,
	radius: 0.15,
	opacity: 0.35,
	hue: 0
};

/** The React props, with `class` for `className` and the root attributes. */
export type DotMatrixBackgroundProps = Partial<DotMatrixOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof DotMatrixOptions>;
