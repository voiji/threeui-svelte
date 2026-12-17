import type { ComponentProps } from 'svelte';
import type EnergyOrb from '../energy-orb/EnergyOrb.svelte';

// From GlobeCollection.tsx:3-4, with the props of the Svelte component.
export type GlobeVariant = 'energy-orb';

export type GlobeCollectionProps = ComponentProps<typeof EnergyOrb> & { variant?: GlobeVariant };
