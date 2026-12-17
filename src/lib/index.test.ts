import { describe, expect, test } from 'vitest';
import { NEUFORM_EXPORTS } from './components/neuformExports.js';
import * as lib from './index.js';

describe('package root', () => {
	test('exports every Neuform effect', () => {
		const missing = NEUFORM_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});

	test('exports no internal effect', () => {
		for (const name of [
			'StarPortal',
			'MatrixField',
			'PortalField',
			'SignalParticles',
			'OverrideGrid',
			'NeuformWovenCloth',
			'NeuformConstellationField'
		]) {
			expect(name in lib).toBe(false);
		}
	});
});
