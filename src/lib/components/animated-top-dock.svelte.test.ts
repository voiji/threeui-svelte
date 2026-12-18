import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import AnimatedTopDock from './AnimatedTopDock.svelte';

// jsdom has no WebGL, so the glass variant gets the stub in place of ThreeCanvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The React box of the catalog preview, as the parity tool measures it.
const BOX = { x: 0, y: 0, left: 0, top: 0, width: 1102, height: 619.875, right: 1102, bottom: 619.875 };

describe('AnimatedTopDock', () => {
	let contexts: RecordingContext[];
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// The controller reads reduced motion and a fine pointer. jsdom has no matchMedia.
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
			...BOX,
			toJSON: () => BOX
		} as DOMRect);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function labels(root: Element) {
		return [...root.querySelectorAll('[data-dock-item]')].map((item) => item.textContent?.trim());
	}

	test('renders the sable dock with no props, with the brand button and five pressed-state links', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.className).toMatch(/^animated-top-dock-component( svelte-\w+)?$/);
		const nav = root.querySelector('nav.animated-top-dock__nav')!;
		expect(nav.getAttribute('aria-label')).toBe('Animated top dock');
		expect(nav.getAttribute('data-dock-max')).toBe('0.00');
		const logo = nav.querySelector('button.animated-top-dock__logo')!;
		expect(logo.getAttribute('aria-label')).toBe('Home');
		expect(logo.hasAttribute('aria-pressed')).toBe(false);
		expect(labels(root)).toEqual(['', 'SYSTEM', 'METHOD', 'WORK', 'ACCESS', 'NOTES']);
		const links = [...nav.querySelectorAll('.animated-top-dock__link')];
		expect(links.map((link) => link.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false', 'false']);
		// The icons are SVG elements, not HTML elements with SVG names.
		expect(links[0].querySelector('svg rect')).toBeInstanceOf(SVGElement);
		expect(logo.querySelectorAll('svg path')[2].getAttribute('stroke-width')).toBe('.7');
		expect(root.querySelector('.animated-top-dock-component__caption')?.textContent).toBe(
			'MOVE ACROSS THE DOCK · FOCUS WITH TAB'
		);
		unmount(component);
	});

	test('a click presses one item, and the logo presses the system item', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();
		const links = [...document.body.querySelectorAll<HTMLButtonElement>('.animated-top-dock__link')];

		links[2].click();
		flushSync();
		expect(links.map((link) => link.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false', 'false']);

		document.body.querySelector<HTMLButtonElement>('.animated-top-dock__logo')!.click();
		flushSync();
		expect(links[0].getAttribute('aria-pressed')).toBe('true');
		unmount(component);
	});

	test('the controller runs on the nav: Enter on an item clicks it, and a coarse pointer gives the static state', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: {} });
		flushSync();
		const nav = document.body.querySelector('nav')!;
		// matchMedia answers false for (hover:hover) and (pointer:fine), so measure() turns the
		// spring off, as on a touch screen (topDockController.ts:56 and :83).
		expect(nav.dataset.dockState).toBe('static');
		const links = [...nav.querySelectorAll<HTMLButtonElement>('.animated-top-dock__link')];

		const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
		links[3].dispatchEvent(event);
		flushSync();

		expect(event.defaultPrevented).toBe(true);
		expect(links[3].getAttribute('aria-pressed')).toBe('true');
		unmount(component);
	});

	test('renders the modern command bar', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'modern' } });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('animated-top-dock-component')).toBe(true);
		expect(root.classList.contains('atd-modern')).toBe(true);
		expect(root.querySelector('.atd-modern__word')?.textContent).toBe('Lumina');
		expect(root.querySelector('nav.atd-modern__dock')?.getAttribute('aria-label')).toBe('Primary');
		expect(labels(root)).toEqual(['Product', 'Solutions', 'Docs', 'Pricing', 'Changelog']);
		expect(root.querySelector('.atd-modern__item')?.getAttribute('aria-pressed')).toBe('true');
		expect(root.querySelector('.atd-modern__headline')?.textContent).toBe('Everything above the fold');

		const brand = root.querySelector<HTMLAnchorElement>('.atd-modern__brand')!;
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		brand.dispatchEvent(click);
		expect(click.defaultPrevented).toBe(true);
		unmount(component);
	});

	test('renders the retro strip, its scanline variable, and a raw WebGL field with the React context', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'retro' } });
		flushSync();

		const root = document.body.querySelector<HTMLElement>(':scope > div')!;
		expect(root.classList.contains('atd-retro')).toBe(true);
		expect(root.style.getPropertyValue('--atd-retro-scan')).toBe('0.32');
		expect(labels(root)).toEqual(['SYSTEM', 'FILES', 'NET', 'DISK', 'HELP']);
		expect(root.querySelector('.atd-retro__brand')?.textContent?.trim()).toBe('SABLE//OS');
		expect(root.querySelector('.atd-retro__cta')?.textContent).toBe('▶RUN');

		const canvas = root.querySelector<HTMLCanvasElement>('canvas.atd-retro__field')!;
		expect(contexts).toHaveLength(1);
		expect(contexts[0].canvas).toBe(canvas);
		expect(contexts[0].kind).toBe('webgl');
		expect(contexts[0].attributes).toEqual({
			antialias: false,
			alpha: false,
			depth: false,
			preserveDrawingBuffer: false
		});
		// retroPixelField.ts:149-150: the drawing buffer is the box divided by pixelSize 4.
		expect([canvas.width, canvas.height]).toEqual([276, 155]);
		// AnimatedTopDock.tsx:159-160: the first resize draws nothing.
		expect(callsTo(contexts[0], 'drawArrays')).toHaveLength(0);

		frames.step(16);
		expect(callsTo(contexts[0], 'drawArrays')).toHaveLength(1);
		unmount(component);
	});

	test('a new pixelSize reaches the retro drawing buffer on the next frame, without a resize', () => {
		const props = $state({ variant: 'retro' as const, pixelSize: 4 });
		const component = mount(AnimatedTopDock, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector<HTMLCanvasElement>('canvas')!;

		props.pixelSize = 2;
		flushSync();
		expect(canvas.width).toBe(276);
		frames.step(16);

		expect([canvas.width, canvas.height]).toEqual([551, 310]);
		expect(contexts).toHaveLength(1);
		unmount(component);
	});

	test('renders the glass rail over a ThreeCanvas host with the field class', () => {
		const component = mount(AnimatedTopDock, { target: document.body, props: { variant: 'glass' } });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('atd-glass')).toBe(true);
		expect(root.hasAttribute('data-dock-frame')).toBe(true);
		const field = root.firstElementChild!;
		expect(field.hasAttribute('data-three-canvas')).toBe(true);
		expect(field.getAttribute('class')).toBe('atd-glass__field');
		expect(labels(root)).toEqual(['Overview', 'Studio', 'Library', 'Motion', 'Labs']);
		expect(root.querySelector('.atd-glass__cta')?.textContent).toBe('Get the app');
		expect(root.querySelectorAll('.atd-glass__hairline')).toHaveLength(2);
		// The glass variant has no raw WebGL canvas.
		expect(contexts).toHaveLength(0);
		unmount(component);
	});

	test('an unknown variant shows the sable dock', () => {
		for (const variant of ['ice', 'toString', 'constructor', '__proto__']) {
			const component = mount(AnimatedTopDock, { target: document.body, props: { variant } as never });
			flushSync();
			expect(document.body.querySelector('nav.animated-top-dock__nav')).not.toBeNull();
			unmount(component);
			document.body.innerHTML = '';
		}
	});

	test('puts class and HTML attributes on the root, and keeps every option off it', () => {
		const component = mount(AnimatedTopDock, {
			target: document.body,
			props: { variant: 'modern', class: 'mine', id: 'dock', 'aria-label': 'Site', proximity: 90, drift: 2 }
		});
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(root.classList.contains('mine')).toBe(true);
		expect([...root.classList].slice(0, 3)).toEqual(['animated-top-dock-component', 'atd-modern', 'mine']);
		expect(root.id).toBe('dock');
		expect(root.getAttribute('aria-label')).toBe('Site');
		expect(root.hasAttribute('proximity')).toBe(false);
		expect(root.hasAttribute('drift')).toBe(false);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('a variant change gives the new nav its own controller', () => {
		const props = $state<{ variant: 'sable' | 'modern' }>({ variant: 'sable' });
		const component = mount(AnimatedTopDock, { target: document.body, props });
		flushSync();

		props.variant = 'modern';
		flushSync();

		const nav = document.body.querySelector<HTMLElement>('nav.atd-modern__dock')!;
		// The markup says idle. Only measure() of a new controller writes static.
		expect(nav.dataset.dockState).toBe('static');
		unmount(component);
	});
});
