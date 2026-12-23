import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { shaderRoutePath } from '../routes.js';
import { readShaderMetrics } from '../shaderMetrics.js';
import { Shell } from '../shell/shell.svelte.js';
import FakeEffect, { lifecycle } from '../test-utils/FakeEffect.svelte';
import WithShell from '../test-utils/WithShell.svelte';
import ShaderDetail from './ShaderDetail.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

// A real component needs WebGL or a frame. The fake one prints its props.
vi.mock('../catalog/loaders.js', () => ({
	COMPONENT_LOADERS: new Proxy({}, { get: () => async () => ({ default: FakeEffect }) })
}));

const kage = getReadyShader('kage-landing-page');
const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');

class FakeObserver {
	observe() {}
	disconnect() {}
}

const writeText = vi.fn<(text: string) => Promise<void>>();

function render(initial: { shader: typeof sylva; variantId?: string }) {
	// The state object lets a test move to another page, as a client navigation does.
	const props = $state(initial);
	const app = mount(WithShell, {
		target: document.body,
		props: { shell: new Shell(), component: ShaderDetail, props }
	});
	flushSync();
	return { app, props };
}

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	await tick();
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const views = () => all('.metric-tag')[0].textContent?.trim();
const copies = () => all('.metric-tag')[1].textContent?.trim();
const shownProps = () => JSON.parse(one('.fake-effect').textContent!);
const usage = () => one('.source-code').textContent!;

