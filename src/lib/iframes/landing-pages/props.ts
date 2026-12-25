import type { HTMLAttributes } from 'svelte/elements';

/**
 * Props that every landing page takes. From `LandingPageProps` in LandingPages.tsx:6.
 * `className` and `style` become attributes of the root `<div>`.
 */
export type LandingPageProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
	/**
	 * Inline HTML of the page. If it is not empty, the frame shows it in place of `sourceUrl`.
	 * The frame allows scripts and the same origin, so this HTML runs with all the rights of
	 * your page. Pass only HTML that you trust.
	 */
	srcDoc?: string;
	/**
	 * Run the page without the rights of your origin. Chrome then gives it its own process, so its
	 * start does not block your page. The typography props do nothing while it is set, and the
	 * server must send `Access-Control-Allow-Origin: *` for the fonts of the page. The page cannot
	 * use its image files in WebGL, so the cloth cards of Kage do not work. A change of this prop
	 * loads the page again. The default is `false`.
	 */
	isolated?: boolean;
};
