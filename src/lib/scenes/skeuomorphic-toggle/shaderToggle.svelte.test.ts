import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../../test-utils/observers.js';

const { created, mockState } = vi.hoisted(() => ({
	created: [] as Array<{
		getOptions: () => Record<string, unknown>;
		onFootprint: (footprint: { width: number; height: number }) => void;
		renderer: { resize: ReturnType<typeof vi.fn>; render: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> };
	}>,
	mockState: { fail: false }
}));

vi.mock('./shaderToggleScene.js', () => ({
	createShaderToggleRenderer: vi.fn(
		(
			_canvas: HTMLCanvasElement,
			getOptions: () => Record<string, unknown>,
			onFootprint: (footprint: { width: number; height: number }) => void
		) => {
			if (mockState.fail) throw new Error('WebGL is unavailable.');
			// Read the options during creation, like the real renderer does.
			getOptions();
			const renderer = { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			created.push({ getOptions, onFootprint, renderer });
			return renderer;
		}
	)
}));

import ShaderToggle from './ShaderToggle.svelte';
import { SHADER_TOGGLE_DEFAULTS, type ShaderToggleProps } from './shaderToggle.js';

let component: ReturnType<typeof mount> | undefined;
let frames: ReturnType<typeof installFakeAnimationFrames>;

function render(props: ShaderToggleProps = {}) {
	component = mount(ShaderToggle, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.firstElementChild as HTMLDivElement;
	return {
		root,
		button: root.querySelector<HTMLButtonElement>('button')!,
		caption: root.querySelector<HTMLParagraphElement>('.shader-toggle__caption')!
	};
}

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

/** Gives the stage a box, so that a pointer position maps to the range -1 to 1. */
function giveBox(root: HTMLElement) {
	root.getBoundingClientRect = () =>
		({ left: 100, top: 50, width: 200, height: 100, right: 300, bottom: 150 }) as DOMRect;
}

function pointer(root: HTMLElement, type: string, clientX: number, clientY: number) {
	root.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY }));
	flushSync();
}

beforeEach(() => {
	created.length = 0;
	mockState.fail = false;
	installFakeObservers();
	setDocumentHidden(false);
	frames = installFakeAnimationFrames();
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	vi.unstubAllGlobals();
	document.documentElement.removeAttribute('data-theme');
	document.body.innerHTML = '';
});

describe('SHADER_TOGGLE_DEFAULTS', () => {
	test('keeps the React defaults', () => {
		expect(SHADER_TOGGLE_DEFAULTS).toEqual({
			mode: 'auto',
			defaultOn: true,
			label: 'Live Sync',
			speed: 1,
			size: 1,
			opacity: 1,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});
});

describe('ShaderToggle markup', () => {
	test('renders the React markup with no props', () => {
		const { root, button, caption } = render();

		expect(reactClasses(root)).toEqual(['shader-toggle']);
		expect(root.dataset.state).toBe('on');
		expect(tags(root)).toEqual(['canvas', 'button', 'p']);
		expect(reactClasses(root.children[0])).toEqual(['shader-toggle__canvas']);
		expect(button.type).toBe('button');
		expect(reactClasses(button)).toEqual(['shader-toggle__switch']);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		expect(button.childNodes).toHaveLength(0);
		expect(reactClasses(caption)).toEqual(['shader-toggle__caption']);
		expect(tags(caption)).toEqual(['span', 'b']);
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
		expect(root.querySelector('.shader-toggle__fallback')).toBeNull();
	});

	test('gives the switch no inline size before the scene reports a footprint', () => {
		const { button } = render();

		expect(button.getAttribute('style')).toBeNull();
	});

	test('writes the hue, saturation, brightness and opacity, in the React order', () => {
		const { root } = render();

		expect(
			root
				.getAttribute('style')!
				.startsWith(
					'--shader-toggle-hue: 0deg; --shader-toggle-saturation: 1; --shader-toggle-brightness: 1; opacity: 1'
				)
		).toBe(true);
	});

	test('clamps hue, saturation, brightness and opacity', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 9, opacity: 0 });

		expect(root.style.getPropertyValue('--shader-toggle-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--shader-toggle-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--shader-toggle-brightness')).toBe('1.65');
		expect(root.style.opacity).toBe('0.05');
	});

	test('puts the user style after the custom properties, so it wins', () => {
		const { root } = render({ style: 'opacity: 0.5; margin: 3px' });

		expect(root.style.opacity).toBe('0.5');
		expect(root.style.margin).toBe('3px');
	});

	test('merges the class prop after the root class', () => {
		const { root } = render({ class: 'probe' });

		expect(reactClasses(root)).toEqual(['shader-toggle', 'probe']);
	});

	test('puts HTML attributes on the root and keeps options and onChange off it', () => {
		const { root } = render({
			id: 'toggle',
			'aria-label': 'Sync',
			onChange: () => {},
			label: 'Go',
			speed: 2,
			size: 2,
			defaultOn: false,
			mode: 'light'
		});

		expect(root.id).toBe('toggle');
		expect(root.getAttribute('aria-label')).toBe('Sync');
		for (const name of ['onChange', 'onchange', 'label', 'speed', 'size', 'defaultOn', 'defaulton', 'mode']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
	});

	test('keeps an attachment key from the user on the root', () => {
		const seen: Element[] = [];
		const { root } = render({ [createAttachmentKey()]: (element: Element) => void seen.push(element) });

		expect(seen).toEqual([root]);
	});

	test('sets data-mode from the mode prop, and from the page for auto', () => {
		document.documentElement.dataset.theme = 'light';
		expect(render().root.dataset.mode).toBe('light');
		unmount(component!);
		document.body.innerHTML = '';

		expect(render({ mode: 'dark' }).root.dataset.mode).toBe('dark');
	});
});

