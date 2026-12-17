import { legacyColor } from '../legacyColor.js';

export const ORBITAL_RADIUS = 2.2;
const PARTICLE_COUNT = 15000;
const ORBIT_COUNT = 6;
const ORBIT_POINTS = 90;

export type OrbitModel = {
	points: Float32Array;
	rotationX: number;
	rotationY: number;
	/** Present on odd orbits: the position of the node on the orbit. */
	node?: { x: number; y: number };
};

export type OrbitalSphereModel = {
	positions: Float32Array;
	colors: Float32Array;
	orbits: OrbitModel[];
};

/**
 * Builds the orbital sphere data. The calls to `random` happen in the same order
 * as in the r128 renderer: radius, rotation X, rotation Y, and node angle on odd
 * orbits. The default reads `Math.random` at call time.
 */
export function createOrbitalSphereModel(random: () => number = Math.random): OrbitalSphereModel {
	const radius = ORBITAL_RADIUS;
	const positions = new Float32Array(PARTICLE_COUNT * 3);
	const colors = new Float32Array(PARTICLE_COUNT * 3);
	const colorBright = legacyColor(0xa78bfa);
	const colorDim = legacyColor(0x701a75);
	let validIndex = 0;

	for (let index = 0; index < PARTICLE_COUNT; index += 1) {
		const phi = Math.acos(-1 + (2 * index) / PARTICLE_COUNT);
		const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
		const x = radius * Math.cos(theta) * Math.sin(phi);
		const y = radius * Math.sin(theta) * Math.sin(phi);
		const z = radius * Math.cos(phi);
		const noise =
			Math.sin(x * 3.5) * Math.cos(y * 3.5) * Math.sin(z * 3.5) + Math.cos(x * 6) * 0.4;
		if (noise <= -0.1) continue;
		const distortion = 1 + noise * 0.1;
		positions[validIndex * 3] = x * distortion;
		positions[validIndex * 3 + 1] = y * distortion;
		positions[validIndex * 3 + 2] = z * distortion;
		const mixed = colorDim.clone().lerp(colorBright, noise > 0.5 ? 1 : 0.3);
		colors[validIndex * 3] = mixed.r;
		colors[validIndex * 3 + 1] = mixed.g;
		colors[validIndex * 3 + 2] = mixed.b;
		validIndex += 1;
	}

	const orbits: OrbitModel[] = [];
	for (let index = 0; index < ORBIT_COUNT; index += 1) {
		const orbitRadius = radius * (1.08 + random() * 0.2);
		const points = new Float32Array((ORBIT_POINTS + 1) * 3);
		for (let point = 0; point <= ORBIT_POINTS; point += 1) {
			const angle = (point / ORBIT_POINTS) * Math.PI * 2;
			points[point * 3] = Math.cos(angle) * orbitRadius;
			points[point * 3 + 1] = Math.sin(angle) * orbitRadius;
			points[point * 3 + 2] = Math.sin(angle * 4) * 0.1;
		}
		const rotationX = random() * Math.PI * 2;
		const rotationY = random() * Math.PI * 2;
		let node: OrbitModel['node'];
		if (index % 2 !== 0) {
			const angle = random() * Math.PI * 2;
			node = { x: Math.cos(angle) * orbitRadius, y: Math.sin(angle) * orbitRadius };
		}
		orbits.push({ points, rotationX, rotationY, node });
	}

	return {
		positions: positions.slice(0, validIndex * 3),
		colors: colors.slice(0, validIndex * 3),
		orbits
	};
}
