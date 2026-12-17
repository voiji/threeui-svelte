import type { ComponentProps } from 'svelte';
import type CondensationBackground from '../../components/CondensationBackground.svelte';
import type ElementsBackground from '../../components/ElementsBackground.svelte';
import type GenerativeTree from '../../components/GenerativeTree.svelte';
import type { ElementVariant } from './elementsBackground.js';

// From ElementsCollection.tsx:7-21, with the props of the Svelte components.
export type ElementsVariant = ElementVariant | 'condensation' | 'generative-tree';

type ElementVariantProps = Omit<ComponentProps<typeof ElementsBackground>, 'variant'> & {
	variant?: ElementVariant;
};

type CondensationVariantProps = ComponentProps<typeof CondensationBackground> & {
	variant: 'condensation';
};

type GenerativeTreeVariantProps = ComponentProps<typeof GenerativeTree> & {
	variant: 'generative-tree';
};

export type ElementsCollectionProps =
	| ElementVariantProps
	| CondensationVariantProps
	| GenerativeTreeVariantProps;
