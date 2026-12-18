import { describe, expect, test } from 'vitest';
import {
	GALLERY_CYLINDER_ARGS,
	GALLERY_PANELS,
	advanceElapsed,
	clamp,
	galleryCanvasStyle,
	galleryPose
} from './model.js';
import { GALLERY_DEFAULTS } from './options.js';

describe('clamp', () => {
	test('keeps a value inside the range', () => {
		expect(clamp(5, 0, 3)).toBe(3);
		expect(clamp(-1, 0, 3)).toBe(0);
		expect(clamp(1.5, 0, 3)).toBe(1.5);
	});
});

describe('GALLERY_PANELS', () => {
	// Gallery.tsx:99-104
	test('has 16 panels, spaced 2.4 units apart from y = -19.2', () => {
		expect(GALLERY_PANELS).toHaveLength(16);
		expect(GALLERY_PANELS[0].positionY).toBeCloseTo(-19.2, 10);
		expect(GALLERY_PANELS[8].positionY).toBeCloseTo(0, 10);
		expect(GALLERY_PANELS[15].positionY).toBeCloseTo(16.8, 10);
	});

	test('turns each panel by 4 pi / 16 more than the one before', () => {
		expect(GALLERY_PANELS[0].rotationY).toBe(0);
		expect(GALLERY_PANELS[4].rotationY).toBeCloseTo(Math.PI, 10);
		expect(GALLERY_PANELS[15].rotationY).toBeCloseTo((15 / 16) * Math.PI * 4, 10);
	});

	// Gallery.tsx:68
	test('uses an open cylinder of radius 5 that covers 0.4 pi', () => {
		expect(GALLERY_CYLINDER_ARGS).toEqual([5, 5, 1.8, 64, 1, true, 0, Math.PI * 0.4]);
	});
});

describe('advanceElapsed', () => {
	// Gallery.tsx:106-115
	test('adds nothing on the first frame, when there is no previous time', () => {
		expect(advanceElapsed(0.5, 0, 1000, 1)).toBe(0.5);
	});

	test('adds the time since the previous frame, in seconds, times the speed', () => {
		expect(advanceElapsed(0, 1000, 1016, 1)).toBeCloseTo(0.016, 10);
		expect(advanceElapsed(1, 1000, 1020, 2)).toBeCloseTo(1.04, 10);
	});

	test('counts at most 0.05 seconds for one frame', () => {
		expect(advanceElapsed(0, 1000, 1500, 1)).toBeCloseTo(0.05, 10);
	});

	test('clamps the speed to 0 through 3', () => {
		expect(advanceElapsed(0, 1000, 1016, 10)).toBeCloseTo(0.048, 10);
		expect(advanceElapsed(0, 1000, 1016, -1)).toBe(0);
	});
});

describe('galleryPose', () => {
	// Gallery.tsx:111-112
	test('is at rest at elapsed 0', () => {
		expect(galleryPose(0)).toEqual({ rotationY: 0, positionY: 0 });
	});

	test('turns by 0.18 per second and drifts by sin(elapsed) * 1.5', () => {
		const pose = galleryPose(Math.PI / 2);
		expect(pose.rotationY).toBeCloseTo((Math.PI / 2) * 0.18, 10);
		expect(pose.positionY).toBeCloseTo(1.5, 10);
	});
});

describe('galleryCanvasStyle', () => {
	// Gallery.tsx:197-200
	test('writes the clamped opacity and the three filter functions', () => {
		expect(galleryCanvasStyle(GALLERY_DEFAULTS)).toBe(
			'opacity: 1; filter: hue-rotate(0deg) saturate(1) brightness(1);'
		);
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 0.5, hue: 90, saturation: 1.2, brightness: 0.8 })
		).toBe('opacity: 0.5; filter: hue-rotate(90deg) saturate(1.2) brightness(0.8);');
	});

	test('clamps every value to the range of its catalog control', () => {
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 9, hue: 999, saturation: -1, brightness: 9 })
		).toBe('opacity: 1; filter: hue-rotate(180deg) saturate(0) brightness(1.65);');
		expect(
			galleryCanvasStyle({ ...GALLERY_DEFAULTS, opacity: 0, hue: -999, saturation: 9, brightness: 0 })
		).toBe('opacity: 0.05; filter: hue-rotate(-180deg) saturate(2) brightness(0.35);');
	});
});
