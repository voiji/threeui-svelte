import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import Gallery from './Gallery.svelte';
import OrbitalSphereBackground from './OrbitalSphereBackground.svelte';
import DotMatrixBackground from './DotMatrixBackground.svelte';
import EmeraldHorizonBackground from './EmeraldHorizonBackground.svelte';
import WarpFieldBackground from './WarpFieldBackground.svelte';
import AnimatedTopDock from './AnimatedTopDock.svelte';
import SkeuomorphicToggleCollection from './SkeuomorphicToggleCollection.svelte';
import StructureFlowCollection from './StructureFlowCollection.svelte';
import BookshelfScene from './BookshelfScene.svelte';
import TempleNightScene from './TempleNightScene.svelte';

// jsdom has no WebGL, so every Three.js component gets the stub in place of ThreeCanvas.
// The path is relative to this test file and names the module that the components import.
vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

// The bookshelf runs its own renderer on a plain canvas, not ThreeCanvas. jsdom has no WebGL,
// so a fake factory stands in for the module. Its ready promise never settles.
vi.mock('../scenes/bookshelf/bookshelfRenderer.js', () => ({
	createBookshelfRenderer: () => ({ ready: new Promise(() => {}), resize: () => {}, dispose: () => {} })
}));

// TempleNightScene does not use ThreeCanvas. It builds its own WebGL renderer, so a fake factory
// takes the place of its scene module.
vi.mock('../scenes/temple-night/templeNightRenderer.js', () => ({
	createTempleNightRenderer: () => ({
		render() {},
		resize() {},
		reducedMotion: false,
		setPointer() {},
		dispose() {}
	})
}));

// Every public Three.js component, with a CSS selector for the root element that it renders
// with no props. Tasks 2 to 8 add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_THREE_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][] = [
	['OrbitalSphereBackground', OrbitalSphereBackground, '.threeui-background.orbital-sphere'],
	['DotMatrixBackground', DotMatrixBackground, '.threeui-background.dot-matrix'],
	['EmeraldHorizonBackground', EmeraldHorizonBackground, '.threeui-background.emerald-horizon'],
	['WarpFieldBackground', WarpFieldBackground, '.threeui-background.warp-field'],
	['Gallery', Gallery, '.threeui-background.gallery'],
	['AnimatedTopDock', AnimatedTopDock, '.animated-top-dock-component'],
	['StructureFlowCollection', StructureFlowCollection, '.threeui-background.structure-flow'],
	['SkeuomorphicToggleCollection', SkeuomorphicToggleCollection, '.neuform-frame'],
	['BookshelfScene', BookshelfScene, '.bookshelf'],
	['TempleNightScene', TempleNightScene, '.temple-night-scene'],
];

describe('public Three.js components', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// A raw WebGL field or a DOM controller runs on requestAnimationFrame. The fake runs a
		// frame only on step().
		frames = installFakeAnimationFrames();
		// Some components read reduced motion or the color scheme. jsdom has no matchMedia.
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
		// unstubAllGlobals puts back the observers, the animation frames and matchMedia.
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('names each component once', () => {
		const names = PUBLIC_THREE_COMPONENTS.map(([name]) => name);
		expect(new Set(names).size).toBe(names.length);
	});

	test.each(PUBLIC_THREE_COMPONENTS)('%s mounts with no props and unmounts', (_name, Effect, rootSelector) => {
		const component = mount(Effect, { target: document.body, props: {} });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		frames.step(16);

		expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
		expect(() => unmount(component)).not.toThrow();
	});

	// An unknown variant, even an Object.prototype member, shows the default.
	// Each row's rootSelector matches the root of the default variant, so the same check applies.
	test.each(PUBLIC_THREE_COMPONENTS)(
		'%s shows its default for toString as variant',
		(_name, Effect, rootSelector) => {
			const component = mount(Effect, { target: document.body, props: { variant: 'toString' } });
			flushSync();
			frames.step(16);

			expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
