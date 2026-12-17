import type { ComponentProps } from 'svelte';
import type AmberHalftone from '../../components/AmberHalftone.svelte';
import type HalftoneFlow from '../../components/HalftoneFlow.svelte';
import type RibbonFieldBackground from '../../components/RibbonFieldBackground.svelte';
import type VoidField from '../../components/VoidField.svelte';
import type SignalParticles from '../../neuform/effects/SignalParticles.svelte';
import type DataPixelArcCanvas from '../data-pixel-arc/DataPixelArcCanvas.svelte';
import type PredictiveArcBackground from './PredictiveArcBackground.svelte';

// From PredictiveArcCanvas.tsx:13-31, with the props of the Svelte components.
export type PredictiveArcCoreVariant = 'predictive' | 'data-pixel' | 'signal-particles' | 'override-grid';

type PredictiveVariantProps = ComponentProps<typeof PredictiveArcBackground> & {
	variant?: 'predictive';
};

type DataPixelVariantProps = ComponentProps<typeof DataPixelArcCanvas> & {
	variant: 'data-pixel';
};

// The batch effects have a variant prop of their own. React replaced it, so the core removes it.
type BatchVariantProps = Omit<ComponentProps<typeof SignalParticles>, 'variant'> & {
	variant: 'signal-particles' | 'override-grid';
};

export type PredictiveArcCoreProps = PredictiveVariantProps | DataPixelVariantProps | BatchVariantProps;

// From PredictiveArcCollection.tsx:13-36.
export type PredictiveArcVariant =
	| PredictiveArcCoreVariant
	| 'ribbon-field'
	| 'void-field'
	| 'halftone-flow'
	| 'amber-halftone';

type RibbonFieldVariantProps = ComponentProps<typeof RibbonFieldBackground> & {
	variant: 'ribbon-field';
};

type VoidFieldVariantProps = ComponentProps<typeof VoidField> & {
	variant: 'void-field';
};

type HalftoneFlowVariantProps = ComponentProps<typeof HalftoneFlow> & {
	variant: 'halftone-flow';
};

type AmberHalftoneVariantProps = Omit<ComponentProps<typeof AmberHalftone>, 'variant'> & {
	variant: 'amber-halftone';
};

export type PredictiveArcCanvasProps =
	| PredictiveArcCoreProps
	| RibbonFieldVariantProps
	| VoidFieldVariantProps
	| HalftoneFlowVariantProps
	| AmberHalftoneVariantProps;
