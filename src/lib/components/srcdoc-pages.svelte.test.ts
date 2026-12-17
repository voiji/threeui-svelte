import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as liquidMetal from '../iframes/liquid-metal-button/document.js';
import * as studies from '../iframes/text-path-studies/studies.js';
import uplinkLoaderSource from '../iframes/uplink-loader/sources/uplink-loader.html?raw';
import * as lib from '../index.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BallStudy from './BallStudy.svelte';
import ClothStudy from './ClothStudy.svelte';
import LiquidMetalButton from './LiquidMetalButton.svelte';
import MorphingGlyphCloud from './MorphingGlyphCloud.svelte';
import OutlineTypeflow from './OutlineTypeflow.svelte';
import RippleStudy from './RippleStudy.svelte';
import TextPathStudies from './TextPathStudies.svelte';
import UplinkLoader from './UplinkLoader.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	return { component, root, frame };
}

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('LiquidMetalButton', () => {
	test('shows the pill button by default and pauses off screen', () => {
		const { component, root, frame } = render(LiquidMetalButton, { class: 'hero' });

		expect(root.classList.contains('liquid-metal-button')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.variant).toBe('pill');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#070708');
		expect(frame.title).toBe('Interactive liquid metal button');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.classList.contains('liquid-metal-button__frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(liquidMetal.sourceForVariant('pill'));
		expect(FakeIntersectionObserver.instances[0].options?.rootMargin).toBe('80px');
		unmount(component);
	});

	test.each([
		['circle', 'Interactive liquid metal circle button', liquidMetal.sourceForVariant('circle')],
		['play', 'Interactive liquid metal play button', liquidMetal.liquidMetalPlayButtonSource],
		['square', 'Interactive liquid metal button', liquidMetal.sourceForVariant('pill')]
	])('variant %s shows its own page', (variant, title, source) => {
		const { component, root, frame } = render(LiquidMetalButton, { variant });

		expect(root.dataset.variant).toBe(variant === 'square' ? 'pill' : variant);
		expect(frame.title).toBe(title);
		expect(frame.getAttribute('srcdoc')).toBe(source);
		unmount(component);
	});

	test('posts the label and the pill width after the page loads', () => {
		const { component, frame } = render(LiquidMetalButton);
		const stub = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));

		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text: 'Sign up', pillWidthUnits: 1478, embedded: false } }, '*']
		]);
		unmount(component);
	});

	test('posts the play config after the button config, on load and on change', () => {
		const props = $state<Record<string, unknown>>({
			variant: 'play',
			diameter: 500,
			strokeWidth: Number.NaN,
			text: 'Go'
		});
		const { component, frame } = render(LiquidMetalButton, props);
		const stub = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text: 'Go', pillWidthUnits: undefined, embedded: false } }, '*'],
			[
				{ liquidMetalPlayButton: { diameter: 160, strokeWidth: 3, rendering: 'colored', text: 'Go' } },
				'*'
			]
		]);

		stub.postMessage.mockClear();
		props.text = 'A label that is longer than twenty-four characters';
		flushSync();

		const text = 'A label that is longer t';
		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text, pillWidthUnits: undefined, embedded: false } }, '*'],
			[{ liquidMetalPlayButton: { diameter: 160, strokeWidth: 3, rendering: 'colored', text } }, '*']
		]);
		unmount(component);
	});

	test('calls onClick when its own page reports a click', () => {
		const onClick = vi.fn();
		const { component, frame } = render(LiquidMetalButton, { onClick });
		const stub = stubFrameWindow(frame);
		const source = stub.contentWindow as unknown as Window;

		window.dispatchEvent(
			new MessageEvent('message', { data: { liquidMetalButton: { type: 'activate' } }, source })
		);
		window.dispatchEvent(
			new MessageEvent('message', { data: { liquidMetalButton: { type: 'hover' } }, source })
		);

		expect(onClick).toHaveBeenCalledTimes(1);
		unmount(component);
	});

	test('ignores a click message from another window', () => {
		const onClick = vi.fn();
		const { component, frame } = render(LiquidMetalButton, { onClick });
		stubFrameWindow(frame);

		window.dispatchEvent(
			new MessageEvent('message', {
				data: { liquidMetalButton: { type: 'activate' } },
				source: window
			})
		);

		expect(onClick).not.toHaveBeenCalled();
		unmount(component);
	});
});

