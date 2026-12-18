import { CustomBlending, OneFactor, SrcAlphaFactor } from 'three';

/**
 * The additive blending of Three.js r128, for r187 materials.
 *
 * r128 drew AdditiveBlending with blendFunc(SRC_ALPHA, ONE), for color and alpha.
 * r187 uses blendFuncSeparate(SRC_ALPHA, ONE, ONE, ONE), so the alpha channel adds the full alpha.
 * On a canvas with a CSS filter, Chrome shows the r128 pixels grey and the r187 pixels in color.
 * The owner chose the grey of the React version (stage 2 spike results).
 *
 * Spread it on a declarative material: `<T.LineBasicMaterial {...R128_ADDITIVE_BLENDING} />`.
 * In an imperative module, pass it to the constructor or use `Object.assign(material, R128_ADDITIVE_BLENDING)`.
 */
export const R128_ADDITIVE_BLENDING = Object.freeze({
	blending: CustomBlending,
	blendSrc: SrcAlphaFactor,
	blendDst: OneFactor,
	blendSrcAlpha: SrcAlphaFactor,
	blendDstAlpha: OneFactor
} as const);
