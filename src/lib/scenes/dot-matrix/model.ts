export type PointerBounds = { left: number; top: number; width: number; height: number };

/**
 * DotMatrixBackground.tsx:13. Maps a pointer position to the range -1 to 1 on both axes.
 * The y axis points up, as in the shader. A box with no size counts as 1 pixel.
 */
export function pointerToTarget(
	clientX: number,
	clientY: number,
	bounds: PointerBounds
): { x: number; y: number } {
	return {
		x: ((clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
		y: -(((clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1)
	};
}
