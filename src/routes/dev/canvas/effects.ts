import type { Component } from 'svelte';
import { CondensationBackground, CrtBackground, LiquidFormBackground } from '#lib';

/**
 * Every canvas and raw WebGL component of stage 3c, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CANVAS_DEV_EFFECTS: Record<string, Component<any>> = {
	condensation: CondensationBackground,
	'liquid-form': LiquidFormBackground,
	crt: CrtBackground,
};
