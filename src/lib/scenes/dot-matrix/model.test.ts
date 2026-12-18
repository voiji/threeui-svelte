import { describe, expect, test } from 'vitest';
import { pointerToTarget } from './model.js';

const bounds = { left: 100, top: 50, width: 400, height: 200 };

describe('pointerToTarget', () => {
	test('gives 0 at the center', () => {
		expect(pointerToTarget(300, 150, bounds)).toEqual({ x: 0, y: -0 });
	});

	test('gives -1 and 1 at the left and right edges, and flips the y axis', () => {
		expect(pointerToTarget(100, 50, bounds)).toEqual({ x: -1, y: 1 });
		expect(pointerToTarget(500, 250, bounds)).toEqual({ x: 1, y: -1 });
	});

	test('reads a box with no size as 1 pixel, so it never divides by zero', () => {
		const empty = { left: 0, top: 0, width: 0, height: 0 };
		expect(pointerToTarget(1, 1, empty)).toEqual({ x: 1, y: -1 });
	});
});
