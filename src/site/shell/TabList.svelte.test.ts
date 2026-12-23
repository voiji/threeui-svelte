import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TabList from './TabList.svelte';

const TABS = [
	{ id: 'npm', label: 'npm' },
	{ id: 'pnpm', label: 'pnpm' },
	{ id: 'bun', label: 'bun' }
];

function render() {
	const onselect = vi.fn((id: string) => {
		props.selected = id;
	});
	const props = $state({ tabs: TABS, selected: 'npm', label: 'Package manager', baseId: 'x', onselect });
	const app = mount(TabList, { target: document.body, props });
	flushSync();
	return { app, onselect };
}

const tabs = () => [...document.querySelectorAll<HTMLElement>('[role="tablist"] > [role="tab"]')];
const selected = () => tabs().filter((tab) => tab.getAttribute('aria-selected') === 'true');

function press(key: string, modifiers: KeyboardEventInit = {}) {
	const event = new KeyboardEvent('keydown', { ...modifiers, key, bubbles: true, cancelable: true });
	document.activeElement!.dispatchEvent(event);
	flushSync();
	return event;
}

describe('TabList', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('names the list and connects each tab with the panel', () => {
		const { app } = render();
		expect(document.querySelector('.tabs')?.getAttribute('aria-label')).toBe('Package manager');
		expect(tabs().map((tab) => tab.id)).toEqual(['x-npm', 'x-pnpm', 'x-bun']);
		expect(tabs().every((tab) => tab.getAttribute('aria-controls') === 'x-panel')).toBe(true);
		unmount(app);
	});

	it('puts only the selected tab into the tab order', () => {
		const { app } = render();
		expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
		tabs()[2].click();
		flushSync();
		expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
		expect(selected()).toEqual([tabs()[2]]);
		unmount(app);
	});

	it('selects and focuses a tab with the arrow keys, Home and End', () => {
		const { app, onselect } = render();
		tabs()[0].focus();
		for (const [key, index] of [
			['ArrowRight', 1],
			['End', 2],
			['ArrowRight', 0],
			['ArrowLeft', 2],
			['Home', 0]
		] as const) {
			expect(press(key).defaultPrevented).toBe(true);
			expect(document.activeElement, key).toBe(tabs()[index]);
			expect(selected(), key).toEqual([tabs()[index]]);
		}
		expect(onselect).toHaveBeenCalledTimes(5);
		expect(press('ArrowDown').defaultPrevented).toBe(false);
		expect(onselect).toHaveBeenCalledTimes(5);
		unmount(app);
	});

	it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])('leaves an arrow key with %s to the browser', (modifier) => {
		const { app, onselect } = render();
		tabs()[0].focus();
		expect(press('ArrowLeft', { [modifier]: true }).defaultPrevented).toBe(false);
		expect(onselect).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(tabs()[0]);
		unmount(app);
	});
});
