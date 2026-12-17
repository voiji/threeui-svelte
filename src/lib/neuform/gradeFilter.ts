function clamp(value: number, minimum: number, maximum: number) {
	return Math.min(maximum, Math.max(minimum, value));
}

/**
 * The color grade that all three Neuform hosts put on the iframe.
 * The ranges and the neutral case are the same as in the React hosts.
 */
export function gradeFilter(hue: number, saturation: number, brightness: number): string | undefined {
	const safeHue = clamp(hue, -180, 180);
	const safeSaturation = clamp(saturation, 0, 2);
	const safeBrightness = clamp(brightness, 0.35, 1.65);
	if (safeHue === 0 && safeSaturation === 1 && safeBrightness === 1) return undefined;
	return `hue-rotate(${safeHue}deg) saturate(${safeSaturation}) brightness(${safeBrightness})`;
}
