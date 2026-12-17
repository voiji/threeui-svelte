export type OrbitalSphereOptions = {
	speed: number;
	particleSize: number;
	particleOpacity: number;
	orbitOpacity: number;
	scale: number;
	haloOpacity: number;
	hue: number;
};

export const ORBITAL_SPHERE_DEFAULTS: OrbitalSphereOptions = {
	speed: 1,
	particleSize: 0.015,
	particleOpacity: 0.8,
	orbitOpacity: 0.25,
	scale: 1,
	haloOpacity: 0.2,
	hue: 0
};
