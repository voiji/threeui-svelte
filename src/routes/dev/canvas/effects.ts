import type { Component } from 'svelte';
import {
	BellFieldBackground,
	CondensationBackground,
	CrtBackground,
	GlobeCollection,
	LaserCollection,
	LiquidFormBackground,
	PortalFieldCollection,
	PredictiveArcCanvas,
	RibbonFieldBackground,
	StreamConvergenceBackground,
	TypographyVortexCanvas
} from '#lib';
import DataPixelArcCanvas from '#lib/renderers/data-pixel-arc/DataPixelArcCanvas.svelte';
import EnergyOrb from '#lib/renderers/energy-orb/EnergyOrb.svelte';
import LaserVariants from '#lib/renderers/laser/LaserVariants.svelte';
import PredictiveArcBackground from '#lib/renderers/predictive-arc/PredictiveArcBackground.svelte';
import PredictiveArcCore from '#lib/renderers/predictive-arc/PredictiveArcCore.svelte';

/**
 * Every canvas and raw WebGL component of stage 3c, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CANVAS_DEV_EFFECTS: Record<string, Component<any>> = {
	condensation: CondensationBackground,
	'ribbon-field': RibbonFieldBackground,
	'stream-convergence': StreamConvergenceBackground,
	'bell-field': BellFieldBackground,
	'portal-field': PortalFieldCollection,
	'liquid-form': LiquidFormBackground,
	crt: CrtBackground,
	'typography-vortex': TypographyVortexCanvas,
	'energy-orb': GlobeCollection,
	'internal-energy-orb': EnergyOrb,
	'matrix-field': LaserCollection,
	'laser-variants': LaserVariants,
	'predictive-arc': PredictiveArcCanvas,
	'predictive-arc-core': PredictiveArcCore,
	'predictive-arc-background': PredictiveArcBackground,
	'data-pixel-arc-canvas': DataPixelArcCanvas,
};
