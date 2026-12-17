import type { Component } from 'svelte';
import {
	CircleButtons,
	EditorialIntroSection,
	LumenCta,
	NewsletterFooterSection,
	RectangleButtons,
	TextAnimationCollection
} from '#lib';
import DarkGlassButton from '#lib/dom/section-elements/DarkGlassButton.svelte';
import ArticleHeadings from '#lib/dom/article-headings/ArticleHeadings.svelte';
import SelectedPageButton from '#lib/dom/rectangle-buttons/SelectedPageButton.svelte';

/**
 * Every DOM and CSS component of stage 3d, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DOM_DEV_EFFECTS: Record<string, Component<any>> = {
	'circle-buttons': CircleButtons,
	'lumen-cta': LumenCta,
	'editorial-intro': EditorialIntroSection,
	'newsletter-footer': NewsletterFooterSection,
	'dark-glass-button': DarkGlassButton,
	'article-headings': TextAnimationCollection,
	'internal-article-headings': ArticleHeadings,
	'rectangle-buttons': RectangleButtons,
	'selected-page-button': SelectedPageButton,
};
