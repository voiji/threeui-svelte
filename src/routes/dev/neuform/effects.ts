import type { Component } from 'svelte';
import { ConnectivityGraph, ParticleDrift } from '#lib';

/** Every Neuform effect, by catalog id. The test route and the parity tool use these ids. */
export const NEUFORM_DEV_EFFECTS: Record<string, Component<any>> = {
	'particle-drift': ParticleDrift,
	'connectivity-graph': ConnectivityGraph
};