describe('UplinkLoader', () => {
	test('shows the loader page, stays mounted off screen, and does not fade', () => {
		const { component, root, frame } = render(UplinkLoader, { class: 'hero', style: 'height: 40px' });

		expect(root.classList.contains('uplink-loader')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.height).toBe('40px');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#030806');
		expect(frame.title).toBe('SYS.LINK uplink progress loader');
		expect(frame.getAttribute('srcdoc')).toBe(uplinkLoaderSource);
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});
});

describe('TextPathStudies', () => {
	test('shows the globe study by default', () => {
		const { component, root, frame } = render(TextPathStudies, { class: 'hero' });

		expect(root.classList.contains('text-path-study')).toBe(true);
		expect(root.classList.contains('text-path-study--dark')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#08090a');
		expect(root.style.opacity).toBe('1');
		expect(root.style.filter).toBe('');
		expect(root.style.getPropertyValue('--text-path-study-transform')).toBe('');
		expect(frame.title).toBe('Globe interactive canvas study');
		expect(frame.classList.contains('text-path-study-frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.globe, 'dark'));
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});

	test('chooses the study of the variant', () => {
		const { component, frame } = render(TextPathStudies, { variant: 'ripple-study', mode: 'light' });

		expect(frame.title).toBe('Ripple interactive canvas study');
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.ripple, 'light'));
		unmount(component);
	});

	test.each(['square-study', 'toString'])('falls back to the globe study for the unknown variant %s', (variant) => {
		const { component, frame } = render(TextPathStudies, { variant });

		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.globe, 'dark'));
		unmount(component);
	});

	test('light mode changes the root and the page', () => {
		const { component, root } = render(TextPathStudies, { mode: 'light' });

		expect(root.classList.contains('text-path-study--light')).toBe(true);
		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f3f5f8');
		unmount(component);
	});

	test('puts the clamped opacity, filter, and scale on the root, before the user style', () => {
		const { component, root } = render(TextPathStudies, {
			scale: 3,
			opacity: 0,
			hue: 30,
			style: 'height: 40px'
		});

		expect(root.style.opacity).toBe('0.1');
		expect(root.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.style.getPropertyValue('--text-path-study-transform')).toBe('scale(1.5)');
		expect(root.style.height).toBe('40px');
		unmount(component);
	});

	test('the user style wins over the opacity', () => {
		const { component, root } = render(TextPathStudies, { style: 'opacity: 0.5' });

		expect(root.style.opacity).toBe('0.5');
		unmount(component);
	});

	test.each([
		['OutlineTypeflow', OutlineTypeflow, studies.STUDIES.outlineTypeflow],
		['MorphingGlyphCloud', MorphingGlyphCloud, studies.STUDIES.morphingGlyphCloud],
		['ClothStudy', ClothStudy, studies.STUDIES.cloth],
		['RippleStudy', RippleStudy, studies.STUDIES.ripple],
		['BallStudy', BallStudy, studies.STUDIES.ball]
	])('%s shows its fixed study', (_name, Study, definition) => {
		const { component, root, frame } = render(Study, { mode: 'light' });

		expect(root.classList.contains('text-path-study')).toBe(true);
		expect(frame.title).toBe(`${definition.title} interactive canvas study`);
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(definition, 'light'));
		unmount(component);
	});
});

describe('package root', () => {
	test('exports the srcdoc components of this group', () => {
		const names = [
			'LiquidMetalButton',
			'UplinkLoader',
			'TextPathStudies',
			'OutlineTypeflow',
			'MorphingGlyphCloud',
			'ClothStudy',
			'RippleStudy',
			'BallStudy'
		];
		expect(names.filter((name) => !(name in lib))).toEqual([]);
		expect('GlobeStudy' in lib).toBe(false);
		expect('TextPathStudy' in lib).toBe(false);
	});
});
