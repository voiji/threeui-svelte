// scripts/generate-catalog-contract.mjs loads this module in plain Node, which does not map .js to .ts.
// So the value imports here and in contract.ts name the .ts file.
import { READY_SHADERS, type ReadyShader, type ShaderControl, type ShaderVariant } from './data.ts';

export type PropValue = boolean | number | string;

/** The value of one control. A range gives a number, and every other control gives a string. */
export type SettingValue = number | string;

/** The control values of one page state, by control key. */
export type PreviewSettings = Readonly<Record<string, SettingValue>>;

/**
 * Catalog keys that are not props of the component. React shows these controls, and they do
 * nothing there either (plan 4a measurement M1). The contract file leaves them out, and it checks
 * that each one is still not a prop.
 */
export const UNUSED_CONTROL_KEYS: Readonly<Record<string, { keys: readonly string[]; removeWhen: string }>> = {
	'sylva-hero': {
		keys: ['variant'],
		removeWhen: 'SylvaHero gains a variant prop, or the data drops the variant prop of living-green.'
	},
	'meng-to-sketchbook-landing-page': {
		keys: [
			'headingFont',
			'bodyFont',
			'headingWeight',
			'bodyWeight',
			'primaryColor',
			'headingSize',
			'bodySize',
			'headingLetterSpacing'
		],
		removeWhen: 'MengToSketchbookLandingPage gains the typography props, or the data drops these controls.'
	},
	'spark-badge': {
		keys: ['speed', 'particleAmount', 'rainAmount', 'turbulence', 'spread'],
		removeWhen: 'SparkBadge gains these props, or the data drops these controls.'
	}
};

/**
 * The controls of a page state: the variant's own, else those of the entry with the variant id, else
 * the parent's (React `ShaderDocumentation.tsx:197-199`). 40 variants take their controls from a
 * hidden entry, so `shaders` must hold all entries.
 */
export function controlsOf(
	shader: ReadyShader,
	variant: ShaderVariant | undefined,
	shaders: readonly ReadyShader[] = READY_SHADERS
): readonly ShaderControl[] {
	const variantEntry = variant && shaders.find((entry) => entry.id === variant.id);
	return variant?.controls ?? variantEntry?.controls ?? shader.controls ?? [];
}

export function defaultSettings(controls: readonly ShaderControl[]): PreviewSettings {
	return Object.fromEntries(controls.map((control) => [control.key, control.default]));
}

/** The key under which the page keeps the settings of one variant. */
export function settingsKey(shader: ReadyShader, variant: ShaderVariant | undefined): string {
	return `${shader.id}:${variant?.id ?? 'default'}`;
}

/** The props of an entry without the keys that its component does not have. */
export function withoutUnusedKeys(id: string, props: Readonly<Record<string, PropValue>>): Record<string, PropValue> {
	const unused = UNUSED_CONTROL_KEYS[id]?.keys ?? [];
	return Object.fromEntries(Object.entries(props).filter(([key]) => !unused.includes(key)));
}

/** The props that the preview and the usage text give to the component. */
export function previewProps(
	shader: ReadyShader,
	variant: ShaderVariant | undefined,
	settings: PreviewSettings
): Record<string, PropValue> {
	return withoutUnusedKeys(shader.id, { ...variant?.props, ...settings });
}
