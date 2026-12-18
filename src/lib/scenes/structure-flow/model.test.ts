import { afterEach, describe, expect, test, vi } from 'vitest';
import {
	buildStructureFlowPositions,
	STRUCTURE_FLOW_COUNT,
	STRUCTURE_FLOW_RADIUS,
	structureFlowMask
} from './model.js';

afterEach(() => {
	vi.restoreAllMocks();
});

describe('buildStructureFlowPositions', () => {
	test('draws 3 random numbers for each point, and skips the second one', () => {
		// u, the unused v, then the value for phi: structureFlowRenderer.ts:18-21.
		const draws = [0.25, 0.99, 0.5, 0.75, 0.01, 0];
		const random = vi.spyOn(Math, 'random');
		draws.forEach((value) => random.mockReturnValueOnce(value));

		const positions = buildStructureFlowPositions(2, 25);

		expect(random).toHaveBeenCalledTimes(6);
		const point = (u: number, phiDraw: number) => {
			const theta = u * 2 * Math.PI;
			const phi = Math.acos(phiDraw * 0.8 + 0.2);
			return [
				25 * Math.sin(phi) * Math.cos(theta),
				25 * Math.cos(phi) - 20,
				25 * Math.sin(phi) * Math.sin(theta)
			];
		};
		const expected = [...point(0.25, 0.5), ...point(0.75, 0)];
		expect(positions).toHaveLength(6);
		expected.forEach((value, index) => expect(positions[index]).toBeCloseTo(value, 4));
	});

	test('puts every point of the default cloud on the upper dome', () => {
		const positions = buildStructureFlowPositions();
		expect(positions).toHaveLength(STRUCTURE_FLOW_COUNT * 3);
		for (let index = 0; index < positions.length; index += 3) {
			const x = positions[index];
			const y = positions[index + 1] + 20;
			const z = positions[index + 2];
			expect(Math.hypot(x, y, z)).toBeCloseTo(STRUCTURE_FLOW_RADIUS, 3);
			// phi stays in [0, acos(0.2)], so y is at least radius * 0.2.
			expect(y).toBeGreaterThanOrEqual(STRUCTURE_FLOW_RADIUS * 0.2 - 1e-3);
		}
	});
});

describe('structureFlowMask', () => {
	test('writes the React gradient for the defaults', () => {
		expect(structureFlowMask(0.2, 0.5)).toBe(
			'linear-gradient(to bottom, transparent 20%, black 50%, black 100%)'
		);
	});

	test('multiplies by 100 without rounding, as React did', () => {
		expect(structureFlowMask(0.45, 0.8)).toBe(
			`linear-gradient(to bottom, transparent ${0.45 * 100}%, black ${0.8 * 100}%, black 100%)`
		);
	});
});
