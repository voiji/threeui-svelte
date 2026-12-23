import { describe, expect, it } from 'vitest';
import { arrowKeyTarget } from './arrowKeys.js';

describe('arrowKeyTarget', () => {
	it('moves along the axis and goes around at each end', () => {
		expect(arrowKeyTarget('ArrowRight', 0, 3, 'horizontal')).toBe(1);
		expect(arrowKeyTarget('ArrowRight', 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget('ArrowLeft', 0, 3, 'horizontal')).toBe(2);
		expect(arrowKeyTarget('ArrowDown', 1, 2, 'vertical')).toBe(0);
		expect(arrowKeyTarget('ArrowUp', 1, 2, 'vertical')).toBe(0);
	});

	it('moves to the first and the last item', () => {
		expect(arrowKeyTarget('Home', 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget('End', 0, 3, 'vertical')).toBe(2);
	});

	it('leaves the other axis and the other keys to the browser', () => {
		expect(arrowKeyTarget('ArrowDown', 0, 3, 'horizontal')).toBeUndefined();
		expect(arrowKeyTarget('ArrowRight', 0, 3, 'vertical')).toBeUndefined();
		expect(arrowKeyTarget('Tab', 0, 3, 'horizontal')).toBeUndefined();
	});
});
