/**
 * Converts the intensity of a light from a Three.js r128 or r149 scene to r187 units.
 *
 * Before r155, the renderer ran in the legacy light mode unless `physicallyCorrectLights` was true.
 * In that mode it multiplied each light by PI:
 * - r149 `src/renderers/webgl/WebGLLights.js:227`: `scaleFactor = physicallyCorrectLights !== true ? Math.PI : 1`,
 *   used for ambient, directional, spot, point and hemisphere lights.
 * - r128 shaders: `irradiance *= PI` under `#ifndef PHYSICALLY_CORRECT_LIGHTS`, in `lights_pars_begin`
 *   (ambient light), `lights_phong_pars_fragment` and `lights_physical_pars_fragment` (punctual lights).
 * r155 removed the legacy mode. The three.js forum post "Updates to lighting in three.js r155"
 * (discourse.threejs.org/t/53733) says that ambient, hemisphere and directional intensities
 * "can be restored by multiplying `PI` with the existing light intensity values".
 *
 * This is exact for ambient, hemisphere and directional lights. A point or spot light keeps a
 * difference, because its distance falloff changed. The same post says: "Restoring their decay
 * to the previous behavior isn't possible because of different computations in the shader."
 */
export function legacyLightIntensity(intensity: number): number {
	return intensity * Math.PI;
}
