/**
 * The index that a key moves to in a tab list or a menu. An arrow at the end goes to the other end.
 * Another key gives undefined, and so does a key with a modifier: Alt+Left is Back in a browser.
 */
export function arrowKeyTarget(
	event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
	index: number,
	count: number,
	axis: 'horizontal' | 'vertical'
): number | undefined {
	const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
	if (altKey || ctrlKey || metaKey || shiftKey) return undefined;
	const [previous, next] = axis === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
	if (key === previous) return (index - 1 + count) % count;
	if (key === next) return (index + 1) % count;
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;
	return undefined;
}
