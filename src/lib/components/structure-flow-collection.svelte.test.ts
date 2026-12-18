import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { EFFECTS as BATCH_EFFECTS } from '../neuform/batch.js';
import { EFFECTS as CRAFT_EFFECTS } from '../neuform/craft.js';
import { EFFECTS as ISOLATED_EFFECTS } from '../neuform/isolated.js';
import {
	STRUCTURE_FLOW_COMPONENTS,
	STRUCTURE_FLOW_VARIANTS,
	resolveStructureFlowVariant,
	type StructureFlowVariant
} from '../scenes/structure-flow/collection.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import StructureFlowCollection from './StructureFlowCollection.svelte';

// jsdom has no WebGL, so the Three.js variants draw their host element and no canvas.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The tests pass unknown names, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedCollection = StructureFlowCollection as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedCollection, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// StructureFlowCollection.tsx:11-25. The 13 variants, in the React order.
const VARIANT_NAMES = [
	'structure-flow',
	'emerald-horizon',
	'orbital-sphere',
	'dot-matrix',
	'expanse-field',
	'logic-core',
	'dimensional-field',
	'data-field',
	'topology-field',
	'nebula',
	'fluid-field',
	'ember-storm',
	'flux-vortex'
];

// StructureFlowCollection.tsx:93-104 and :142-143. The four Three.js variants and their root.
const THREE_VARIANTS: [StructureFlowVariant, string][] = [
	['structure-flow', '.threeui-background.structure-flow'],
	['emerald-horizon', '.threeui-background.emerald-horizon'],
	['orbital-sphere', '.threeui-background.orbital-sphere'],
	['dot-matrix', '.threeui-background.dot-matrix']
];

// StructureFlowCollection.tsx:105-140. The nine Neuform variants and the title of
// the effect page that each one loads in its iframe.
const NEUFORM_VARIANTS: [StructureFlowVariant, string][] = [
	['expanse-field', ISOLATED_EFFECTS.expanse.title],
	['logic-core', ISOLATED_EFFECTS.logicCore.title],
	['dimensional-field', ISOLATED_EFFECTS.dimensional.title],
	['data-field', ISOLATED_EFFECTS.vertex9.title],
	['topology-field', ISOLATED_EFFECTS.topology.title],
	['nebula', CRAFT_EFFECTS.julianVanceNebula.title],
	['fluid-field', CRAFT_EFFECTS.fluid.title],
	['ember-storm', CRAFT_EFFECTS.emberStorm.title],
	['flux-vortex', BATCH_EFFECTS.fluxVortex.title]
];

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
	// A Three.js variant reads matchMedia. jsdom has none.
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
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('StructureFlowCollection variant lookup', () => {
	test('has the 13 React variants, in the React order', () => {
		expect([...STRUCTURE_FLOW_VARIANTS]).toEqual(VARIANT_NAMES);
		expect(Object.keys(STRUCTURE_FLOW_COMPONENTS)).toEqual(VARIANT_NAMES);
		expect(THREE_VARIANTS.length + NEUFORM_VARIANTS.length).toBe(13);
	});

	test.each(VARIANT_NAMES)('%s resolves to itself', (variant) => {
		expect(resolveStructureFlowVariant(variant)).toBe(variant);
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty', ''])(
		'%j falls back to structure-flow',
		(name) => {
			expect(resolveStructureFlowVariant(name)).toBe('structure-flow');
		}
	);
});

describe('StructureFlowCollection Three.js variants', () => {
	test.each(THREE_VARIANTS)('%s renders its host element and no iframe', (variant, selector) => {
		const { component, root } = render({ variant });

		expect(root.matches(selector)).toBe(true);
		expect(document.body.querySelectorAll(selector)).toHaveLength(1);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test.each(THREE_VARIANTS)('%s gets every prop but variant', (variant, selector) => {
		// StructureFlowCollection.tsx:93-140. React passed every prop except `variant`, and
		// `className` and `style` among them. The port passes the attributes of the root too.
		const { component, root } = render({ variant, class: 'probe', id: 'field', 'aria-label': 'Field' });

		expect(root.matches(selector)).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('field');
		expect(root.getAttribute('aria-label')).toBe('Field');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('shows structure-flow when variant is missing', () => {
		const { component, root } = render({});

		expect(root.matches('.threeui-background.structure-flow')).toBe(true);
		unmount(component);
	});

	test.each(['ice', 'toString', '__proto__'])('shows structure-flow for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		// StructureFlowCollection.tsx:142-143. React sent every other name to the first variant.
		expect(root.matches('.threeui-background.structure-flow')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});

describe('StructureFlowCollection Neuform variants', () => {
	test.each(NEUFORM_VARIANTS)('%s loads its effect page in an iframe', (variant, title) => {
		const { component, root } = render({ variant });
		const frame = document.body.querySelector('iframe')!;

		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(frame.title).toBe(title);
		expect(document.body.querySelector('.threeui-background')).toBeNull();
		unmount(component);
	});

	test.each(NEUFORM_VARIANTS)('%s gets every prop but variant', (variant) => {
		const { component, root } = render({ variant, hue: 30, class: 'probe', id: 'field' });
		const frame = document.body.querySelector('iframe')!;

		// The color grade is a prop of the effect. It reaches the iframe.
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('field');
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});

describe('StructureFlowCollection variant change', () => {
	test('swaps the variant when the prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'structure-flow' });
		const { component } = render(props);

		expect(document.body.querySelector('.threeui-background.structure-flow')).not.toBeNull();

		props.variant = 'dot-matrix';
		flushSync();
		expect(document.body.querySelector('.threeui-background.structure-flow')).toBeNull();
		expect(document.body.querySelector('.threeui-background.dot-matrix')).not.toBeNull();

		props.variant = 'nebula';
		flushSync();
		expect(document.body.querySelector('.threeui-background')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(CRAFT_EFFECTS.julianVanceNebula.title);

		props.variant = 'toString';
		flushSync();
		expect(document.body.querySelector('.threeui-background.structure-flow')).not.toBeNull();
		unmount(component);
	});
});
