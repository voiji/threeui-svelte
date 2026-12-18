import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeAnimationFrames } from '../../test-utils/observers.js';
import ModernToggle from './ModernToggle.svelte';
import { MODERN_TOGGLE_DEFAULTS, type ModernToggleProps } from './modernToggle.js';

let component: ReturnType<typeof mount> | undefined;
let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion = false;

function render(props: ModernToggleProps = {}) {
	component = mount(ModernToggle, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.firstElementChild as HTMLDivElement;
	return {
		root,
		button: root.querySelector<HTMLButtonElement>('button')!,
		thumb: root.querySelector<HTMLSpanElement>('.modern-toggle__thumb')!,
		caption: root.querySelector<HTMLParagraphElement>('.modern-toggle__caption')!
	};
}

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/**
 * The numbers of the thumb transform. jsdom rewrites the string that the code writes, for
 * example `translate3d(50.00px, 0, 0) scale(1.0000, 1.0000)` becomes `translate3d(50px, 0px, 0px) scale(1)`.
 */
function transformOf(thumb: HTMLElement) {
	const match = /translate3d\(([-\d.]+)px.*scale\(([-\d.]+)(?:, ([-\d.]+))?\)/.exec(thumb.style.transform)!;
	const [, x, scaleX, scaleY] = match;
	return { x: Number(x), scaleX: Number(scaleX), scaleY: Number(scaleY ?? scaleX) };
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

beforeEach(() => {
	reducedMotion = false;
	frames = installFakeAnimationFrames();
	vi.spyOn(performance, 'now').mockReturnValue(0);
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
	// jsdom has no layout. These sizes give the thumb a travel of 100 - 2 * 5 - 40 = 50 pixels.
	vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
	vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(5);
	vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
});

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.documentElement.removeAttribute('data-theme');
	document.documentElement.removeAttribute('data-scheme');
	document.documentElement.className = '';
	document.body.innerHTML = '';
});

describe('MODERN_TOGGLE_DEFAULTS', () => {
	test('keeps the React defaults', () => {
		expect(MODERN_TOGGLE_DEFAULTS).toEqual({
			mode: 'auto',
			defaultOn: true,
			label: 'Live Sync',
			size: 1,
			opacity: 1,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});
});

describe('ModernToggle markup', () => {
	test('renders the React markup with no props', () => {
		const { root, button, thumb, caption } = render();

		expect(reactClasses(root)).toEqual(['modern-toggle']);
		expect(tags(root)).toEqual(['div', 'div']);
		expect(reactClasses(root.children[0])).toEqual(['modern-toggle__halo']);
		expect(root.children[0].getAttribute('aria-hidden')).toBe('true');
		expect(reactClasses(root.children[1])).toEqual(['modern-toggle__stack']);
		expect(tags(root.children[1])).toEqual(['button', 'p']);

		expect(button.type).toBe('button');
		expect(reactClasses(button)).toEqual(['modern-toggle__switch']);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(tags(button)).toEqual(['span', 'span']);
		expect(reactClasses(button.children[0])).toEqual(['modern-toggle__track']);
		expect(button.children[0].getAttribute('aria-hidden')).toBe('true');
		expect(thumb.getAttribute('aria-hidden')).toBe('true');

		const mark = thumb.querySelector('.modern-toggle__mark')!;
		const [check, dash] = [...mark.querySelectorAll('svg')];
		expect(tags(thumb)).toEqual(['span']);
		expect(check.getAttribute('viewBox')).toBe('0 0 24 24');
		expect(check.dataset.mark).toBe('check');
		expect(check.querySelector('path')!.getAttribute('d')).toBe('M5 12.8 9.6 17.4 19 8');
		expect(dash.dataset.mark).toBe('dash');
		expect(dash.querySelector('path')!.getAttribute('d')).toBe('M6.5 12h11');

		expect(reactClasses(caption)).toEqual(['modern-toggle__caption']);
		expect(tags(caption)).toEqual(['span', 'b']);
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
	});

	test('writes the five style values of the stage, in the React order', () => {
		const { root } = render();

		expect(
			root
				.getAttribute('style')!
				.startsWith(
					'--modern-toggle-scale: 1; --modern-toggle-hue: 0deg; --modern-toggle-saturation: 1; ' +
						'--modern-toggle-brightness: 1; opacity: 1'
				)
		).toBe(true);
	});

	test('clamps size, hue, saturation, brightness and opacity', () => {
		const { root } = render({ size: 9, hue: -400, saturation: 5, brightness: 0, opacity: 0 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('2.5');
		expect(root.style.getPropertyValue('--modern-toggle-hue')).toBe('-180deg');
		expect(root.style.getPropertyValue('--modern-toggle-saturation')).toBe('2');
		expect(root.style.getPropertyValue('--modern-toggle-brightness')).toBe('0.35');
		expect(root.style.opacity).toBe('0.05');
	});

	test('passes unclamped values that are in range', () => {
		const { root } = render({ size: 1.5, hue: 40, saturation: 0.5, brightness: 1.2, opacity: 0.6 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('1.5');
		expect(root.style.getPropertyValue('--modern-toggle-hue')).toBe('40deg');
		expect(root.style.getPropertyValue('--modern-toggle-saturation')).toBe('0.5');
		expect(root.style.getPropertyValue('--modern-toggle-brightness')).toBe('1.2');
		expect(root.style.opacity).toBe('0.6');
	});

	test('puts the user style after the custom properties, so it wins', () => {
		const { root } = render({ style: 'opacity: 0.5; margin: 3px' });

		expect(root.style.opacity).toBe('0.5');
		expect(root.style.margin).toBe('3px');
	});

	test('merges the class prop after the root class', () => {
		const { root } = render({ class: 'probe' });

		expect(reactClasses(root)).toEqual(['modern-toggle', 'probe']);
	});

	test('puts HTML attributes on the root and keeps options and onChange off it', () => {
		const { root } = render({
			id: 'toggle',
			'aria-label': 'Sync',
			onChange: () => {},
			label: 'Go',
			size: 2,
			defaultOn: false,
			mode: 'light'
		});

		expect(root.id).toBe('toggle');
		expect(root.getAttribute('aria-label')).toBe('Sync');
		for (const name of ['onChange', 'onchange', 'label', 'size', 'defaultOn', 'defaulton', 'mode']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
	});

	test('keeps an attachment key from the user on the root', () => {
		const seen: Element[] = [];
		const { root } = render({ [createAttachmentKey()]: (element: Element) => void seen.push(element) });

		expect(seen).toEqual([root]);
	});

	test('uses the default for an undefined option', () => {
		const { button, caption } = render({ label: undefined, defaultOn: undefined });

		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
	});
});

describe('ModernToggle mode', () => {
	test.each([
		['light', 'light'],
		['dark', 'dark']
	] as const)('mode %s sets data-mode %s', (mode, expected) => {
		const { root } = render({ mode });

		expect(root.dataset.mode).toBe(expected);
	});

	test('auto reads data-theme before the system setting', () => {
		document.documentElement.dataset.theme = 'light';
		const { root } = render();

		expect(root.dataset.mode).toBe('light');
	});

	test.each([
		[true, 'dark'],
		[false, 'light']
	])('auto reads the system setting when the page declares nothing: dark %s', (dark, expected) => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: query === '(prefers-color-scheme: dark)' ? dark : false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
		const { root } = render({ mode: 'auto' });

		expect(root.dataset.mode).toBe(expected);
	});

	test('auto follows a change of data-theme', async () => {
		document.documentElement.dataset.theme = 'dark';
		const { root } = render();
		expect(root.dataset.mode).toBe('dark');

		document.documentElement.dataset.theme = 'light';
		// A MutationObserver reports in a microtask.
		await Promise.resolve();
		flushSync();

		expect(root.dataset.mode).toBe('light');
	});

	test('an unknown mode acts as auto', () => {
		document.documentElement.dataset.theme = 'light';
		const { root } = render({ mode: 'toString' as never });

		expect(root.dataset.mode).toBe('light');
	});
});

describe('ModernToggle switch', () => {
	test.each([
		[undefined, 'on', 'true', 'On'],
		[true, 'on', 'true', 'On'],
		[false, 'off', 'false', 'Off']
	])('defaultOn %s gives data-state %s', (defaultOn, state, checked, text) => {
		const { root, button, caption } = render({ defaultOn });

		expect(root.dataset.state).toBe(state);
		expect(button.getAttribute('aria-checked')).toBe(checked);
		expect(caption.querySelector('b')!.textContent).toBe(text);
	});

	test('a click flips the state and calls onChange once with the new value', () => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange });

		button.click();
		flushSync();
		expect(root.dataset.state).toBe('off');
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(caption.querySelector('b')!.textContent).toBe('Off');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);

		button.click();
		flushSync();
		expect(root.dataset.state).toBe('on');
		expect(onChange).toHaveBeenCalledTimes(2);
		expect(onChange).toHaveBeenLastCalledWith(true);
	});

	test('a click works with no onChange', () => {
		const { root, button } = render({ defaultOn: false });

		button.click();
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('changing defaultOn after mount does not change the state', () => {
		const props = $state<ModernToggleProps>({ defaultOn: true });
		component = mount(ModernToggle, { target: document.body, props });
		flushSync();
		const root = document.body.firstElementChild as HTMLDivElement;

		props.defaultOn = false;
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('a new label reaches the aria-label and the caption', () => {
		const props = $state<ModernToggleProps>({ label: 'One' });
		component = mount(ModernToggle, { target: document.body, props });
		flushSync();
		const root = document.body.firstElementChild as HTMLDivElement;

		props.label = 'Two';
		flushSync();

		expect(root.querySelector('button')!.getAttribute('aria-label')).toBe('Two');
		expect(root.querySelector('.modern-toggle__caption span')!.textContent).toBe('Two');
	});
});

describe('ModernToggle spring', () => {
	test('puts an on thumb at the end of its travel after the first frame', () => {
		const { thumb } = render();

		frames.step(16);

		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
		expect(thumb.style.transformOrigin).toBe('right center');
		expect(frames.pending).toBe(0);
	});

	test('puts an off thumb at the start of its travel after the first frame', () => {
		const { thumb } = render({ defaultOn: false });

		frames.step(16);

		expect(thumb.dataset.progress).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 0, scaleX: 1, scaleY: 1 });
		expect(frames.pending).toBe(0);
	});

	test('runs the spring step of the React code for the first frame after a click', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);

		button.click();
		flushSync();
		frames.step(16);

		// delta 0.016. velocity = (1 * 210 - 0) * 0.016. value = velocity * 0.016.
		expect(Number(thumb.dataset.velocity)).toBeCloseTo(3.36, 10);
		expect(Number(thumb.dataset.progress)).toBeCloseTo(0.05376, 10);
		expect(thumb.style.transformOrigin).toBe('right center');
		expect(transformOf(thumb)).toEqual({ x: 2.69, scaleX: 1.0896, scaleY: 0.944 });
		expect(frames.pending).toBe(1);
	});

	test('limits one step to 32 milliseconds', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);

		button.click();
		flushSync();
		frames.step(5000);

		expect(Number(thumb.dataset.velocity)).toBeCloseTo(6.72, 10);
	});

	test('settles on the target and stops asking for frames', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();

		let time = 16;
		for (let index = 0; index < 600 && frames.pending; index += 1) frames.step((time += 16));

		expect(frames.pending).toBe(0);
		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
	});

	test('a click during a move starts from the stored progress and velocity', () => {
		const { button, thumb } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();
		frames.step(32);
		frames.step(48);
		const progress = Number(thumb.dataset.progress);
		const velocity = Number(thumb.dataset.velocity);

		button.click();
		flushSync();

		// The old frame request is gone. The new effect keeps the stored values.
		expect(frames.pending).toBe(1);
		expect(Number(thumb.dataset.progress)).toBe(progress);
		expect(Number(thumb.dataset.velocity)).toBe(velocity);
		// The target is now 0, so the spring pulls the velocity down.
		frames.step(64);
		expect(Number(thumb.dataset.velocity)).toBeLessThan(velocity);
	});

	test('with reduced motion, puts the thumb at the target at once and asks for no frame', () => {
		reducedMotion = true;
		const { button, thumb } = render({ defaultOn: false });

		expect(thumb.dataset.progress).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 0, scaleX: 1, scaleY: 1 });
		button.click();
		flushSync();

		expect(thumb.dataset.progress).toBe('1');
		expect(thumb.dataset.velocity).toBe('0');
		expect(transformOf(thumb)).toEqual({ x: 50, scaleX: 1, scaleY: 1 });
		expect(frames.pending).toBe(0);
	});

	test('cancels the pending frame when the component unmounts', () => {
		const { button } = render({ defaultOn: false });
		frames.step(16);
		button.click();
		flushSync();
		expect(frames.pending).toBe(1);

		unmount(component!);
		component = undefined;

		expect(frames.pending).toBe(0);
	});
});
