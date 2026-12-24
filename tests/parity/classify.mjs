/**
 * Turns the share of different pixels into a parity result.
 * A pair with a `knownDifference` has a difference that the owner accepted. `knownMaximum` is the
 * largest ratio that counts as this difference. Above it, something else changed too.
 * @param {number} mismatchRatio share of pixels that differ, from 0 to 1
 * @param {{ tolerance: number, knownDifference?: string, knownMaximum?: number }} pair
 * @returns {'match' | 'review' | 'known' | 'fail'}
 */
export function classify(mismatchRatio, pair) {
	if (mismatchRatio <= pair.tolerance) return 'match';
	if (mismatchRatio <= pair.tolerance * 3) return 'review';
	if (pair.knownDifference && mismatchRatio <= pair.knownMaximum) return 'known';
	return 'fail';
}

/**
 * Checks the random-call counts of a seeded pair. If the counts differ, the two sides used
 * different random values, and the image proves nothing. Three.js and Threlte call Math.random
 * for each object id, so a Three.js pair can differ in count while its values still line up.
 * Such a pair sets `randomGuard: false`. Then a count difference goes into the note only.
 * @param {{ random: number | 'seeded', randomGuard?: boolean }} pair
 * @param {{ reference: number, port: number }} randomCalls
 * @returns {{ note: string, fail: boolean }}
 */
export function seedGuard(pair, randomCalls) {
	if (pair.random !== 'seeded' || randomCalls.reference === randomCalls.port) {
		return { note: '', fail: false };
	}
	if (pair.randomGuard === false) {
		return {
			note: `random calls differ (${randomCalls.reference} / ${randomCalls.port}), guard off for this pair`,
			fail: false
		};
	}
	return { note: 'random calls differ: result not valid', fail: true };
}
