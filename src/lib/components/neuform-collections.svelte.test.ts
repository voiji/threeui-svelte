import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import atelierSource from '../iframes/woven-cloth/sources/woven-cloth-atelier.html?raw';
import iridescentSource from '../iframes/woven-cloth/sources/woven-cloth-iridescent.html?raw';
import washiSource from '../iframes/woven-cloth/sources/woven-cloth-washi.html?raw';
import * as batch from '../neuform/batch.js';
import * as craft from '../neuform/craft.js';
import * as isolated from '../neuform/isolated.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import ConstellationField from './ConstellationField.svelte';
import ShaderButtons from './ShaderButtons.svelte';
import WovenCloth from './WovenCloth.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const frame = document.body.querySelector('iframe')!;
	const root = frame.parentElement as HTMLElement;
	return { component, frame, root };
}

describe('Neuform collections', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// jsdom has no matchMedia. A batch effect in automatic mode reads it.
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {}
		}));
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	describe('ConstellationField', () => {
		// ConstellationField.tsx:29-38
		const VARIANTS: [string, keyof typeof batch.EFFECTS][] = [
			['constellation-field', 'constellationField'],
			['particle-drift', 'particleDrift'],
			['particle-network', 'particleNetwork'],
			['gateway-flow', 'gatewayFlow'],
			['connectivity-graph', 'connectivityGraph'],
			['interface-lines', 'interfaceLines'],
			['defense-lines', 'defenseLines'],
			['topo-field', 'topoField']
		];

		test.each(VARIANTS)('%s shows the batch effect %s', (variant, key) => {
			const { component, frame, root } = render(ConstellationField, {
				variant,
				mode: 'light',
				size: 1.4,
				length: 0.8,
				density: 1.2,
				strokeWidth: 2,
				hue: 20,
				class: 'probe'
			});

			expect(frame.title).toBe(batch.EFFECTS[key].title);
			// The collection keeps `variant`. The batch host sees its own default, 'cube'.
			expect(frame.getAttribute('srcdoc')).toBe(
				batch.buildFocusedDocument(batch.EFFECTS[key], {
					variant: 'cube',
					mode: 'light',
					speed: 1,
					size: 1.4,
					gap: 2,
					length: 0.8,
					density: 1.2,
					strokeWidth: 2,
					opacity: 1
				})
			);
			expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test('shows the constellation field by default', () => {
			const { component, frame } = render(ConstellationField);

			expect(frame.title).toBe(batch.EFFECTS.constellationField.title);
			unmount(component);
		});

		test.each(['nebula', 'toString'])('shows the default for the unknown name %s', (variant) => {
			const { component, frame } = render(ConstellationField, { variant });

			expect(frame.title).toBe(batch.EFFECTS.constellationField.title);
			unmount(component);
		});

		test('passes the live controls to the effect', () => {
			const { component, frame } = render(ConstellationField, {
				variant: 'gateway-flow',
				speed: 2,
				opacity: 0.5
			});
			const stub = stubFrameWindow(frame);

			frame.dispatchEvent(new Event('load'));

			expect(stub.postMessage).toHaveBeenLastCalledWith(
				{
					type: 'threeui-controls',
					controls: expect.objectContaining({ speed: 2, opacity: 0.5 })
				},
				'*'
			);
			unmount(component);
		});
	});

	describe('ShaderButtons', () => {
		// ShaderButtons.tsx:20-42
		const VARIANTS: [string, keyof typeof isolated.EFFECTS][] = [
			['star-portal', 'starfield'],
			['ignition-button', 'ignition'],
			['induction-button', 'induction'],
			['plasma-button', 'aetherisLabs'],
			['tactile-button', 'tactile'],
			['thinking-button', 'thinking'],
			['uploading-button', 'thinking']
		];

		test.each(VARIANTS)('%s shows the isolated effect %s', (variant, key) => {
			const { component, frame, root } = render(ShaderButtons, {
				variant,
				mode: 'light',
				saturation: 1.5,
				class: 'probe'
			});

			expect(frame.title).toBe(isolated.EFFECTS[key].title);
			expect(frame.getAttribute('srcdoc')).toBe(
				isolated.buildFocusedDocument(isolated.EFFECTS[key], 'light')
			);
			expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1.5) brightness(1)');
			expect(root.dataset.mode).toBe('light');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test('shows the star portal by default', () => {
			const { component, frame } = render(ShaderButtons);

			expect(frame.title).toBe(isolated.EFFECTS.starfield.title);
			unmount(component);
		});

		test.each(['nope', 'toString'])('shows the default for the unknown name %s', (variant) => {
			const { component, frame } = render(ShaderButtons, { variant });

			expect(frame.title).toBe(isolated.EFFECTS.starfield.title);
			unmount(component);
		});
	});

	describe('WovenCloth', () => {
		test('shows the craft effect by default', () => {
			const { component, frame, root } = render(WovenCloth, { mode: 'light', class: 'probe' });

			expect(frame.title).toBe(craft.EFFECTS.luminaWeaversCloth.title);
			expect(frame.getAttribute('srcdoc')).toBe(
				craft.buildFocusedDocument(craft.EFFECTS.luminaWeaversCloth, 'light')
			);
			expect(root.dataset.mode).toBe('light');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test.each(['velvet', 'toString'])('shows the craft effect for the unknown name %s', (variant) => {
			const { component, frame } = render(WovenCloth, { variant });

			expect(frame.title).toBe(craft.EFFECTS.luminaWeaversCloth.title);
			unmount(component);
		});

		// WovenCloth.tsx:30-46. The values are copied from React, not read from the moved table.
		const COMPANION_CASES: [string, string, string, string][] = [
			['iridescent', iridescentSource, 'Woven Cloth iridescent silk', '#05060d'],
			['atelier', atelierSource, 'Woven Cloth atelier flag', '#12100d'],
			['washi', washiSource, 'Woven Cloth washi noren', '#0d0a07']
		];

		test.each(COMPANION_CASES)('%s shows its companion page', (variant, source, title, background) => {
			const { component, frame, root } = render(WovenCloth, {
				variant,
				mode: 'light',
				class: 'probe'
			});

			expect(frame.title).toBe(title);
			expect(frame.getAttribute('srcdoc')).toBe(source);
			expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
			expect(root.style.getPropertyValue('--frame-background')).toBe(background);
			expect(frame.style.filter).toBe('');
			expect(frame.classList.contains('no-fade')).toBe(true);
			expect(root.classList.contains('woven-cloth-companion')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			// CompanionCloth ignores the mode. It must not land on the root as an attribute.
			expect(root.hasAttribute('mode')).toBe(false);
			expect(root.hasAttribute('data-mode')).toBe(false);
			unmount(component);
		});

		test('grades a companion with the color filter', () => {
			const { component, frame } = render(WovenCloth, {
				variant: 'washi',
				hue: 30,
				brightness: 2
			});

			expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1.65)');
			unmount(component);
		});

		test('keeps a companion mounted off screen', () => {
			const { component } = render(WovenCloth, { variant: 'atelier' });

			for (const observer of FakeIntersectionObserver.instances) observer.emit(false);
			flushSync();

			expect(document.body.querySelector('iframe')).not.toBeNull();
			unmount(component);
		});

		test('mounts a new iframe for a new companion', () => {
			const props = $state<Record<string, unknown>>({ variant: 'washi' });
			const { component, frame } = render(WovenCloth, props);

			props.variant = 'atelier';
			flushSync();

			const next = document.body.querySelector('iframe')!;
			expect(next).not.toBe(frame);
			expect(next.getAttribute('srcdoc')).toBe(atelierSource);
			unmount(component);
		});
	});
});
