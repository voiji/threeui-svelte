import type { Component } from 'svelte';
import {
	AmberHalftone,
	ConnectivityGraph,
	DefenseLines,
	DiagnosticsPanel,
	EmberStorm,
	EngravedCertificate,
	FlowField,
	FluidFieldBackground,
	FluxVortex,
	GatewayFlow,
	HalftoneFlow,
	InterfaceLines,
	NebulaBackground,
	NeonTypography,
	ParticleDrift,
	ParticleNetwork,
	SkeuomorphicToggle,
	TopoField,
	WireframeForms
} from '#lib';
import MatrixField from '#lib/neuform/effects/MatrixField.svelte';
import NeuformConstellationField from '#lib/neuform/effects/NeuformConstellationField.svelte';
import NeuformWovenCloth from '#lib/neuform/effects/NeuformWovenCloth.svelte';
import OverrideGrid from '#lib/neuform/effects/OverrideGrid.svelte';
import PortalField from '#lib/neuform/effects/PortalField.svelte';
import SignalParticles from '#lib/neuform/effects/SignalParticles.svelte';

/** Every Neuform effect, by catalog id. The test route and the parity tool use these ids. */
export const NEUFORM_DEV_EFFECTS: Record<string, Component<any>> = {
	'particle-drift': ParticleDrift,
	'connectivity-graph': ConnectivityGraph,
	'particle-network': ParticleNetwork,
	'flux-vortex': FluxVortex,
	'flow-field': FlowField,
	'amber-halftone': AmberHalftone,
	'skeuomorphic-toggle': SkeuomorphicToggle,
	'gateway-flow': GatewayFlow,
	'interface-lines': InterfaceLines,
	'wireframe-forms': WireframeForms,
	'defense-lines': DefenseLines,
	'topo-field': TopoField,
	'diagnostics-panel': DiagnosticsPanel,
	'neuform-constellation-field': NeuformConstellationField,
	'portal-field': PortalField,
	'signal-particles': SignalParticles,
	'matrix-field': MatrixField,
	'override-grid': OverrideGrid,
	'neon-sign': NeonTypography,
	nebula: NebulaBackground,
	'fluid-field': FluidFieldBackground,
	'halftone-flow': HalftoneFlow,
	'ember-storm': EmberStorm,
	'engraved-certificate': EngravedCertificate,
	'neuform-woven-cloth': NeuformWovenCloth
};
