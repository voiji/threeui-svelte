// StructureFlowCollection.tsx:11-25, :27-48, :50-88 and :92-144. The variant list, the props
// of each variant, and the variant record. Static imports replace React.lazy.
import type { Component, ComponentProps } from 'svelte';
import DataField from '../../components/DataField.svelte';
import DimensionalField from '../../components/DimensionalField.svelte';
import DotMatrixBackground from '../../components/DotMatrixBackground.svelte';
import EmberStorm from '../../components/EmberStorm.svelte';
import EmeraldHorizonBackground from '../../components/EmeraldHorizonBackground.svelte';
import ExpanseField from '../../components/ExpanseField.svelte';
import FluidFieldBackground from '../../components/FluidFieldBackground.svelte';
import FluxVortex from '../../components/FluxVortex.svelte';
import LogicCoreField from '../../components/LogicCoreField.svelte';
import NebulaBackground from '../../components/NebulaBackground.svelte';
import OrbitalSphereBackground from '../../components/OrbitalSphereBackground.svelte';
import TopologyField from '../../components/TopologyField.svelte';
import type { BatchEffectComponentProps } from '../../neuform/batch.js';
import type { CraftEffectComponentProps } from '../../neuform/craft.js';
import type { IsolatedEffectComponentProps } from '../../neuform/isolated.js';
import StructureFlowBackground from './StructureFlowBackground.svelte';

// StructureFlowCollection.tsx:11-25
export const STRUCTURE_FLOW_VARIANTS = [
	'structure-flow',
	'emerald-horizon',
	'orbital-sphere',
	'dot-matrix',
	'expanse-field',
	'logic-core',
	'dimensional-field',
	'data-field',
	'topology-field',
	'nebula',
	'fluid-field',
	'ember-storm',
	'flux-vortex'
] as const;

export type StructureFlowVariant = (typeof STRUCTURE_FLOW_VARIANTS)[number];

// StructureFlowCollection.tsx:29-48. React took the props type of each variant. The port takes
// the props of each component, which adds the attributes of its root element.
type StructureVariantProps = ComponentProps<typeof StructureFlowBackground> & { variant?: 'structure-flow' };
type EmeraldVariantProps = ComponentProps<typeof EmeraldHorizonBackground> & { variant: 'emerald-horizon' };
type OrbitalVariantProps = ComponentProps<typeof OrbitalSphereBackground> & { variant: 'orbital-sphere' };
type DotMatrixVariantProps = ComponentProps<typeof DotMatrixBackground> & { variant: 'dot-matrix' };
type IsolatedVariantProps = IsolatedEffectComponentProps & {
	variant: 'expanse-field' | 'logic-core' | 'dimensional-field' | 'data-field' | 'topology-field';
};
type CraftVariantProps = CraftEffectComponentProps & {
	variant: 'nebula' | 'fluid-field' | 'ember-storm';
};
type FluxVariantProps = BatchEffectComponentProps & { variant: 'flux-vortex' };

export type StructureFlowCollectionProps =
	| StructureVariantProps
	| EmeraldVariantProps
	| OrbitalVariantProps
	| DotMatrixVariantProps
	| IsolatedVariantProps
	| CraftVariantProps
	| FluxVariantProps;

// StructureFlowCollection.tsx:50-144. Each component takes the props that React passed to it:
// every prop of the collection except `variant`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const STRUCTURE_FLOW_COMPONENTS: Record<StructureFlowVariant, Component<any>> = {
	'structure-flow': StructureFlowBackground,
	'emerald-horizon': EmeraldHorizonBackground,
	'orbital-sphere': OrbitalSphereBackground,
	'dot-matrix': DotMatrixBackground,
	'expanse-field': ExpanseField,
	'logic-core': LogicCoreField,
	'dimensional-field': DimensionalField,
	'data-field': DataField,
	'topology-field': TopologyField,
	nebula: NebulaBackground,
	'fluid-field': FluidFieldBackground,
	'ember-storm': EmberStorm,
	'flux-vortex': FluxVortex
};

/**
 * StructureFlowCollection.tsx:142-143. React sent every name that it did not know to the first
 * variant. A name such as `toString` also counts as unknown, so `Object.hasOwn` does the lookup.
 */
export function resolveStructureFlowVariant(variant: string): StructureFlowVariant {
	return Object.hasOwn(STRUCTURE_FLOW_COMPONENTS, variant) ? (variant as StructureFlowVariant) : 'structure-flow';
}
