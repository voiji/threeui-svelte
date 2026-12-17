/**
 * Splits component props into renderer options and HTML attributes.
 * A string key that is an own property of `defaults` is a renderer option.
 * Every other key, symbol keys from `{@attach}` included, is an HTML attribute.
 * An option with the value `undefined` is left out, so the default applies.
 */
export function splitProps<D extends object, R extends object>(
	rest: R,
	defaults: D
): { options: Partial<D>; attrs: Omit<R, keyof D> } {
	const source = rest as Record<PropertyKey, unknown>;
	const options: Record<string, unknown> = {};
	const attrs: Record<PropertyKey, unknown> = {};

	for (const key of Reflect.ownKeys(source)) {
		const value = source[key];
		if (typeof key === 'string' && Object.hasOwn(defaults, key)) {
			if (value !== undefined) options[key] = value;
		} else {
			attrs[key] = value;
		}
	}

	return { options: options as Partial<D>, attrs: attrs as Omit<R, keyof D> };
}
