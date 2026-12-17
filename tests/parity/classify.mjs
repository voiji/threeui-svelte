/**
 * Turns the share of different pixels into a parity result.
 * @param {number} mismatchRatio share of pixels that differ, from 0 to 1
 * @param {{ tolerance: number }} pair
 * @returns {'match' | 'review' | 'fail'}
 */
export function classify(mismatchRatio, pair) {
	if (mismatchRatio <= pair.tolerance) return 'match';
	if (mismatchRatio <= pair.tolerance * 3) return 'review';
	return 'fail';
}
