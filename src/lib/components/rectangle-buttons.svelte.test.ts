import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import { EFFECTS } from '../neuform/isolated.js';
import {
	RECTANGLE_BUTTON_VARIANTS,
	resolveRectangleButtonVariant,
	type RectangleButtonVariant
} from '../dom/rectangle-buttons/collection.js';
import SelectedPageButton from '../dom/rectangle-buttons/SelectedPageButton.svelte';
import { installFakeObservers } from '../test-utils/observers.js';
import RectangleButtons from './RectangleButtons.svelte';

// The tests pass unknown names and attachment keys, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedRectangleButtons = RectangleButtons as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedRectangleButtons, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// RectangleButtons.tsx:62-93. The ten Neuform isolated buttons and their effect definitions.
const NEUFORM_VARIANTS: [RectangleButtonVariant, keyof typeof EFFECTS][] = [
	['launch-button', 'launchButton'],
	['dot-border-button', 'dotBorderButton'],
	['floating-dots-cta', 'floatingDotsCta'],
	['sliding-text-cta', 'slidingTextCta'],
	['gradient-beam-cta', 'gradientBeamCta'],
	['gradient-pill-button', 'gradientPillButton'],
	['generate-button', 'generateButton'],
	['glassmorphism-cta', 'glassmorphismCta'],
	['spinning-border-button', 'spinningBorderButton'],
	['gradient-cta', 'gradientCta']
];

// RectangleButtons.tsx:599-635: variant, theme, button classes, button text.
const PAGE_VARIANTS: [RectangleButtonVariant, string, string[], string][] = [
	['trochil-signal', 'trochil', ['threeui-page-button', 'threeui-page-button--trochil'], 'Request access'],
	['attune-thermal', 'attune', ['threeui-page-button', 'threeui-page-button--attune'], 'Start free'],
	['tideform-outline', 'tideform', ['threeui-page-button', 'threeui-page-button--tideform'], 'See the work'],
	[
		'understory-arrow-pill',
		'understory',
		['threeui-page-button', 'threeui-page-button--arrow-pill', 'threeui-page-button--understory'],
		'Begin'
	],
	[
		'meridian-keycap-primary',
		'meridian',
		['threeui-page-button', 'threeui-page-button--meridian', 'threeui-page-button--meridian-primary'],
		'Start free'
	],
	[
		'meridian-keycap-secondary',
		'meridian',
		['threeui-page-button', 'threeui-page-button--meridian'],
		'Book a walkthrough'
	],
	[
		'halvorsen-arrow-pill',
		'halvorsen',
		['threeui-page-button', 'threeui-page-button--arrow-pill', 'threeui-page-button--halvorsen'],
		'See the work'
	],
	[
		'aster-glass-access',
		'aster',
		['threeui-page-button', 'threeui-page-button--aster', 'threeui-page-button--aster-access'],
		'Get access'
	],
	[
		'aster-glass-arrow',
		'aster',
		['threeui-page-button', 'threeui-page-button--aster', 'threeui-page-button--aster-arrow'],
		'Start free'
	]
];

// The LumenCta options. Only the two Lumen variants read them.
const LUMEN_OPTIONS = { label: 'Go', ring: false, disabled: true, type: 'submit' };

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

