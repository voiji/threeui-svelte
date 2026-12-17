import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import EnergyOrb from '../renderers/energy-orb/EnergyOrb.svelte';
import { callsTo, installRecordingContexts, type RecordingContext } from '../test-utils/contexts.js';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import GlobeCollection from './GlobeCollection.svelte';

let contexts: RecordingContext[];
let frames: ReturnType<typeof installFakeAnimationFrames>;

function render(Effect: Component<any>, props: Record<string, unknown>) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	// The energy orb renders no frame on resize (plan decision 4). The first frame draws it.
	frames.step(16);
	const root = document.body.querySelector<HTMLElement>('.energy-orb')!;
	const [stars, shader] = root.querySelectorAll('canvas');
	return { component, root, stars, shader };
}

function lastUniform(gl: RecordingContext, name: string) {
	const calls = callsTo(gl, 'uniform1f').filter(([location]) => (location as { uniform: string }).uniform === name);
	return calls.at(-1)?.[1];
}

describe('EnergyOrb and GlobeCollection', () => {
	beforeEach(() => {
		contexts = installRecordingContexts();
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
		// jsdom has no matchMedia. The renderer reads reduced motion from it.
		vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('EnergyOrb renders the React markup, with HTML attributes on the root', () => {
		const { component, root, stars, shader } = render(EnergyOrb, { class: 'hero', id: 'orb', hue: 30 });

		expect([...root.classList]).toEqual(['threeui-background', 'energy-orb', 'hero']);
		expect(root.style.background).toBe('rgb(5, 3, 14)');
		expect(root.id).toBe('orb');
		expect(root.hasAttribute('hue')).toBe(false);
		expect(stars.className).toBe('energy-orb__stars');
		expect(stars.getAttribute('aria-hidden')).toBe('true');
		expect(stars.style.zIndex).toBe('0');
		expect(stars.style.pointerEvents).toBe('none');
		expect(shader.className).toBe('energy-orb__shader');
		expect(shader.getAttribute('aria-hidden')).toBe('true');
		expect(shader.style.zIndex).toBe('1');
		expect(shader.style.opacity).toBe('1');
		expect(shader.style.filter).toBe('brightness(1)');
		expect(shader.style.transform).toBe('scale(1)');
		expect(shader.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('EnergyOrb puts opacity, brightness and scale on the shader canvas', () => {
		const { component, root, shader } = render(EnergyOrb, { opacity: 0.5, brightness: 1.4, scale: 1.2 });

		expect(shader.style.opacity).toBe('0.5');
		expect(shader.style.filter).toBe('brightness(1.4)');
		expect(shader.style.transform).toBe('scale(1.2)');
		expect(root.style.opacity).toBe('');
		unmount(component);
	});

	test('EnergyOrb gives a prop change to the renderer without a new renderer', () => {
		const props = $state<Record<string, unknown>>({ hue: 0, scale: 1 });
		const { component, shader } = render(EnergyOrb, props);
		const gl = contexts.find((context) => context.kind === 'webgl')!;
		expect(gl.canvas).toBe(shader);
		expect(lastUniform(gl, 'uHue')).toBe(0);

		props.hue = 90;
		props.scale = 1.5;
		flushSync();
		frames.step(32);

		expect(contexts).toHaveLength(2);
		expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
		expect(shader.style.transform).toBe('scale(1.5)');
		unmount(component);
	});

	test('EnergyOrb disposes the renderer on unmount', () => {
		const { component } = render(EnergyOrb, {});
		const gl = contexts.find((context) => context.kind === 'webgl')!;

		unmount(component);

		expect(callsTo(gl, 'deleteProgram')).toHaveLength(1);
		expect(frames.pending).toBe(0);
	});

	test.each([undefined, 'energy-orb', 'toString', 'nope'])(
		'GlobeCollection shows the energy orb for the variant %s',
		(variant) => {
			const { component, root, stars, shader } = render(GlobeCollection, { variant, class: 'hero', hue: 90 });
			const gl = contexts.find((context) => context.kind === 'webgl')!;

			expect([...root.classList]).toEqual(['threeui-background', 'energy-orb', 'hero']);
			expect(root.hasAttribute('variant')).toBe(false);
			expect(stars.className).toBe('energy-orb__stars');
			expect(gl.canvas).toBe(shader);
			expect(lastUniform(gl, 'uHue')).toBeCloseTo(Math.PI / 2);
			unmount(component);
		}
	);
});
