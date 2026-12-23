import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SourceFile } from '../catalog/sources.js';
import { Toast } from '../shell/toast.svelte.js';
import CodeCard from './CodeCard.svelte';
import { loadSource } from './loadSource.js';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('./loadSource.js', () => ({
	isShown: (file: SourceFile) => file.bytes <= 1_000_000,
	loadSource: vi.fn()
}));

const source = (path: string, more: Partial<SourceFile> = {}): SourceFile => ({
	path,
	language: 'typescript',
	role: 'renderer',
	bytes: 20,
	lines: 1200,
	sha256: '0123456789abcdef',
	...more
});
const component = source('src/lib/components/A.svelte', { language: 'svelte', role: 'component' });
const renderer = source('src/lib/renderers/a.ts');
const page = source('static/big.html', { language: 'html', role: 'page', bytes: 2_427_104, url: '/big.html' });
const USAGE = '<A size={4} />\n';

const writeText = vi.fn((_text: string) => Promise.resolve());

function render(files: readonly SourceFile[] = [component, renderer, page]) {
	const toast = new Toast();
	const onusagecopy = vi.fn();
	const props = $state({ usage: USAGE, sources: { files, assets: [] }, toast, onusagecopy });
	const app = mount(CodeCard, { target: document.body, props });
	flushSync();
	return { app, props, toast, onusagecopy };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const panel = () => one('[role="tabpanel"]');
const copyButton = () => one<HTMLButtonElement>('.tabbar .icon-btn');

function openTab(label: string) {
	[...document.querySelectorAll<HTMLElement>('[role="tab"]')].find((tab) => tab.textContent === label)!.click();
	flushSync();
}

function selectFile(path: string) {
	const select = one<HTMLSelectElement>('select');
	select.value = path;
	select.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}

/** Waits for the promises of the load, then for the page. */
async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	flushSync();
}

describe('CodeCard', () => {
	beforeEach(() => {
		writeText.mockReset().mockResolvedValue();
		vi.mocked(loadSource)
			.mockReset()
			.mockImplementation((file) => Promise.resolve(`// ${file.path}\n`));
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('starts with the usage text and loads no file', () => {
		const { app } = render();
		expect(panel().textContent).toBe(USAGE);
		expect(panel().querySelector('code')?.dataset.language).toBe('svelte');
		expect(panel().getAttribute('aria-labelledby')).toBe(one('[role="tab"][aria-selected="true"]').id);
		expect(document.querySelector('select')).toBeNull();
		expect(loadSource).not.toHaveBeenCalled();
		unmount(app);
	});

	it('shows the first file with its facts in the Code tab', async () => {
		const { app } = render();
		openTab('Code');
		expect(panel().querySelector('[role="status"]')?.textContent).toContain('Loading');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe('// src/lib/components/A.svelte\n');
		const options = [...document.querySelectorAll('option')].map((option) => option.value);
		expect(options).toEqual([component.path, renderer.path, page.path]);
		expect(one('.source-file-meta strong').textContent).toBe('Component');
		expect(one('.source-file-meta span').textContent).toBe(`svelte · ${(1200).toLocaleString()} lines · 0123456789`);
		expect(loadSource).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('loads the selected file', async () => {
		const { app } = render();
		openTab('Code');
		selectFile(renderer.path);
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${renderer.path}\n`);
		expect(panel().querySelector('code')?.dataset.language).toBe('typescript');
		unmount(app);
	});

	it('never shows a late response of an earlier file', async () => {
		const answers = new Map<string, (text: string) => void>();
		vi.mocked(loadSource).mockImplementation((file) => new Promise((resolve) => answers.set(file.path, resolve)));
		const { app } = render();
		openTab('Code');
		selectFile(renderer.path);
		answers.get(renderer.path)!('second');
		await settle();
		answers.get(component.path)!('first');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe('second');
		unmount(app);
	});

	it('shows the size and a link in place of a file over the limit', () => {
		const { app } = render([page]);
		openTab('Code');
		expect(panel().textContent).toContain('2.3 MB');
		expect(panel().querySelector('a')?.getAttribute('href')).toBe('/big.html');
		expect(loadSource).not.toHaveBeenCalled();
		expect(copyButton()).toBeNull();
		unmount(app);
	});

	it('shows the error of a failed load, and loads again after a return to the tab', async () => {
		vi.mocked(loadSource).mockRejectedValueOnce(new Error('/a.html gave 404'));
		const { app, toast } = render();
		openTab('Code');
		await settle();
		expect(panel().querySelector('[role="alert"]')?.textContent).toContain('/a.html gave 404');
		copyButton().click();
		await settle();
		expect(toast.message).toBe('Code unavailable');
		expect(writeText).not.toHaveBeenCalled();
		openTab('Usage');
		openTab('Code');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${component.path}\n`);
		unmount(app);
	});

	it('copies the usage text and reports it', async () => {
		const { app, toast, onusagecopy } = render();
		copyButton().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(USAGE);
		expect(toast.message).toBe('Copied');
		expect(onusagecopy).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('reports no usage copy if the browser refuses it', async () => {
		writeText.mockRejectedValue(new Error('denied'));
		const { app, toast, onusagecopy } = render();
		copyButton().click();
		await settle();
		expect(toast.message).toBe('Copy failed');
		expect(onusagecopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('copies the shown file, which is no usage copy', async () => {
		const { app, onusagecopy } = render();
		openTab('Code');
		await settle();
		copyButton().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(`// ${component.path}\n`);
		expect(onusagecopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('keeps the file for a new list of the same entry, and starts again for another entry', async () => {
		const { app, props } = render();
		openTab('Code');
		selectFile(renderer.path);
		props.sources = { files: [component, renderer], assets: [] };
		flushSync();
		expect(one<HTMLSelectElement>('select').value).toBe(renderer.path);
		const other = source('src/lib/components/B.svelte');
		props.sources = { files: [other, renderer], assets: [] };
		await settle();
		expect(one<HTMLSelectElement>('select').value).toBe(other.path);
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${other.path}\n`);
		unmount(app);
	});
});
