import { describe, expect, it } from 'vitest';
import { arrowKeyTarget } from './arrowKeys.js';

const press = (key: string) => new KeyboardEvent('keydown', { key });

describe('arrowKeyTarget', () => {
	it('moves along the axis and goes around at each end', () => {
		expect(arrowKeyTarget(press('ArrowRight'), 0, 3, 'horizontal')).toBe(1);
		expect(arrowKeyTarget(press('ArrowRight'), 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget(press('ArrowLeft'), 0, 3, 'horizontal')).toBe(2);
		expect(arrowKeyTarget(press('ArrowDown'), 1, 2, 'vertical')).toBe(0);
		expect(arrowKeyTarget(press('ArrowUp'), 1, 2, 'vertical')).toBe(0);
	});

	it('moves to the first and the last item', () => {
		expect(arrowKeyTarget(press('Home'), 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget(press('End'), 0, 3, 'vertical')).toBe(2);
	});

	it('leaves the other axis and the other keys to the browser', () => {
		expect(arrowKeyTarget(press('ArrowDown'), 0, 3, 'horizontal')).toBeUndefined();
		expect(arrowKeyTarget(press('ArrowRight'), 0, 3, 'vertical')).toBeUndefined();
		expect(arrowKeyTarget(press('Tab'), 0, 3, 'horizontal')).toBeUndefined();
	});
});
