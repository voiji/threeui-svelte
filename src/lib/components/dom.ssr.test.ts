import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { DOM_EXPORTS, type DomExport } from '../test-utils/domExports.js';

// The root element that each component renders with no props, from its React source.
// A collection renders its default variant: RectangleButtons shows the dark pill
// (RectangleButtons.tsx:650-652), and TextAnimationCollection shows the article headings
// (TextAnimationCollection.tsx:90-95, ArticleHeadings.tsx:35-39).
const SERVER_ROOTS: Record<DomExport, [tag: string, rootClass: string]> = {
	CircleButtons: ['div', 'circle-buttons'],
	LumenCta: ['div', 'lumen-cta'],
	EditorialIntroSection: ['section', 'section-element--testimonial-intro'],
	NewsletterFooterSection: ['footer', 'section-element--newsletter-footer'],
	TextAnimationCollection: ['div', 'article-headings-component'],
	RectangleButtons: ['div', 'section-element--glass-button']
};

describe('DOM components on the server', () => {
	test('lists 6 names', () => {
		expect(new Set(DOM_EXPORTS).size).toBe(6);
	});

	test.each(DOM_EXPORTS)('%s renders its root element without a window', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);
		// Svelte marks blocks with HTML comments. The root element is the first tag after them.
		const markup = body.replace(/<!--[\s\S]*?-->/g, '').trimStart();
		const [tag, rootClass] = SERVER_ROOTS[name];

		expect(markup).toMatch(new RegExp(`^<${tag}\\s[^>]*class="(?:[^"]*\\s)?${rootClass}(?:\\s[^"]*)?"`));
		expect(markup).not.toContain('<iframe');
		// Each image has a URL on the server too, so the prerendered page loads it.
		expect(markup).not.toMatch(/<img(?![^>]*\ssrc="[^"]+")/);
	});
});