describe('ShaderToggle scene', () => {
	test('creates one renderer on the canvas of the stage and passes it the options', () => {
		const { root } = render();

		expect(created).toHaveLength(1);
		expect(root.querySelector('canvas')).not.toBeNull();
		expect(created[0].getOptions()).toEqual({
			mode: 'light',
			speed: 1,
			size: 1,
			on: true,
			pointerX: 0,
			pointerY: 0
		});
	});

	test('clamps speed to 0..3 and size to 0.35..2.5 before the scene sees them', () => {
		render({ speed: 9, size: 0 });
		expect(created[0].getOptions()).toMatchObject({ speed: 3, size: 0.35 });
		unmount(component!);
		document.body.innerHTML = '';

		render({ speed: -1, size: 9 });
		expect(created[1].getOptions()).toMatchObject({ speed: 0, size: 2.5 });
	});

	test('passes the resolved mode and the defaultOn value', () => {
		render({ mode: 'dark', defaultOn: false });

		expect(created[0].getOptions()).toMatchObject({ mode: 'dark', on: false });
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state<ShaderToggleProps>({ speed: 1, size: 1, mode: 'dark' });
		component = mount(ShaderToggle, { target: document.body, props });
		flushSync();

		props.speed = 2;
		props.size = 1.5;
		props.mode = 'light';
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions()).toMatchObject({ speed: 2, size: 1.5, mode: 'light' });
	});

	test('changing defaultOn after mount does not change the state', () => {
		const props = $state<ShaderToggleProps>({ defaultOn: true });
		component = mount(ShaderToggle, { target: document.body, props });
		flushSync();

		props.defaultOn = false;
		flushSync();

		expect(created[0].getOptions().on).toBe(true);
	});

	test('sizes the renderer from the stage, draws only on frames, and stops when it unmounts', () => {
		render();
		const [{ renderer }] = created;

		expect(renderer.resize).toHaveBeenCalledTimes(1);
		// React drew only in its frame callback, so a resize draws nothing.
		FakeResizeObserver.instances[0].emit();
		expect(renderer.resize).toHaveBeenCalledTimes(2);
		expect(renderer.render).not.toHaveBeenCalled();

		frames.step(16);
		expect(renderer.render).toHaveBeenCalledTimes(1);
		expect(renderer.render).toHaveBeenLastCalledWith(16);

		unmount(component!);
		component = undefined;
		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
	});

	test('pauses the loop while the stage is off screen', () => {
		render();
		const [{ renderer }] = created;

		FakeIntersectionObserver.instances[0].emit(false);
		expect(frames.pending).toBe(0);
		FakeIntersectionObserver.instances[0].emit(true);
		frames.step(16);

		expect(renderer.render).toHaveBeenCalledTimes(1);
	});

	test('sizes the switch to the footprint that the scene reports, in whole pixels', () => {
		const { button } = render();

		created[0].onFootprint({ width: 61.1, height: 25.6 });
		flushSync();

		expect(button.style.width).toBe('61px');
		expect(button.style.height).toBe('26px');

		created[0].onFootprint({ width: 122.2, height: 52 });
		flushSync();

		expect(button.style.width).toBe('122px');
		expect(button.style.height).toBe('52px');
	});

	test('shows the fallback and draws nothing when the scene cannot be created', () => {
		mockState.fail = true;
		const { root } = render();
		const fallback = root.querySelector('.shader-toggle__fallback')!;

		expect(fallback.tagName).toBe('P');
		expect(fallback.textContent!.trim()).toBe(
			'This variant needs WebGL, which this browser did not provide.'
		);
		// The loop keeps running with the no-op renderer, so nothing throws.
		expect(() => frames.step(16)).not.toThrow();
		expect(() => unmount(component!)).not.toThrow();
		component = undefined;
	});
});

describe('ShaderToggle input', () => {
	test.each([
		['the stage', (root: HTMLElement) => root],
		['the switch', (root: HTMLElement) => root.querySelector('button')!]
	])('a click on %s flips the state once and calls onChange once', (_name, target) => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange });

		target(root).click();
		flushSync();

		expect(root.dataset.state).toBe('off');
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(caption.querySelector('b')!.textContent).toBe('Off');
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(created[0].getOptions().on).toBe(false);

		target(root).click();
		flushSync();
		expect(root.dataset.state).toBe('on');
		expect(onChange).toHaveBeenLastCalledWith(true);
	});

	test('a click works with no onChange, and starts from defaultOn false', () => {
		const { root } = render({ defaultOn: false });
		expect(root.dataset.state).toBe('off');

		root.click();
		flushSync();

		expect(root.dataset.state).toBe('on');
	});

	test('maps the pointer to -1..1 with y up, and clamps it', () => {
		const { root } = render();
		giveBox(root);

		// The box is 200 by 100 at (100, 50). Its centre is (200, 100).
		pointer(root, 'pointermove', 250, 75);
		expect(created[0].getOptions()).toMatchObject({ pointerX: 0.5, pointerY: 0.5 });

		pointer(root, 'pointermove', 900, 900);
		expect(created[0].getOptions()).toMatchObject({ pointerX: 1, pointerY: -1 });

		pointer(root, 'pointermove', -900, -900);
		expect(created[0].getOptions()).toMatchObject({ pointerX: -1, pointerY: 1 });
	});

	test('returns the pointer to the centre when it leaves', () => {
		const { root } = render();
		giveBox(root);
		pointer(root, 'pointermove', 250, 75);

		pointer(root, 'pointerleave', 0, 0);

		expect(created[0].getOptions()).toMatchObject({ pointerX: 0, pointerY: 0 });
	});
});
