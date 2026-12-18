// structureFlowRenderer.ts:14-25. Pure: the only outside input is Math.random.
export const STRUCTURE_FLOW_COUNT = 15000;
export const STRUCTURE_FLOW_RADIUS = 25;

/** Returns the point positions. It calls Math.random 3 times for each point, in the React order. */
export function buildStructureFlowPositions(
	count = STRUCTURE_FLOW_COUNT,
	radius = STRUCTURE_FLOW_RADIUS
): Float32Array {
	const positions = new Float32Array(count * 3);
	for (let index = 0; index < count; index += 1) {
		const u = Math.random();
		Math.random(); // The canonical renderer sampled v even though it did not use it.
		const theta = u * 2 * Math.PI;
		const phi = Math.acos(Math.random() * 0.8 + 0.2);
		positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
		positions[index * 3 + 1] = radius * Math.cos(phi) - 20;
		positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
	}
	return positions;
}

/** StructureFlowBackground.tsx:18. The CSS mask that fades the dome in from the top. */
export function structureFlowMask(maskStart: number, maskSolid: number): string {
	return `linear-gradient(to bottom, transparent ${maskStart * 100}%, black ${maskSolid * 100}%, black 100%)`;
}
