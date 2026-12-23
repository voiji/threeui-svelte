import { describe, expect, it } from 'vitest';
import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';
import { COMMUNITY_SHADERS, orderNewestFirst, RECENT_SHADERS } from './newestOrder.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';

describe('newest order', () => {
	it('puts the 12 newest entries first, in the order of communityOrder.ts', () => {
		expect(RECENT_SHADERS.map((shader) => shader.id)).toEqual([...COMMUNITY_NEWEST_SHADER_IDS]);
		expect(COMMUNITY_SHADERS.slice(0, 12)).toEqual(RECENT_SHADERS);
	});

	it('keeps every visible entry once, and the catalog order after the newest', () => {
		expect(COMMUNITY_SHADERS).toHaveLength(43);
		expect(new Set(COMMUNITY_SHADERS)).toEqual(new Set(VISIBLE_READY_SHADERS));
		const rest = VISIBLE_READY_SHADERS.filter((shader) => !RECENT_SHADERS.includes(shader));
		expect(COMMUNITY_SHADERS.slice(12)).toEqual(rest);
	});

	it('orders any list without changing it', () => {
		const input = [...VISIBLE_READY_SHADERS].reverse();
		const copy = [...input];
		expect(orderNewestFirst(input)[0].id).toBe('meng-to-sketchbook-landing-page');
		expect(input).toEqual(copy);
	});
});
