import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { getReadyShader } from '../catalog/publicShaders.js';
import VariantPicker from './VariantPicker.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const predictive = getReadyShader('predictive-arc');
const button = getReadyShader('liquid-metal-button');

let reducedMotion: boolean;
let resize: () => void;
let disconnected: number;
const scrollIntoView = vi.fn();

function render(initial: { shader: ReadyShader; variant: ShaderVariant }) {
	const props = $state(initial);
	const app = mount(VariantPicker, { target: document.body, props });
	flushSync();
	return { app, props };
}

const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const tiles = () => [...document.querySelectorAll<HTMLAnchorElement>('a.variant-option')];
const fire = (element: Element, event: Event) => {
	element.dispatchEvent(event);
	flushSync();
};

const click = (init: MouseEventInit = {}) => new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
// jsdom cannot follow a link.
const stay = (event: Event) => event.preventDefault();

/** Gives the rail a layout, which jsdom does not have. */
function layout({ scrollLeft, scrollWidth, clientWidth }: Record<string, number>) {
	const rail = one('.variant-options');
	for (const [key, value] of Object.entries({ scrollLeft, scrollWidth, clientWidth })) {
		Object.defineProperty(rail, key, { configurable: true, value });
	}
	return rail;
}

describe('VariantPicker', () => {
	beforeEach(() => {
		reducedMotion = false;
		window.addEventListener('click', stay);
		disconnected = 0;
		scrollIntoView.mockClear();
		Element.prototype.scrollIntoView = scrollIntoView;
		vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
		vi.stubGlobal(
			'ResizeObserver',
			class {
				constructor(callback: () => void) {
					resize = callback;
				}
				observe() {}
				disconnect() {
					disconnected += 1;
				}
			}
		);
		// jsdom has no media playback.
		vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
	});
	afterEach(() => {
		window.removeEventListener('click', stay);
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
		document.body.innerHTML = '';
	});

	it('links each variant to its page and marks the active one', () => {
		const active = predictive.variants![1];
		const { app, props } = render({ shader: predictive, variant: active });
		expect(one('nav.variant-picker').getAttribute('aria-label')).toBe(`${predictive.label} variants`);
		expect(one('.variant-picker-head').textContent).toBe(`${predictive.variants!.length} variants`);
		expect(tiles().map((tile) => tile.getAttribute('href'))).toEqual(
			predictive.variants!.map((variant) => `/backgrounds/predictive-arc/${variant.id}`)
		);
		expect(tiles()[1].getAttribute('aria-label')).toBe(`${active.label}. ${active.description}`);
		const current = () =>
			tiles().flatMap((tile, index) => (tile.getAttribute('aria-current') === 'page' ? [index] : []));
		expect(current()).toEqual([1]);
		expect(tiles()[1].classList.contains('active')).toBe(true);
		props.variant = predictive.variants![2];
		flushSync();
		expect(current()).toEqual([2]);
		unmount(app);
	});

	it('loads a video only for a hovered or a focused tile', () => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[1], new Event('pointerenter'));
		const video = one('video.variant-option-preview-video');
		expect(tiles()[1].contains(video)).toBe(true);
		expect(video.getAttribute('src')).toBe(`https://threeui.com${predictive.variants![1].preview}`);
		fire(tiles()[1], new Event('pointerleave'));
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[2], new Event('focus'));
		expect(tiles()[2].querySelector('video')).not.toBeNull();
		fire(tiles()[2], new Event('blur'));
		expect(document.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('shows no video for a variant without its own preview, not the video of another variant', () => {
		const variant = button.variants!.find((item) => !item.preview)!;
		const { app } = render({ shader: button, variant: button.variants![0] });
		const tile = tiles()[button.variants!.indexOf(variant)];
		fire(tile, new Event('pointerenter'));
		expect(document.querySelector('video')).toBeNull();
		fire(tile, new Event('pointerleave'));
		fire(tile, new Event('focus'));
		expect(document.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('shows no video and does not scroll smoothly with reduced motion', () => {
		reducedMotion = true;
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		fire(tiles()[1], new Event('pointerenter'));
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[1], click());
		expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
		unmount(app);
	});

	it('centers a clicked tile, but not for a click that opens a new tab', () => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		fire(tiles()[2], click({ metaKey: true }));
		expect(scrollIntoView).not.toHaveBeenCalled();
		fire(tiles()[2], click());
		expect(scrollIntoView.mock.contexts).toEqual([tiles()[2]]);
		expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest', inline: 'center' });
		unmount(app);
	});

	it.each([
		['none', 0, 300],
		['right', 0, 900],
		['both', 200, 900],
		['left', 600, 900]
	])('sets the edge mask %s', (mask, scrollLeft, scrollWidth) => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		const rail = layout({ scrollLeft, scrollWidth, clientWidth: 300 });
		fire(rail, new Event('scroll'));
		expect(rail.dataset.edgeMask).toBe(mask);
		unmount(app);
	});

	it('updates the mask on a new width, and starts a new rail for another entry', () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0] });
		const rail = layout({ scrollLeft: 0, scrollWidth: 900, clientWidth: 300 });
		resize();
		flushSync();
		expect(rail.dataset.edgeMask).toBe('right');
		props.shader = button;
		props.variant = button.variants![0];
		flushSync();
		expect(one('.variant-options')).not.toBe(rail);
		expect(disconnected).toBe(1);
		expect(tiles()).toHaveLength(button.variants!.length);
		unmount(app);
		expect(disconnected).toBe(2);
	});
});
