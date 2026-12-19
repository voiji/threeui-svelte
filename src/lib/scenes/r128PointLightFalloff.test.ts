import {
	MeshLambertMaterial,
	MeshStandardMaterial,
	ShaderChunk,
	type WebGLProgramParametersWithUniforms,
	type WebGLRenderer
} from 'three';
import { describe, expect, test } from 'vitest';
import { applyR128PointLightFalloff, r128LightsParsBegin } from './r128PointLightFalloff.js';

const R128_LINE = 'return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );';

function shaderOf(vertexShader = 'void main() {}') {
	return {
		uniforms: {},
		vertexShader,
		fragmentShader: '#include <lights_pars_begin>\nvoid main() {}'
	} as unknown as WebGLProgramParametersWithUniforms;
}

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
		const shader = shaderOf();
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(shader.fragmentShader).toContain(R128_LINE);
		expect(shader.fragmentShader).not.toContain('#include <lights_pars_begin>');
		expect(shader.vertexShader).toBe('void main() {}');
		expect(material.customProgramCacheKey()).toBe('r128-point-light-falloff');
	});

	test('returns the material that it patched', () => {
		const material = new MeshStandardMaterial();
		expect(applyR128PointLightFalloff(material)).toBe(material);
	});

	test('runs a hook that the material already has, before the patch', () => {
		// The temple night maple leaves move in the wind through their own vertex hook.
		const material = new MeshStandardMaterial();
		const calls: string[] = [];
		material.onBeforeCompile = (shader) => {
			calls.push('leaf');
			shader.uniforms.uT = { value: 0 };
			shader.vertexShader = 'uniform float uT;\n' + shader.vertexShader;
		};
		applyR128PointLightFalloff(material);
		const shader = shaderOf();
		material.onBeforeCompile(shader, {} as WebGLRenderer);
		expect(calls).toEqual(['leaf']);
		expect(shader.uniforms.uT).toEqual({ value: 0 });
		expect(shader.vertexShader).toBe('uniform float uT;\nvoid main() {}');
		expect(shader.fragmentShader).toContain(R128_LINE);
	});

	test('keeps a material with its own hook apart from one without a hook', () => {
		// Three.js shares a program between materials with the same key. The leaves must not
		// share a program with a plain patched material, or one of the two loses its patch.
		const plain = applyR128PointLightFalloff(new MeshStandardMaterial());
		const hooked = new MeshStandardMaterial();
		const hook = (shader: WebGLProgramParametersWithUniforms) => {
			shader.vertexShader = 'uniform float uT;\n' + shader.vertexShader;
		};
		hooked.onBeforeCompile = hook;
		const hookKey = hooked.customProgramCacheKey();
		applyR128PointLightFalloff(hooked);
		expect(hooked.customProgramCacheKey()).toBe(`r128-point-light-falloff:${hookKey}`);
		expect(hooked.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
	});
});
