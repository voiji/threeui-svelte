import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import { LUMEN_CTA_DEFAULTS, clamp, type LumenCtaProps } from '../dom/lumen-cta/lumenCta.js';
import LumenCta from './LumenCta.svelte';

let component: ReturnType<typeof mount> | undefined;

function render(props: LumenCtaProps = {}) {
	component = mount(LumenCta, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
	const button = root.querySelector<HTMLButtonElement>(':scope > button')!;
	return { root, button };
}

/** The child nodes that render. Svelte adds a comment node as the anchor of an {#if} block. */
function renderedNodes(element: Element) {
	return [...element.childNodes].filter((node) => node.nodeType !== Node.COMMENT_NODE);
}

/** The classes of `element` without the Svelte scope class. */
function classes(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	document.body.innerHTML = '';
});

describe('lumenCta module', () => {
	test('keeps the React defaults', () => {
		expect(LUMEN_CTA_DEFAULTS).toEqual({
			variant: 'primary',
			mode: 'dark',
			label: 'Get your card',
			ring: true,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});

	test('clamp keeps a value inside its range', () => {
		expect(clamp(-200, -180, 180)).toBe(-180);
		expect(clamp(0.1, 0.35, 1.65)).toBe(0.35);
		expect(clamp(40, -180, 180)).toBe(40);
	});
});

describe('LumenCta', () => {
	test('renders the React markup with no props', () => {
		const { root, button } = render();

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(root.dataset.variant).toBe('primary');
		expect(root.hasAttribute('data-mode')).toBe(false);
		expect(root.children).toHaveLength(1);

		expect(classes(button)).toEqual(['lumen-cta__button']);
		expect(button.type).toBe('button');
		expect(button.disabled).toBe(false);
		expect(button.textContent).toBe('Get your card');
		const nodes = renderedNodes(button);
		expect(nodes).toHaveLength(2);
		expect(nodes[0].nodeType).toBe(Node.TEXT_NODE);
		const ring = nodes[1] as Element;
		expect(ring.tagName).toBe('I');
		expect(classes(ring)).toEqual(['lumen-cta__ring']);
		expect(ring.getAttribute('aria-hidden')).toBe('true');
	});

	test('the default custom properties are 0deg, 1 and 1', () => {
		const { root } = render();

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--lumen-cta-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('1');
	});

	test('sets the clamped custom properties on the root', () => {
		const { root } = render({ hue: -400, saturation: 3, brightness: 0 });

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('-180deg');
		expect(root.style.getPropertyValue('--lumen-cta-saturation')).toBe('2');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('0.35');
	});

	test('the user style comes last, so it wins over a custom property', () => {
		const { root } = render({ style: '--lumen-cta-hue: 30deg; width: 50%' });

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('30deg');
		expect(root.style.width).toBe('50%');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('1');
	});

	test('the ghost variant adds the ghost class to the button', () => {
		const { root, button } = render({ variant: 'ghost' });

		expect(root.dataset.variant).toBe('ghost');
		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(classes(button)).toEqual(['lumen-cta__button', 'lumen-cta__button--ghost']);
	});

	test.each(['toString', 'constructor', 'bogus'])(
		'an unknown variant %s shows primary, as in React',
		(variant) => {
			const { root, button } = render({ variant: variant as LumenCtaProps['variant'] });

			expect(root.dataset.variant).toBe('primary');
			expect(classes(button)).toEqual(['lumen-cta__button']);
		}
	);

	test('light mode sets the light class', () => {
		const { root } = render({ mode: 'light' });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--light']);
	});

	test('an unknown mode shows dark, as in React', () => {
		const { root } = render({ mode: 'toString' as LumenCtaProps['mode'] });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
	});

	test('label sets the button text, and ring false removes the ring', () => {
		const { button } = render({ label: 'Open account', ring: false });

		expect(button.textContent).toBe('Open account');
		expect(renderedNodes(button)).toHaveLength(1);
		expect(button.querySelector('i')).toBeNull();
	});

	test('the props update the markup after mount', () => {
		const props = $state<LumenCtaProps>({});
		component = mount(LumenCta, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
		const button = root.querySelector('button')!;

		props.variant = 'ghost';
		props.label = 'Join';
		props.ring = false;
		flushSync();

		expect(root.dataset.variant).toBe('ghost');
		expect(classes(button)).toEqual(['lumen-cta__button', 'lumen-cta__button--ghost']);
		expect(button.textContent).toBe('Join');
		expect(button.querySelector('i')).toBeNull();
	});

	test('disabled and type go to the button', () => {
		const { root, button } = render({ disabled: true, type: 'submit' });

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
		const { root } = render({ class: 'pricing-cta', id: 'cta-1', title: 'Card' });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark', 'pricing-cta']);
		expect(root.id).toBe('cta-1');
		expect(root.title).toBe('Card');
		expect(root.hasAttribute('label')).toBe(false);
		expect(root.hasAttribute('ring')).toBe(false);
	});
});

describe('package root', () => {
	test('exports LumenCta', () => {
		expect(lib.LumenCta).toBe(LumenCta);
	});
});
