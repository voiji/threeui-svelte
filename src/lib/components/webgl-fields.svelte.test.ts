import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import * as isolated from '../neuform/isolated.js';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BellFieldBackground from './BellFieldBackground.svelte';
import PortalFieldCollection from './PortalFieldCollection.svelte';
import RibbonFieldBackground from './RibbonFieldBackground.svelte';
import StreamConvergenceBackground from './StreamConvergenceBackground.svelte';

// These tests run the real renderers on recording contexts. A prop change must show up in what the renderer draws.
let contexts: RecordingContext[];
let frames: ReturnType<typeof installFakeAnimationFrames>;

beforeEach(() => {
	contexts = installRecordingContexts();
	installFakeObservers();
	setDocumentHidden(false);
	frames = installFakeAnimationFrames();
	vi.spyOn(performance, 'now').mockReturnValue(1000);
	// jsdom has no matchMedia. A batch effect in automatic mode reads it.
	vi.stubGlobal('matchMedia', () => ({
		matches: true,
		addEventListener() {},
		removeEventListener() {}
	}));
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

// mount() does not run attachments. flushSync() runs them.
function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	return { component, root };
}

function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('RibbonFieldBackground', () => {
	test('puts the root classes, the user class and the HTML attributes on the root', () => {
		const { component, root } = render(RibbonFieldBackground, {
			class: 'hero',
			id: 'bg',
			'aria-label': 'Ribbons',
			speed: 2
		});

		expect([...root.classList]).toEqual(['threeui-background', 'ribbon-field', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Ribbons');
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.querySelectorAll('canvas')).toHaveLength(1);
		unmount(component);
	});

	test('puts the opacity and the color grade on the canvas, as React did', () => {
		const { component, root } = render(RibbonFieldBackground, {
			opacity: 0.5,
			hue: 30,
			saturation: 1.5,
			brightness: 0.8
		});
		const canvas = root.querySelector('canvas')!;

		expect(canvas.style.opacity).toBe('0.5');
		expect(canvas.style.filter).toBe('hue-rotate(30deg) saturate(1.5) brightness(0.8)');
		expect(root.style.opacity).toBe('');
		unmount(component);
	});

	test('draws with the default speed, and a new speed reaches the same renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(RibbonFieldBackground, { target: document.body, props });
		flushSync();

		frames.step(3000);
		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'time')).toBe(4);

		props.speed = 3;
		flushSync();
		frames.step(3000);
		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'time')).toBe(6);
		unmount(component);
	});

	test('gets the style of the grade again when a prop changes', () => {
		const props = $state({ hue: 10 });
		const component = mount(RibbonFieldBackground, { target: document.body, props });
		flushSync();
		const canvas = document.body.querySelector('canvas')!;

		props.hue = 90;
		flushSync();

		expect(canvas.style.filter).toBe('hue-rotate(90deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('deletes its GL objects when it unmounts', () => {
		const { component } = render(RibbonFieldBackground);

		unmount(component);

		expect(callsTo(contexts[0], 'deleteProgram')).toHaveLength(1);
	});
});

