import type { Component } from 'svelte';
import {
	AnimatedTopDock,
	DotMatrixBackground,
	EmeraldHorizonBackground,
	Gallery,
	OrbitalSphereBackground,
	SkeuomorphicToggleCollection,
	StructureFlowCollection,
	WarpFieldBackground
} from '#lib/three.js';
import StructureFlowBackground from '#lib/scenes/structure-flow/StructureFlowBackground.svelte';
import ModernToggle from '#lib/scenes/skeuomorphic-toggle/ModernToggle.svelte';
import ShaderToggle from '#lib/scenes/skeuomorphic-toggle/ShaderToggle.svelte';
import GlassToggle from '#lib/scenes/skeuomorphic-toggle/GlassToggle.svelte';
import { BookshelfScene, TempleNightScene } from '#lib/three.js';

/**
 * Every Three.js component, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const THREE_DEV_EFFECTS: Record<string, Component<any>> = {
	'orbital-sphere': OrbitalSphereBackground,
	'dot-matrix': DotMatrixBackground,
	'emerald-horizon': EmeraldHorizonBackground,
	'structure-flow-background': StructureFlowBackground,
	'warp-field': WarpFieldBackground,
	gallery: Gallery,
	'modern-toggle': ModernToggle,
	'shader-toggle': ShaderToggle,
	'glass-toggle': GlassToggle,
	'animated-top-dock': AnimatedTopDock,
	'structure-flow': StructureFlowCollection,
	'skeuomorphic-toggle': SkeuomorphicToggleCollection,
	bookshelf: BookshelfScene,
	'temple-night': TempleNightScene
};
