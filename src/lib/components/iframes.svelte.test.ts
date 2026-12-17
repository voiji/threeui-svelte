import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import BallStudy from './BallStudy.svelte';
import ClothStudy from './ClothStudy.svelte';
import LiquidMetalButton from './LiquidMetalButton.svelte';
import MorphingGlyphCloud from './MorphingGlyphCloud.svelte';
import OutlineTypeflow from './OutlineTypeflow.svelte';
import RippleStudy from './RippleStudy.svelte';
import SparkBadge from './SparkBadge.svelte';
import ConstellationField from './ConstellationField.svelte';
import ShaderButtons from './ShaderButtons.svelte';
import WovenCloth from './WovenCloth.svelte';
import BrandOrbs from './BrandOrbs.svelte';
import CharacterCarousel from './CharacterCarousel.svelte';
import CharacterFilmstrip from './CharacterFilmstrip.svelte';
import CharacterWave from './CharacterWave.svelte';
import TextPathStudies from './TextPathStudies.svelte';
import UplinkLoader from './UplinkLoader.svelte';
import JapaneseTowerLandscape from './JapaneseTowerLandscape.svelte';
import KoiStudies from './KoiStudies.svelte';
import LandscapeScene from './LandscapeScene.svelte';
import BestsellersBookShowcase from './BestsellersBookShowcase.svelte';
import CompleteShelfLandingPage from './CompleteShelfLandingPage.svelte';
import KageLandingPage from './KageLandingPage.svelte';
import MengToSketchbookLandingPage from './MengToSketchbookLandingPage.svelte';
import SylvaHero from './SylvaHero.svelte';
import Sketchbook from './Sketchbook.svelte';
import SylvaLivingWorldScene from './SylvaLivingWorldScene.svelte';
import ElementsBackground from './ElementsBackground.svelte';
import ElementsCollection from './ElementsCollection.svelte';
import GenerativeTree from './GenerativeTree.svelte';
import SemanticBloom from './SemanticBloom.svelte';

// Every public iframe component outside the Neuform modules, with the iframe title it shows
// with no props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_IFRAME_COMPONENTS: [name: string, component: Component<any>, title: string][] = [
	['SparkBadge', SparkBadge, 'Animated credential badge in rain'],
	['ConstellationField', ConstellationField, 'Constellation Field'],
	['ShaderButtons', ShaderButtons, 'Imaginie star portal'],
	['WovenCloth', WovenCloth, 'Woven Cloth kinetic textile'],
	['BrandOrbs', BrandOrbs, 'Claude Code animated brand orb'],
	['CharacterCarousel', CharacterCarousel, 'Interactive character filmstrip'],
	['CharacterFilmstrip', CharacterFilmstrip, 'Interactive character filmstrip'],
	['CharacterWave', CharacterWave, 'Interactive character wave'],
	['LiquidMetalButton', LiquidMetalButton, 'Interactive liquid metal button'],
	['UplinkLoader', UplinkLoader, 'SYS.LINK uplink progress loader'],
	['TextPathStudies', TextPathStudies, 'Globe interactive canvas study'],
	['OutlineTypeflow', OutlineTypeflow, 'Outline Typeflow interactive canvas study'],
	['MorphingGlyphCloud', MorphingGlyphCloud, 'Morphing Glyph Cloud interactive canvas study'],
	['ClothStudy', ClothStudy, 'Cloth interactive canvas study'],
	['RippleStudy', RippleStudy, 'Ripple interactive canvas study'],
	['BallStudy', BallStudy, 'Ball interactive canvas study'],
	['JapaneseTowerLandscape', JapaneseTowerLandscape, 'Japanese tenshu in a procedural landscape'],
	['LandscapeScene', LandscapeScene, 'Procedural landscape at sunrise'],
	['KoiStudies', KoiStudies, 'Koi Studies — Interactive Card Stack'],
	['BestsellersBookShowcase', BestsellersBookShowcase, 'Field Manuals — Tools for Thought'],
	['CompleteShelfLandingPage', CompleteShelfLandingPage, 'Working Volumes — Seven Tools for Making'],
	['KageLandingPage', KageLandingPage, 'Kage — Where stillness reveals the unseen'],
	['MengToSketchbookLandingPage', MengToSketchbookLandingPage, 'Meng To — Singapore Sketchbook'],
	['SylvaHero', SylvaHero, 'Sylva — Into the living world'],
	['Sketchbook', Sketchbook, 'Interactive Singapore sketchbook'],
	['SylvaLivingWorldScene', SylvaLivingWorldScene, 'Sylva Living Green'],
	['ElementsBackground', ElementsBackground, 'Water element background'],
	['GenerativeTree', GenerativeTree, 'Generative Tree background'],
	['ElementsCollection', ElementsCollection, 'Water element background'],
	['SemanticBloom', SemanticBloom, 'Semantic Bloom: Codex']
];

describe('public iframe components', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// Some components follow the color scheme or reduced motion. jsdom has no matchMedia.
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

	test.each(PUBLIC_IFRAME_COMPONENTS)('%s shows its iframe with its title', (_name, Effect, title) => {
		const component = mount(Effect, { target: document.body, props: {} });
		flushSync();

		const frame = document.body.querySelector('iframe');
		expect(frame).not.toBeNull();
		expect(frame!.title).toBe(title);
		unmount(component);
	});

	// Plan decision 3: an unknown name, even an Object.prototype member, shows the default.
	test.each(PUBLIC_IFRAME_COMPONENTS)(
		'%s shows its default for toString as variant, country and mode',
		(_name, Effect, title) => {
			const props = { variant: 'toString', country: 'toString', mode: 'toString' };
			const component = mount(Effect, { target: document.body, props });
			flushSync();

			const frame = document.body.querySelector('iframe');
			expect(frame).not.toBeNull();
			expect(frame!.title).toBe(title);
			unmount(component);
		}
	);
});
