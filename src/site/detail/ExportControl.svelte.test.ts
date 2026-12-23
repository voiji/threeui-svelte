import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import type { SourceFile } from '../catalog/sources.js';
import { Toast } from '../shell/toast.svelte.js';
import { buildCodeBundle, buildCopyPrompt } from './copyBundles.js';
import ExportControl from './ExportControl.svelte';
import { loadSource } from './loadSource.js';

// The jsdom build of $app/env/public needs the dev server.
vi.mock('$app/env/public', () => ({ BASE_PATH: '/base', SITE_ORIGIN: 'https://example.test' }));
vi.mock('./loadSource.js', () => ({
	isShown: (file: SourceFile) => file.bytes <= 1_000_000,
	loadSource: vi.fn()
}));
vi.mock('./copyBundles.js', () => ({
	buildCodeBundle: vi.fn(() => 'the code'),
	buildCopyPrompt: vi.fn(() => 'the prompt')
}));

const shader = getReadyShader('predictive-arc');
const variant = shader.variants![1];
const file = (path: string, bytes = 20): SourceFile => ({
	path,
	language: 'typescript',
	role: 'renderer',
	bytes,
	lines: 1,
	sha256: '00'
});
const sources = { files: [file('a.ts'), file('big.html', 2_000_000)], assets: [] };
const writeText = vi.fn((_text: string) => Promise.resolve());

function render() {
	const toast = new Toast();
	const onpromptcopy = vi.fn();
	const app = mount(ExportControl, {
		target: document.body,
		props: { shader, variant, usage: '<A />', sources, toast, onpromptcopy }
	});
	flushSync();
	return { app, toast, onpromptcopy };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const primary = () => one<HTMLButtonElement>('.export-primary');
const trigger = () => one<HTMLButtonElement>('.export-trigger');
const items = () => [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')];

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	flushSync();
}

async function openMenu() {
	trigger().click();
	await settle();
}

function press(key: string, modifiers: KeyboardEventInit = {}) {
	const event = new KeyboardEvent('keydown', { ...modifiers, key, bubbles: true, cancelable: true });
	document.activeElement!.dispatchEvent(event);
	flushSync();
	return event;
}

describe('ExportControl', () => {
	beforeEach(() => {
		writeText.mockReset().mockResolvedValue();
		vi.mocked(buildCodeBundle).mockClear();
		vi.mocked(buildCopyPrompt).mockClear();
		vi.mocked(loadSource)
			.mockReset()
			.mockImplementation((source) => Promise.resolve(`// ${source.path}`));
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		vi.restoreAllMocks();
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('copies the prompt with the address of the page and loads no file', async () => {
		const { app, toast, onpromptcopy } = render();
		primary().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith('the prompt');
		expect(buildCopyPrompt).toHaveBeenCalledExactlyOnceWith({
			shader,
			variant,
			usage: '<A />',
			files: sources.files,
			assets: [],
			siteRoot: 'https://example.test/base',
			pageUrl: `https://example.test/base/backgrounds/${shader.id}/${variant.id}`
		});
		expect(loadSource).not.toHaveBeenCalled();
		expect(onpromptcopy).toHaveBeenCalledTimes(1);
		expect(primary().textContent?.trim()).toBe('Copied');
		toast.message = '';
		flushSync();
		expect(primary().textContent?.trim()).toBe('Copy Prompt');
		unmount(app);
	});

	it('reports no copy if the browser refuses it', async () => {
		writeText.mockRejectedValue(new Error('denied'));
		const { app, toast, onpromptcopy } = render();
		primary().click();
		await settle();
		expect(toast.message).toBe('Copy failed');
		expect(onpromptcopy).not.toHaveBeenCalled();
		expect(primary().textContent?.trim()).toBe('Copy Prompt');
		unmount(app);
	});

	it('opens a menu with the prompt and the code, and no SKILL.md', async () => {
		const { app } = render();
		expect(trigger().getAttribute('aria-expanded')).toBe('false');
		await openMenu();
		expect(trigger().getAttribute('aria-expanded')).toBe('true');
		expect(trigger().getAttribute('aria-controls')).toBe(one('[role="menu"]').id);
		expect(items().map((item) => item.textContent)).toEqual(['Copy Prompt', 'Copy Code']);
		expect(document.activeElement).toBe(items()[0]);
		unmount(app);
	});

	it('moves through the menu with the arrow keys', async () => {
		const { app } = render();
		await openMenu();
		expect(press('ArrowDown').defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(items()[1]);
		press('ArrowDown');
		expect(document.activeElement).toBe(items()[0]);
		press('End');
		expect(document.activeElement).toBe(items()[1]);
		unmount(app);
	});

	it('leaves an arrow key with a modifier to the browser', async () => {
		const { app } = render();
		await openMenu();
		expect(press('ArrowDown', { altKey: true }).defaultPrevented).toBe(false);
		expect(document.activeElement).toBe(items()[0]);
		unmount(app);
	});

	it('closes on Escape, with the focus back on its button', async () => {
		const { app } = render();
		await openMenu();
		press('Escape');
		expect(items()).toEqual([]);
		expect(document.activeElement).toBe(trigger());
		unmount(app);
	});

	it('takes no focus on Escape while the menu is closed', () => {
		const { app } = render();
		press('Escape');
		expect(document.activeElement).toBe(document.body);
		unmount(app);
	});

	it('closes on Tab and lets the browser move the focus', async () => {
		const { app } = render();
		await openMenu();
		expect(press('Tab').defaultPrevented).toBe(false);
		expect(items()).toEqual([]);
		unmount(app);
	});

	it('closes on a pointer press outside, and not on one inside', async () => {
		const { app } = render();
		await openMenu();
		items()[1].dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(items()).toHaveLength(2);
		document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(items()).toEqual([]);
		expect(document.activeElement).not.toBe(trigger());
		unmount(app);
	});

	it('copies the code of every shown file, which is no prompt copy', async () => {
		const { app, toast, onpromptcopy } = render();
		await openMenu();
		items()[1].click();
		flushSync();
		expect(items()).toEqual([]);
		expect(primary().disabled).toBe(true);
		await settle();
		expect(primary().disabled).toBe(false);
		expect(loadSource).toHaveBeenCalledTimes(1);
		expect(vi.mocked(buildCodeBundle).mock.calls[0][0].files).toEqual([
			{ ...sources.files[0], code: '// a.ts' },
			sources.files[1]
		]);
		expect(writeText).toHaveBeenCalledExactlyOnceWith('the code');
		expect(toast.message).toBe('Code copied');
		expect(onpromptcopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('copies nothing if a file does not load', async () => {
		vi.mocked(loadSource).mockRejectedValue(new Error('404'));
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const { app, toast } = render();
		await openMenu();
		items()[1].click();
		await settle();
		expect(toast.message).toBe('Code unavailable');
		expect(writeText).not.toHaveBeenCalled();
		expect(log).toHaveBeenCalledTimes(1);
		expect(primary().disabled).toBe(false);
		unmount(app);
	});
});
