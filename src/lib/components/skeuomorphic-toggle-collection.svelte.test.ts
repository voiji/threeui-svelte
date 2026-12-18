import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { EFFECTS } from '../neuform/batch.js';
import {
	SKEUOMORPHIC_TOGGLE_COMPONENTS,
	SKEUOMORPHIC_TOGGLE_VARIANTS,
	resolveSkeuomorphicToggleVariant,
	skeuomorphicToggleProps
} from '../scenes/skeuomorphic-toggle/collection.js';
import { installRecordingContexts } from '../test-utils/contexts.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import SkeuomorphicToggleCollection from './SkeuomorphicToggleCollection.svelte';

// jsdom has no WebGL, so the glass variant draws its host element and no canvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass unknown names, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedCollection = SkeuomorphicToggleCollection as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedCollection, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// SkeuomorphicToggleCollection.tsx:58-80. The three first-party variants.
const TOGGLES: [variant: string, rootClass: string][] = [
	['modern', 'modern-toggle'],
	['glass', 'glass-toggle'],
	['shader', 'shader-toggle']
];

beforeEach(() => {
	// The shader toggle asks its canvas for a WebGL context and draws on requestAnimationFrame.
	// jsdom gives no context, so a recording fake answers. The fake frames run only on step().
	installRecordingContexts();
	installFakeObservers();
	setDocumentHidden(false);
	installFakeAnimationFrames();
	// The toggles read matchMedia in automatic mode. jsdom has none.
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
	// restoreAllMocks puts back getContext. unstubAllGlobals puts back the observers, the
	// animation frames and matchMedia. Neither one does the work of the other.
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('SkeuomorphicToggleCollection variant lookup', () => {
	test('has the 4 React variants, in the React order', () => {
		const names = ['skeuomorphic-toggle', 'modern', 'glass', 'shader'];

		expect([...SKEUOMORPHIC_TOGGLE_VARIANTS]).toEqual(names);
		expect(Object.keys(SKEUOMORPHIC_TOGGLE_COMPONENTS)).toEqual(names);
	});

	test.each(['skeuomorphic-toggle', 'modern', 'glass', 'shader'])('%s resolves to itself', (variant) => {
		expect(resolveSkeuomorphicToggleVariant(variant)).toBe(variant);
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty', ''])(
		'%j falls back to skeuomorphic-toggle',
		(name) => {
			expect(resolveSkeuomorphicToggleVariant(name)).toBe('skeuomorphic-toggle');
		}
	);
});

describe('SkeuomorphicToggleCollection packaged variant', () => {
	test('is the default and loads the Neuform page in an iframe', () => {
		const { component, root } = render();

		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(EFFECTS.skeuomorphicToggle.title);
		expect(document.body.querySelector('.modern-toggle, .glass-toggle, .shader-toggle')).toBeNull();
		unmount(component);
	});

	test.each(['ice', 'toString', '__proto__'])('shows the packaged toggle for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		// SkeuomorphicToggleCollection.tsx:82-86. React sent every other name to the packaged toggle.
		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('gets the appearance props and speed, and not defaultOn, label or onChange', () => {
		const onChange = vi.fn();
		const { component, root } = render({
			speed: 2,
			size: 1.5,
			hue: 30,
			class: 'probe',
			style: 'margin: 3px',
			id: 'toggle',
			defaultOn: false,
			label: 'Sync',
			onChange
		});
		const frame = document.body.querySelector('iframe')!;
		const { postMessage } = stubFrameWindow(frame);
		frame.dispatchEvent(new Event('load'));

		// SkeuomorphicToggleCollection.tsx:82-86: `{...props}` and `speed`, and nothing else.
		expect(postMessage).toHaveBeenLastCalledWith(
			{ type: 'threeui-controls', controls: expect.objectContaining({ speed: 2, size: 1.5 }) },
			'*'
		);
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('toggle');
		for (const name of ['defaultOn', 'label', 'onChange', 'speed', 'variant']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		unmount(component);
	});
});

describe.each(TOGGLES)('SkeuomorphicToggleCollection %s variant', (variant, rootClass) => {
	test('renders its toggle and no iframe', () => {
		const { component, root } = render({ variant });

		expect(root.classList.contains(rootClass)).toBe(true);
		expect(document.body.querySelectorAll(`.${rootClass}`)).toHaveLength(1);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('starts on, with the default label', () => {
		const { component, root } = render({ variant });
		const control = root.querySelector('button[role="switch"]')!;

		expect(root.dataset.state).toBe('on');
		expect(control.getAttribute('aria-checked')).toBe('true');
		expect(control.getAttribute('aria-label')).toBe('Live Sync');
		const caption = root.querySelector(`.${rootClass}__caption`)!;
		expect(caption.querySelector('span')!.textContent).toBe('Live Sync');
		expect(caption.querySelector('b')!.textContent).toBe('On');
		unmount(component);
	});

	test('gets defaultOn, label, mode and the grade, and passes the root attributes through', () => {
		const { component, root } = render({
			variant,
			defaultOn: false,
			label: 'Sync',
			mode: 'light',
			hue: 40,
			opacity: 0.5,
			class: 'probe',
			style: 'margin: 3px',
			id: 'toggle'
		});

		expect(root.dataset.state).toBe('off');
		expect(root.dataset.mode).toBe('light');
		expect(root.querySelector('button[role="switch"]')!.getAttribute('aria-label')).toBe('Sync');
		expect(root.style.getPropertyValue(`--${variant}-toggle-hue`)).toBe('40deg');
		expect(root.style.opacity).toBe('0.5');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('toggle');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('calls onChange once for each click on the switch', () => {
		const onChange = vi.fn();
		const { component, root } = render({ variant, onChange });
		const control = root.querySelector<HTMLButtonElement>('button[role="switch"]')!;

		control.click();
		flushSync();
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(false);
		expect(root.dataset.state).toBe('off');

		control.click();
		flushSync();
		expect(onChange).toHaveBeenCalledTimes(2);
		expect(onChange).toHaveBeenLastCalledWith(true);
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection speed', () => {
	test('does not reach the modern toggle, which has no speed', () => {
		// SkeuomorphicToggleCollection.tsx:58-80. React passed speed to glass, shader and the
		// packaged toggle only. A prop that the modern toggle does not read would land on its root.
		const { component, root } = render({ variant: 'modern', speed: 2 });

		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test.each(['glass', 'shader'])('is read by the %s toggle and does not land on its root', (variant) => {
		const { component, root } = render({ variant, speed: 2 });

		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection size', () => {
	test('reaches the modern toggle as its scale', () => {
		const { component, root } = render({ variant: 'modern', size: 2 });

		expect(root.style.getPropertyValue('--modern-toggle-scale')).toBe('2');
		unmount(component);
	});
});

describe('SkeuomorphicToggleCollection variant change', () => {
	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'modern' });
		const { component } = render(props);

		expect(document.body.querySelector('.modern-toggle')).not.toBeNull();

		props.variant = 'shader';
		flushSync();
		expect(document.body.querySelector('.modern-toggle')).toBeNull();
		expect(document.body.querySelector('.shader-toggle')).not.toBeNull();

		props.variant = 'toString';
		flushSync();
		expect(document.body.querySelector('.shader-toggle')).toBeNull();
		expect(document.body.querySelector('.neuform-frame')).not.toBeNull();
		unmount(component);
	});
});

describe('skeuomorphicToggleProps', () => {
	const named = { defaultOn: false, label: 'Sync', speed: 2, onChange: () => {} };
	const rest = { size: 1.5 };

	test.each(['glass', 'shader'] as const)('gives %s the rest, defaultOn, label, speed and onChange', (variant) => {
		expect(skeuomorphicToggleProps(variant, named, rest)).toEqual({ size: 1.5, ...named });
	});

	test('gives modern the rest, defaultOn, label and onChange, and no speed', () => {
		const props = skeuomorphicToggleProps('modern', named, rest);

		expect(props).toEqual({ size: 1.5, defaultOn: false, label: 'Sync', onChange: named.onChange });
		expect('speed' in props).toBe(false);
	});

	test('gives the packaged toggle the rest and speed, and no defaultOn, label or onChange', () => {
		const props = skeuomorphicToggleProps('skeuomorphic-toggle', named, rest);

		expect(props).toEqual({ size: 1.5, speed: 2 });
		for (const key of ['defaultOn', 'label', 'onChange']) expect(key in props).toBe(false);
	});
});
