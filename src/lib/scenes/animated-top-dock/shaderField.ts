// The host side of AnimatedTopDock.tsx:122-183 (useShaderField), split from the frame loop.
// renderLoop (retro) and ThreeCanvas (glass) run the loop, the observers and the pause.
import type { FrameRenderer } from "../../attachments/renderLoop.js";
import { createRetroPixelField, type RetroPixelOptions } from "./retroPixelField.js";

/**
 * The retro field as a `renderLoop` renderer. React's tick (AnimatedTopDock.tsx:151-155)
 * sized the field before each frame, from the box of the last resize. So a new `pixelSize`
 * reached the drawing buffer on the next frame, not on the next resize. `renderLoop` sizes
 * the renderer only on a resize, so this wrapper repeats the last size before each render.
 */
export function createRetroFieldRenderer(
  canvas: HTMLCanvasElement,
  getOptions: () => RetroPixelOptions,
): FrameRenderer {
  const field = createRetroPixelField(canvas, getOptions);
  let width = 0;
  let height = 0;
  return {
    resize(cssWidth, cssHeight) {
      width = cssWidth;
      height = cssHeight;
      field.resize(width, height);
    },
    render(now) {
      field.resize(width, height);
      field.render(now);
    },
    dispose() {
      field.dispose();
    },
  };
}

/** The pointer of the glass field, from -1 to 1 on both axes, with y up. */
export type FieldPointer = { x: number; y: number };

/**
 * Writes the pointer position over `host` into `pointer`, as AnimatedTopDock.tsx:146-161 did.
 * React measured the host on each resize and kept that box, so a scroll without a resize
 * leaves the old box in place. This copy keeps that behavior.
 */
export function trackFieldPointer(host: HTMLElement, pointer: FieldPointer): () => void {
  let bounds = host.getBoundingClientRect();
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
    pointer.y = -((((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2) - 1);
  };
  const resizeObserver = new ResizeObserver(() => {
    bounds = host.getBoundingClientRect();
  });
  resizeObserver.observe(host);
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  return () => {
    resizeObserver.disconnect();
    host.removeEventListener("pointermove", onPointerMove);
  };
}
