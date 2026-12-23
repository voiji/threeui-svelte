import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import ThemeHost from '../test-utils/ThemeHost.svelte';

const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.theme-button')];
const describeButton = (button: HTMLButtonElement) => ({
	text: button.textContent?.trim(),
	label: button.getAttribute('aria-label'),
	pressed: button.getAttribute('aria-pressed'),
	title: button.title,
	active: button.classList.contains('active')
});

describe('ThemeButtons', () => {
	beforeEach(() => {
		localStorage.clear();
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the three buttons of React, with the dark button active', () => {
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		const group = document.querySelector('.theme-buttons')!;
		expect(group.getAttribute('role')).toBe('group');
		expect(group.getAttribute('aria-label')).toBe('Appearance');
		expect(group.classList.contains('compact')).toBe(false);
		expect(buttons().map(describeButton)).toEqual([
			{ text: 'Light', label: 'Use light mode', pressed: 'false', title: 'Light', active: false },
			{
				text: 'Dark',
				label: 'Dark mode, Monotone. Click to cycle palette',
				pressed: 'true',
				title: 'Dark · Monotone',
				active: true
			},
			{ text: 'System', label: 'Follow system appearance', pressed: 'false', title: 'System', active: false }
		]);
		expect(buttons().map((button) => button.type)).toEqual(['button', 'button', 'button']);
		expect(buttons().every((button) => button.querySelector('svg[aria-hidden="true"]'))).toBe(true);
		unmount(app);
	});

	test('names the next palette after a click on the active button', () => {
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		buttons()[1].click();
		flushSync();
		expect(describeButton(buttons()[1]).label).toBe('Dark mode, Sepia. Click to cycle palette');
		buttons()[0].click();
		flushSync();
		expect(describeButton(buttons()[0])).toMatchObject({
			label: 'Light mode, Monotone. Click to cycle palette',
			title: 'Light · Monotone',
			active: true
		});
		expect(describeButton(buttons()[1])).toMatchObject({ label: 'Use dark mode', title: 'Dark', active: false });
		unmount(app);
	});

	test('adds the compact class for the top bar', () => {
		const app = mount(ThemeHost, { target: document.body, props: { compact: true } });
		flushSync();
		expect(document.querySelector('.theme-buttons')!.classList.contains('compact')).toBe(true);
		unmount(app);
	});
});
