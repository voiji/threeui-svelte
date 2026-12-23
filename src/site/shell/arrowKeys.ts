/**
 * The index that a key moves to in a tab list or a menu. An arrow at the end goes to the other end.
 * Another key gives undefined.
 */
export function arrowKeyTarget(
	key: string,
	index: number,
	count: number,
	axis: 'horizontal' | 'vertical'
): number | undefined {
	const [previous, next] = axis === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
	if (key === previous) return (index - 1 + count) % count;
	if (key === next) return (index + 1) % count;
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;
	return undefined;
}
