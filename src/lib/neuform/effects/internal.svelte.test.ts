import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../../test-utils/observers.js';
import * as craft from '../craft.js';
import NeuformWovenCloth from './NeuformWovenCloth.svelte';

// Effects that only collections use. Tasks 5 and 6 add rows.
const INTERNAL_EFFECTS: [string, Component<any>, { title: string }][] = [
	['NeuformWovenCloth', NeuformWovenCloth, craft.EFFECTS.luminaWeaversCloth]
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
