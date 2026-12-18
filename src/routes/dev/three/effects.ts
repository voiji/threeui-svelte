import type { Component } from 'svelte';
import { OrbitalSphereBackground } from '#lib/three.js';
import GlassToggle from '#lib/scenes/skeuomorphic-toggle/GlassToggle.svelte';

/**
 * Every Three.js component, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const THREE_DEV_EFFECTS: Record<string, Component<any>> = {
	'orbital-sphere': OrbitalSphereBackground,
	'glass-toggle': GlassToggle,
};
