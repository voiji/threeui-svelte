import type { Component } from 'svelte';
import {
	CircleButtons,
	LumenCta
} from '#lib';

/**
 * Every DOM and CSS component of stage 3d, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DOM_DEV_EFFECTS: Record<string, Component<any>> = {
	'circle-buttons': CircleButtons,
	'lumen-cta': LumenCta,
};
