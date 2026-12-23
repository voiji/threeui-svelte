import type { ReadyShader, ShaderControl, ShaderVariant } from '../catalog/data.js';
import { packageEntry } from '../catalog/packageEntry.js';
import {
	controlsOf,
	defaultSettings,
	previewProps,
	type PreviewSettings,
	type PropValue
} from '../catalog/pageState.js';
import { staticProps } from '../catalog/staticPages.js';

/** A quoted Svelte attribute reads "{" as an expression and "&" as an entity. */
const UNSAFE_IN_ATTRIBUTE = /["{}&<>\r\n]/;

function formatProp(key: string, value: PropValue, control: ShaderControl | undefined): string {
	if (control && (control.kind === undefined || control.kind === 'range')) {
		return `${key}={${Number(value).toFixed(control.digits)}}`;
	}
	if (typeof value !== 'string') return `${key}={${value}}`;
	return UNSAFE_IN_ATTRIBUTE.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`;
}

/** The text of the Usage tab: a complete Svelte file that shows the component with the current settings. */
export function usageText(shader: ReadyShader, variant: ShaderVariant | undefined, settings: PreviewSettings): string {
	const controls = controlsOf(shader, variant);
	const byKey = new Map(controls.map((control) => [control.key, control]));
	const props = {
		...staticProps(shader.id, (path) => path),
		...previewProps(shader, variant, { ...defaultSettings(controls), ...settings })
	};
	const attributes = Object.entries(props).map(([key, value]) => formatProp(key, value, byKey.get(key)));
	const name = shader.importName;
	const element =
		attributes.length > 1
			? [`\t<${name}`, ...attributes.map((attribute) => `\t\t${attribute}`), '\t/>']
			: [`\t<${[name, ...attributes].join(' ')} />`];
	return [
		'<script lang="ts">',
		`\timport { ${name} } from '${packageEntry(name)}';`,
		'</script>',
		'',
		// Some components are absolutely positioned, so the parent needs a position as well as a height.
		'<div style="position: relative; height: 480px">',
		...element,
		'</div>',
		''
	].join('\n');
}
