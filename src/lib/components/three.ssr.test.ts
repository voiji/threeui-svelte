import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import {
	SKEUOMORPHIC_TOGGLE_VARIANTS,
	type SkeuomorphicToggleVariant
} from '../scenes/skeuomorphic-toggle/collection.js';
import { STRUCTURE_FLOW_VARIANTS, type StructureFlowVariant } from '../scenes/structure-flow/collection.js';
import { THREE_EXPORTS, type ThreeExport } from '../test-utils/threeExports.js';
import * as three from '../three.js';

// The root element that each public component renders with no props, from its React source.
// A collection renders its default variant. The Three.js scene is not in the markup, because
// ThreeCanvas mounts its canvas only in the browser.
const SERVER_ROOTS: Record<ThreeExport, [tag: string, rootClass: string]> = {
	// OrbitalSphereBackground.tsx:10
	OrbitalSphereBackground: ['div', 'orbital-sphere'],
	// DotMatrixBackground.tsx:18
	DotMatrixBackground: ['div', 'dot-matrix'],
	// EmeraldHorizonBackground.tsx:20
	EmeraldHorizonBackground: ['div', 'emerald-horizon'],
	// WarpFieldBackground.tsx:8
	WarpFieldBackground: ['div', 'warp-field'],
	// Gallery.tsx:184-187
	Gallery: ['div', 'gallery'],
	// AnimatedTopDock.tsx:323-324. The default variant is sable, which has no canvas.
	AnimatedTopDock: ['div', 'animated-top-dock-component'],
	// StructureFlowCollection.tsx:142-143 and StructureFlowBackground.tsx:19
	StructureFlowCollection: ['div', 'structure-flow'],
	// SkeuomorphicToggleCollection.tsx:82-86. The packaged toggle is a Neuform frame.
	SkeuomorphicToggleCollection: ['div', 'neuform-frame'],
	// BookshelfScene.tsx:62-67. The canvas is plain markup, as in React.
	BookshelfScene: ['div', 'bookshelf'],
	// TempleNightScene.tsx line 8
	TempleNightScene: ['div', 'temple-night-scene'],
};

// These components render a plain <canvas> in their markup, as React did. The module that
// draws on it runs only in the browser.
const SERVER_CANVAS: readonly ThreeExport[] = [
	'BookshelfScene',
	'TempleNightScene',
];

// The root class of each variant, from the React source of the variant.
const STRUCTURE_FLOW_ROOTS: Record<StructureFlowVariant, string> = {
	'structure-flow': 'structure-flow',
	'emerald-horizon': 'emerald-horizon',
	'orbital-sphere': 'orbital-sphere',
	'dot-matrix': 'dot-matrix',
	'expanse-field': 'neuform-frame',
	'logic-core': 'neuform-frame',
	'dimensional-field': 'neuform-frame',
	'data-field': 'neuform-frame',
	'topology-field': 'neuform-frame',
	nebula: 'neuform-frame',
	'fluid-field': 'neuform-frame',
	'ember-storm': 'neuform-frame',
	'flux-vortex': 'neuform-frame'
};

const TOGGLE_ROOTS: Record<SkeuomorphicToggleVariant, string> = {
	'skeuomorphic-toggle': 'neuform-frame',
	modern: 'modern-toggle',
	glass: 'glass-toggle',
	shader: 'shader-toggle'
};

/** The markup of a render, without the comments that Svelte adds. */
function markupOf(Effect: Component<never>, props: Record<string, unknown> = {}) {
	const { body } = render(Effect as Component<Record<string, unknown>>, { props });
	return body.replace(/<!--[\s\S]*?-->/g, '').trimStart();
}

function rootPattern(tag: string, rootClass: string) {
	return new RegExp(`^<${tag}\\s[^>]*class="(?:[^"]*\\s)?${rootClass}(?:\\s[^"]*)?"`);
}

describe('Three.js components on the server', () => {
	test('lists 10 names', () => {
		expect(new Set(THREE_EXPORTS).size).toBe(10);
	});

	test.each(THREE_EXPORTS)('%s renders its root element without a window', (name) => {
		const markup = markupOf((three as unknown as Record<string, Component<never>>)[name]);
		const [tag, rootClass] = SERVER_ROOTS[name];

		expect(markup).toMatch(rootPattern(tag, rootClass));
		// The canvas and the iframe exist only in the browser, except a plain canvas.
		expect(markup.includes('<canvas')).toBe(SERVER_CANVAS.includes(name));
		expect(markup).not.toContain('<iframe');
	});
});

describe('StructureFlowCollection on the server', () => {
	test.each(STRUCTURE_FLOW_VARIANTS)('renders the variant %s', (variant) => {
		const markup = markupOf(three.StructureFlowCollection as unknown as Component<never>, { variant });

		expect(markup).toMatch(rootPattern('div', STRUCTURE_FLOW_ROOTS[variant]));
		expect(markup).not.toContain('<canvas');
		expect(markup).not.toContain('<iframe');
	});

	test('renders the first variant for toString', () => {
		const markup = markupOf(three.StructureFlowCollection as unknown as Component<never>, { variant: 'toString' });

		expect(markup).toMatch(rootPattern('div', 'structure-flow'));
	});
});

describe('SkeuomorphicToggleCollection on the server', () => {
	test.each(SKEUOMORPHIC_TOGGLE_VARIANTS)('renders the variant %s', (variant) => {
		const markup = markupOf(three.SkeuomorphicToggleCollection as unknown as Component<never>, { variant });

		expect(markup).toMatch(rootPattern('div', TOGGLE_ROOTS[variant]));
		expect(markup).not.toContain('<iframe');
	});

	test('renders the packaged toggle for toString', () => {
		const markup = markupOf(three.SkeuomorphicToggleCollection as unknown as Component<never>, {
			variant: 'toString'
		});

		expect(markup).toMatch(rootPattern('div', 'neuform-frame'));
	});
});
