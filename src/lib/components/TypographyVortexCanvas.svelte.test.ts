import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installRecordingContexts } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

// The spy wraps the real renderer, so that the component runs the real code on a recording context.
vi.mock('../renderers/typography-vortex/typographyVortexRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/typography-vortex/typographyVortexRenderer.js')>();
	return {
		...actual,
		createTypographyVortexRenderer: vi.fn(
			(canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				return actual.createTypographyVortexRenderer(canvas, getOptions as never);
			}
		)
	};
});

import TypographyVortexCanvas from './TypographyVortexCanvas.svelte';

describe('TypographyVortexCanvas', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		created.length = 0;
		installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { speed: 2, mode: 'light' }
		});
		flushSync();

		expect(created[0].getOptions()).toEqual({
			mode: 'light',
			phrase: 'SABLE / SYSTEMS IN MOTION / ',
			speed: 2,
			ringGrowth: 1.21,
			opacity: 1,
			dissolveRadius: 1,
			particleAmount: 1,
			suctionDuration: 920
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().speed).toBe(3);
		unmount(component);
	});

	test('renders the root, the canvas and the hint as React did', () => {
		const component = mount(TypographyVortexCanvas, { target: document.body });
		const root = document.body.querySelector('div')!;
		const canvas = root.querySelector('canvas')!;

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['typography-vortex-component', 'typography-vortex-component--dark'])
		);
		expect(root.dataset).toMatchObject({
			mode: 'dark',
			dissolveState: 'ambient',
			suctionState: 'idle',
			particles: '0',
			dissolveStrength: '0.00'
		});
		expect(canvas.getAttribute('aria-label')).toBe('Interactive typography vortex');
		expect(root.querySelector('.typography-vortex-component__hint')!.textContent).toBe(
			'MOVE / DISSOLVE · CLICK / SUCTION'
		);
		unmount(component);
	});

	test('puts the mode in the class and in data-mode, and follows a mode change', () => {
		const props = $state<{ mode: 'dark' | 'light' }>({ mode: 'light' });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		const root = document.body.querySelector('div')!;

		expect(root.classList.contains('typography-vortex-component--light')).toBe(true);
		expect(root.dataset.mode).toBe('light');

		props.mode = 'dark';
		flushSync();

		expect(root.classList.contains('typography-vortex-component--light')).toBe(false);
		expect(root.classList.contains('typography-vortex-component--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		unmount(component);
	});

	test('puts the class prop after the root classes', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect(root.className).toMatch(
			/^typography-vortex-component typography-vortex-component--dark hero(\s|$)/
		);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(TypographyVortexCanvas, {
			target: document.body,
			props: { id: 'vortex', 'aria-label': 'Vortex', phrase: 'ORBIT ', suctionDuration: 500 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('vortex');
		expect(root.getAttribute('aria-label')).toBe('Vortex');
		expect(root.hasAttribute('phrase')).toBe(false);
		expect(root.hasAttribute('suctionduration')).toBe(false);
		unmount(component);
	});

	test('keeps the state that the renderer writes to the root when a prop changes', () => {
		const props = $state<{ mode: 'dark' | 'light' }>({ mode: 'dark' });
		const component = mount(TypographyVortexCanvas, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector('div')!;

		root.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0 }));
		for (let index = 1; index <= 5; index += 1) frames.step(index * 16);
		expect(root.dataset.dissolveState).toBe('active');

		props.mode = 'light';
		flushSync();

		expect(root.dataset.mode).toBe('light');
		expect(root.dataset.dissolveState).toBe('active');
		unmount(component);
	});

	test('stops listening to the pointer when it unmounts', () => {
		const component = mount(TypographyVortexCanvas, { target: document.body });
		flushSync();
		const root = document.body.querySelector('div')!;

		unmount(component);
		root.dispatchEvent(new MouseEvent('pointerdown', { clientX: 0, clientY: 0 }));

		expect(root.dataset.suctionState).toBe('idle');
	});
});
