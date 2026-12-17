import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import {
	CIRCLE_BUTTON_DEFAULTS,
	LABELS,
	clamp,
	type CircleButtonsProps
} from '../dom/circle-buttons/circleButtons.js';
import CircleButtons from './CircleButtons.svelte';

let component: ReturnType<typeof mount> | undefined;

function render(props: CircleButtonsProps = {}) {
	component = mount(CircleButtons, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
	const button = root.querySelector<HTMLButtonElement>(':scope > button')!;
	return { root, button };
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	document.body.innerHTML = '';
});

describe('circleButtons module', () => {
	test('keeps the React defaults and labels', () => {
		expect(CIRCLE_BUTTON_DEFAULTS).toEqual({
			variant: 'play',
			mode: 'dark',
			hue: 0,
			saturation: 1,
			brightness: 1
		});
		expect(LABELS).toEqual({ play: 'Play', plus: 'Add', mail: 'Send mail' });
	});

	test('clamp keeps a value inside its range', () => {
		expect(clamp(5, 0, 2)).toBe(2);
		expect(clamp(-5, 0, 2)).toBe(0);
		expect(clamp(1.5, 0, 2)).toBe(1.5);
	});
});

describe('CircleButtons', () => {
	test('renders the React markup with no props', () => {
		const { root, button } = render();

		expect(root.classList.value.split(' ').filter((name) => !name.startsWith('svelte-'))).toEqual([
			'circle-buttons',
			'circle-buttons--play',
			'circle-buttons--dark'
		]);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.variant).toBe('play');
		expect(tags(root)).toEqual(['div', 'button']);
		expect(root.children[0].className).toContain('circle-buttons__atmosphere');
		expect(root.children[0].getAttribute('aria-hidden')).toBe('true');

		expect(button.className).toContain('circle-button');
		expect(button.type).toBe('button');
		expect(button.getAttribute('aria-label')).toBe('Play');
		expect(button.disabled).toBe(false);
		expect(tags(button)).toEqual(['span', 'span', 'span', 'span', 'span']);
		const parts = [...button.children].map(
			(child) => [...child.classList].find((name) => name.startsWith('circle-button__'))
		);
		expect(parts).toEqual([
			'circle-button__aura',
			'circle-button__rim',
			'circle-button__face',
			'circle-button__details',
			'circle-button__icon'
		]);
		for (const part of [...button.children].slice(0, 4)) {
			expect(part.getAttribute('aria-hidden')).toBe('true');
		}
		expect(button.children[4].hasAttribute('aria-hidden')).toBe(false);
	});

	test('the details span holds four i and four b elements and no text', () => {
		const { button } = render();
		const details = button.querySelector('.circle-button__details')!;

		expect(tags(details)).toEqual(['i', 'i', 'i', 'i', 'b', 'b', 'b', 'b']);
		expect(details.childNodes).toHaveLength(8);
	});

	test('sets the clamped custom properties on the root', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 5 });

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--circle-button-brightness')).toBe('1.65');
	});

	test('the default custom properties are 0deg, 1 and 1', () => {
		const { root } = render();

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--circle-button-brightness')).toBe('1');
	});

	test('the user style comes last, so it wins over a custom property', () => {
		const { root } = render({ style: '--circle-button-hue: 12deg; color: red' });

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('12deg');
		expect(root.style.color).toBe('red');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('1');
	});

	test('the play icon is one filled path', () => {
		const { button } = render();
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(svg.getAttribute('viewBox')).toBe('0 0 32 32');
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(tags(svg)).toEqual(['path']);
		expect(svg.children[0].getAttribute('d')).toBe(
			'M11.75 8.7c0-1.28 1.4-2.08 2.5-1.43l12 7.3a1.66 1.66 0 0 1 0 2.86l-12 7.3a1.66 1.66 0 0 1-2.5-1.43V8.7Z'
		);
	});

	test('the plus variant has its class, label and icon', () => {
		const { root, button } = render({ variant: 'plus' });
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(root.classList.contains('circle-buttons--plus')).toBe(true);
		expect(root.dataset.variant).toBe('plus');
		expect(button.getAttribute('aria-label')).toBe('Add');
		expect(tags(svg)).toEqual(['path']);
		expect(svg.children[0].getAttribute('d')).toBe('M16 7v18M7 16h18');
	});

	test('the mail variant has its class, label and icon', () => {
		const { root, button } = render({ variant: 'mail' });
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(root.classList.contains('circle-buttons--mail')).toBe(true);
		expect(button.getAttribute('aria-label')).toBe('Send mail');
		expect(tags(svg)).toEqual(['rect', 'path']);
		const rect = svg.children[0];
		expect(
			['x', 'y', 'width', 'height', 'rx'].map((name) => rect.getAttribute(name))
		).toEqual(['5.25', '7.5', '21.5', '17', '3.25']);
		expect(svg.children[1].getAttribute('d')).toBe(
			'm7.25 10 7.35 5.72a2.26 2.26 0 0 0 2.8 0L24.75 10'
		);
	});

	test.each(['toString', 'constructor', 'bogus'])(
		'an unknown variant %s shows play, as in React',
		(variant) => {
			const { root, button } = render({ variant: variant as CircleButtonsProps['variant'] });

			expect(root.classList.contains('circle-buttons--play')).toBe(true);
			expect(root.dataset.variant).toBe('play');
			expect(button.getAttribute('aria-label')).toBe('Play');
		}
	);

	test('light mode sets the light class and data-mode', () => {
		const { root } = render({ mode: 'light' });

		expect(root.classList.contains('circle-buttons--light')).toBe(true);
		expect(root.classList.contains('circle-buttons--dark')).toBe(false);
		expect(root.dataset.mode).toBe('light');
	});

	test('an unknown mode shows dark, as in React', () => {
		const { root } = render({ mode: 'toString' as CircleButtonsProps['mode'] });

		expect(root.classList.contains('circle-buttons--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
	});

	test('the props update the markup after mount', () => {
		const props = $state<CircleButtonsProps>({ variant: 'play' });
		component = mount(CircleButtons, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;

		props.variant = 'mail';
		flushSync();

		expect(root.dataset.variant).toBe('mail');
		expect(root.querySelector('button')!.getAttribute('aria-label')).toBe('Send mail');
		expect(root.querySelector('.circle-button__icon rect')).not.toBeNull();
	});

	test('ariaLabel, disabled and type go to the button', () => {
		const { root, button } = render({ ariaLabel: 'Play trailer', disabled: true, type: 'submit' });

		expect(button.getAttribute('aria-label')).toBe('Play trailer');
		expect(button.disabled).toBe(true);
		expect(button.type).toBe('submit');
		expect(root.hasAttribute('disabled')).toBe(false);
		expect(root.hasAttribute('type')).toBe(false);
	});

	test('onclick goes to the button, not to the root', () => {
		const targets: EventTarget[] = [];
		const onclick = vi.fn((event: MouseEvent) => {
			targets.push(event.currentTarget!);
		});
		const { root, button } = render({ onclick });

		root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(onclick).not.toHaveBeenCalled();

		button.click();
		expect(onclick).toHaveBeenCalledTimes(1);
		expect(targets).toEqual([button]);
	});

	test('a disabled button does not call onclick', () => {
		const onclick = vi.fn();
		const { button } = render({ onclick, disabled: true });

		button.click();
		expect(onclick).not.toHaveBeenCalled();
	});

	test('class goes after the React classes, and other attributes go to the root', () => {
		const { root } = render({ class: 'hero-play', id: 'play-1', 'aria-describedby': 'note' });

		const classes = root.classList.value.split(' ').filter((name) => !name.startsWith('svelte-'));
		expect(classes).toEqual([
			'circle-buttons',
			'circle-buttons--play',
			'circle-buttons--dark',
			'hero-play'
		]);
		expect(root.id).toBe('play-1');
		expect(root.getAttribute('aria-describedby')).toBe('note');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.hasAttribute('hue')).toBe(false);
	});
});

describe('package root', () => {
	test('exports CircleButtons', () => {
		expect(lib.CircleButtons).toBe(CircleButtons);
	});
});
