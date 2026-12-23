import { describe, expect, it } from 'vitest';

// Every site module except the tests. Prerender imports these in Node, where window does not exist.
const modules = import.meta.glob(['./**/*.ts', '!./**/*.test.ts']);

describe('site modules in Node', () => {
	it('runs without a browser', () => {
		expect(typeof window).toBe('undefined');
		expect(typeof document).toBe('undefined');
	});

	it('finds the site modules', () => {
		expect(Object.keys(modules)).toEqual(
			expect.arrayContaining([
				'./detail/formatBytes.ts',
				'./catalog/contract.generated.ts',
				'./catalog/contract.ts',
				'./catalog/data.ts',
				'./catalog/loaders.ts',
				'./catalog/publicShaders.ts',
				'./catalog/pageState.ts',
				'./catalog/packageEntry.ts',
				'./catalog/staticPages.ts',
				'./detail/usage.ts',
				'./catalog/sources.generated.ts',
				'./catalog/sources.ts',
				'./code/language.ts',
				'./detail/copyBundles.ts',
				'./detail/loadSource.ts',
				'./browse/browseResults.ts',
				'./code/syntax.ts',
				'./routes.ts',
				'./routeEntries.ts',
				'./seo.ts',
				'./mediaUrls.ts',
				'./shaderMetrics.ts',
				'./theme.ts',
				'./routePage.ts',
				'./siteAddress.ts',
				'./sitemap.ts',
				'./shell/jsonLd.ts',
				'./shell/siteUrl.ts',
				'./shell/arrowKeys.ts',
				'./shell/toast.svelte.ts',
				'./installation/requirements.ts',
				'./theme.svelte.ts',
				'./shell/github.ts',
				'./shell/shell.svelte.ts',
				'./catalog/newestOrder.ts'
			])
		);
	});

	it.each(Object.keys(modules))('imports %s without reading a browser global', async (path) => {
		await expect(modules[path]()).resolves.toBeTypeOf('object');
	});
});
