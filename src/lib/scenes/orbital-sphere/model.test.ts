import { describe, expect, test } from 'vitest';
import { createOrbitalSphereModel, ORBITAL_RADIUS } from './model.js';

function sequence() {
	let calls = 0;
	const random = () => {
		calls += 1;
		return calls / 100;
	};
	return { random, count: () => calls };
}

describe('createOrbitalSphereModel', () => {
	test('calls random 21 times, in the order of the r128 renderer', () => {
		const { random, count } = sequence();

		const model = createOrbitalSphereModel(random);

		expect(count()).toBe(21);
		expect(model.orbits).toHaveLength(6);
		// Orbit 0 uses values 1 to 3: radius, rotation X, rotation Y. It has no node.
		expect(model.orbits[0].rotationX).toBeCloseTo(0.02 * Math.PI * 2, 10);
		expect(model.orbits[0].rotationY).toBeCloseTo(0.03 * Math.PI * 2, 10);
		expect(model.orbits[0].node).toBeUndefined();
		// Orbit 1 uses values 4 to 7: radius, rotation X, rotation Y, node angle.
		const orbitRadius = ORBITAL_RADIUS * (1.08 + 0.04 * 0.2);
		expect(model.orbits[1].node?.x).toBeCloseTo(Math.cos(0.07 * Math.PI * 2) * orbitRadius, 5);
		expect(model.orbits[1].node?.y).toBeCloseTo(Math.sin(0.07 * Math.PI * 2) * orbitRadius, 5);
	});

	test('builds the same particle sphere for any random source', () => {
		const first = createOrbitalSphereModel(() => 0.1);
		const second = createOrbitalSphereModel(() => 0.9);

		expect(first.positions.length).toBeGreaterThan(0);
		expect(first.positions.length % 3).toBe(0);
		expect(first.colors.length).toBe(first.positions.length);
		expect(first.positions).toEqual(second.positions);
		expect(first.colors).toEqual(second.colors);
	});

	test('uses legacy color values for the particles', () => {
		const { colors } = createOrbitalSphereModel(() => 0.5);
		let max = 0;
		for (const value of colors) max = Math.max(max, value);

		// The brightest channel is the blue of 0xa78bfa, read as linear.
		expect(max).toBeCloseTo(0xfa / 255, 5);
	});
});
