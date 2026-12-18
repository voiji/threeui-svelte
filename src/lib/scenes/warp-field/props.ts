import type { HTMLAttributes } from 'svelte/elements';
import type { WarpFieldOptions } from './warpFieldRenderer.js';

/**
 * The props of `WarpFieldBackground` (React `WarpFieldBackground.tsx` line 4). React took
 * `className`. The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 */
export type WarpFieldBackgroundProps = Partial<WarpFieldOptions> &
	Omit<HTMLAttributes<HTMLDivElement>, keyof WarpFieldOptions>;
