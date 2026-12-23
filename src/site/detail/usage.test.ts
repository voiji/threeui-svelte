import { compile, parse } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { controlsOf, defaultSettings, previewProps } from '../catalog/pageState.js';
import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { STATIC_PAGES } from '../catalog/staticPages.js';
import { usageText } from './usage.js';

const pages = VISIBLE_READY_SHADERS.flatMap((shader) =>
	(shader.variants?.length ? shader.variants : [undefined]).map((variant) => ({ shader, variant }))
);
const defaultsOf = (shader: ReadyShader, variant?: ShaderVariant) => defaultSettings(controlsOf(shader, variant));

/** The attribute names of the component in the text, from the Svelte parser. */
function attributesOf(text: string): string[] {
	const div = parse(text, { modern: true }).fragment.nodes.find((node) => node.type === 'RegularElement')!;
	const component = div.fragment.nodes.find((node) => node.type === 'Component')!;
	return component.attributes.map((attribute) => (attribute.type === 'Attribute' ? attribute.name : attribute.type));
}

describe('usageText', () => {
	it('gives a complete Svelte file', () => {
		const wireframe = getReadyShader('wireframe-forms');
		const variant = wireframe.variants![0];
		const text = usageText(wireframe, variant, defaultsOf(wireframe, variant));
		expect(text.split('\n').slice(0, 7)).toEqual([
			'<script lang="ts">',
			"\timport { WireframeForms } from '@voiji/threeui-svelte';",
			'</script>',
			'',
			'<div style="position: relative; height: 480px">',
			'\t<WireframeForms',
			`\t\tvariant="${variant.props.variant}"`
		]);
		expect(text.endsWith('\t/>\n</div>\n')).toBe(true);
	});

	it('imports a Three.js component from the three entry', () => {
		const gallery = getReadyShader('gallery');
		expect(usageText(gallery, undefined, defaultsOf(gallery))).toContain(
			"import { Gallery } from '@voiji/threeui-svelte/three';"
		);
	});

	it('compiles for all 176 page states, with each prop of the page once and no unused key', () => {
		expect(pages).toHaveLength(176);
		for (const { shader, variant } of pages) {
			const settings = defaultsOf(shader, variant);
			const text = usageText(shader, variant, settings);
			const label = `${shader.id} / ${variant?.id}`;
			expect(compile(text, { runes: true }).warnings, label).toEqual([]);
			const page = STATIC_PAGES[shader.id];
			expect(attributesOf(text), label).toEqual([
				...(page ? [page.prop] : []),
				...Object.keys(previewProps(shader, variant, settings))
			]);
		}
	});

	it('prints the default URL of a static entry, without a base path', () => {
		const sketchbook = getReadyShader('sketchbook');
		expect(usageText(sketchbook, undefined, {})).toContain('\t<Sketchbook assetBaseUrl="/sketchbook/" />\n');
		const badge = getReadyShader('spark-badge');
		expect(usageText(badge, badge.variants?.[0], {})).toContain('sourceUrl="/spark-badge.html"');
	});

	const entry = (props: ShaderVariant['props'], controls: ReadyShader['controls']) => {
		const variant = { id: 'none', label: '', description: '', thumbnail: '', preview: '', props } as ShaderVariant;
		return { shader: { ...getReadyShader('crt'), controls } as ReadyShader, variant };
	};

	it('prints a range with its digits, and takes the default of a missing setting', () => {
		const range = { label: '', min: 0, max: 4, step: 0.01 };
		const { shader, variant } = entry({}, [
			{ ...range, key: 'speed', digits: 2, default: 1 },
			{ ...range, key: 'count', digits: 0, default: 3 }
		]);
		const text = usageText(shader, variant, { speed: 1.5 });
		expect(text).toContain('\t\tspeed={1.50}\n');
		expect(text).toContain('\t\tcount={3}\n');
	});

	it.each([
		['plain text — #ff0000', 'label="plain text — #ff0000"'],
		['say "hi"', 'label={"say \\"hi\\""}'],
		['{value}', 'label={"{value}"}'],
		['A &amp; B', 'label={"A &amp; B"}'],
		['two\nlines', 'label={"two\\nlines"}']
	])('prints the text %j so that Svelte reads the same value', (value, printed) => {
		const { shader, variant } = entry({ loop: true, size: 2 }, [
			{ kind: 'text', key: 'label', label: '', default: '' }
		]);
		const text = usageText(shader, variant, { label: value });
		expect(text).toContain(`\t\tloop={true}\n\t\tsize={2}\n\t\t${printed}\n`);
		expect(() => compile(text, { runes: true })).not.toThrow();
	});
});
