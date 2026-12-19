/** What `createTempleNightRenderer` returns (React templeNightRenderer.js lines 2526 to 2535). */
export type TempleNightRenderer = {
	/** Draws one frame. `now` is the time of `requestAnimationFrame`, in milliseconds. */
	render(now: number): void;
	/** Reads the size of the canvas again and resizes the buffers. */
	resize(): void;
	/** True if `prefers-reduced-motion: reduce` matched when the renderer was created. */
	readonly reducedMotion: boolean;
	/** Moves the camera toward a pointer position from -1 to 1 on each axis. */
	setPointer(x: number, y: number, inside?: boolean): void;
	dispose(): void;
};

/**
 * Builds the Kage temple world on `canvas`, with its own WebGL renderer, and draws one frame.
 * Throws if WebGL is off (`?nogl`), if the WebGL context fails, or if the build fails.
 */
export function createTempleNightRenderer(canvas: HTMLCanvasElement): TempleNightRenderer;