beforeEach(() => {
	installFakeObservers();
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('RectangleButtons variant lookup', () => {
	test('has the 22 React variants', () => {
		expect(Object.keys(RECTANGLE_BUTTON_VARIANTS)).toHaveLength(22);
		for (const [variant] of [...NEUFORM_VARIANTS, ...PAGE_VARIANTS]) {
			expect(resolveRectangleButtonVariant(variant)).toBe(variant);
		}
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty'])('%s falls back to dark-pill', (name) => {
		expect(resolveRectangleButtonVariant(name)).toBe('dark-pill');
	});
});

describe('RectangleButtons dark-pill', () => {
	test('is the default and renders the dark glass button', () => {
		const { component, root } = render();

		expect(reactClasses(root)).toEqual(['section-element', 'section-element--glass-button']);
		expect(root.dataset.mode).toBe('dark');
		expect(root.querySelector('.section-button__title')!.textContent).toBe('Sign up');
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test.each([
		['light', 'light'],
		['dark', 'dark'],
		['toString', 'dark']
	])('mode %s gives data-mode %s', (mode, expected) => {
		const { component, root } = render({ variant: 'dark-pill', mode });

		expect(root.dataset.mode).toBe(expected);
		unmount(component);
	});

	test('passes class, style and attributes, and keeps every option off the root', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			class: 'probe',
			style: 'margin: 3px',
			id: 'pill',
			hue: 20,
			saturation: 2,
			brightness: 0.5,
			onclick,
			...LUMEN_OPTIONS
		});

		expect(reactClasses(root)).toEqual(['section-element', 'section-element--glass-button', 'probe']);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('pill');
		for (const name of ['hue', 'saturation', 'brightness', 'label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		// React DarkGlassButton took no onClick.
		root.querySelector('button')!.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});

	test.each(['ice', 'toString', 'constructor'])('shows the dark pill for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		expect(root.classList.contains('section-element--glass-button')).toBe(true);
		unmount(component);
	});
});

describe('RectangleButtons Lumen variants', () => {
	test.each([
		['lumen-cta', 'primary'],
		['lumen-cta-ghost', 'ghost']
	])('%s renders LumenCta with the variant %s', (variant, lumenVariant) => {
		const { component, root } = render({ variant });

		expect(reactClasses(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(root.dataset.variant).toBe(lumenVariant);
		expect(root.querySelector('button')!.classList.contains('lumen-cta__button--ghost')).toBe(lumenVariant === 'ghost');
		unmount(component);
	});

	test('passes every other prop to LumenCta', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			variant: 'lumen-cta',
			mode: 'light',
			hue: 20,
			class: 'probe',
			onclick,
			label: 'Go',
			ring: false,
			type: 'submit'
		});
		const button = root.querySelector('button')!;

		expect(reactClasses(root)).toEqual(['lumen-cta', 'lumen-cta--light', 'probe']);
		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('20deg');
		expect(button.textContent!.trim()).toBe('Go');
		expect(button.type).toBe('submit');
		expect(root.querySelector('.lumen-cta__ring')).toBeNull();
		button.click();
		expect(onclick).toHaveBeenCalledOnce();
		unmount(component);
	});
});

describe('RectangleButtons Neuform variants', () => {
	test.each(NEUFORM_VARIANTS)('%s renders the isolated effect %s', (variant, key) => {
		const { component, root } = render({ variant, hue: 20, class: 'probe', mode: 'light' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(EFFECTS[key].title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.dataset.mode).toBe('light');
		unmount(component);
	});

	test('keeps the LumenCta options off the frame root', () => {
		const onclick = vi.fn();
		const { component, root } = render({ variant: 'launch-button', onclick, ...LUMEN_OPTIONS });

		for (const name of ['label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		root.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});
});

describe('RectangleButtons page-button variants', () => {
	test.each(PAGE_VARIANTS)('%s renders the %s stage and its button', (variant, theme, classes, text) => {
		const { component, root } = render({ variant });
		const button = root.querySelector('button')!;

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', `threeui-page-button-stage--${theme}`]);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.variant).toBe(variant);
		expect(root.children).toHaveLength(1);
		expect(reactClasses(button)).toEqual(classes);
		expect(button.type).toBe('button');
		expect(button.textContent).toBe(text);
		unmount(component);
	});

	test.each([
		['attune-thermal', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['tideform-outline', '0 0 21 9', 'M0 4.5h18M14.5 1.2 18.3 4.5l-3.8 3.3'],
		['understory-arrow-pill', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['halvorsen-arrow-pill', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['aster-glass-arrow', '0 0 12 12', 'M2 6h8M6.6 2.6 10 6 6.6 9.4']
	])('%s draws the React arrow icon', (variant, viewBox, path) => {
		const { component, root } = render({ variant });
		const svg = root.querySelector('button svg')!;

		expect(svg.getAttribute('viewBox')).toBe(viewBox);
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(svg.querySelector('path')!.getAttribute('d')).toBe(path);
		unmount(component);
	});

	test.each(['trochil-signal', 'aster-glass-access', 'meridian-keycap-primary', 'meridian-keycap-secondary'])(
		'%s has no arrow icon',
		(variant) => {
			const { component, root } = render({ variant });

			expect(root.querySelector('svg')).toBeNull();
			unmount(component);
		}
	);

	test('puts the arrow of the arrow pills in a disc, and the aster arrow in a chip', () => {
		const pill = render({ variant: 'understory-arrow-pill' });
		expect(pill.root.querySelector('.threeui-page-button__disc > svg')).not.toBeNull();
		unmount(pill.component);

		const aster = render({ variant: 'aster-glass-arrow' });
		expect(aster.root.querySelector('.threeui-page-button__chip > svg')).not.toBeNull();
		unmount(aster.component);
	});

	test('puts an empty LED in front of the meridian label', () => {
		const { component, root } = render({ variant: 'meridian-keycap-secondary' });
		const [led, label] = root.querySelector('button')!.children;

		expect(reactClasses(led)).toEqual(['threeui-page-button__led']);
		expect(led.childNodes).toHaveLength(0);
		expect(label.textContent).toBe('Book a walkthrough');
		unmount(component);
	});

	test.each(['light', 'toString'])('passes the mode %s to data-mode without a check, as React did', (mode) => {
		const { component, root } = render({ variant: 'tideform-outline', mode });

		expect(root.dataset.mode).toBe(mode);
		unmount(component);
	});

	test('passes class, style and attributes, and keeps every option off the stage', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			variant: 'aster-glass-access',
			class: 'probe',
			style: 'margin: 3px',
			id: 'stage',
			hue: 20,
			onclick,
			...LUMEN_OPTIONS
		});

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--aster', 'probe']);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('stage');
		for (const name of ['hue', 'label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		root.querySelector('button')!.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});

	test('runs an attachment on the stage', () => {
		const attach = vi.fn();
		const { component, root } = render({ variant: 'trochil-signal', [createAttachmentKey()]: attach });

		expect(attach).toHaveBeenCalledWith(root);
		unmount(component);
	});

	test('keeps one stage when the page variant changes', () => {
		const props = $state<{ variant: RectangleButtonVariant }>({ variant: 'trochil-signal' });
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();
		const stage = document.body.firstElementChild!;

		props.variant = 'halvorsen-arrow-pill';
		flushSync();

		expect(document.body.firstElementChild).toBe(stage);
		expect(reactClasses(stage)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--halvorsen']);
		expect(stage.querySelector('button')!.textContent).toBe('See the work');
		unmount(component);
	});

	test('follows a change of mode', () => {
		const props = $state<{ variant: RectangleButtonVariant; mode: 'light' | 'dark' }>({
			variant: 'understory-arrow-pill',
			mode: 'dark'
		});
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();

		props.mode = 'light';
		flushSync();

		expect((document.body.firstElementChild as HTMLElement).dataset.mode).toBe('light');
		unmount(component);
	});

	test('swaps the dark pill for a Neuform frame and back', () => {
		const props = $state<{ variant: RectangleButtonVariant }>({ variant: 'dark-pill' });
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();

		props.variant = 'gradient-cta';
		flushSync();
		expect(document.body.querySelector('iframe')!.title).toBe(EFFECTS.gradientCta.title);

		props.variant = 'dark-pill';
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('.section-element--glass-button')).not.toBeNull();
		unmount(component);
	});
});

describe('SelectedPageButton', () => {
	test('with no button variant, renders the trochil stage with no button, as React did', () => {
		const component = mount(SelectedPageButton, { target: document.body, props: {} as never });
		flushSync();
		const root = document.body.firstElementChild as HTMLElement;

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--trochil']);
		expect(root.children).toHaveLength(0);
		unmount(component);
	});
});

describe('package root', () => {
	test('exports RectangleButtons and not its internal components', () => {
		expect('RectangleButtons' in lib).toBe(true);
		expect('SelectedPageButton' in lib).toBe(false);
		expect('DarkGlassButton' in lib).toBe(false);
	});
});
