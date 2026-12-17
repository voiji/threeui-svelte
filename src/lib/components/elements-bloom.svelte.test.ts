import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as bloom from '../iframes/semantic-bloom/document.js';
import * as elements from '../iframes/elements/elementsBackground.js';
import * as tree from '../iframes/elements/generativeTree.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

// jsdom has no WebGL. The condensation variant of the collection gets a stand-in renderer,
// as in CondensationBackground.svelte.test.ts.
vi.mock('../renderers/condensation/condensationRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/condensation/condensationRenderer.js')>();
	return {
		...actual,
		createCondensationRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import ElementsBackground from './ElementsBackground.svelte';
import ElementsCollection from './ElementsCollection.svelte';
import GenerativeTree from './GenerativeTree.svelte';
import SemanticBloom from './SemanticBloom.svelte';

function render(Effect: Component<any>, props: Record<string, unknown>, rootClass: string) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(`.${rootClass}`) as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	const stub = stubFrameWindow(frame);
	return { component, root, frame, stub };
}

beforeEach(() => {
	created.length = 0;
	installFakeObservers();
	setDocumentHidden(false);
	installFakeAnimationFrames();
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('element, tree and bloom documents', () => {
	test('the element page applies every detail patch', () => {
		// Water changes no patched line. Fire rewrites its particle count after the patches.
		const html = elements.buildFocusedDocument('water', 1, 1);

		for (const [, enhanced] of elements.DETAIL_PATCHES) expect(html).toContain(enhanced);
	});

	test('the element page gets the variant values and the controls', () => {
		const html = elements.buildFocusedDocument('fire', 1, 1);

		expect(html).toContain('<style data-elements-focus>');
		expect(html).toContain('.panel[data-fx="fire"] {');
		expect(html).toContain('count: 560');
		expect(html).toContain('zoom: 1.8200');
		expect(html).toContain('if (!window.__ELEMENTS_PAUSED) for (const p of panels) p.draw(t);');
		expect(html).not.toContain('fonts.googleapis.com');
	});

	test('the tree page bakes the particle count and the padding', () => {
		const html = tree.buildFocusedDocument(1, 2);

		expect(html).toContain('const PARTICLE_COUNT = 100;');
		expect(html).toContain('const _pad = 1.0000;');
		expect(html).toContain('requestAnimationFrame(startTreeWhenSized);');
		expect(html).toContain(
			'function frame(time) {\n    if (window.__GENERATIVE_TREE_CONTROLS.paused) { requestAnimationFrame(frame); return; }'
		);
		expect(html).toContain('b.growthSpeed * window.__GENERATIVE_TREE_CONTROLS.speed);');
		for (const timer of ['holdTimer', 'fadeTimer', 'waitTimer']) {
			expect(html).toContain(`${timer} += window.__GENERATIVE_TREE_CONTROLS.speed;`);
		}
		expect(html).not.toContain('cloudflareinsights.com');
	});

	test('the bloom page gets the mode colors and the controls', () => {
		const html = bloom.buildFocusedDocument('light');

		expect(html).toContain('<title vid="4">Semantic Bloom</title>');
		expect(html).toContain('<style data-semantic-bloom-focus>');
		expect(html).toContain("ctx.fillStyle = 'rgba(28, 28, 28, 0.78)';");
		expect(html).toContain("ctx.strokeStyle = 'rgba(48, 48, 46, 0.14)';");
		expect(html).toContain('function animate() {\n            window.__SEMANTIC_BLOOM_FRAME_PENDING = false;');
		expect(html).toContain('window.__SEMANTIC_BLOOM_FRAME_PENDING = true; requestAnimationFrame(animate);');
		expect(html).toContain('<script data-semantic-bloom-controls>');
		expect(html).toContain("window.matchMedia('(prefers-reduced-motion: reduce)').matches");
	});
});

describe('ElementsBackground', () => {
	test('shows the water page by default, hidden from assistive technology', () => {
		const { component, root, frame } = render(
			ElementsBackground,
			{ class: 'hero', style: 'opacity: 0.5' },
			'elements'
		);

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.element).toBe('water');
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.opacity).toBe('0.5');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#060708');
		expect(frame.title).toBe('Water element background');
		expect(frame.getAttribute('aria-hidden')).toBe('true');
		expect(frame.tabIndex).toBe(-1);
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('water', 1, 1));
		unmount(component);
	});

	test('falls back to water for an unknown variant', () => {
		const { component, root, frame } = render(ElementsBackground, { variant: 'ice' }, 'elements');

		expect(root.dataset.element).toBe('water');
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('water', 1, 1));
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			ElementsBackground,
			{ hue: -400, saturation: -1, brightness: 3, opacity: 0 },
			'elements'
		);

		expect(frame.style.filter).toBe('hue-rotate(-180deg) saturate(0) brightness(1.8)');
		expect(frame.style.opacity).toBe('0.05');
		unmount(component);
	});

	test('posts the speed live, and rebuilds the page for a new size', () => {
		const props = $state<Record<string, unknown>>({ variant: 'lightning', speed: 5, size: 1 });
		const { component, frame, stub } = render(ElementsBackground, props, 'elements');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'elements-controls', controls: { speed: 3, paused: false } },
			'*'
		);

		props.speed = 2;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'elements-controls', controls: { speed: 2, paused: false } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);

		props.size = 1.5;
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('lightning', 1.5, 1));
		unmount(component);
	});
});

