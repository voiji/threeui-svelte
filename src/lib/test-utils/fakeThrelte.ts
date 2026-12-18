/**
 * What a scene test needs from a fake Threlte. FakeThrelteObject.svelte adds one entry here
 * for each `<T.*>` element that a scene renders, in render order.
 */
export type FakeThrelteEntry = {
	/** The props of the element. A read gives the current value, as in Threlte. */
	props: Record<string, unknown>;
	/** True if the element has an `oncreate` prop. */
	readonly hasOncreate: boolean;
	/** The object that `oncreate` received. */
	ref: { rotation: { y: number }; position: { y: number } };
};

export const created: FakeThrelteEntry[] = [];
