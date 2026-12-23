import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STATIC_PAGES, type StaticPage } from '../catalog/staticPages.js';
import { Toast } from '../shell/toast.svelte.js';
import InstallationSteps from './InstallationSteps.svelte';

const writeText = vi.fn((_text: string) => Promise.resolve());

function render(props: { importName: string; staticPage?: StaticPage }) {
	const toast = new Toast();
	const app = mount(InstallationSteps, { target: document.body, props: { ...props, toast } });
	flushSync();
	return { app, toast };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const headings = () => [...document.querySelectorAll('.step h3')].map((heading) => heading.textContent);
const codes = () => [...document.querySelectorAll('.step pre.code')].map((code) => code.textContent);

describe('InstallationSteps', () => {
	beforeEach(() => {
		writeText.mockClear();
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('shows the install command and the import, with no stylesheet step', () => {
		const { app } = render({ importName: 'CrtBackground' });
		expect(headings()).toEqual(['Install the package', 'Import the component']);
		expect(codes()).toEqual([
			'npm install @voiji/threeui-svelte',
			"import { CrtBackground } from '@voiji/threeui-svelte';"
		]);
		expect(document.body.textContent).not.toContain('style.css');
		unmount(app);
	});

	it('adds the Three.js packages for a component that needs them', () => {
		const { app } = render({ importName: 'Gallery' });
		expect(codes()).toEqual([
			'npm install @voiji/threeui-svelte three @threlte/core',
			"import { Gallery } from '@voiji/threeui-svelte/three';"
		]);
		unmount(app);
	});

	it('shows and copies the command of the selected package manager', async () => {
		const { app, toast } = render({ importName: 'CrtBackground' });
		const tabs = [...document.querySelectorAll<HTMLElement>('[role="tab"]')];
		expect(tabs.map((tab) => tab.textContent)).toEqual(['npm', 'pnpm', 'bun', 'yarn']);
		tabs[1].click();
		flushSync();
		const panel = one('[role="tabpanel"]');
		expect(panel.textContent).toBe('pnpm add @voiji/threeui-svelte');
		expect(panel.getAttribute('aria-labelledby')).toBe(tabs[1].id);
		expect(tabs[1].getAttribute('aria-controls')).toBe(panel.id);
		one('[aria-label="Copy install command"]').click();
		await vi.waitFor(() => expect(toast.message).toBe('Copied'));
		expect(writeText).toHaveBeenCalledExactlyOnceWith('pnpm add @voiji/threeui-svelte');
		unmount(app);
	});

	it('shows the copy commands of a component that loads static files', async () => {
		const { app } = render({ importName: 'KageLandingPage', staticPage: STATIC_PAGES['kage-landing-page'] });
		expect(headings()[2]).toBe('Copy the static files');
		const text = one('.step:last-child').textContent!;
		expect(text).toContain('/landing-pages/kage.html');
		expect(text).toContain('sourceUrl');
		expect(codes()[2]).toContain(
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/'
		);
		one('[aria-label="Copy file commands"]').click();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(codes()[2]);
		unmount(app);
	});
});
