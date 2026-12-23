import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
// The class names that a stylesheet names, without its comments.
const classNames = (css: string) =>
	new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g)].map((m) => m[1]));

// The removed site parts (spec "Removed") and the dead classes of measurement B2.
const REMOVED_PREFIXES = [
	'pricing-',
	'pro-',
	'sponsorship-',
	'purchase-',
	'account-',
	'mcp-',
	'auth-',
	'feedback-',
	'commerce-',
	'legal-',
	'monitoring-',
	'doc-promos',
	'google-',
	'sponsor-',
	'beta-',
	'become-',
	'rail-promos',
	'capture-'
];
const DEAD_CLASSES = ['sidebar-promos-mobile', 'rail-section-label', 'search-pro-badge', 'skill-source', 'status-tag'];

describe('the site stylesheets', () => {
	const site = classNames(read('src/site/styles/site.css'));

	it('name no class of a removed part and no dead class', () => {
		const removed = [...site].filter(
			(name) => REMOVED_PREFIXES.some((prefix) => name.startsWith(prefix)) || DEAD_CLASSES.includes(name)
		);
		expect(removed).toEqual([]);
	});

	it('keep the shell, the browse page and the FAQ block', () => {
		for (const name of ['topbar', 'sidebar', 'pane-scroll', 'nav-link', 'theme-button', 'browse-grid', 'browse-faq']) {
			expect(site.has(name), name).toBe(true);
		}
		expect(classNames(read('src/site/styles/browse-sort-toggle.css')).has('browse-sort-toggle')).toBe(true);
	});

	it('load once, from the (site) layout', () => {
		const layout = read('src/routes/(site)/+layout.svelte');
		expect(layout).toContain("import '#site/styles/site.css';");
		expect(layout).toContain("import '#site/styles/browse-sort-toggle.css';");
		expect(read('src/routes/+layout.svelte')).not.toContain('.css');
	});
});
