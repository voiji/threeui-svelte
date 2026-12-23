import { describe, expect, it } from 'vitest';
import { pageStates } from './contract.js';
import { READY_SHADERS, type ReadyShader, type ShaderControl } from './data.js';
import { controlsOf, defaultSettings, previewProps, settingsKey, UNUSED_CONTROL_KEYS } from './pageState.js';
import { getReadyShader, VISIBLE_READY_SHADERS } from './publicShaders.js';

const control = (key: string): ShaderControl => ({ kind: 'text', key, label: key, default: `${key}-default` });
const entry = (id: string, controls?: readonly ShaderControl[]) =>
	({ ...READY_SHADERS[0], id, controls }) as ReadyShader;
const variantOf = (id: string, controls?: readonly ShaderControl[]) => ({
	id,
	label: id,
	description: '',
	thumbnail: '',
	preview: '',
	props: { variant: id },
	controls
});

describe('controlsOf', () => {
	const parent = entry('parent', [control('parent')]);
	const all = [parent, entry('hidden', [control('hidden')]), entry('bare')];

	it("takes the variant's own controls first", () => {
		expect(controlsOf(parent, variantOf('hidden', [control('own')]), all).map(({ key }) => key)).toEqual(['own']);
	});

	it('takes the controls of the entry with the variant id next', () => {
		expect(controlsOf(parent, variantOf('hidden'), all).map(({ key }) => key)).toEqual(['hidden']);
	});

	it("falls back to the parent's controls", () => {
		expect(controlsOf(parent, variantOf('unknown'), all).map(({ key }) => key)).toEqual(['parent']);
		expect(controlsOf(parent, variantOf('bare'), all).map(({ key }) => key)).toEqual(['parent']);
		expect(controlsOf(parent, undefined, all).map(({ key }) => key)).toEqual(['parent']);
	});

	it('gives an empty list for an entry without controls', () => {
		expect(controlsOf(entry('bare'), undefined, all)).toEqual([]);
	});

	it('reads the hidden entries of the catalog by default', () => {
		const fromHidden = VISIBLE_READY_SHADERS.flatMap((shader) =>
			(shader.variants ?? []).filter((variant) => {
				const source = READY_SHADERS.find(({ id, variantOf }) => id === variant.id && variantOf);
				return !variant.controls && source?.controls && controlsOf(shader, variant) === source.controls;
			})
		);
		expect(fromHidden).toHaveLength(40);
	});
});

describe('page settings', () => {
	it('gives the default of each control', () => {
		expect(defaultSettings([control('a'), control('b')])).toEqual({ a: 'a-default', b: 'b-default' });
		expect(defaultSettings([])).toEqual({});
	});

	it('keeps one key for each variant, and "default" for an entry without variants', () => {
		const arc = getReadyShader('predictive-arc');
		expect(settingsKey(arc, arc.variants![1])).toBe(`predictive-arc:${arc.variants![1].id}`);
		expect(settingsKey(getReadyShader('sketchbook'), undefined)).toBe('sketchbook:default');
	});
});

describe('previewProps', () => {
	it('lets a setting replace the prop of the variant', () => {
		expect(previewProps(entry('parent'), variantOf('x'), { speed: 2 })).toEqual({ variant: 'x', speed: 2 });
		expect(previewProps(entry('parent'), variantOf('x'), { variant: 'y' })).toEqual({ variant: 'y' });
	});

	it('leaves out the unused keys, and keeps every other key of all 176 page states', () => {
		const states = pageStates(READY_SHADERS);
		let compared = 0;
		for (const shader of VISIBLE_READY_SHADERS) {
			for (const variant of shader.variants?.length ? shader.variants : [undefined]) {
				const state = states.find(({ id, variant: name }) => id === shader.id && name === (variant?.id ?? null))!;
				const unused = UNUSED_CONTROL_KEYS[shader.id]?.keys ?? [];
				const props = previewProps(shader, variant, defaultSettings(controlsOf(shader, variant)));
				expect(props).toEqual(Object.fromEntries(Object.entries(state.props).filter(([key]) => !unused.includes(key))));
				compared += 1;
			}
		}
		expect(compared).toBe(176);
	});
});
