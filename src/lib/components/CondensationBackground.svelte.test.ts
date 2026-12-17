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

vi.mock('../renderers/condensation/condensationRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/condensation/condensationRenderer.js')>();
	return {
		...actual,
		createCondensationRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import CondensationBackground from './CondensationBackground.svelte';

describe('CondensationBackground', () => {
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
		const component = mount(CondensationBackground, { target: document.body, props: { speed: 2 } });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({ speed: 2, dropAmount: 1, opacity: 1 });
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(CondensationBackground, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().speed).toBe(3);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Rain', speed: 2 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Rain');
		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('merges the class prop with the root classes', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'condensation', 'hero'])
		);
		unmount(component);
	});

	test('applies the opacity option to the root style', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { opacity: 0.5 }
		});

		expect(document.body.querySelector('div')!.style.opacity).toBe('0.5');
		unmount(component);
	});
});
