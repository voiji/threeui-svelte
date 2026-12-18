/** The public components of the ./three entry, in task order. */
export const THREE_EXPORTS = [
	// Stage 2
	'OrbitalSphereBackground',
	// Task 4
	'Gallery',
] as const;

export type ThreeExport = (typeof THREE_EXPORTS)[number];
