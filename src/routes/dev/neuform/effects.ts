import type { Component } from 'svelte';
import { ConnectivityGraph, ParticleDrift } from '#lib';
import { ExpanseField, LogicCoreField, IgnitionButton, InductionButton, PlasmaButton, TactileButton, ThinkingButton, SlidingTextCta, FloatingDotsCta, LaunchButton, DotBorderButton, GradientCta, SpinningBorderButton, GlassmorphismCta, GenerateButton, GradientPillButton, GradientBeamCta, ThreeUIIntro, ParticleWordmark, AudioWordmark, DimensionalField, CloudField, DataField, TopologyField, VoidField } from '#lib';
import StarPortal from '#lib/neuform/effects/StarPortal.svelte';

/** Every Neuform effect, by catalog id. The test route and the parity tool use these ids. */
export const NEUFORM_DEV_EFFECTS: Record<string, Component<any>> = {
	'particle-drift': ParticleDrift,
	'connectivity-graph': ConnectivityGraph,
	'expanse-field': ExpanseField,
	'logic-core': LogicCoreField,
	'ignition-button': IgnitionButton,
	'induction-button': InductionButton,
	'plasma-button': PlasmaButton,
	'tactile-button': TactileButton,
	'thinking-button': ThinkingButton,
	'sliding-text-cta': SlidingTextCta,
	'floating-dots-cta': FloatingDotsCta,
	'launch-button': LaunchButton,
	'dot-border-button': DotBorderButton,
	'gradient-cta': GradientCta,
	'spinning-border-button': SpinningBorderButton,
	'glassmorphism-cta': GlassmorphismCta,
	'generate-button': GenerateButton,
	'gradient-pill-button': GradientPillButton,
	'gradient-beam-cta': GradientBeamCta,
	'threeui-intro': ThreeUIIntro,
	'particle-wordmark': ParticleWordmark,
	'audio-wordmark': AudioWordmark,
	'dimensional-field': DimensionalField,
	'cloud-field': CloudField,
	'data-field': DataField,
	'topology-field': TopologyField,
	'void-field': VoidField,
	'star-portal': StarPortal
};
