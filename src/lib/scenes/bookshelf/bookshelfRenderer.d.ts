/** The callbacks of `createBookshelfRenderer` (React `BookshelfScene.tsx` lines 27-37). */
export type BookshelfCallbacks = {
	onReady?: () => void;
	onError?: (message: string) => void;
};

/** The renderer that `createBookshelfRenderer` returns. The wrapper uses these three members. */
export type BookshelfRenderer = {
	ready: Promise<void>;
	resize: () => void;
	dispose: () => void;
};

export function createBookshelfRenderer(
	host: HTMLElement,
	canvas: HTMLCanvasElement,
	callbacks?: BookshelfCallbacks
): BookshelfRenderer;
