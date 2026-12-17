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

vi.mock('../renderers/crt/crtRenderer.js', async (importOriginal) => {
	const actual = await importOriginal<typeof import('../renderers/crt/crtRenderer.js')>();
	return {
		...actual,
		createCrtRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import CrtBackground from './CrtBackground.svelte';

describe('CrtBackground', () => {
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
		const component = mount(CrtBackground, {
			target: document.body,
			props: { variant: 'nintendo', speed: 2 }
		});
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({
			variant: 'nintendo',
			speed: 2,
			typeSpeed: 1,
			motion: 1,
			brightness: 1,
			opacity: 1,
			hue: 0,
			saturation: 1
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ variant: 'terminal' as const, motion: 1 });
		const component = mount(CrtBackground, { target: document.body, props });
		flushSync();

		props.motion = 1.7;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().motion).toBe(1.7);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(CrtBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Screen', typeSpeed: 2 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Screen');
		expect(root.hasAttribute('typeSpeed')).toBe(false);
		unmount(component);
	});

	test('gives the root the default classes, in the React order, and the user class last', () => {
		const component = mount(CrtBackground, { target: document.body, props: { class: 'hero' } });
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(['threeui-background', 'crt', 'crt-terminal', 'hero']);
		expect(root.querySelector(':scope > canvas')).not.toBeNull();
		unmount(component);
	});

	test('sets the root background from the variant and the grade from the props', () => {
		const component = mount(CrtBackground, {
			target: document.body,
			props: { variant: 'blue-screen', opacity: 0.6, hue: 40, saturation: 1.5, brightness: 0.8 }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toContain('crt-blue-screen');
		expect(root.style.background).toBe('rgb(5, 10, 36)');
		expect(root.style.opacity).toBe('0.6');
		expect(root.style.filter).toBe('hue-rotate(40deg) saturate(1.5) brightness(0.8)');
		unmount(component);
	});

	test('changes the root class and background when the variant changes', () => {
		const props = $state<{ variant: 'terminal' | 'nintendo' }>({ variant: 'terminal' });
		const component = mount(CrtBackground, { target: document.body, props });
		const root = document.body.querySelector('div')!;
		expect(root.style.background).toBe('rgb(3, 16, 10)');

		props.variant = 'nintendo';
		flushSync();

		expect([...root.classList]).toContain('crt-nintendo');
		expect(root.style.background).toBe('rgb(10, 16, 48)');
		expect(created).toHaveLength(1);
		unmount(component);
	});

	test.each(['bogus', 'toString', 'constructor', '__proto__'])(
		'shows the terminal look for the unknown variant %s',
		(name) => {
			const component = mount(CrtBackground, {
				target: document.body,
				props: { variant: name as never }
			});
			const root = document.body.querySelector('div')!;

			expect([...root.classList]).toContain('crt-terminal');
			expect(root.style.background).toBe('rgb(3, 16, 10)');
			unmount(component);
		}
	);
});
