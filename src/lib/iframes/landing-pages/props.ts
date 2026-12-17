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
};
