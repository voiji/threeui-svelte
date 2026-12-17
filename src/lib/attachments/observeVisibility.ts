export type VisibilityOptions = { rootMargin?: string };

/**
 * Reports whether `element` is visible: it intersects the viewport, extended by
 * `rootMargin`, and the document is not hidden. The first value is `true`, as in
 * the React wrappers. `onChange` runs only when the value changes.
 */
export function observeVisibility(
	element: Element,
	onChange: (visible: boolean) => void,
	{ rootMargin = '0px' }: VisibilityOptions = {}
): () => void {
	let intersecting = true;
	let visible = true;

	const update = () => {
		const next = intersecting && document.visibilityState !== 'hidden';
		if (next === visible) return;
		visible = next;
		onChange(visible);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			// A batch lists entries in time order, so the last one is the current state.
			intersecting = entries.at(-1)?.isIntersecting ?? true;
			update();
		},
		{ rootMargin }
	);
	observer.observe(element);
	document.addEventListener('visibilitychange', update);

	return () => {
		observer.disconnect();
		document.removeEventListener('visibilitychange', update);
	};
}
