import { createAttachmentKey } from 'svelte/attachments';
import { describe, expect, test } from 'vitest';
import { splitProps } from './splitProps.js';

const DEFAULTS = { speed: 1, opacity: 1 };

describe('splitProps', () => {
	test('puts keys of the defaults in options and other keys in attrs', () => {
		const result = splitProps({ speed: 2, id: 'bg', 'aria-label': 'Rain' }, DEFAULTS);

		expect(result.options).toEqual({ speed: 2 });
		expect(result.attrs).toEqual({ id: 'bg', 'aria-label': 'Rain' });
	});

	test('keeps attachment keys in attrs', () => {
		const key = createAttachmentKey();
		const attachment = () => {};

		const result = splitProps({ speed: 2, [key]: attachment }, DEFAULTS);

		expect((result.attrs as Record<symbol, unknown>)[key]).toBe(attachment);
	});

	test('leaves out options with the value undefined', () => {
		const result = splitProps({ speed: undefined, opacity: 0.5 }, DEFAULTS);

		expect(result.options).toEqual({ opacity: 0.5 });
		expect(Object.hasOwn(result.options, 'speed')).toBe(false);
	});

	test('does not treat inherited keys of the defaults as options', () => {
		const defaults = Object.assign(Object.create({ inherited: 1 }), DEFAULTS);

		const result = splitProps({ inherited: 2 }, defaults);

		expect(result.attrs).toEqual({ inherited: 2 });
	});
});
