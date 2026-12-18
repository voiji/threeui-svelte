import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import StructureFlowBackground from '../scenes/structure-flow/StructureFlowBackground.svelte';
import DotMatrixBackground from './DotMatrixBackground.svelte';
import EmeraldHorizonBackground from './EmeraldHorizonBackground.svelte';

// jsdom has no WebGL. The stub stands in for the Threlte canvas wrapper.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

function render(component: typeof DotMatrixBackground, props: Record<string, unknown> = {}) {
	const instance = mount(component, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLElement>(':scope > div')!;
	return { root, canvas: root.querySelector<HTMLElement>('[data-three-canvas]'), instance };
}

describe('the small background scenes', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each([
		['DotMatrixBackground', DotMatrixBackground, 'dot-matrix'],
		['EmeraldHorizonBackground', EmeraldHorizonBackground, 'emerald-horizon']
	] as const)('%s has the React root classes and one hue filter on the canvas', (_name, Effect, scene) => {
		const { root, canvas, instance } = render(Effect, { class: 'extra' });
		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', scene, 'extra'])
		);
		expect(root.getAttribute('style')).toBeNull();
		expect(canvas?.style.filter).toBe('hue-rotate(0deg)');
		expect(() => unmount(instance)).not.toThrow();
	});

	test.each([
		['DotMatrixBackground', DotMatrixBackground],
		['EmeraldHorizonBackground', EmeraldHorizonBackground]
	] as const)('%s turns the hue option into the canvas filter, not into an attribute', (_name, Effect) => {
		const { root, canvas } = render(Effect, { hue: 120, speed: 2, id: 'bg' });
		expect(canvas?.style.filter).toBe('hue-rotate(120deg)');
		// An option never reaches the root. An attribute that is not an option does.
		expect(root.hasAttribute('hue')).toBe(false);
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.id).toBe('bg');
	});

	test('StructureFlowBackground has the React root, opacity, mask and an unfiltered canvas', () => {
		const { root, canvas, instance } = render(StructureFlowBackground);
		expect(root.className).toContain('threeui-background');
		expect(root.classList.contains('structure-flow')).toBe(true);
		// The browser and jsdom normalize the style text. So check the parts that React set.
		expect(root.style.opacity).toBe('0.8');
		expect(root.getAttribute('style')).toContain('transparent 20%, black 50%, black 100%');
		// React put no filter on this canvas.
		expect(canvas?.hasAttribute('style')).toBe(false);
		expect(() => unmount(instance)).not.toThrow();
	});

	test('StructureFlowBackground writes the mask options into the mask and keeps a user style first', () => {
		const { root } = render(StructureFlowBackground, {
			maskStart: 0.1,
			maskSolid: 0.6,
			style: 'color: red',
			speed: 2
		});
		expect(root.getAttribute('style')).toMatch(/^color: red; opacity: 0\.8;/);
		expect(root.getAttribute('style')).toContain('transparent 10%, black 60%, black 100%');
		expect(root.hasAttribute('speed')).toBe(false);
	});

	test('an undefined option keeps its default', () => {
		const { root } = render(StructureFlowBackground, { maskStart: undefined });
		expect(root.getAttribute('style')).toContain('transparent 20%, black 50%');
	});
});
