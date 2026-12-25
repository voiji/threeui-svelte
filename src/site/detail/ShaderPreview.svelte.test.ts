import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { getReadyShader } from '../catalog/publicShaders.js';
import FakeEffect, { lifecycle } from '../test-utils/FakeEffect.svelte';
import ShaderPreview from './ShaderPreview.svelte';

// The jsdom build of $app/env/public needs the dev server. The base path shows in the static pages.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('../shell/siteUrl.js', () => ({
	siteHref: (path: string) => `/base${path}`,
	mediaHref: (url: string) => (url.startsWith('/') ? `/base${url}` : url)
}));

const loaders = vi.hoisted(() => ({}) as Record<string, ReturnType<typeof vi.fn>>);
vi.mock('../catalog/loaders.js', () => ({ COMPONENT_LOADERS: loaders }));

const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');
const sparkBadge = getReadyShader('spark-badge');

type Props = { shader: ReadyShader; variant?: ShaderVariant; props: Record<string, unknown> };

function render(initial: Props) {
	const props = $state(initial);
	const app = mount(ShaderPreview, { target: document.body, props });
	flushSync();
	return { app, props };
}

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	await tick();
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const shownProps = () => JSON.parse(one('.fake-effect').textContent!);

describe('ShaderPreview', () => {
	beforeEach(() => {
		lifecycle.length = 0;
		for (const id of ['sylva-hero', 'predictive-arc', 'spark-badge']) {
			loaders[id] = vi.fn(async () => ({ default: FakeEffect }));
		}
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				observe() {}
				disconnect() {}
			}
		);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows the thumbnail of the variant, and then the component', async () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variant, props: { speed: 2 } });
		const preview = one('.preview.shader-preview.predictive-arc');
		expect(preview.dataset.variant).toBe(variant.id);
		expect(preview.classList.contains('tall-page-preview')).toBe(false);
		const image = preview.querySelector('img.preview-thumbnail')!;
		expect(image.getAttribute('src')).toBe(`/base${variant.thumbnail}`);
		expect(image.getAttribute('alt')).toBe(`${predictive.label} — ${variant.label} preview`);
		expect(one('.tools')).toBeNull();

		await settle();
		expect(one('img.preview-thumbnail')).toBeNull();
		expect(shownProps()).toEqual({ speed: 2 });
		expect(one('.preview-fps-meter')).not.toBeNull();
		expect(loaders['predictive-arc']).toHaveBeenCalledTimes(1);
		expect(loaders['sylva-hero']).not.toHaveBeenCalled();
		unmount(app);
	});

	it('gives a Hero or a Landing Pages entry the tall preview', () => {
		const { app } = render({ shader: sylva, props: {} });
		expect(one('.preview').classList.contains('tall-page-preview')).toBe(true);
		unmount(app);
	});

	it('gives a static entry the address of its page with the base path', async () => {
		const { app } = render({ shader: sparkBadge, props: {} });
		await settle();
		expect(shownProps()).toEqual({ sourceUrl: '/base/spark-badge.html' });
		unmount(app);
	});

	it('keeps the component for a new setting, and mounts it again for a variant or a restart', async () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0], props: { speed: 1 } });
		await settle();
		props.props = { speed: 3 };
		flushSync();
		expect(shownProps()).toEqual({ speed: 3 });
		expect(lifecycle).toEqual(['mount']);

		one<HTMLButtonElement>('button[aria-label="Restart animation"]').click();
		flushSync();
		expect(lifecycle).toEqual(['mount', 'unmount', 'mount']);

		props.variant = predictive.variants![1];
		flushSync();
		expect(lifecycle).toEqual(['mount', 'unmount', 'mount', 'unmount', 'mount']);
		expect(one('.preview').dataset.variant).toBe(predictive.variants![1].id);
		expect(loaders['predictive-arc']).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('shows the thumbnail of the next entry until its component is there', async () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0], props: {} });
		await settle();
		props.shader = sylva;
		props.variant = undefined;
		flushSync();
		expect(one('.fake-effect')).toBeNull();
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`/base${sylva.thumbnail}`);
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});

	it('ignores a component that arrives after a move to another entry', async () => {
		let finish!: (module: { default: typeof FakeEffect }) => void;
		loaders['predictive-arc'] = vi.fn(() => new Promise((resolve) => (finish = resolve)));
		const { app, props } = render({ shader: predictive, props: {} });
		props.shader = sylva;
		flushSync();
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		finish({ default: FakeEffect });
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		expect(lifecycle).toEqual(['mount']);
		unmount(app);
	});

	it('shows a message when the component does not load', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		loaders['predictive-arc'] = vi.fn(async () => {
			throw new Error('offline');
		});
		const { app, props } = render({ shader: predictive, props: {} });
		await settle();
		expect(one('.preview [role="status"]').textContent).toBe(
			'The preview could not load. Reload the page to try again.'
		);
		expect(one('.tools')).toBeNull();
		expect(log).toHaveBeenCalledWith(expect.objectContaining({ message: 'offline' }));

		props.shader = sylva;
		flushSync();
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});

	it('shows a message when the component throws, and a restart mounts it again', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const { app, props } = render({ shader: predictive, props: { fail: true } });
		await settle();
		expect(one('.preview [role="status"]').textContent).toBe('The preview stopped because of an error.');
		expect(one('.preview-fps-meter')).toBeNull();
		expect(log).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('render failed') }));

		props.props = { fail: false };
		flushSync();
		one<HTMLButtonElement>('button[aria-label="Restart animation"]').click();
		flushSync();
		expect(one('.preview [role="status"]')).toBeNull();
		expect(one('.preview-fps-meter')).not.toBeNull();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});
});
