// SkeuomorphicToggleCollection.tsx:5-10, :12, :14-28, :30-46 and :50-87. The variant list, the props
// type, the variant record and the props that each variant gets. Static imports replace React.lazy.
import type { Component } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import SkeuomorphicToggle from '../../components/SkeuomorphicToggle.svelte';
import GlassToggle from './GlassToggle.svelte';
import ModernToggle from './ModernToggle.svelte';
import ShaderToggle from './ShaderToggle.svelte';
import type { ToggleModePreference } from './toggleMode.svelte.js';

// SkeuomorphicToggleCollection.tsx:5-10
export const SKEUOMORPHIC_TOGGLE_VARIANTS = ['skeuomorphic-toggle', 'modern', 'glass', 'shader'] as const;

// SkeuomorphicToggleCollection.tsx:12
export type SkeuomorphicToggleVariant = (typeof SKEUOMORPHIC_TOGGLE_VARIANTS)[number];

// SkeuomorphicToggleCollection.tsx:14-28
export type SkeuomorphicToggleCollectionOptions = {
	variant?: SkeuomorphicToggleVariant;
	mode?: ToggleModePreference;
	defaultOn?: boolean;
	label?: string;
	speed?: number;
	size?: number;
	opacity?: number;
	hue?: number;
	saturation?: number;
	brightness?: number;
	onChange?: (on: boolean) => void;
};

/** The options of the collection, and the attributes of the root element. `class` and `style` are among them. */
export type SkeuomorphicToggleCollectionProps = SkeuomorphicToggleCollectionOptions &
	Omit<HTMLAttributes<HTMLDivElement>, keyof SkeuomorphicToggleCollectionOptions>;

// SkeuomorphicToggleCollection.tsx:30-46 and :58-86
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SKEUOMORPHIC_TOGGLE_COMPONENTS: Record<SkeuomorphicToggleVariant, Component<any>> = {
	'skeuomorphic-toggle': SkeuomorphicToggle,
	modern: ModernToggle,
	glass: GlassToggle,
	shader: ShaderToggle
};

/**
 * SkeuomorphicToggleCollection.tsx:82-86. React sent every name that it did not know to the
 * packaged toggle. A name such as `toString` also counts as unknown, so `Object.hasOwn` does the lookup.
 */
export function resolveSkeuomorphicToggleVariant(variant: string): SkeuomorphicToggleVariant {
	return Object.hasOwn(SKEUOMORPHIC_TOGGLE_COMPONENTS, variant)
		? (variant as SkeuomorphicToggleVariant)
		: 'skeuomorphic-toggle';
}

/** The options that React took out of the rest props. Each variant gets some of them again. */
export type SkeuomorphicToggleNamedProps = Pick<
	SkeuomorphicToggleCollectionOptions,
	'defaultOn' | 'label' | 'speed' | 'onChange'
>;

/**
 * The props that `variant` gets. `rest` holds every prop except `variant`, `onChange`,
 * `defaultOn`, `label` and `speed`. It has the mode, the size and the color grade, the
 * attributes of the root element, `class`, `style` and the attachments.
 * - SkeuomorphicToggleCollection.tsx:58-64: the modern toggle gets no `speed`.
 * - SkeuomorphicToggleCollection.tsx:66-72 and :74-80: glass and shader get all four.
 * - SkeuomorphicToggleCollection.tsx:82-86: the packaged toggle gets only `speed`.
 */
export function skeuomorphicToggleProps(
	variant: SkeuomorphicToggleVariant,
	named: SkeuomorphicToggleNamedProps,
	rest: object
): Record<PropertyKey, unknown> {
	const { defaultOn, label, speed, onChange } = named;
	if (variant === 'modern') return { ...rest, defaultOn, label, onChange };
	if (variant === 'glass' || variant === 'shader') return { ...rest, defaultOn, label, speed, onChange };
	return { ...rest, speed };
}
