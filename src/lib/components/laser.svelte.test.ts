import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import * as batch from '../neuform/batch.js';
import LaserVariants from '../renderers/laser/LaserVariants.svelte';
import type { LaserVariant } from '../renderers/laser/collection.js';
import {
	LASER_VARIANT_DEFAULTS,
	type ThreeUILaserVariant
} from '../renderers/laser/laserVariantsRenderer.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import LaserCollection from './LaserCollection.svelte';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/laser/laserVariantsRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/laser/laserVariantsRenderer.js')>();
	return {
		...actual,
		createLaserVariantsRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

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

describe('LaserVariants', () => {
	test('passes the defaults merged with the props to the renderer', () => {
		const { component } = render(LaserVariants, { variant: 'prism-aperture', speed: 2 });

		expect(created[0].getOptions()).toEqual({
			...LASER_VARIANT_DEFAULTS,
			variant: 'prism-aperture',
			speed: 2
		});
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<{ variant: ThreeUILaserVariant; size: number }>({
			variant: 'vanishing-array',
			size: 1
		});
		const component = mount(LaserVariants, { target: document.body, props });
		flushSync();

		props.variant = 'halftone-relay';
		props.size = 2;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toMatchObject({ variant: 'halftone-relay', size: 2 });
		unmount(component);
	});

	test('has the React classes and background on its root', () => {
		const { component, root } = render(LaserVariants, { class: 'hero' });

		expect([...root.classList]).toEqual(['threeui-background', 'laser-variant', 'hero']);
		// jsdom normalizes the style. #020305 is rgb(2, 3, 5).
		expect(root.style.background).toBe('rgb(2, 3, 5)');
		unmount(component);
	});

	test('puts the user style after the background, so it wins', () => {
		const { component, root } = render(LaserVariants, { style: 'background: red' });

		expect(root.style.background).toBe('red');
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps the options off it', () => {
		const { component, root } = render(LaserVariants, {
			id: 'laser',
			'aria-label': 'Laser',
			variant: 'halftone-relay',
			speed: 2
		});

		expect(root.id).toBe('laser');
		expect(root.getAttribute('aria-label')).toBe('Laser');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('hides the canvas from pointers and assistive technology', () => {
		const { component, root } = render(LaserVariants);
		const canvas = root.querySelector('canvas')!;

		expect(canvas.getAttribute('aria-hidden')).toBe('true');
		expect(canvas.style.pointerEvents).toBe('none');
		expect(canvas.style.opacity).toBe('1');
		unmount(component);
	});

	test('clamps the canvas opacity, and follows a change', () => {
		const props = $state({ opacity: 0 });
		const component = mount(LaserVariants, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector('canvas')!;
		expect(canvas.style.opacity).toBe('0.05');

		props.opacity = 0.5;
		flushSync();
		expect(canvas.style.opacity).toBe('0.5');
		expect(created).toHaveLength(1);
		unmount(component);
	});
});

describe('LaserCollection', () => {
	test('shows the matrix field by default, with no laser renderer', () => {
		const { component, root } = render(LaserCollection, { size: 1.4, hue: 20, class: 'probe' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(batch.EFFECTS.matrixField.title);
		// MatrixField does not get the variant. The batch host keeps its own default, 'cube'.
		expect(frame.getAttribute('srcdoc')).toBe(
			batch.buildFocusedDocument(batch.EFFECTS.matrixField, {
				variant: 'cube',
				mode: 'dark',
				speed: 1,
				size: 1.4,
				gap: 2,
				length: 1,
				density: 1,
				strokeWidth: 1,
				opacity: 1
			})
		);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect([...root.classList]).toEqual(expect.arrayContaining(['neuform-frame', 'probe']));
		expect(created).toHaveLength(0);
		unmount(component);
	});

	test.each(['atmospheric-blade', 'vanishing-array', 'prism-aperture', 'halftone-relay'])(
		'%s shows LaserVariants with the variant and the other props',
		(variant) => {
			const { component, root } = render(LaserCollection, {
				variant,
				size: 1.4,
				hue: 20,
				class: 'probe'
			});

			expect([...root.classList]).toEqual(['threeui-background', 'laser-variant', 'probe']);
			expect(document.body.querySelector('iframe')).toBeNull();
			expect(created[0].getOptions()).toEqual({
				...LASER_VARIANT_DEFAULTS,
				variant,
				size: 1.4,
				hue: 20
			});
			unmount(component);
		}
	);

	// Plan decision 3: an unknown name, even an Object.prototype member, shows the default.
	test.each(['ice', 'toString'])('shows the matrix field for the unknown name %s', (variant) => {
		const { component, root } = render(LaserCollection, { variant });

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.matrixField.title);
		expect(created).toHaveLength(0);
		unmount(component);
	});

	test('keeps one laser renderer when the laser variant changes', () => {
		const props = $state<{ variant: LaserVariant }>({ variant: 'atmospheric-blade' });
		const component = mount(LaserCollection, { target: document.body, props });
		flushSync();

		props.variant = 'vanishing-array';
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().variant).toBe('vanishing-array');
		unmount(component);
	});

	test('swaps the matrix field for the laser variants', () => {
		const props = $state<{ variant: LaserVariant }>({ variant: 'matrix-field' });
		const component = mount(LaserCollection, { target: document.body, props });
		flushSync();
		expect(document.body.querySelector('iframe')).not.toBeNull();

		props.variant = 'halftone-relay';
		flushSync();

		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('.laser-variant')).not.toBeNull();
		expect(created[0].getOptions().variant).toBe('halftone-relay');
		unmount(component);
	});
});

describe('package root', () => {
	test('exports LaserCollection and not the internal LaserVariants', () => {
		expect('LaserCollection' in lib).toBe(true);
		expect('LaserVariants' in lib).toBe(false);
	});
});