describe('StreamConvergenceBackground', () => {
	test('puts the root classes, the user class and the HTML attributes on the root', () => {
		const { component, root } = render(StreamConvergenceBackground, { class: 'hero', id: 'bg', fidelity: 1 });

		expect([...root.classList]).toEqual(['threeui-background', 'stream-convergence', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.hasAttribute('fidelity')).toBe(false);
		unmount(component);
	});

	test('puts the opacity, the color grade and the scale on the canvas', () => {
		const { component, root } = render(StreamConvergenceBackground, {
			opacity: 0.4,
			hue: -20,
			scale: 1.25
		});
		const canvas = root.querySelector('canvas')!;

		expect(canvas.style.opacity).toBe('0.4');
		expect(canvas.style.filter).toBe('hue-rotate(-20deg) saturate(1) brightness(1)');
		expect(canvas.style.transform).toBe('scale(1.25)');
		unmount(component);
	});

	test('passes the defaults merged with the props, and keeps one renderer when a prop changes', () => {
		const props = $state({ speed: 2, fidelity: 0.25 });
		const component = mount(StreamConvergenceBackground, { target: document.body, props });
		flushSync();

		frames.step(1000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(0.6);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(0.25);

		props.speed = 1;
		props.fidelity = 1;
		flushSync();
		frames.step(1000);

		expect(contexts).toHaveLength(1);
		expect(lastUniform(contexts[0], 'u_time')).toBe(0.3);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(1);
		unmount(component);
	});
});

describe('BellFieldBackground', () => {
	test('has the field canvas first and the ember canvas second', () => {
		const { component, root } = render(BellFieldBackground);
		const [field, embers] = root.querySelectorAll('canvas');

		expect(field.style.zIndex).toBe('0');
		expect(field.style.pointerEvents).toBe('');
		expect(embers.style.zIndex).toBe('1');
		expect(embers.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('draws the field with WebGL on the first canvas and the embers with 2D on the second', () => {
		const { component, root } = render(BellFieldBackground);
		const [field, embers] = root.querySelectorAll('canvas');

		expect(contexts.map((context) => [context.kind, context.canvas])).toEqual([
			['webgl', field],
			['2d', embers]
		]);
		unmount(component);
	});

	test('puts the background, the opacity and the color grade on the root', () => {
		const { component, root } = render(BellFieldBackground, {
			class: 'hero',
			id: 'bg',
			opacity: 0.6,
			hue: 15,
			saturation: 0.5,
			brightness: 1.2
		});

		expect([...root.classList]).toEqual(['threeui-background', 'bell-field', 'hero']);
		expect(root.id).toBe('bg');
		expect(root.style.opacity).toBe('0.6');
		expect(root.style.filter).toBe('hue-rotate(15deg) saturate(0.5) brightness(1.2)');
		// jsdom writes the color #08100f as rgb().
		expect(root.style.background).toBe('rgb(8, 16, 15)');
		expect(root.querySelector('canvas')!.style.opacity).toBe('');
		unmount(component);
	});

	test('keeps one renderer when a prop changes, and draws embers by the new amount', () => {
		const props = $state({ speed: 2, emberAmount: 0 });
		const component = mount(BellFieldBackground, { target: document.body, props });
		flushSync();

		frames.step(3000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(4);
		const arcs = () => callsTo(contexts[1], 'arc').length;
		const before = arcs();

		props.emberAmount = 1;
		flushSync();
		frames.step(3000);

		expect(contexts).toHaveLength(2);
		expect(arcs() - before).toBe(58);
		unmount(component);
	});
});

describe('PortalFieldCollection', () => {
	test('shows the portal field by default', () => {
		const { component, root } = render(PortalFieldCollection);

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.portalField.title);
		unmount(component);
	});

	test.each([
		['portal-field', batch.EFFECTS.portalField.title],
		['flow-field', batch.EFFECTS.flowField.title],
		['cloud-field', isolated.EFFECTS.cloud.title]
	])('%s shows its Neuform effect, with the props of the effect and without the variant', (variant, title) => {
		const { component, root } = render(PortalFieldCollection, { variant, hue: 20, class: 'probe' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test('bell-field shows the bell field and gives it the props without the variant', () => {
		const { component, root } = render(PortalFieldCollection, { variant: 'bell-field', speed: 2, class: 'probe' });

		expect(root.classList.contains('bell-field')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		expect(document.body.querySelector('iframe')).toBeNull();
		frames.step(3000);
		expect(lastUniform(contexts[0], 'u_time')).toBe(4);
		unmount(component);
	});

	test('stream-convergence shows the stream convergence and gives it the props without the variant', () => {
		const { component, root } = render(PortalFieldCollection, {
			variant: 'stream-convergence',
			fidelity: 0.25,
			class: 'probe'
		});

		expect(root.classList.contains('stream-convergence')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		frames.step(1000);
		expect(lastUniform(contexts[0], 'u_interactive_fidelity')).toBe(0.25);
		unmount(component);
	});

	test.each(['ice', 'toString', 'constructor'])('shows the portal field for the unknown variant %s', (variant) => {
		const { component, root } = render(PortalFieldCollection, { variant });

		expect(root.querySelector('iframe')!.title).toBe(batch.EFFECTS.portalField.title);
		unmount(component);
	});

	test('changes the shown variant when the variant prop changes', () => {
		const props = $state<Record<string, unknown>>({ variant: 'bell-field' });
		const component = mount(PortalFieldCollection, { target: document.body, props });
		flushSync();
		expect(document.body.querySelector('.bell-field')).not.toBeNull();

		props.variant = 'flow-field';
		flushSync();

		expect(document.body.querySelector('.bell-field')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(batch.EFFECTS.flowField.title);
		unmount(component);
	});
});
