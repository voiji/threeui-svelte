import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import { readShaderMetrics } from '../shaderMetrics.js';
import { Shell } from '../shell/shell.svelte.js';
import WithShell from '../test-utils/WithShell.svelte';
import ShaderDetail from './ShaderDetail.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');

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

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const views = () => one('.metric-tag').textContent?.trim();

describe('ShaderDetail', () => {
	afterEach(() => {
		localStorage.clear();
		document.body.innerHTML = '';
	});

	it('shows the thumbnail of the first variant where plan 4c puts the preview', () => {
		const { app } = render({ shader: predictive });
		const preview = one('main.doc#doc section.demo#usage > .preview.shader-preview.predictive-arc');
		expect(preview.getAttribute('data-variant')).toBe(predictive.variants![0].id);
		expect(preview.classList.contains('tall-page-preview')).toBe(false);
		const image = preview.querySelector('img.preview-thumbnail')!;
		expect(image.getAttribute('src')).toBe(`https://threeui.com${predictive.variants![0].thumbnail}`);
		expect(image.getAttribute('alt')).toBe(`${predictive.label} — ${predictive.variants![0].label} preview`);
		unmount(app);
	});

	it('shows the thumbnail of the routed variant', () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variantId: variant.id });
		expect(one('.preview').getAttribute('data-variant')).toBe(variant.id);
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`https://threeui.com${variant.thumbnail}`);
		unmount(app);
	});

	it('gives a Hero or a Landing Pages entry the tall preview', () => {
		const { app } = render({ shader: sylva });
		expect(one('.preview').classList.contains('tall-page-preview')).toBe(true);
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
});
