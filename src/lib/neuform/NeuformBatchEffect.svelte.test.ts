import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './batch.js';
import NeuformBatchEffect from './NeuformBatchEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test field',
	source: '<!doctype html><html><head></head><body><canvas id="field"></canvas></body></html>',
	background: (mode) => (mode === 'light' ? '#eeeeee' : '#111111'),
	targets: [{ selector: '#field', role: 'background' }]
};

describe('NeuformBatchEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown>) {
		if (!('definition' in props)) props.definition = DEFINITION;
		const component = mount(NeuformBatchEffect, {
			target: document.body,
			props: props as { definition: EffectDefinition }
		});
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
		return { component, frame, postMessage };
	}

	test('shows the focused page in a sandboxed iframe', () => {
		const { component, frame } = render({ class: 'hero' });
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#111111');
		expect(frame.title).toBe('Test field');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toContain('<script data-threeui-controls>');
		expect(frame.getAttribute('srcdoc')).toContain('"mode":"dark"');
		expect(frame.style.filter).toBe('');
		unmount(component);
	});

	test('grades the iframe with the color filter', () => {
		const { component, frame } = render({ hue: 30 });

		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('posts speed and opacity live, without a rebuild', () => {
		// Each key that the test changes exists from the start.
		const props = $state<Record<string, unknown>>({ speed: 1, opacity: 1 });
		const { component, frame, postMessage } = render(props);
		const before = frame.getAttribute('srcdoc');

		props.speed = 5;
		props.opacity = 0.5;
		flushSync();

		expect(frame.getAttribute('srcdoc')).toBe(before);
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				type: 'threeui-controls',
				controls: expect.objectContaining({ speed: 3, opacity: 0.5, mode: 'dark' })
			},
			'*'
		);
		unmount(component);
	});

	test('posts the live controls again after the page loads', () => {
		const { component, frame, postMessage } = render({ speed: 2 });

		frame.dispatchEvent(new Event('load'));

		expect(postMessage).toHaveBeenLastCalledWith(
			{ type: 'threeui-controls', controls: expect.objectContaining({ speed: 2 }) },
			'*'
		);
		unmount(component);
	});

	test('rebuilds the page when a baked control changes', () => {
		const props = $state<Record<string, unknown>>({ size: 1 });
		const { component, frame } = render(props);
		const before = frame.getAttribute('srcdoc');

		props.size = 2;
		flushSync();

		expect(frame.getAttribute('srcdoc')).not.toBe(before);
		expect(frame.getAttribute('srcdoc')).toContain('"size":2');
		unmount(component);
	});

	test('follows the page theme in automatic mode', () => {
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {}
		}));
		document.documentElement.dataset.theme = 'light';
		const { component, frame } = render({ definition: { ...DEFINITION, defaultMode: 'auto' } });

		expect(frame.getAttribute('srcdoc')).toContain('"mode":"light"');
		expect((document.body.querySelector('.neuform-frame') as HTMLElement).style.getPropertyValue('--frame-background')).toBe('#eeeeee');
		delete document.documentElement.dataset.theme;
		unmount(component);
	});
});
