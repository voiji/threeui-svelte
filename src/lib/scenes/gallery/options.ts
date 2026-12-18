import type { HTMLAttributes } from 'svelte/elements';

// Gallery.tsx:13-22 and :24-31
export type GalleryOptions = {
	speed: number;
	scale: number;
	opacity: number;
	hue: number;
	saturation: number;
	brightness: number;
};

export const GALLERY_DEFAULTS: GalleryOptions = {
	speed: 1,
	scale: 1,
	opacity: 1,
	hue: 0,
	saturation: 1,
	brightness: 1
};

export type GalleryProps = Partial<GalleryOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof GalleryOptions>;
