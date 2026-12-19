import { describe, expect, test, vi } from 'vitest';
import { THREE_EXPORTS } from './test-utils/threeExports.js';
import * as root from './index.js';
import * as three from './three.js';

// Components that the ./three entry must not export. Tasks 2 to 8 add their internal components.
const INTERNAL_THREE_COMPONENTS = [
	'ThreeCanvas',
	'ThreeCanvasStub',
	'ViewportFloor',
	'OrbitalSphereScene',
	'StructureFlowBackground',
	'GlassParticleScene',
];

// The public run-time exports of the ./three entry. Plan 3e ends with these 8.
const PUBLIC_THREE_NAMES = [
	'OrbitalSphereBackground',
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
	'WarpFieldBackground',
	'Gallery',
	'AnimatedTopDock',
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
	// Plan 3f Task 2
	'BookshelfScene',
	// Plan 3f Task 3
	'TempleNightScene',
];

describe('three entry', () => {
	test('exports every Three.js component', () => {
		const missing = THREE_EXPORTS.filter((name) => !(name in three));
		expect(missing).toEqual([]);
	});

	test('exports no internal component', () => {
		const exported = INTERNAL_THREE_COMPONENTS.filter((name) => name in three);
		expect(exported).toEqual([]);
	});

	test('the root entry exports no Three.js component', () => {
		const exported = THREE_EXPORTS.filter((name) => name in root);
		expect(exported).toEqual([]);
	});

	// The 7 components of plan 3e, the 2 of plan 3f, and OrbitalSphereBackground from stage 2.
	test('lists the components of plans 3e and 3f and OrbitalSphereBackground', () => {
		// A task that forgets to add its name to THREE_EXPORTS leaves a shorter list.
		expect([...THREE_EXPORTS].sort()).toEqual([...PUBLIC_THREE_NAMES].sort());
	});

	test('exports exactly those 10 components as values', () => {
		// A type leaves no trace at run time. Any other name is a component or a helper that leaked.
		expect(Object.keys(three).sort()).toEqual([...PUBLIC_THREE_NAMES].sort());
	});
});

// A bundler reads every import of an entry. If the root entry imports three or @threlte/core,
// directly or through any module that it imports, an app without three fails to build.
// These tests load an entry again, with both packages wrapped in mocks that record each load.
describe('root entry imports', () => {
	async function packagesLoadedBy(entry: () => Promise<unknown>) {
		const loaded: string[] = [];
		vi.resetModules();
		vi.doMock('three', (importOriginal) => {
			loaded.push('three');
			return importOriginal();
		});
		vi.doMock('@threlte/core', (importOriginal) => {
			loaded.push('@threlte/core');
			return importOriginal();
		});
		try {
			await entry();
		} finally {
			vi.doUnmock('three');
			vi.doUnmock('@threlte/core');
			vi.resetModules();
		}
		return loaded.sort();
	}

	test('the check sees both packages in the ./three entry, so it can catch an import', async () => {
		expect(await packagesLoadedBy(() => import('./three.js'))).toEqual(['@threlte/core', 'three']);
	});

	test('the root entry imports neither three nor @threlte/core', async () => {
		expect(await packagesLoadedBy(() => import('./index.js'))).toEqual([]);
	});
});
