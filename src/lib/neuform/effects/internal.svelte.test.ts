import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../../test-utils/observers.js';
import * as batch from '../batch.js';
import * as craft from '../craft.js';
import * as isolated from '../isolated.js';
import MatrixField from './MatrixField.svelte';
import NeuformConstellationField from './NeuformConstellationField.svelte';
import NeuformWovenCloth from './NeuformWovenCloth.svelte';
import OverrideGrid from './OverrideGrid.svelte';
import PortalField from './PortalField.svelte';
import SignalParticles from './SignalParticles.svelte';
import StarPortal from './StarPortal.svelte';

// Effects that only collections use. Tasks 5 and 6 add rows.
const INTERNAL_EFFECTS: [string, Component<any>, { title: string }][] = [
	['NeuformConstellationField', NeuformConstellationField, batch.EFFECTS.constellationField],
	['PortalField', PortalField, batch.EFFECTS.portalField],
	['SignalParticles', SignalParticles, batch.EFFECTS.signalParticles],
	['MatrixField', MatrixField, batch.EFFECTS.matrixField],
	['OverrideGrid', OverrideGrid, batch.EFFECTS.overrideGrid],
	['NeuformWovenCloth', NeuformWovenCloth, craft.EFFECTS.luminaWeaversCloth],
	['StarPortal', StarPortal, isolated.EFFECTS.starfield]
];

describe('internal Neuform effects', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(INTERNAL_EFFECTS)('%s shows its own definition', (_name, Effect, definition) => {
		const component = mount(Effect, { target: document.body, props: {} });
		flushSync();

		expect(document.body.querySelector('iframe')!.title).toBe(definition.title);
		unmount(component);
	});
});
