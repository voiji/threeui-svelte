import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as orbs from '../iframes/brand-orbs/document.js';
import * as carousel from '../iframes/character-carousel/document.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BrandOrbs from './BrandOrbs.svelte';
import CharacterCarousel from './CharacterCarousel.svelte';
import CharacterFilmstrip from './CharacterFilmstrip.svelte';
import CharacterWave from './CharacterWave.svelte';

function render(Effect: Component<any>, props: Record<string, unknown>, rootClass: string) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(`.${rootClass}`) as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	const stub = stubFrameWindow(frame);
	return { component, root, frame, stub };
}

const settleObservers = () => new Promise((resolve) => setTimeout(resolve));

describe('brand orbs and character carousel documents', () => {
	test('the orb page keeps only the engine, with the pause patch', () => {
		const html = orbs.buildFocusedDocument('figma', 'small', 'light');

		expect(html).toContain('<html lang="en" data-theme="light">');
		expect(html).toContain('<title>Figma Brand Orb</title>');
		expect(html).toContain('<script data-brand-orbs-controls>');
		expect(html).toContain('<canvas data-mode="figma" data-size="20" aria-hidden="true">');
		expect(html).toContain('if (document.visibilityState !== "hidden" && !window.__BRAND_ORB_PAUSED)');
	});

	test('the carousel pages get the clock and the controls', () => {
		for (const variant of ['filmstrip', 'wave'] as const) {
			const html = carousel.buildFocusedDocument(variant);
			expect(html).toContain('window.__CHARACTER_CAROUSEL_NOW()');
			expect(html).toContain('<style data-character-carousel-focus>');
			expect(html).toContain('<script data-character-carousel-controls>');
		}
	});
});

describe('BrandOrbs', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		const root = document.documentElement;
		root.classList.remove('light', 'dark');
		delete root.dataset.theme;
		delete root.dataset.scheme;
		document.body.innerHTML = '';
	});

	test('shows the focused orb page for its props', () => {
		const { component, root, frame } = render(
			BrandOrbs,
			{ variant: 'figma', size: 'small', class: 'hero' },
			'brand-orbs'
		);

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#050608');
		expect(frame.title).toBe('Figma animated brand orb');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('figma', 'small', 'dark'));
		unmount(component);
	});

	test('falls back to the default variant and size', () => {
		const { component, frame } = render(
			BrandOrbs,
			{ variant: 'nope', size: 'huge' },
			'brand-orbs'
		);

		expect(frame.title).toBe('Claude Code animated brand orb');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));
		unmount(component);
	});

	test('uses aria-label as the iframe title, not on the root', () => {
		const { component, root, frame } = render(BrandOrbs, { 'aria-label': 'Orb' }, 'brand-orbs');

		expect(frame.title).toBe('Orb');
		expect(root.hasAttribute('aria-label')).toBe(false);
		unmount(component);
	});

	test('shows the light page in light mode', () => {
		const { component, root, frame } = render(BrandOrbs, { mode: 'light' }, 'brand-orbs');

		expect(root.style.getPropertyValue('--frame-background')).toBe('#dad7cc');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'light'));
		unmount(component);
	});

	test('posts speed and paused after the load and after each change', () => {
		const props = $state<Record<string, unknown>>({ speed: 5, paused: false });
		const { component, frame, stub } = render(BrandOrbs, props, 'brand-orbs');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'brand-orbs-controls', controls: { speed: 3, paused: false } },
			'*'
		);

		props.paused = true;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'brand-orbs-controls', controls: { speed: 3, paused: true } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test('automatic mode reads the root class, and data-theme before data-scheme', async () => {
		vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }));
		const root = document.documentElement;
		const { component, frame } = render(BrandOrbs, { mode: 'auto' }, 'brand-orbs');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));

		root.classList.add('light');
		await settleObservers();
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'light'));

		root.dataset.scheme = 'light';
		root.dataset.theme = 'dark';
		await settleObservers();
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));
		unmount(component);
	});
});

describe('CharacterCarousel', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('shows the filmstrip page by default', () => {
		const { component, root, frame } = render(
			CharacterCarousel,
			{ class: 'hero', style: 'opacity: 0.5' },
			'character-carousel'
		);

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'character-carousel--filmstrip', 'hero'])
		);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.opacity).toBe('0.5');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#d8c9ad');
		expect(frame.title).toBe('Interactive character filmstrip');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('filmstrip'));
		unmount(component);
	});

	test('shows the wave page for the wave variant', () => {
		const { component, root, frame } = render(
			CharacterCarousel,
			{ variant: 'wave' },
			'character-carousel'
		);

		expect(root.classList.contains('character-carousel--wave')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#121212');
		expect(frame.title).toBe('Interactive character wave');
		expect(frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('wave'));
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			CharacterCarousel,
			{ hue: 400, saturation: 3, brightness: 0.1, opacity: 0 },
			'character-carousel'
		);

		expect(frame.style.filter).toBe('hue-rotate(180deg) saturate(2) brightness(0.35)');
		expect(frame.style.opacity).toBe('0.05');
		unmount(component);
	});

	test('keeps the iframe opacity when the filter changes', () => {
		const props = $state<Record<string, unknown>>({ opacity: 0.5, hue: 0 });
		const { component, frame } = render(CharacterCarousel, props, 'character-carousel');

		props.hue = 30;
		flushSync();
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(frame.style.opacity).toBe('0.5');
		unmount(component);
	});

	test('posts speed, scale and paused without a rebuild', () => {
		const props = $state<Record<string, unknown>>({ speed: 0, scale: 2 });
		const { component, frame, stub } = render(CharacterCarousel, props, 'character-carousel');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'character-carousel-controls', controls: { speed: 0, scale: 1.3, paused: true } },
			'*'
		);

		props.speed = 1;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'character-carousel-controls', controls: { speed: 1, scale: 1.3, paused: false } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test.each(['ribbon', 'toString'])('the carousel shows the filmstrip for the unknown variant %s', (variant) => {
		const { component, root, frame } = render(CharacterCarousel, { variant }, 'character-carousel');
		expect(frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('filmstrip'));
		expect(root.classList.contains('character-carousel--filmstrip')).toBe(true);
		expect(frame.title).toBe('Interactive character filmstrip');
		unmount(component);
	});

	test('the fixed exports ignore a variant prop', () => {
		const filmstrip = render(CharacterFilmstrip, { variant: 'wave' }, 'character-carousel');
		expect(filmstrip.frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('filmstrip'));
		unmount(filmstrip.component);

		const wave = render(CharacterWave, { variant: 'filmstrip' }, 'character-carousel');
		expect(wave.frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('wave'));
		unmount(wave.component);
	});
});

describe('off screen', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each([
		['BrandOrbs', BrandOrbs, 'brand-orbs', {}],
		['CharacterCarousel', CharacterCarousel, 'character-carousel', { opacity: 0.5 }]
	] as const)('%s removes its page off screen and restores it', (_name, Effect, rootClass, props) => {
		const { component } = render(Effect, props, rootClass);
		const observer = FakeIntersectionObserver.instances.at(-1)!;

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();

		observer.emit(true);
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		expect(frame.getAttribute('srcdoc')).not.toBeNull();
		// The opacity goes on each new iframe.
		if ('opacity' in props) expect(frame.style.opacity).toBe('0.5');
		unmount(component);
	});
});