function setHeadingFont(index: number) {
	const slider = one<HTMLInputElement>('input[id$="-headingFont"]');
	slider.value = String(index);
	slider.dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

describe('ShaderDetail', () => {
	beforeEach(() => {
		lifecycle.length = 0;
		writeText.mockReset().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		vi.stubGlobal('IntersectionObserver', FakeObserver);
		vi.stubGlobal('ResizeObserver', FakeObserver);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		Reflect.deleteProperty(navigator, 'clipboard');
		localStorage.clear();
		document.body.innerHTML = '';
	});

	it('shows the first variant for a route without a variant', () => {
		const { app } = render({ shader: predictive });
		const preview = one('main.doc#doc section.demo#usage > .preview.shader-preview.predictive-arc');
		expect(preview.getAttribute('data-variant')).toBe(predictive.variants![0].id);
		expect(one('.variant-option[aria-current="page"] .variant-option-label').textContent?.trim()).toBe(
			predictive.variants![0].label
		);
		unmount(app);
	});

	it('shows the routed variant', () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variantId: variant.id });
		expect(one('.preview').getAttribute('data-variant')).toBe(variant.id);
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`https://threeui.com${variant.thumbnail}`);
		unmount(app);
	});

	it('shows no variant picker for an entry with fewer than two variants', () => {
		const { app } = render({ shader: kage });
		expect(one('.variant-picker')).toBeNull();
		unmount(app);
	});

	it('gives a new setting to the preview and to the usage text, and resets it', async () => {
		const { app } = render({ shader: kage });
		await settle();
		expect(shownProps()).toMatchObject({ headingFont: 'onest', sourceUrl: '/landing-pages/kage.html' });
		expect(usage()).toContain('headingFont="onest"');

		setHeadingFont(1);
		expect(shownProps().headingFont).toBe('instrument-serif');
		expect(usage()).toContain('headingFont="instrument-serif"');
		expect(lifecycle).toEqual(['mount']);

		one<HTMLButtonElement>(`button[aria-label="Reset ${kage.label} props"]`).click();
		flushSync();
		expect(shownProps().headingFont).toBe('onest');
		expect(usage()).toContain('headingFont="onest"');
		unmount(app);
	});

	it('keeps the settings of each variant apart', () => {
		const range = (id: string) => one<HTMLInputElement>(`.shader-controls input[type="range"][id^="${id}"]`);
		const shader = getReadyShader('structure-flow');
		const [first, second] = shader.variants!;
		const { app, props } = render({ shader, variantId: first.id });
		const input = range(`${shader.id}-${first.id}-`);
		const initial = input.value;
		input.value = input.max;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(input.max).not.toBe(initial);

		props.variantId = second.id;
		flushSync();
		expect(range(`${shader.id}-${first.id}-`)).toBeNull();
		expect(range(`${shader.id}-${second.id}-`)).not.toBeNull();

		props.variantId = first.id;
		flushSync();
		expect(range(`${shader.id}-${first.id}-`).value).toBe(input.max);
		unmount(app);
	});

	it('records one view for each entry, and no view for a change of variant', () => {
		const { app, props } = render({ shader: predictive });
		expect(views()).toBe('1');
		props.variantId = predictive.variants![1].id;
		flushSync();
		expect(views()).toBe('1');
		props.shader = sylva;
		props.variantId = undefined;
		flushSync();
		expect(views()).toBe('1');
		expect(readShaderMetrics('predictive-arc').views).toBe(1);
		expect(readShaderMetrics('sylva-hero').views).toBe(1);
		unmount(app);
	});

	it('counts a copy of the prompt and of the usage text, and not a refused copy', async () => {
		const { app } = render({ shader: predictive });
		expect(copies()).toBe('0');
		one<HTMLButtonElement>('.export-primary').click();
		await settle();
		expect(copies()).toBe('1');
		expect(one('.toast').textContent).toBe('Prompt copied');

		one<HTMLButtonElement>('button[aria-label="Copy usage"]').click();
		await settle();
		expect(copies()).toBe('2');
		expect(writeText).toHaveBeenLastCalledWith(usage());

		writeText.mockRejectedValue(new Error('refused'));
		one<HTMLButtonElement>('.export-primary').click();
		await settle();
		expect(copies()).toBe('2');
		expect(readShaderMetrics('predictive-arc')).toEqual({ views: 1, copies: 2 });
		unmount(app);
	});

	it('collapses the tags again on a move to another entry', () => {
		const { app, props } = render({ shader: sylva });
		one<HTMLButtonElement>('.tag-toggle').click();
		flushSync();
		expect(one('.tag-toggle').getAttribute('aria-expanded')).toBe('true');
		props.shader = predictive;
		flushSync();
		expect(one('.tag-toggle').getAttribute('aria-expanded')).toBe('false');
		unmount(app);
	});

	it('shows the contract, the third install step of a static entry, and a target for each link of the list', () => {
		const { app } = render({ shader: kage });
		expect(all('#contract + .table-wrap tbody tr')).toHaveLength(kage.contract.length);
		expect(all('.steps .step')).toHaveLength(3);
		const targets = all('.toc a').map((link) => link.getAttribute('href')!);
		expect(targets).toEqual(['#usage', '#contract', '#installation', '#integrity']);
		for (const target of targets) expect(one(target), target).not.toBeNull();
		unmount(app);
	});

	it('links the previous and the next entry', () => {
		const links = () => all('.pager a').map((link) => link.getAttribute('href'));
		const last = VISIBLE_READY_SHADERS.length - 1;
		const { app, props } = render({ shader: VISIBLE_READY_SHADERS[0] });
		expect(links()).toEqual([shaderRoutePath(VISIBLE_READY_SHADERS[1])]);
		props.shader = VISIBLE_READY_SHADERS[1];
		flushSync();
		expect(links()).toEqual([0, 2].map((index) => shaderRoutePath(VISIBLE_READY_SHADERS[index])));
		props.shader = VISIBLE_READY_SHADERS[last];
		flushSync();
		expect(links()).toEqual([shaderRoutePath(VISIBLE_READY_SHADERS[last - 1])]);
		unmount(app);
	});

	it('renders every page state without a duplicate id', () => {
		const { app, props } = render({ shader: VISIBLE_READY_SHADERS[0] });
		for (const shader of VISIBLE_READY_SHADERS) {
			for (const variantId of shader.variants?.map((variant) => variant.id) ?? [undefined]) {
				props.shader = shader;
				props.variantId = variantId;
				flushSync();
				const ids = all('[id]').map((element) => element.id);
				expect(ids.length, `${shader.id} ${variantId}`).toBe(new Set(ids).size);
			}
		}
		unmount(app);
	});
});
