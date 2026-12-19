import type { HTMLAttributes } from 'svelte/elements';

/** The one variant of the catalog entry (React `TempleNightScene.tsx` line 3). */
export type TempleNightVariant = 'temple-night';

/**
 * The props of `TempleNightScene` (React `TempleNightScene.tsx` line 4). React took `className`.
 * The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 * React accepted `variant` and did not use it. The port does the same.
 */
export type TempleNightSceneProps = HTMLAttributes<HTMLDivElement> & {
	variant?: TempleNightVariant;
};
