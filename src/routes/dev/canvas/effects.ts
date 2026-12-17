import type { Component } from 'svelte';
import { CondensationBackground, GlobeCollection } from '#lib';
import EnergyOrb from '#lib/renderers/energy-orb/EnergyOrb.svelte';

/**
 * Every canvas and raw WebGL component of stage 3c, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CANVAS_DEV_EFFECTS: Record<string, Component<any>> = {
	condensation: CondensationBackground,
	'energy-orb': GlobeCollection,
	'internal-energy-orb': EnergyOrb,
};