describe('GenerativeTree', () => {
	test('shows the tree page, hidden from assistive technology', () => {
		const { component, root, frame } = render(
			GenerativeTree,
			{ particleAmount: 2 },
			'generative-tree'
		);

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#0a0a0a');
		expect(frame.title).toBe('Generative Tree background');
		expect(frame.getAttribute('aria-hidden')).toBe('true');
		expect(frame.tabIndex).toBe(-1);
		expect(frame.getAttribute('srcdoc')).toBe(tree.buildFocusedDocument(1, 2));
		unmount(component);
	});

	test('pauses the page at speed zero', () => {
		const props = $state<Record<string, unknown>>({ speed: 0 });
		const { component, frame, stub } = render(GenerativeTree, props, 'generative-tree');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'generative-tree-controls', controls: { speed: 0, paused: true } },
			'*'
		);

		props.speed = 4;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'generative-tree-controls', controls: { speed: 3, paused: false } },
			'*'
		);
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			GenerativeTree,
			{ brightness: 3, opacity: 0.4 },
			'generative-tree'
		);

		expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1) brightness(1.8)');
		expect(frame.style.opacity).toBe('0.4');
		unmount(component);
	});
});

describe('ElementsCollection', () => {
	test('shows water by default', () => {
		const { component, root, frame } = render(ElementsCollection, {}, 'elements');

		expect(root.dataset.element).toBe('water');
		expect(frame.title).toBe('Water element background');
		unmount(component);
	});

	test('passes the variant and the other props to ElementsBackground', () => {
		const { component, frame } = render(
			ElementsCollection,
			{ variant: 'fire', particleAmount: 2 },
			'elements'
		);

		expect(frame.title).toBe('Fire element background');
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('fire', 1, 2));
		unmount(component);
	});

	test('gives an unknown variant to ElementsBackground, which shows water', () => {
		const { component, root } = render(ElementsCollection, { variant: 'ice' }, 'elements');

		expect(root.dataset.element).toBe('water');
		unmount(component);
	});

	test('shows the generative tree without the variant prop', () => {
		const { component, root, frame } = render(
			ElementsCollection,
			{ variant: 'generative-tree', particleAmount: 2 },
			'generative-tree'
		);

		expect(root.hasAttribute('variant')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(tree.buildFocusedDocument(1, 2));
		unmount(component);
	});

	test('shows condensation without the variant prop', () => {
		const component = mount(ElementsCollection, {
			target: document.body,
			props: { variant: 'condensation', speed: 2 }
		});
		flushSync();
		const root = document.body.querySelector('.condensation')!;

		expect(document.body.querySelector('iframe')).toBeNull();
		expect(root.hasAttribute('variant')).toBe(false);
		expect(created[0].getOptions()).toEqual({ speed: 2, dropAmount: 1, opacity: 1 });
		unmount(component);
	});
});

describe('SemanticBloom', () => {
	test('shows the dark page with the default text', () => {
		const { component, root, frame } = render(SemanticBloom, { class: 'hero' }, 'semantic-bloom');

		expect(root.classList.contains('semantic-bloom--dark')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#030303');
		expect(frame.title).toBe('Semantic Bloom: Codex');
		expect(frame.style.filter).toBe('');
		expect(frame.getAttribute('srcdoc')).toBe(bloom.buildFocusedDocument('dark'));
		unmount(component);
	});

	test('treats an unknown mode as dark, and shows the light page in light mode', () => {
		const props = $state<Record<string, unknown>>({ mode: 'sepia' });
		const { component, root, frame } = render(SemanticBloom, props, 'semantic-bloom');
		expect(root.dataset.mode).toBe('dark');

		props.mode = 'light';
		flushSync();
		expect(root.classList.contains('semantic-bloom--light')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f4f4f2');
		expect(frame.getAttribute('srcdoc')).toBe(bloom.buildFocusedDocument('light'));
		unmount(component);
	});

	test('posts the text and the size live, without a rebuild', () => {
		const props = $state<Record<string, unknown>>({ text: '  Hello  ', size: 3 });
		const { component, frame, stub } = render(SemanticBloom, props, 'semantic-bloom');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'semantic-bloom-controls', controls: { text: 'Hello', size: 1.6, paused: false } },
			'*'
		);
		expect(frame.title).toBe('Semantic Bloom: Hello');

		props.text = '   ';
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'semantic-bloom-controls', controls: { text: 'Codex', size: 1.6, paused: false } },
			'*'
		);
		expect(frame.title).toBe('Semantic Bloom: Codex');
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test('fades the iframe with the React range', () => {
		const { component, frame } = render(SemanticBloom, { opacity: 0 }, 'semantic-bloom');

		expect(frame.style.opacity).toBe('0.1');
		unmount(component);
	});
});

describe('off screen', () => {
	test.each([
		['ElementsBackground', ElementsBackground, 'elements'],
		['GenerativeTree', GenerativeTree, 'generative-tree'],
		['SemanticBloom', SemanticBloom, 'semantic-bloom']
	] as const)('%s removes its page off screen and restores it', (_name, Effect, rootClass) => {
		const { component } = render(Effect, { opacity: 0.5 }, rootClass);
		const observer = FakeIntersectionObserver.instances.at(-1)!;

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();

		observer.emit(true);
		flushSync();
		expect(document.body.querySelector('iframe')!.style.opacity).toBe('0.5');
		unmount(component);
	});
});
