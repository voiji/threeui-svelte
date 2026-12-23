import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShaderControl } from '../catalog/data.js';
import type { SettingValue } from '../catalog/pageState.js';
import Control from './Control.svelte';

const range: ShaderControl = { key: 'speed', label: 'Speed', min: 0.5, max: 2.5, step: 0.1, digits: 2, default: 1 };
const options = [
	{ value: 'a', label: 'First' },
	{ value: 'b', label: 'Second' },
	{ value: 'c', label: 'Third' }
];
const choice: ShaderControl = { kind: 'choice', key: 'mode', label: 'Mode', options, default: 'a' };
const checkpoint: ShaderControl = { kind: 'checkpoint', key: 'font', label: 'Font', options, default: 'a' };
const color: ShaderControl = { kind: 'color', key: 'tint', label: 'Tint', default: '#112233' };
const text: ShaderControl = {
	kind: 'text',
	key: 'word',
	label: 'Word',
	default: 'Hi',
	maxLength: 8,
	placeholder: 'A word'
};

/** Renders a control whose owner keeps each new value, as the detail page does. */
function render(control: ShaderControl, value: SettingValue = control.default) {
	const changes: SettingValue[] = [];
	const props = $state({
		control,
		id: `x-${control.key}`,
		value,
		onchange: (next: SettingValue) => {
			changes.push(next);
			props.value = next;
		}
	});
	const app = mount(Control, { target: document.body, props });
	flushSync();
	return { app, changes, props };
}

const one = <T extends HTMLElement = HTMLInputElement>(selector: string) => document.querySelector<T>(selector)!;

function input(element: HTMLInputElement, value: string) {
	element.value = value;
	element.dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

/** The control is 212px wide, so 200px of it is the track. jsdom has no layout and no pointer capture. */
function pointer(type: string, clientX: number, init: PointerEventInit = {}) {
	const track = one<HTMLDivElement>('.slider-control');
	track.getBoundingClientRect = () => ({ left: 100, width: 212 }) as DOMRect;
	track.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, pointerId: 1, ...init }));
	flushSync();
}

describe('Control', () => {
	let captured: Set<number>;

	beforeEach(() => {
		captured = new Set();
		Element.prototype.setPointerCapture = (id) => void captured.add(id);
		Element.prototype.hasPointerCapture = (id) => captured.has(id);
	});
	afterEach(() => {
		Reflect.deleteProperty(Element.prototype, 'setPointerCapture');
		Reflect.deleteProperty(Element.prototype, 'hasPointerCapture');
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows a control without a kind as a slider', () => {
		const { app, changes, props } = render(range);
		const slider = one('input[type="range"]');
		expect([slider.id, slider.min, slider.max, slider.step, slider.value]).toEqual([
			'x-speed',
			'0.5',
			'2.5',
			'0.1',
			'1'
		]);
		expect(one<HTMLLabelElement>('label').control).toBe(slider);
		expect(slider.getAttribute('aria-valuetext')).toBe('1.00');
		expect(one('.slider-value').textContent).toBe('1.00');
		expect(one('.slider-control').style.getPropertyValue('--slider-progress')).toBe('0.25');
		input(slider, '1.5');
		expect(changes).toEqual([1.5]);
		expect(one('.slider-value').textContent).toBe('1.50');
		props.value = 1;
		flushSync();
		expect(slider.value).toBe('1');
		unmount(app);
	});

	it('sets a slider from the pointer, in steps from its minimum and inside its range', () => {
		const { app, changes } = render(range);
		pointer('pointermove', 206);
		expect(changes).toEqual([]);
		pointer('pointerdown', 186);
		pointer('pointermove', 187);
		pointer('pointermove', 900);
		pointer('pointermove', 0);
		expect(changes).toEqual([1.3, 2.5, 0.5]);
		unmount(app);
	});

	it('stops a pointer at the last step below a maximum that no step reaches', () => {
		const { app, changes } = render({ ...range, min: 0, max: 1, step: 0.3, default: 0 } as ShaderControl);
		pointer('pointerdown', 900);
		expect(changes).toEqual([0.9]);
		unmount(app);
	});

	it('focuses the range input on a primary press without showing the focus ring', () => {
		const { app } = render(range);
		const field = one<HTMLInputElement>('input[type="range"]');
		const focus = vi.spyOn(field, 'focus');
		one('.slider-control').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
		expect(focus).toHaveBeenCalledWith({ focusVisible: false });
		unmount(app);
	});

	it('gives the focus to the range input on a mouse press, for the arrow keys', () => {
		const { app } = render(range);
		const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
		one('.slider-control').dispatchEvent(press);
		expect(press.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(one('input[type="range"]'));
		unmount(app);
	});

	it('ignores the secondary mouse button', () => {
		const { app, changes } = render(range);
		pointer('pointerdown', 306, { button: 2 });
		expect(changes).toEqual([]);
		unmount(app);
	});

	it('shows a checkpoint as a slider over its options', () => {
		const { app, changes } = render(checkpoint, 'b');
		const slider = one('.checkpoint-control input[type="range"]');
		expect([slider.min, slider.max, slider.step, slider.value]).toEqual(['0', '2', '1', '1']);
		expect(slider.getAttribute('aria-valuetext')).toBe('Second');
		expect(one('.slider-value').textContent).toBe('Second');
		input(slider, '2');
		pointer('pointerdown', 106);
		expect(changes).toEqual(['c', 'a']);
		unmount(app);
	});

	it('shows the first checkpoint option for an unknown value, also when it is the only one', () => {
		const { app } = render({ ...checkpoint, options: options.slice(0, 1) } as ShaderControl, 'gone');
		expect(one('.slider-value').textContent).toBe('First');
		expect(one('.slider-control').style.getPropertyValue('--slider-progress')).toBe('0');
		unmount(app);
	});

	it('shows a choice as a group of buttons', () => {
		const { app, changes } = render(choice);
		expect(one('[role="group"]').getAttribute('aria-label')).toBe('Mode');
		const buttons = [...document.querySelectorAll<HTMLButtonElement>('button.choice-option')];
		const pressed = () => buttons.map((button) => button.getAttribute('aria-pressed'));
		expect(buttons.map((button) => button.textContent)).toEqual(['First', 'Second', 'Third']);
		expect(pressed()).toEqual(['true', 'false', 'false']);
		buttons[2].click();
		flushSync();
		expect(changes).toEqual(['c']);
		expect(pressed()).toEqual(['false', 'false', 'true']);
		expect(buttons[2].classList.contains('active')).toBe(true);
		unmount(app);
	});

	it('shows a color as a swatch and a hex field that follow each other', () => {
		const { app, changes } = render(color);
		const swatch = one('input[type="color"]');
		const hex = one('input.color-hex-input');
		expect(one<HTMLLabelElement>('label').control).toBe(swatch);
		expect(hex.getAttribute('aria-label')).toBe('Tint hex value');
		input(swatch, '#abcdef');
		expect(hex.value).toBe('#abcdef');
		input(hex, '#ab');
		expect(hex.value).toBe('#ab');
		expect(swatch.value).toBe('#112233');
		input(hex, '#ABC123');
		expect(swatch.value).toBe('#abc123');
		expect(changes).toEqual(['#abcdef', '#ab', '#ABC123']);
		unmount(app);
	});

	it('shows a text field with its limit', () => {
		const { app, changes } = render(text);
		const field = one('.text-control input');
		expect([field.id, field.value, field.maxLength, field.placeholder]).toEqual(['x-word', 'Hi', 8, 'A word']);
		input(field, '');
		expect(changes).toEqual(['']);
		unmount(app);
	});
});
