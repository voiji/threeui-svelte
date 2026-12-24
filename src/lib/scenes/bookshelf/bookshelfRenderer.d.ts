/** The callbacks of `createBookshelfRenderer` (React `BookshelfScene.tsx` lines 27-37). */
export type BookshelfCallbacks = {
	onReady?: () => void;
	onError?: (message: string) => void;
};

/** The renderer that `createBookshelfRenderer` returns. The wrapper uses these four members. */
export type BookshelfRenderer = {
	ready: Promise<void>;
	resize: () => void;
	/** Stops the frame loop while the scene is out of view. */
	setVisible: (visible: boolean) => void;
	dispose: () => void;
};

export function createBookshelfRenderer(
	host: HTMLElement,
	canvas: HTMLCanvasElement,
	callbacks?: BookshelfCallbacks
): BookshelfRenderer;
