import { Color, LinearSRGBColorSpace } from 'three';

/**
 * Creates a color the way Three.js r128 did: the hex value is used as linear RGB,
 * with no sRGB conversion. Use it in scenes ported from r128, on a canvas whose
 * colorSpace is LinearSRGBColorSpace. It does not change the global
 * ColorManagement setting, so other scenes on the page are not affected.
 */
export function legacyColor(hex: number): Color {
	return new Color().setHex(hex, LinearSRGBColorSpace);
}
