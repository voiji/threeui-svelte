import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import * as craft from '../neuform/craft.js';
import * as isolated from '../neuform/isolated.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import ConnectivityGraph from './ConnectivityGraph.svelte';
import EmberStorm from './EmberStorm.svelte';
import EngravedCertificate from './EngravedCertificate.svelte';
import FluidFieldBackground from './FluidFieldBackground.svelte';
import HalftoneFlow from './HalftoneFlow.svelte';
import NebulaBackground from './NebulaBackground.svelte';
import NeonTypography from './NeonTypography.svelte';
import ParticleDrift from './ParticleDrift.svelte';
import ParticleNetwork from './ParticleNetwork.svelte';
import FluxVortex from './FluxVortex.svelte';
import FlowField from './FlowField.svelte';
import AmberHalftone from './AmberHalftone.svelte';
import SkeuomorphicToggle from './SkeuomorphicToggle.svelte';
import GatewayFlow from './GatewayFlow.svelte';
import InterfaceLines from './InterfaceLines.svelte';
import WireframeForms from './WireframeForms.svelte';
import DefenseLines from './DefenseLines.svelte';
import TopoField from './TopoField.svelte';
import DiagnosticsPanel from './DiagnosticsPanel.svelte';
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
import PerformanceGauges from './PerformanceGauges.svelte';
import GalleryHeading from './GalleryHeading.svelte';

// Each public effect, with the definition that it must show.
const PUBLIC_EFFECTS: [string, Component<any>, { title: string }][] = [
	['ParticleDrift', ParticleDrift, batch.EFFECTS.particleDrift],
	['ConnectivityGraph', ConnectivityGraph, batch.EFFECTS.connectivityGraph],
	['ParticleNetwork', ParticleNetwork, batch.EFFECTS.particleNetwork],
	['FluxVortex', FluxVortex, batch.EFFECTS.fluxVortex],
	['FlowField', FlowField, batch.EFFECTS.flowField],
	['AmberHalftone', AmberHalftone, batch.EFFECTS.amberHalftone],
	['SkeuomorphicToggle', SkeuomorphicToggle, batch.EFFECTS.skeuomorphicToggle],
	['GatewayFlow', GatewayFlow, batch.EFFECTS.gatewayFlow],
	['InterfaceLines', InterfaceLines, batch.EFFECTS.interfaceLines],
	['WireframeForms', WireframeForms, batch.EFFECTS.wireframeForms],
	['DefenseLines', DefenseLines, batch.EFFECTS.defenseLines],
	['TopoField', TopoField, batch.EFFECTS.topoField],
	['DiagnosticsPanel', DiagnosticsPanel, batch.DIAGNOSTICS_PANEL_VARIANTS.layers],
	['NeonTypography', NeonTypography, craft.EFFECTS.neon],
	['NebulaBackground', NebulaBackground, craft.EFFECTS.julianVanceNebula],
	['FluidFieldBackground', FluidFieldBackground, craft.EFFECTS.fluid],
	['HalftoneFlow', HalftoneFlow, craft.EFFECTS.nexusUnifiedFlow],
	['EmberStorm', EmberStorm, craft.EFFECTS.emberStorm],
	['EngravedCertificate', EngravedCertificate, craft.EFFECTS.engravedCertificate],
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
	['VoidField', VoidField, isolated.EFFECTS.voidField],
	['PerformanceGauges', PerformanceGauges, isolated.PERFORMANCE_GAUGE_VARIANTS.tachometer]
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

	test.each([
		['layers', batch.EFFECTS.diagnosticsLayers],
		['nodes', batch.EFFECTS.diagnosticsNodes],
		['flow', batch.EFFECTS.diagnosticsFlow]
	] as const)('DiagnosticsPanel shows the %s variant', (variant, definition) => {
		const component = mount(DiagnosticsPanel, { target: document.body, props: { variant } });
		flushSync();

		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).toBe(
			batch.buildFocusedDocument(definition, {
				variant: 'cube',
				mode: 'dark',
				speed: 1,
				size: 1,
				gap: 2,
				length: 1,
				density: 1,
				strokeWidth: 1,
				opacity: 1
			})
		);
		unmount(component);
	});

	test('WireframeForms bakes its variant into the page', () => {
		const component = mount(WireframeForms, { target: document.body, props: { variant: 'sphere' } });
		flushSync();
		const sphere = document.body.querySelector('iframe')!.getAttribute('srcdoc');
		unmount(component);

		const cube = mount(WireframeForms, { target: document.body, props: {} });
		flushSync();
		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).not.toBe(sphere);
		unmount(cube);
	});

	test.each(['tachometer', 'speedometer', 'boost', 'power'] as const)(
		'PerformanceGauges shows the %s variant',
		(variant) => {
			const component = mount(PerformanceGauges, { target: document.body, props: { variant } });
			flushSync();

			expect(document.body.querySelector('iframe')!.title).toBe(
				isolated.PERFORMANCE_GAUGE_VARIANTS[variant].title
			);
			unmount(component);
		}
	);

	test('GalleryHeading titles the page after its gallery', () => {
		const component = mount(GalleryHeading, {
			target: document.body,
			props: { variant: 'horizontal-sweep' }
		});
		flushSync();

		expect(document.body.querySelector('iframe')!.title).toBe(
			'Prints from the Flat Files canvas animation'
		);
		unmount(component);
	});

	test('GalleryHeading sends its typography live, with the gallery defaults', () => {
		// Each key that the test changes exists from the start. An undefined prop takes its default.
		const props = $state<Record<string, unknown>>({
			variant: 'rising-diagonal',
			font: undefined,
			weight: undefined,
			headlineSize: undefined
		});
		const component = mount(GalleryHeading, { target: document.body, props });
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const before = frame.getAttribute('srcdoc');
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				threeuiRuntime: {
					font: isolated.GALLERY_HEADING_FONTS.sans,
					weight: '400',
					headlineSize: 1.15
				}
			},
			'*'
		);

		props.font = 'didone';
		props.weight = '700';
		props.headlineSize = 9;
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				threeuiRuntime: {
					font: isolated.GALLERY_HEADING_FONTS.didone,
					weight: '700',
					headlineSize: 1.8
				}
			},
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});
});
