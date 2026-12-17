// RectangleButtons.tsx:1-109 and :650-680. The variant record, the variant guard, and the props
// that each variant gets.
import type { Component, ComponentProps } from 'svelte';
import DotBorderButton from '../../components/DotBorderButton.svelte';
import FloatingDotsCta from '../../components/FloatingDotsCta.svelte';
import GenerateButton from '../../components/GenerateButton.svelte';
import GlassmorphismCta from '../../components/GlassmorphismCta.svelte';
import GradientBeamCta from '../../components/GradientBeamCta.svelte';
import GradientCta from '../../components/GradientCta.svelte';
import GradientPillButton from '../../components/GradientPillButton.svelte';
import LaunchButton from '../../components/LaunchButton.svelte';
import LumenCta from '../../components/LumenCta.svelte';
import SlidingTextCta from '../../components/SlidingTextCta.svelte';
import SpinningBorderButton from '../../components/SpinningBorderButton.svelte';
import type { NeuformIsolatedEffectProps } from '../../neuform/isolated.js';
import DarkGlassButton from '../section-elements/DarkGlassButton.svelte';
import SelectedPageButton from './SelectedPageButton.svelte';

// RectangleButtons.tsx:10-32
export type RectangleButtonVariant =
	| 'dark-pill'
	| 'launch-button'
	| 'dot-border-button'
	| 'floating-dots-cta'
	| 'sliding-text-cta'
	| 'gradient-beam-cta'
	| 'gradient-pill-button'
	| 'generate-button'
	| 'glassmorphism-cta'
	| 'spinning-border-button'
	| 'gradient-cta'
	| 'lumen-cta'
	| 'lumen-cta-ghost'
	| 'trochil-signal'
	| 'attune-thermal'
	| 'tideform-outline'
	| 'understory-arrow-pill'
	| 'meridian-keycap-primary'
	| 'meridian-keycap-secondary'
	| 'halvorsen-arrow-pill'
	| 'aster-glass-access'
	| 'aster-glass-arrow';

// RectangleButtons.tsx:34-45
export type SelectedPageButtonVariant = Extract<
	RectangleButtonVariant,
	| 'trochil-signal'
	| 'attune-thermal'
	| 'tideform-outline'
	| 'understory-arrow-pill'
	| 'meridian-keycap-primary'
	| 'meridian-keycap-secondary'
	| 'halvorsen-arrow-pill'
	| 'aster-glass-access'
	| 'aster-glass-arrow'
>;

// RectangleButtons.tsx:52-56. React joined SectionCompositionProps, NeuformIsolatedEffectProps
// and LumenCtaProps. The port takes the LumenCta props from the component, which adds the
// attributes of the root element, class and style included.
export type RectangleButtonsProps = NeuformIsolatedEffectProps &
	Omit<ComponentProps<typeof LumenCta>, 'variant'> & {
		variant?: RectangleButtonVariant;
	};

// RectangleButtons.tsx:58-93. Static imports replace React.lazy.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const RECTANGLE_BUTTON_VARIANTS: Record<RectangleButtonVariant, Component<any>> = {
	'dark-pill': DarkGlassButton,
	'launch-button': LaunchButton,
	'dot-border-button': DotBorderButton,
	'floating-dots-cta': FloatingDotsCta,
	'sliding-text-cta': SlidingTextCta,
	'gradient-beam-cta': GradientBeamCta,
	'gradient-pill-button': GradientPillButton,
	'generate-button': GenerateButton,
	'glassmorphism-cta': GlassmorphismCta,
	'spinning-border-button': SpinningBorderButton,
	'gradient-cta': GradientCta,
	'lumen-cta': LumenCta,
	'lumen-cta-ghost': LumenCta,
	'trochil-signal': SelectedPageButton,
	'attune-thermal': SelectedPageButton,
	'tideform-outline': SelectedPageButton,
	'understory-arrow-pill': SelectedPageButton,
	'meridian-keycap-primary': SelectedPageButton,
	'meridian-keycap-secondary': SelectedPageButton,
	'halvorsen-arrow-pill': SelectedPageButton,
	'aster-glass-access': SelectedPageButton,
	'aster-glass-arrow': SelectedPageButton
};

// RectangleButtons.tsx:95-105
const SELECTED_PAGE_BUTTON_VARIANTS = new Set<RectangleButtonVariant>([
	'trochil-signal',
	'attune-thermal',
	'tideform-outline',
	'understory-arrow-pill',
	'meridian-keycap-primary',
	'meridian-keycap-secondary',
	'halvorsen-arrow-pill',
	'aster-glass-access',
	'aster-glass-arrow'
]);

// RectangleButtons.tsx:107-109
export function isSelectedPageButtonVariant(variant: RectangleButtonVariant): variant is SelectedPageButtonVariant {
	return SELECTED_PAGE_BUTTON_VARIANTS.has(variant);
}

/** An unknown name, such as `toString`, falls back to the React default `dark-pill`. */
export function resolveRectangleButtonVariant(variant: string): RectangleButtonVariant {
	return Object.hasOwn(RECTANGLE_BUTTON_VARIANTS, variant) ? (variant as RectangleButtonVariant) : 'dark-pill';
}

/** The LumenCta options that no other variant reads. */
const LUMEN_ONLY_OPTIONS = ['label', 'ring', 'disabled', 'type', 'onclick'];
/** Every option of the collection. What is left is the attributes of the root element. */
const OPTIONS = ['mode', 'hue', 'saturation', 'brightness', ...LUMEN_ONLY_OPTIONS];

/** A copy of `props` without `keys`. Symbol keys from `{@attach}` stay. */
function without(props: object, keys: readonly string[]): Record<PropertyKey, unknown> {
	const source = props as Record<PropertyKey, unknown>;
	const result: Record<PropertyKey, unknown> = {};
	for (const key of Reflect.ownKeys(source)) {
		if (typeof key === 'string' && keys.includes(key)) continue;
		result[key] = source[key];
	}
	return result;
}

/**
 * The props that `variant` gets, from the collection props without `variant`.
 * React passed `className` and `style` by name. In the port they are part of the attributes.
 */
export function rectangleButtonProps(
	variant: RectangleButtonVariant,
	props: Omit<RectangleButtonsProps, 'variant'>
): Record<PropertyKey, unknown> {
	// RectangleButtons.tsx:651-653
	if (variant === 'dark-pill') {
		return { ...without(props, OPTIONS), mode: props.mode === 'light' ? 'light' : 'dark' };
	}

	// RectangleButtons.tsx:655-661
	if (variant === 'lumen-cta' || variant === 'lumen-cta-ghost') {
		return { ...props, variant: variant === 'lumen-cta-ghost' ? 'ghost' : 'primary' };
	}

	// RectangleButtons.tsx:663-672
	if (isSelectedPageButtonVariant(variant)) {
		return { ...without(props, OPTIONS), variant, mode: props.mode };
	}

	// RectangleButtons.tsx:674-679. React spread every prop, and the Neuform effect read only its
	// own. In the port, an unread prop lands on the frame root, so the LumenCta options stay out.
	return without(props, LUMEN_ONLY_OPTIONS);
}
