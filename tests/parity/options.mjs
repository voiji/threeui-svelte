/** The wait limit of a pair without its own `timeout`, in milliseconds. */
export const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Reads the optional wait fields of a pair, and checks them.
 * `timeout` limits every wait, click and screenshot of the pair, in milliseconds.
 * `waitFor` is a selector part that the tool joins to the root selector of each side, with no
 * space, before it steps frames. See `readySelector`. The frame clock holds requestAnimationFrame
 * until the step, so the state must not need a frame to appear.
 * @param {{ name: string, timeout?: unknown, waitFor?: unknown }} pair
 * @returns {{ timeout: number, waitFor: string | null }}
 */
export function pairOptions(pair) {
	const { timeout = DEFAULT_TIMEOUT_MS, waitFor = null } = pair;
	// Playwright reads a timeout of 0 as no limit. Then a pair that never shows its root stops the run.
	if (typeof timeout !== 'number' || !Number.isFinite(timeout) || timeout <= 0) {
		throw new Error(`${pair.name}: "timeout" must be a positive number of milliseconds`);
	}
	if (waitFor !== null && (typeof waitFor !== 'string' || waitFor === '')) {
		throw new Error(`${pair.name}: "waitFor" must be a non-empty selector string`);
	}
	return { timeout, waitFor };
}

/**
 * Joins the `waitFor` part of a pair to a root selector, as one compound selector.
 * The bookshelf sets data-state on its root, so `[data-state="ready"]` must match the root itself.
 * A part that starts with a space matches an element inside the root.
 * @param {string} rootSelector the root on one side, for example `.shader-preview .bookshelf`
 * @param {string} waitFor
 * @returns {string}
 */
export function readySelector(rootSelector, waitFor) {
	return `${rootSelector}${waitFor}`;
}
