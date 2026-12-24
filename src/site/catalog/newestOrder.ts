import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';
import type { ReadyShader } from './data.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';

// react-reference:src/components/Sidebar.tsx:49-67. The sidebar and the browse page both use this order.
const NEWEST_RANK = new Map<string, number>(COMMUNITY_NEWEST_SHADER_IDS.map((id, index) => [id, index]));

/** The entries of the newest list first, in its order. The other entries keep their catalog order. */
export function orderNewestFirst(shaders: readonly ReadyShader[]): ReadyShader[] {
	return shaders
		.map((shader, index) => ({ shader, index }))
		.sort(
			(a, b) =>
				(NEWEST_RANK.get(a.shader.id) ?? Number.MAX_SAFE_INTEGER) -
					(NEWEST_RANK.get(b.shader.id) ?? Number.MAX_SAFE_INTEGER) || a.index - b.index
		)
		.map(({ shader }) => shader);
}

/** The visible entries, newest first: the order of the sidebar. */
export const COMMUNITY_SHADERS: readonly ReadyShader[] = orderNewestFirst(VISIBLE_READY_SHADERS);

/** The visible entries of the newest list, newest first: the start of the "Recent" browse order. */
export const RECENT_SHADERS: readonly ReadyShader[] = COMMUNITY_SHADERS.filter((shader) =>
	NEWEST_RANK.has(shader.id)
);
