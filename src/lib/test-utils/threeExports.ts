/** The public components of the ./three entry, in task order. */
export const THREE_EXPORTS = [
	// Stage 2
	'OrbitalSphereBackground',
	// Task 2
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
	// Task 3
	'WarpFieldBackground',
	// Task 4
	'Gallery',
	// Task 7
	'AnimatedTopDock',
	// Task 8
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
	// Plan 3f Task 2
	'BookshelfScene',
	// Plan 3f, Task 3
	'TempleNightScene',
] as const;

export type ThreeExport = (typeof THREE_EXPORTS)[number];
