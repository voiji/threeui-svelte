import type { Component } from 'svelte';
import {
	ConnectivityGraph,
	EmberStorm,
	EngravedCertificate,
	FluidFieldBackground,
	HalftoneFlow,
	NebulaBackground,
	NeonTypography,
	ParticleDrift
} from '#lib';
import NeuformWovenCloth from '../../../lib/neuform/effects/NeuformWovenCloth.svelte';

/** Every Neuform effect, by catalog id. The test route and the parity tool use these ids. */
export const NEUFORM_DEV_EFFECTS: Record<string, Component<any>> = {
	'particle-drift': ParticleDrift,
	'connectivity-graph': ConnectivityGraph,
	'neon-sign': NeonTypography,
	nebula: NebulaBackground,
	'fluid-field': FluidFieldBackground,
	'halftone-flow': HalftoneFlow,
	'ember-storm': EmberStorm,
	'engraved-certificate': EngravedCertificate,
	'neuform-woven-cloth': NeuformWovenCloth
};
