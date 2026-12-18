import { describe, expect, test } from 'vitest';
import { NEUFORM_EXPORTS } from './test-utils/neuformExports.js';
import { IFRAME_EXPORTS } from './test-utils/iframeExports.js';
import { CANVAS_EXPORTS } from './test-utils/canvasExports.js';
import { DOM_EXPORTS } from './test-utils/domExports.js';
import * as lib from './index.js';

describe('package root', () => {
	test('exports every Neuform effect', () => {
		const missing = NEUFORM_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});

	test('exports every iframe component of plan 3b', () => {
		const missing = IFRAME_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});

	test('exports every canvas component of plan 3c', () => {
		const missing = CANVAS_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});

	test('exports every DOM component of plan 3d', () => {
		const missing = DOM_EXPORTS.filter((name) => !(name in lib));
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
			'NeuformConstellationField',
			'CompanionCloth',
			'DarkGlassButton',
			'ArticleHeadings',
			'SelectedPageButton'
		]) {
			expect(name in lib).toBe(false);
		}
	});
});
