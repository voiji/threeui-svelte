import type { GalleryOptions } from './options.js';

// Gallery.tsx:33-35
export function clamp(value: number, minimum: number, maximum: number) {
	return Math.min(maximum, Math.max(minimum, value));
}

// Gallery.tsx:68. The arguments of the panel CylinderGeometry: an open cylinder of radius 5
// and height 1.8, 64 radial segments, that covers 0.4 pi of the circle.
export const GALLERY_CYLINDER_ARGS = [5, 5, 1.8, 64, 1, true, 0, Math.PI * 0.4] as const;

// Gallery.tsx:91-104. Panel i sits at y = (i - 8) * 2.4 and turns by i / 16 * 4 pi.
export const GALLERY_PANELS = Array.from({ length: 16 }, (_, index) => ({
	positionY: (index - 8) * 2.4,
	rotationY: (index / 16) * Math.PI * 4
}));

// Gallery.tsx:107-109. `time` and `previousTime` are in milliseconds. A previousTime of 0
// means that no frame came before, so nothing is added.
export function advanceElapsed(
	elapsed: number,
	previousTime: number,
	time: number,
	speed: number
): number {
	const safeSpeed = clamp(speed, 0, 3);
	if (!previousTime) return elapsed;
	return elapsed + Math.min((time - previousTime) / 1000, 0.05) * safeSpeed;
}

// Gallery.tsx:111-112
export function galleryPose(elapsed: number) {
	return { rotationY: elapsed * 0.18, positionY: Math.sin(elapsed) * 1.5 };
}

// Gallery.tsx:197-200. React put these on the canvas element.
export function galleryCanvasStyle(options: GalleryOptions): string {
	const opacity = clamp(options.opacity, 0.05, 1);
	const hue = clamp(options.hue, -180, 180);
	const saturation = clamp(options.saturation, 0, 2);
	const brightness = clamp(options.brightness, 0.35, 1.65);
	return `opacity: ${opacity}; filter: hue-rotate(${hue}deg) saturate(${saturation}) brightness(${brightness});`;
}
