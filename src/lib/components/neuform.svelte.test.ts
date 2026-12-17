import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import ConnectivityGraph from './ConnectivityGraph.svelte';
import ParticleDrift from './ParticleDrift.svelte';

// Each public effect, with the definition that it must show.
const PUBLIC_EFFECTS: [string, Component<any>, { title: string }][] = [
	['ParticleDrift', ParticleDrift, batch.EFFECTS.particleDrift],
	['ConnectivityGraph', ConnectivityGraph, batch.EFFECTS.connectivityGraph]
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
