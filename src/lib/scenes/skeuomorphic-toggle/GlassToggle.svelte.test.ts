import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import GlassToggle from './GlassToggle.svelte';

// jsdom has no WebGL. The stub renders <div data-three-canvas> with the class and the style.
vi.mock('../ThreeCanvas.svelte', async () => ({
	default: (await import('../../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass attributes that the props type does not name.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedGlassToggle = GlassToggle as Component<any>;

let prefersDark = true;

function render(props: Record<string, unknown> = {}) {
	const component = mount(UntypedGlassToggle, { target: document.body, props });
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	return {
		component,
		root,
		button: root.querySelector('button') as HTMLButtonElement,
		caption: root.querySelector('.glass-toggle__caption') as HTMLElement
	};
}

beforeEach(() => {
	prefersDark = true;
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
	delete document.documentElement.dataset.theme;
});

describe('GlassToggle', () => {
	test('renders the React markup with the defaults', () => {
		const { component, root, button, caption } = render();

		// GlassToggle.tsx:139-176
		expect(root.classList.contains('glass-toggle')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.state).toBe('on');
		expect(root.style.getPropertyValue('--glass-toggle-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--glass-toggle-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--glass-toggle-brightness')).toBe('1');
		expect(root.style.opacity).toBe('1');

		const canvas = root.querySelector('[data-three-canvas]') as HTMLElement;
		expect(canvas).not.toBeNull();
		expect(canvas.classList.contains('glass-toggle__canvas')).toBe(true);

		expect(button.type).toBe('button');
		expect(button.classList.contains('glass-toggle__switch')).toBe(true);
		expect(button.getAttribute('role')).toBe('switch');
		expect(button.getAttribute('aria-checked')).toBe('true');
		expect(button.getAttribute('aria-label')).toBe('Live Sync');
		// The scene sets the size of the button. The stub draws no scene, so the CSS size stays.
		expect(button.style.width).toBe('');

		expect(caption.querySelector('span')?.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')?.textContent).toBe('On');
		expect(root.querySelector('.glass-toggle__fallback')).toBeNull();
		expect(() => unmount(component)).not.toThrow();
	});

	test('clamps the palette and the opacity, and the user style wins', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 9, opacity: 0, style: 'opacity: 0.5' });

		// GlassToggle.tsx:131-137
		expect(root.style.getPropertyValue('--glass-toggle-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--glass-toggle-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--glass-toggle-brightness')).toBe('1.65');
		expect(root.style.opacity).toBe('0.5');
	});

	test('puts the class and the other attributes on the root', () => {
		const { root } = render({ class: 'extra', id: 'glass', 'aria-describedby': 'hint' });

		expect(root.classList.contains('glass-toggle')).toBe(true);
		expect(root.classList.contains('extra')).toBe(true);
		expect(root.id).toBe('glass');
		expect(root.getAttribute('aria-describedby')).toBe('hint');
	});

	test('the button flips the switch once and calls onChange', () => {
		const onChange = vi.fn();
		const { root, button, caption } = render({ onChange, label: 'Wi-Fi' });

		button.click();
		flushSync();

		// GlassToggle.tsx:164-168. The click does not reach the stage handler.
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(button.getAttribute('aria-checked')).toBe('false');
		expect(button.getAttribute('aria-label')).toBe('Wi-Fi');
		expect(root.dataset.state).toBe('off');
		expect(caption.querySelector('b')?.textContent).toBe('Off');
	});

	test('a click on the stage flips the switch', () => {
		const onChange = vi.fn();
		const { root, button } = render({ onChange, defaultOn: false });

		expect(root.dataset.state).toBe('off');
		root.click();
		flushSync();

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(true);
		expect(button.getAttribute('aria-checked')).toBe('true');
	});

	test('a later defaultOn does not change the state', () => {
		const props = $state({ defaultOn: true });
		const component = mount(UntypedGlassToggle, { target: document.body, props });
		flushSync();
		props.defaultOn = false;
		flushSync();

		expect((document.body.firstElementChild as HTMLElement).dataset.state).toBe('on');
		unmount(component);
	});

	test('an explicit mode wins over the page and the system', () => {
		prefersDark = true;
		const { root } = render({ mode: 'light' });

		expect(root.dataset.mode).toBe('light');
	});

	test('the auto mode follows the data-theme attribute of the page', async () => {
		prefersDark = false;
		const { root } = render();
		expect(root.dataset.mode).toBe('light');

		document.documentElement.dataset.theme = 'dark';
		// The MutationObserver reports in a microtask.
		await Promise.resolve();
		flushSync();

		expect(root.dataset.mode).toBe('dark');
	});
});
