import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './craft.js';
import NeuformCraftEffect from './NeuformCraftEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test craft',
	source: '<!doctype html><html><head></head><body><canvas id="gl"></canvas></body></html>',
	background: (mode) => (mode === 'light' ? '#f4f4f2' : '#090909'),
	targets: [{ selector: '#gl', role: 'background' }]
};

describe('NeuformCraftEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('shows the focused page and marks the mode', () => {
		const component = mount(NeuformCraftEffect, {
			target: document.body,
			props: { definition: DEFINITION, mode: 'light', brightness: 1.2 }
		});
		flushSync();
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;
		const frame = document.body.querySelector('iframe')!;

		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f4f4f2');
		expect(frame.title).toBe('Test craft');
		expect(frame.getAttribute('srcdoc')).toContain('<script data-threeui-focus>');
		expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1) brightness(1.2)');
		unmount(component);
	});

	test('treats an unknown mode as dark', () => {
		const component = mount(NeuformCraftEffect, {
			target: document.body,
			props: { definition: DEFINITION, mode: 'sepia' as 'dark' }
		});
		flushSync();

		expect((document.body.querySelector('.neuform-frame') as HTMLElement).dataset.mode).toBe('dark');
		unmount(component);
	});
});
