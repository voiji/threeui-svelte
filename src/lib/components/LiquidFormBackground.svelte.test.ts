import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/liquid-form/liquidFormRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/liquid-form/liquidFormRenderer.js')>();
	return {
		...actual,
		createLiquidFormRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import LiquidFormBackground from './LiquidFormBackground.svelte';

describe('LiquidFormBackground', () => {
	beforeEach(() => {
		created.length = 0;
		installFakeObservers();
		setDocumentHidden(false);
		installFakeAnimationFrames();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(LiquidFormBackground, { target: document.body, props: { speed: 2 } });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({
			speed: 2,
			morph: 1,
			noiseScale: 1,
			mouseAmount: 0.15,
			metal: 1,
			camera: 5.5,
			tintHue: 220,
			tintAmount: 0
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ morph: 1 });
		const component = mount(LiquidFormBackground, { target: document.body, props });
		flushSync();

		props.morph = 1.6;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().morph).toBe(1.6);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Form', metal: 0.5 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Form');
		expect(root.hasAttribute('metal')).toBe(false);
		unmount(component);
	});

	test('merges the class prop with the root classes', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(['threeui-background', 'liquid-form', 'hero']);
		expect(root.querySelector(':scope > canvas')).not.toBeNull();
		unmount(component);
	});

	test('leaves the canvas filter off when the tint amount is 0', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { tintHue: 100 }
		});

		expect(document.body.querySelector('canvas')!.style.filter).toBe('');
		unmount(component);
	});

	test('sets the canvas filter from the tint amount and hue', () => {
		const component = mount(LiquidFormBackground, {
			target: document.body,
			props: { tintAmount: 0.5, tintHue: 220 }
		});

		expect(document.body.querySelector('canvas')!.style.filter).toBe(
			'sepia(0.5) saturate(3.5) hue-rotate(185deg)'
		);
		unmount(component);
	});

	test('changes the canvas filter when the tint props change', () => {
		const props = $state({ tintAmount: 0.2, tintHue: 35 });
		const component = mount(LiquidFormBackground, { target: document.body, props });
		const canvas = document.body.querySelector('canvas')!;
		expect(canvas.style.filter).toBe('sepia(0.2) saturate(2) hue-rotate(0deg)');

		props.tintAmount = 0;
		flushSync();

		expect(canvas.style.filter).toBe('');
		unmount(component);
	});
});
