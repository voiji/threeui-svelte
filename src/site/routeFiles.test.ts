import { isHttpError } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import * as detail from '../routes/(site)/[category]/[slug]/[[variant]]/+page.js';
import * as category from '../routes/(site)/[category]/+page.js';
import * as tag from '../routes/(site)/browse/tag/[tag]/+page.js';
import { prerenderRoutes } from './routeEntries.js';

// A load function needs only params here. The cast keeps the test free of the full event type.
type AnyLoad = (event: { params: Record<string, string | undefined> }) => unknown;
const call = (load: unknown, params: Record<string, string | undefined>) => (load as AnyLoad)({ params });

function status(fn: () => unknown): number | undefined {
	try {
		fn();
	} catch (thrown) {
		if (isHttpError(thrown)) return thrown.status;
		throw thrown;
	}
	return undefined;
}

describe('route files', () => {
	const routes = prerenderRoutes();

	it('lists one entry for each detail, variant and legacy path', () => {
		const entries = (detail.entries as () => Record<string, string>[])();
		expect(entries).toHaveLength(routes.detail.length + routes.variant.length + routes.legacy.length);
		expect(entries).toContainEqual({ category: 'hero', slug: 'sylva-hero', variant: '' });
	});

	it('lists the 9 categories and the 475 tags', () => {
		expect((category.entries as () => unknown[])()).toHaveLength(9);
		expect((tag.entries as () => unknown[])()).toHaveLength(475);
		expect((tag.entries as () => unknown[])()).toContainEqual({ tag: 'webgl' });
		expect((category.entries as () => unknown[])()).toContainEqual({ category: 'three-js' });
	});

	it('gives the detail kind for a detail path and the legacy kind for an old path', () => {
		expect(call(detail.load, { category: 'hero', slug: 'sylva' })).toMatchObject({ kind: 'detail' });
		expect(call(detail.load, { category: 'hero', slug: 'sylva-hero' })).toMatchObject({ kind: 'legacy' });
	});

	it('gives 404 for an unknown slug, a removed page and a tag without a visible entry', () => {
		expect(status(() => call(detail.load, { category: 'hero', slug: 'nope' }))).toBe(404);
		expect(status(() => call(category.load, { category: 'mcp' }))).toBe(404);
		expect(status(() => call(tag.load, { tag: 'isometric' }))).toBe(404);
	});

	it('gives 404 when the path resolves to a kind that the file does not render', () => {
		expect(status(() => call(category.load, { category: 'installation' }))).toBe(404);
		expect(status(() => call(category.load, { category: 'browse' }))).toBe(404);
	});
});
