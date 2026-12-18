import type { HTMLAttributes } from 'svelte/elements';

// structureFlowRenderer.ts:3-4. StructureFlowBackground.tsx:4 gives the props type.
export type StructureFlowOptions = {
	speed: number;
	pointSize: number;
	opacity: number;
	maskStart: number;
	maskSolid: number;
};

export const STRUCTURE_FLOW_DEFAULTS: StructureFlowOptions = {
	speed: 1,
	pointSize: 0.08,
	opacity: 0.4,
	maskStart: 0.2,
	maskSolid: 0.5
};

/** The React props, with `class` for `className` and the root attributes. */
export type StructureFlowBackgroundProps = Partial<StructureFlowOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof StructureFlowOptions>;
