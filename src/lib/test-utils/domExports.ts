/** The 6 public DOM and CSS components of plan 3d, in task order. */
export const DOM_EXPORTS = [
	// Task 2
	'CircleButtons',
	// Task 3
	'LumenCta',
	// Task 4
	'EditorialIntroSection',
	'NewsletterFooterSection',
	// Task 5
	'TextAnimationCollection',
	// Task 6
	'RectangleButtons'
] as const;

export type DomExport = (typeof DOM_EXPORTS)[number];
