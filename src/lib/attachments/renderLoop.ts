import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { observeVisibility } from './observeVisibility.js';

export type FrameRenderer = {
	resize(width: number, height: number): void;
	render(now: number): void;
	dispose(): void;
};

export type RendererFactory<O> = (
	canvas: HTMLCanvasElement,
	getOptions: () => O
) => FrameRenderer;

/**
 * Runs a framework-free renderer on the first <canvas> inside the host element.
 * Pass options as a getter: the renderer reads the current value on each frame.
 * Setup runs untracked, so the attachment runs once per mount even when the
 * renderer reads options while it is created or resized.
 */
export function renderLoop<O>(
	create: RendererFactory<O>,
	getOptions: () => O
): Attachment<HTMLElement> {
	return (host) =>
		untrack(() => {
			const canvas = host.querySelector('canvas');
			if (!canvas) throw new Error('renderLoop needs a <canvas> inside the host element');

			const renderer = create(canvas, getOptions);
			let frame = 0;
			let visible = true;

			const tick = (now: number) => {
				renderer.render(now);
				frame = visible ? requestAnimationFrame(tick) : 0;
			};

			const resize = () => {
				const bounds = host.getBoundingClientRect();
				renderer.resize(bounds.width, bounds.height);
				renderer.render(performance.now());
			};

			const resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);
			const stopVisibility = observeVisibility(host, (next) => {
				visible = next;
				if (visible && !frame) frame = requestAnimationFrame(tick);
				if (!visible && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				}
			});

			resize();
			frame = requestAnimationFrame(tick);

			return () => {
				if (frame) cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				stopVisibility();
				renderer.dispose();
			};
		});
}
