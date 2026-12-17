import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LANDSCAPE_VARIANTS, type LandscapeVariant } from '../iframes/landscape/landscape.js';
import { TOWER_COUNTRIES, type TowerCountry } from '../iframes/japanese-tower/tower.js';
import * as lib from '../index.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import JapaneseTowerLandscape from './JapaneseTowerLandscape.svelte';
import KoiStudies from './KoiStudies.svelte';
import LandscapeScene from './LandscapeScene.svelte';

function root() {
	return document.body.querySelector('.frame-root') as HTMLElement;
}

function frame() {
	return document.body.querySelector('iframe')!;
}

describe('URL-loaded scenes', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	describe('JapaneseTowerLandscape', () => {
		test('loads the tower page for Japan, with the React classes and title', () => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: { class: 'hero' }
			});
			// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
			flushSync();

			expect(root().classList.contains('japanese-tower-landscape')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().style.getPropertyValue('--frame-background')).toBe('#ecdcbc');
			expect(frame().getAttribute('src')).toBe('/japanese-tower.html?country=japan');
			expect(frame().title).toBe('Japanese tenshu in a procedural landscape');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().classList.contains('japanese-tower-landscape__frame')).toBe(true);
			expect(frame().classList.contains('no-fade')).toBe(false);
			unmount(component);
		});

		test('stays mounted off screen, as the React version did', () => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: {}
			});
			flushSync();

			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			expect(document.body.querySelector('iframe')).not.toBeNull();
			unmount(component);
		});

		test.each([
			['/scenes/tower.html', 'china', '/scenes/tower.html?country=china'],
			['/tower.html?embed=1', 'thailand', '/tower.html?embed=1&country=thailand'],
			['/tower.html#top', 'turkey', '/tower.html?country=turkey#top'],
			['/tower.html?embed=1#top', 'cambodia', '/tower.html?embed=1&country=cambodia#top']
		] as const)('builds the URL from %s and %s', (sourceUrl, country, expected) => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: { sourceUrl, country }
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe(expected);
			unmount(component);
		});

		test.each(['mars', 'toString'])('shows Japan for the unknown country %s', (country) => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				// @ts-expect-error an unknown country from a JavaScript caller or a CMS
				props: { country }
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe('/japanese-tower.html?country=japan');
			expect(frame().title).toBe('Japanese tenshu in a procedural landscape');
			unmount(component);
		});

		test('titles each country', () => {
			const titles = TOWER_COUNTRIES.map((country) => {
				const component = mount(JapaneseTowerLandscape, {
					target: document.body,
					props: { country }
				});
				flushSync();
				const title = frame().title;
				unmount(component);
				return title;
			});

			expect(titles).toEqual([
				'Japanese tenshu in a procedural landscape',
				'Chinese pagoda in a procedural landscape',
				'Vietnamese tháp in a procedural landscape',
				'Thai prang in a procedural landscape',
				'Khmer prasat in a procedural landscape',
				'Ottoman mosque in a procedural landscape'
			]);
		});

		test('loads a new frame when the country changes', () => {
			const props = $state<{ country: TowerCountry }>({ country: 'japan' });
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props
			});
			flushSync();
			const first = frame();
			first.dispatchEvent(new Event('load'));
			flushSync();
			expect(root().dataset.state).toBe('ready');

			props.country = 'vietnam';
			flushSync();

			expect(frame()).not.toBe(first);
			expect(frame().getAttribute('src')).toBe('/japanese-tower.html?country=vietnam');
			expect(frame().classList.contains('is-ready')).toBe(false);
			expect(root().dataset.state).toBe('loading');
			unmount(component);
		});
	});

	describe('LandscapeScene', () => {
		test('shows the sunrise page for an unknown variant', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: { variant: 'toString' as never }
			});
			flushSync();

			expect(root().dataset.variant).toBe('sunrise');
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=sunrise&time=morning&weather=clear'
			);
			unmount(component);
		});

		test('loads the sunrise page, with the React classes and title', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: { class: 'hero' }
			});
			flushSync();

			expect(root().classList.contains('landscape-scene')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().dataset.variant).toBe('sunrise');
			expect(root().style.getPropertyValue('--frame-background')).toBe('#ecdcbc');
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=sunrise&time=morning&weather=clear'
			);
			expect(frame().title).toBe('Procedural landscape at sunrise');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().classList.contains('landscape-scene__frame')).toBe(true);
			expect(frame().classList.contains('no-fade')).toBe(false);
			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			unmount(component);
		});

		test('puts the time and weather of each variant in the URL', () => {
			const sources = LANDSCAPE_VARIANTS.map((variant) => {
				const component = mount(LandscapeScene, {
					target: document.body,
					props: { variant }
				});
				flushSync();
				const source = frame().getAttribute('src');
				unmount(component);
				return source;
			});

			expect(sources).toEqual([
				'/landscape.html?variant=sunrise&time=morning&weather=clear',
				'/landscape.html?variant=noon&time=noon&weather=clear',
				'/landscape.html?variant=sunset&time=sunset&weather=clear',
				'/landscape.html?variant=night&time=night&weather=clear',
				'/landscape.html?variant=rain&time=noon&weather=rain',
				'/landscape.html?variant=storm&time=sunset&weather=storm',
				'/landscape.html?variant=snow&time=noon&weather=snow'
			]);
		});

		test('keeps the query string and the hash of the source URL', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: {
					sourceUrl: '/scenes/landscape.html?embed=1#top',
					variant: 'night'
				}
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe(
				'/scenes/landscape.html?embed=1&variant=night&time=night&weather=clear#top'
			);
			unmount(component);
		});

		test('loads a new frame when the variant changes', () => {
			const props = $state<{ variant: LandscapeVariant }>({
				variant: 'sunrise'
			});
			const component = mount(LandscapeScene, { target: document.body, props });
			flushSync();
			const first = frame();
			first.dispatchEvent(new Event('load'));
			flushSync();
			expect(root().dataset.state).toBe('ready');

			props.variant = 'storm';
			flushSync();

			expect(frame()).not.toBe(first);
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=storm&time=sunset&weather=storm'
			);
			expect(frame().title).toBe('Procedural landscape at storm');
			expect(frame().classList.contains('is-ready')).toBe(false);
			expect(root().dataset.state).toBe('loading');
			expect(root().dataset.variant).toBe('storm');
			unmount(component);
		});
	});

	describe('KoiStudies', () => {
		test('loads the koi page with the React root, title, and permissions', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { class: 'hero' }
			});
			flushSync();

			expect(root().classList.contains('threeui-background')).toBe(true);
			expect(root().classList.contains('koi-studies')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().getAttribute('aria-label')).toBe(
				'Interactive stack of three Japanese koi studies'
			);
			expect(root().style.pointerEvents).toBe('auto');
			expect(root().style.getPropertyValue('--frame-background')).toBe('#10100e');
			expect(frame().getAttribute('src')).toBe('/synthralos-halftone.html');
			expect(frame().title).toBe('Koi Studies — Interactive Card Stack');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().getAttribute('allow')).toBe('autoplay');
			expect(frame().classList.contains('no-fade')).toBe(true);
			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			unmount(component);
		});

		test('lets the style of the user override pointer-events, as React did', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { style: 'pointer-events: none; opacity: 0.5' }
			});
			flushSync();

			expect(root().style.pointerEvents).toBe('none');
			expect(root().style.opacity).toBe('0.5');
			unmount(component);
		});

		test('uses a custom source URL', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { sourceUrl: '/assets/synthralos-halftone.html' }
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe('/assets/synthralos-halftone.html');
			unmount(component);
		});
	});

	test('the package root exports the three scenes', () => {
		expect(lib.JapaneseTowerLandscape).toBe(JapaneseTowerLandscape);
		expect(lib.LandscapeScene).toBe(LandscapeScene);
		expect(lib.KoiStudies).toBe(KoiStudies);
	});
});
