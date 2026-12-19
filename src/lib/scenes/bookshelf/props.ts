import type { HTMLAttributes } from 'svelte/elements';

/**
 * The props of `BookshelfScene` (React `BookshelfScene.tsx` lines 4-6). React took only
 * `className`. The port takes `class`, and every other HTML attribute goes to the root `<div>`.
 */
export type BookshelfSceneProps = HTMLAttributes<HTMLDivElement>;
