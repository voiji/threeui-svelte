import { describe, expect, test } from 'vitest';
import { CustomBlending, LineBasicMaterial, OneFactor, ShaderMaterial, SrcAlphaFactor } from 'three';
import { R128_ADDITIVE_BLENDING } from './r128Blending.js';

describe('R128_ADDITIVE_BLENDING', () => {
	test('holds the blend factors of r128 additive blending: SRC_ALPHA, ONE for color and alpha', () => {
		expect(R128_ADDITIVE_BLENDING).toEqual({
			blending: CustomBlending,
			blendSrc: SrcAlphaFactor,
			blendDst: OneFactor,
			blendSrcAlpha: SrcAlphaFactor,
			blendDstAlpha: OneFactor
		});
	});

	test('sets the factors on a material through its constructor', () => {
		const material = new LineBasicMaterial({ transparent: true, ...R128_ADDITIVE_BLENDING });

		expect(material.blending).toBe(CustomBlending);
		expect(material.blendSrc).toBe(SrcAlphaFactor);
		expect(material.blendDst).toBe(OneFactor);
		expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
		expect(material.blendDstAlpha).toBe(OneFactor);
	});

	test('sets the factors on an existing material with Object.assign', () => {
		const material = Object.assign(new ShaderMaterial(), R128_ADDITIVE_BLENDING);

		expect(material.blending).toBe(CustomBlending);
		expect(material.blendSrcAlpha).toBe(SrcAlphaFactor);
		expect(material.blendDstAlpha).toBe(OneFactor);
	});

	test('cannot be changed by a scene', () => {
		expect(Object.isFrozen(R128_ADDITIVE_BLENDING)).toBe(true);
	});
});
