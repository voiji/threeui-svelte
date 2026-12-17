import type { ComponentProps } from 'svelte';
import type BellFieldBackground from '../../components/BellFieldBackground.svelte';
import type StreamConvergenceBackground from '../../components/StreamConvergenceBackground.svelte';
import type { BatchEffectComponentProps } from '../../neuform/batch.js';
import type { IsolatedEffectComponentProps } from '../../neuform/isolated.js';

// From PortalFieldCollection.tsx:8-40, with the props of the Svelte components.
export type PortalFieldVariant =
	| 'portal-field'
	| 'flow-field'
	| 'cloud-field'
	| 'bell-field'
	| 'stream-convergence';

type PortalVariantProps = Omit<BatchEffectComponentProps, 'variant'> & {
	variant?: 'portal-field';
};

type FlowVariantProps = Omit<BatchEffectComponentProps, 'variant'> & {
	variant: 'flow-field';
};

type CloudVariantProps = IsolatedEffectComponentProps & {
	variant: 'cloud-field';
};

type BellVariantProps = ComponentProps<typeof BellFieldBackground> & {
	variant: 'bell-field';
};

type StreamVariantProps = ComponentProps<typeof StreamConvergenceBackground> & {
	variant: 'stream-convergence';
};

export type PortalFieldCollectionProps =
	| PortalVariantProps
	| FlowVariantProps
	| CloudVariantProps
	| BellVariantProps
	| StreamVariantProps;
