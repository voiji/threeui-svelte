import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import * as isolated from '../neuform/isolated.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import ConnectivityGraph from './ConnectivityGraph.svelte';
import ParticleDrift from './ParticleDrift.svelte';
import ExpanseField from './ExpanseField.svelte';
import LogicCoreField from './LogicCoreField.svelte';
import IgnitionButton from './IgnitionButton.svelte';
import InductionButton from './InductionButton.svelte';
import PlasmaButton from './PlasmaButton.svelte';
import TactileButton from './TactileButton.svelte';
import ThinkingButton from './ThinkingButton.svelte';
import SlidingTextCta from './SlidingTextCta.svelte';
import FloatingDotsCta from './FloatingDotsCta.svelte';
import LaunchButton from './LaunchButton.svelte';
import DotBorderButton from './DotBorderButton.svelte';
import GradientCta from './GradientCta.svelte';
import SpinningBorderButton from './SpinningBorderButton.svelte';
import GlassmorphismCta from './GlassmorphismCta.svelte';
import GenerateButton from './GenerateButton.svelte';
import GradientPillButton from './GradientPillButton.svelte';
import GradientBeamCta from './GradientBeamCta.svelte';
import ThreeUIIntro from './ThreeUIIntro.svelte';
import ParticleWordmark from './ParticleWordmark.svelte';
import AudioWordmark from './AudioWordmark.svelte';
import DimensionalField from './DimensionalField.svelte';
import CloudField from './CloudField.svelte';
import DataField from './DataField.svelte';
import TopologyField from './TopologyField.svelte';
import VoidField from './VoidField.svelte';

// Each public effect, with the definition that it must show.
const PUBLIC_EFFECTS: [string, Component<any>, { title: string }][] = [
	['ParticleDrift', ParticleDrift, batch.EFFECTS.particleDrift],
	['ConnectivityGraph', ConnectivityGraph, batch.EFFECTS.connectivityGraph],
	['ExpanseField', ExpanseField, isolated.EFFECTS.expanse],
	['LogicCoreField', LogicCoreField, isolated.EFFECTS.logicCore],
	['IgnitionButton', IgnitionButton, isolated.EFFECTS.ignition],
	['InductionButton', InductionButton, isolated.EFFECTS.induction],
	['PlasmaButton', PlasmaButton, isolated.EFFECTS.aetherisLabs],
	['TactileButton', TactileButton, isolated.EFFECTS.tactile],
	['ThinkingButton', ThinkingButton, isolated.EFFECTS.thinking],
	['SlidingTextCta', SlidingTextCta, isolated.EFFECTS.slidingTextCta],
	['FloatingDotsCta', FloatingDotsCta, isolated.EFFECTS.floatingDotsCta],
	['LaunchButton', LaunchButton, isolated.EFFECTS.launchButton],
	['DotBorderButton', DotBorderButton, isolated.EFFECTS.dotBorderButton],
	['GradientCta', GradientCta, isolated.EFFECTS.gradientCta],
	['SpinningBorderButton', SpinningBorderButton, isolated.EFFECTS.spinningBorderButton],
	['GlassmorphismCta', GlassmorphismCta, isolated.EFFECTS.glassmorphismCta],
	['GenerateButton', GenerateButton, isolated.EFFECTS.generateButton],
	['GradientPillButton', GradientPillButton, isolated.EFFECTS.gradientPillButton],
	['GradientBeamCta', GradientBeamCta, isolated.EFFECTS.gradientBeamCta],
	['ThreeUIIntro', ThreeUIIntro, isolated.EFFECTS.threeUIIntro],
	['ParticleWordmark', ParticleWordmark, isolated.EFFECTS.particleWordmark],
	['AudioWordmark', AudioWordmark, isolated.EFFECTS.audioWordmark],
	['DimensionalField', DimensionalField, isolated.EFFECTS.dimensional],
	['CloudField', CloudField, isolated.EFFECTS.cloud],
	['DataField', DataField, isolated.EFFECTS.vertex9],
	['TopologyField', TopologyField, isolated.EFFECTS.topology],
	['VoidField', VoidField, isolated.EFFECTS.voidField]
];

describe('public Neuform effects', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// jsdom has no matchMedia. An effect in automatic mode, such as SkeuomorphicToggle, reads it.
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

	test.each(PUBLIC_EFFECTS)('%s shows its own definition', (_name, Effect, definition) => {
		const component = mount(Effect, { target: document.body, props: { class: 'probe' } });
		flushSync();

		const root = document.body.querySelector('.neuform-frame')!;
		expect(root.classList.contains('probe')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(definition.title);
		unmount(component);
	});
});
