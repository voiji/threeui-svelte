import { ShaderChunk, type Material } from 'three';

// The r187 distance falloff of a point or spot light, in the `lights_pars_begin` chunk.
const R187_FALLOFF = /float getDistanceAttenuation\([\s\S]*?return distanceFalloff;\s*\}/;

// The r128 falloff without PHYSICALLY_CORRECT_LIGHTS: `punctualLightIntensityToIrradianceFactor`
// in the r128 `bsdfs` chunk. It falls in a straight line from 1 at the light to 0 at `distance`.
const R128_FALLOFF = `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
		return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
	}
	return 1.0;
}`;

/** The r187 `lights_pars_begin` chunk with the r128 point and spot light falloff. */
export function r128LightsParsBegin(): string {
	const chunk = ShaderChunk.lights_pars_begin.replace(R187_FALLOFF, R128_FALLOFF);
	if (chunk === ShaderChunk.lights_pars_begin) {
		throw new Error('r128PointLightFalloff: the lights_pars_begin chunk has no getDistanceAttenuation to replace');
	}
	return chunk;
}

/**
 * Gives a lit material the point light falloff of r128. Three.js r155 dropped the legacy
 * light mode, and no `decay` and `distance` pair gives the r128 straight-line falloff.
 * Use it with the r128 `decay`, which was 1 by default.
 */
export function applyR128PointLightFalloff(material: Material): void {
	material.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace('#include <lights_pars_begin>', r128LightsParsBegin());
	};
	// Three.js shares one program between materials with the same key. A patched material
	// must not share a program with a material that has the r187 falloff.
	material.customProgramCacheKey = () => 'r128-point-light-falloff';
}
