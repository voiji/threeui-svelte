import { vi, type Mock } from 'vitest';

export type FrameWindowStub = {
	/** The object that now answers `frame.contentWindow`. Use it as `source` of a page message. */
	contentWindow: { postMessage: Mock };
	/** The `postMessage` mock of that window. */
	postMessage: Mock;
};

/**
 * jsdom gives an iframe a window, but the page in it never runs. This replaces the window
 * with an object that records `postMessage` calls. Call it after the iframe mounts.
 */
export function stubFrameWindow(frame: HTMLIFrameElement): FrameWindowStub {
	const postMessage = vi.fn();
	const contentWindow = { postMessage };
	Object.defineProperty(frame, 'contentWindow', { configurable: true, value: contentWindow });
	return { contentWindow, postMessage };
}
