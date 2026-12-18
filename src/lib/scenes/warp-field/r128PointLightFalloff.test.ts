import { MeshLambertMaterial, ShaderChunk, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { describe, expect, test } from 'vitest';
import { applyR128PointLightFalloff, r128LightsParsBegin } from './r128PointLightFalloff.js';

const R128_LINE = 'return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );';

describe('r128PointLightFalloff', () => {
	test('replaces the r187 falloff and keeps the rest of the chunk', () => {
		const chunk = r128LightsParsBegin();
		expect(ShaderChunk.lights_pars_begin).toContain('distanceFalloff');
		expect(chunk).not.toContain('distanceFalloff');
		expect(chunk).toContain(R128_LINE);
		// Everything after the function, the light structs and their getters, stays.
		expect(chunk).toContain('getPointLightInfo');
		expect(chunk).toContain('getSpotLightInfo');
	});

	test('patches the fragment shader of the material and gives it its own program key', () => {
		const material = new MeshLambertMaterial();
		applyR128PointLightFalloff(material);
		const shader = {
			vertexShader: 'void main() {}',
			fragmentShader: '#include <lights_pars_begin>\nvoid main() {}'
		} as WebGLProgramParametersWithUniforms;
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(shader.fragmentShader).toContain(R128_LINE);
		expect(shader.fragmentShader).not.toContain('#include <lights_pars_begin>');
		expect(shader.vertexShader).toBe('void main() {}');
		expect(material.customProgramCacheKey()).toBe('r128-point-light-falloff');
	});
});
