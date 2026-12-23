import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderControl } from '../catalog/data.js';
import type { PreviewSettings } from '../catalog/pageState.js';
import { READY_SHADERS, getReadyShader } from '../catalog/publicShaders.js';
import ControlsPanel from './ControlsPanel.svelte';

const shader = getReadyShader('kage-landing-page');

function render(
	initial: Partial<{
		shader: ReadyShader;
		controls: readonly ShaderControl[];
		settings: PreviewSettings;
		idPrefix: string;
	}>
) {
	const onchange = vi.fn();
	const onreset = vi.fn();
	const props = $state({
		shader,
		controls: shader.controls!,
		idPrefix: 'kage-default',
		settings: {} as PreviewSettings,
		bundleSize: { codeBytes: 2048, assetBytes: 0 },
		onchange,
		onreset,
		...initial
	});
	const app = mount(ControlsPanel, { target: document.body, props });
	flushSync();
	return { app, props, onchange, onreset };
}

const one = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const facts = () => [...document.querySelectorAll('.renderer-facts .control')].map((row) => row.textContent?.trim());

describe('ControlsPanel', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows a control for each prop, and reports the key and the value of a change', () => {
		const { app, onchange } = render({});
		expect(one('.panel-head h2').textContent).toBe('Props');
		expect(document.querySelectorAll('.shader-controls > .control')).toHaveLength(shader.controls!.length);
		const ids = [...document.querySelectorAll('.shader-controls input[id]')].map((element) => element.id);
		expect(new Set(ids).size).toBe(shader.controls!.length);
		const slider = one<HTMLInputElement>('#kage-default-headingFont');
		slider.value = '1';
		slider.dispatchEvent(new Event('input', { bubbles: true }));
		expect(onchange).toHaveBeenCalledWith('headingFont', 'instrument-serif');
		unmount(app);
	});

	it('shows the setting, or the default of a control without one', () => {
		const { app, props } = render({ settings: { headingFont: 'geist' } });
		const slider = () => one<HTMLInputElement>('#kage-default-headingFont');
		expect(slider().getAttribute('aria-valuetext')).toBe('Geist');
		props.settings = {};
		flushSync();
		expect(slider().getAttribute('aria-valuetext')).toBe('Onest');
		unmount(app);
	});

	it('resets from the button', () => {
		const { app, onreset } = render({});
		one<HTMLButtonElement>(`button[aria-label="Reset ${shader.label} props"]`).click();
		expect(onreset).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('gives another variant new inputs', () => {
		const { app, props } = render({});
		const before = one('#kage-default-headingFont');
		props.idPrefix = 'kage-other';
		flushSync();
		expect(before.isConnected).toBe(false);
		expect(one('#kage-other-headingFont')).not.toBeNull();
		unmount(app);
	});

	it('shows only the facts for an entry without controls', () => {
		const { app } = render({ controls: [] });
		expect(one('.panel-head h2').textContent).toBe('Renderer');
		expect(one('.panel-ready').textContent).toBe('READY');
		expect(one('.shader-controls')).toBeNull();
		expect(document.querySelector('.panel button')).toBeNull();
		unmount(app);
	});

	it('shows the passes, the runtime and the sizes', () => {
		const { app, props } = render({ shader: { ...shader, passes: '2 passes — with a note', assetCount: 14 } });
		expect(facts()).toEqual(['Passes2 passes', `Runtime${shader.runtime}`, 'Assets14 images · code (2 KB)']);
		props.shader = { ...shader, assetCount: 1 };
		props.bundleSize = { codeBytes: 100, assetBytes: 3 * 1024 * 1024 };
		flushSync();
		expect(facts()[2]).toBe('Assets1 image (3.0 MB) · code (100 B)');
		unmount(app);
	});

	it('gives each control of every entry its own key', () => {
		for (const owner of READY_SHADERS.flatMap((entry) => [entry, ...(entry.variants ?? [])])) {
			const keys = (owner.controls ?? []).map((control) => control.key);
			expect(new Set(keys).size, owner.id).toBe(keys.length);
		}
	});
});
