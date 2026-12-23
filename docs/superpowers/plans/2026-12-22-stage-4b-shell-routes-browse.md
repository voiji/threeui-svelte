# Stage 4b: Site Shell, Routes and Browse Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the site in SvelteKit: every route file, SEO, the legacy redirect pages, the 404 page, the shell, search and the browse pages.

**Architecture:** The site routes live in the route group `src/routes/(site)/`, and the `/dev/` parity pages stay outside it. Each `+page.ts` returns the route that `resolveAppRoute` gives, and the layout reads `page.data.route`. The adapter prerenders all pages of `prerenderRoutes()`, and a post-build test counts them.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5.3 with `adapter-static` 4, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, the `ssr` project in the Node environment, and a new post-build test run.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 4). Read Section 1 ("Routes", "Removed", "Open item") and the Svelte rules at the end of Section 2. Then read Section 3 "Shell" and Section 4 "Order of work" item 4. The facts behind this plan are in `docs/superpowers/specs/2026-12-21-stage-4-inventory.md`, `docs/superpowers/specs/2026-12-21-stage-4a-results.md`, `.superpowers/plan-drafts/4b/measure-4b-routes.md` and `measure-4b-shell.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-4b`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. SvelteKit is set up in `vite.config.ts`. There is no `svelte.config.js`.
- SvelteKit 3: use `paths.origin`, `resolve` from `$app/paths`, `browser` from `$app/env` and `page` from `$app/state`. Look up each new API before you use it.
- Svelte 5 runes only. Use `onclick`, and keyed `{#each}` blocks with a unique key that is not the index. Run the Svelte autofixer on every changed `.svelte` and `.svelte.ts` file.
- Site code lives in `src/site/`. It imports package code only through `#lib/...`. Inside `src/site`, use relative imports with the `.js` extension. Outside `src/site`, import site code through `#site/...`.
- No file under `src/lib` changes. The package does not ship `src/site`.
- The repository has no Prettier setup file. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format moved files.
- `npm run check` prints a stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before its result. It is known noise. Ignore it.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Do not start a server on port 5173, because another project holds it. Do not stop that server. Use ports 6173 to 6190.
- Each commit message ends with the line `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

You chose three points on 2026-12-22:

- The site address comes from the build settings `SITE_ORIGIN` and `BASE_PATH`, and all links work under a sub-path.
- The build writes `/sitemap.xml`, and `robots.txt` points at it.
- The Google Fonts link for JetBrains Mono stays.

Please approve the points below before execution starts. Each line names the cost of a wrong decision.

1. FAQ block. Each page that tells search engines it has a list of questions and answers also shows that list. React never shows it. The other choice is to remove the list from the search data and delete 85 lines of styles. If wrong, a later plan removes the block.
2. Category buttons. The browse page shows 8 category buttons. "Motion Design" has no page, so it gets none. "Sections" keeps its page but gets no button, as in React. If wrong, one list changes.
3. Links. The sidebar items and the logo are real links, not buttons as in React. Without this, the build cannot find every page. A modified click opens a new tab.
4. Breadcrumb. The detail page shows its category as a link above the title, which React does not have. The spec text asks for it. If wrong, the plan drops one element and two test lines.
5. Head tags. `app.html` gets a `theme-color` tag, which React does not have. The footer column "Company and legal" becomes "More", because the legal links are gone.
6. Two autofixer exceptions. `Seo.svelte` keeps `{@html}` for the search data, with the text escaped, because the other form corrupts `&`. `ShaderDetail.svelte` keeps one `$effect`, because it writes `localStorage`.
7. Small differences from React:
   - If you move between different kinds of browse page, search text and sort reset.
   - The error page says "Page not found" for every error.
   - With JavaScript off, an unknown address shows an empty page.
8. Old history. If the `/dev` index page moves, git no longer links its old history. Stage 5 deletes the file anyway.

## The tasks

1. The site address settings and the route tree.
2. The stylesheets.
3. The theme and the document head.
4. The shell parts.
5. The layout, the sidebar, the keyboard and the scroll.
6. The search dialog and the tags.
7. The browse pages.
8. The detail header, the thumbnail and the not-found page.
9. Full checks, screenshots, spec notes and results.

The tasks run in this order, one at a time.

### Task 1: The site address settings and the route tree

This task adds the site address settings and every route file. It also adds SEO in the prerendered head, the legacy redirect pages, the sitemap, `robots.txt` and the 404 route. The page bodies are minimal: one heading with the route kind. Tasks 5, 7 and 8 replace them. The model for this task is `.superpowers/plan-drafts/4b/scripts/measure-4b-routes.patch`. The notes below list each difference from the patch.

The site routes live in the route group `src/routes/(site)/`. The `/dev/` parity pages stay outside it, so the shell never wraps them. The dev index moves from `/` to `/dev`.

**Files:**
- Create:
  - `src/site/siteAddress.ts`, `src/env.ts`
  - `src/site/routePage.ts`, `src/site/sitemap.ts`
  - `src/site/shell/siteUrl.ts`, `src/site/shell/jsonLd.ts`, `src/site/shell/Seo.svelte`, `src/site/shell/LegacyRedirect.svelte`, `src/site/shell/LegacyQuery.svelte`
  - `src/routes/(site)/+layout.svelte`, `src/routes/(site)/+error.svelte`, `src/routes/(site)/+page.ts`, `src/routes/(site)/+page.svelte`
  - `src/routes/(site)/browse/+page.ts`, `src/routes/(site)/browse/+page.svelte`
  - `src/routes/(site)/browse/tag/[tag]/+page.ts`, `src/routes/(site)/browse/tag/[tag]/+page.svelte`
  - `src/routes/(site)/[category]/+page.ts`, `src/routes/(site)/[category]/+page.svelte`
  - `src/routes/(site)/[category]/[slug]/[[variant]]/+page.ts`, `src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte`
  - `src/routes/(site)/installation/+page.ts`, `src/routes/(site)/installation/+page.svelte`
  - `src/routes/(site)/[...rest]/+page.ts`
  - `src/routes/sitemap.xml/+server.ts`, `src/routes/robots.txt/+server.ts`
  - `vitest.build.config.ts`, `tests/build/prerender.test.ts`, `scripts/static-host.mjs`
- Modify:
  - `vite.config.ts` (whole new file)
  - `src/app.d.ts` (whole new file)
  - `src/site/seo.ts` (1 anchored replacement)
  - `src/site/seo.test.ts` (1 anchored replacement)
  - `src/site/siteModules.ssr.test.ts` (1 anchored replacement)
  - `package.json` (2 anchored replacements)
- Move with `git mv`: `src/routes/+page.svelte` to `src/routes/dev/+page.svelte`, then 9 anchored replacements.
- Delete: `static/robots.txt`
- Test:
  - `src/site/siteAddress.test.ts`, `src/site/routePage.test.ts`, `src/site/routeFiles.test.ts`, `src/site/sitemap.test.ts`
  - `src/site/shell/siteUrl.test.ts`, `src/site/shell/jsonLd.test.ts`, `src/site/shell/Seo.svelte.test.ts`, `src/site/shell/LegacyRedirect.svelte.test.ts`, `src/site/shell/LegacyQuery.svelte.test.ts`, `src/site/shell/head.ssr.test.ts`
  - `tests/build/prerender.test.ts`, which runs only after a build, as `npm run test:build`

**Interfaces:**
- Consumes, from plan 4a:
  - `resolveAppRoute`, `type AppRoute`, `shaderRoutePath`, `STATIC_ROUTE_PATHS` and `TAG_ROUTE_PREFIX` from `src/site/routes.ts`.
  - `prerenderRoutes(): PrerenderRoutes` from `src/site/routeEntries.ts`: 2 browse, 1 installation, 9 category, 43 detail, 163 variant, 475 tag and 119 legacy paths.
  - `buildRouteSeo(route, origin, catalog?, mediaOptions?): RouteSeo` from `src/site/seo.ts`.
  - `isIndexableBrowseTag` from `src/site/browseTaxonomy.ts`.
  - `READY_SHADERS` and `VISIBLE_READY_SHADERS` from `src/site/catalog/publicShaders.ts`.
- Produces:
  - `src/site/siteAddress.ts`: `type SiteAddressEnv = { BASE_PATH?: string; SITE_ORIGIN?: string }`, `type SiteAddress = { basePath: '' | `/${string}`; origin: string }`, `DEFAULT_SITE_ORIGIN = 'http://localhost:4173'`, `siteAddress(env: SiteAddressEnv): SiteAddress`, `siteRoot(address: SiteAddress): string` and `stripBasePath(pathname: string, basePath: string): string`. It is the one source of the two settings. `vite.config.ts`, `src/env.ts` and `tests/build/prerender.test.ts` read the settings through it.
  - `src/env.ts`: the public static variables `SITE_ORIGIN` and `BASE_PATH`, imported from `$app/env/public`.
  - `src/site/shell/siteUrl.ts`:
    - `SITE_ROOT: string`, for example `https://example.test/threeui-svelte`.
    - `appPathname(pathname: string): string` removes the base path from a browser path.
    - `siteHref(path: string): string` turns a site path with a leading `/`, such as `/hero/sylva`, into an href under the base path. Every later task builds site links with it. `siteHref('/')` gives the base path with a trailing `/`.
  - `src/site/shell/jsonLd.ts`: `jsonLdScript(data: Record<string, unknown> | undefined): string`.
  - `src/site/shell/Seo.svelte`: props `{ route: AppRoute }`. It calls `buildRouteSeo(route, SITE_ROOT, VISIBLE_READY_SHADERS)` and writes the 15 tags of React `applyRouteSeo` into `<svelte:head>`.
  - `src/site/shell/LegacyRedirect.svelte`: props `{ canonicalPath: string }`. It writes `<noscript><meta http-equiv="refresh"></noscript>` and calls `goto(href, { replaceState: true })` on mount. It writes no canonical link, because `Seo` writes it.
  - `src/site/shell/LegacyQuery.svelte`: props `{ pathname: '/' | '/browse' }`. It renders nothing. On mount it reads `location.search` and moves a legacy query URL, and `/` itself, to the canonical path with `replaceState`.
  - `src/site/routePage.ts`: `type RouteKind = 'browse' | 'category' | 'tag' | 'installation' | 'detail' | 'legacy'`, `type RoutePageData = { route: AppRoute; kind: RouteKind }`, `routeKind(route: AppRoute): RouteKind | 'not-found'`, `loadRoute(pathname: string, kinds: readonly RouteKind[]): RoutePageData` and `pathParams<K extends string>(paths: readonly string[], names: readonly K[]): Record<K, string>[]`.
  - `src/site/sitemap.ts`: `sitemapPaths(): string[]` (237 paths), `sitemapXml(root: string): string` and `robotsTxt(root: string): string`.
  - `src/app.d.ts`: `App.PageData` has `route?: AppRoute` and `kind?: RouteKind`. So the shell can read `page.data.route` and `page.data.kind` with types (ruling R3).
  - Each `(site)` `+page.ts` returns `loadRoute(<path>, [<kinds>])`, so `data` is `{ route: AppRoute; kind: RouteKind }`. Each dynamic route exports `entries` from `prerenderRoutes()` through `pathParams`.
  - `package.json` script `test:build`, and `scripts/static-host.mjs`, which serves `build/` and answers an unknown path with `404.html` and status 404.
  - The placeholder markup that later tasks replace, exactly as Step 12 writes it:
    - Task 5 replaces the whole file `src/routes/(site)/+layout.svelte`. Its first markup line is `<!-- Task 1 shell: Task 5 replaces this whole file with the real layout. -->`.
    - Task 7 replaces the line `<h1 data-route-kind={data.kind}>{data.kind}</h1>` in `(site)/+page.svelte`, `(site)/browse/+page.svelte`, `(site)/browse/tag/[tag]/+page.svelte` and `(site)/[category]/+page.svelte`. The `<Seo route={data.route} />` and `<LegacyQuery ... />` lines stay.
    - Task 8 replaces the same `<h1>` line in `(site)/[category]/[slug]/[[variant]]/+page.svelte`. The `<Seo>` line and the `{#if data.kind === 'legacy'}` block stay. Task 8 also replaces the line `<h1 data-route-kind="not-found">{page.status}</h1>` in `(site)/+error.svelte`.
    - Plan 4c replaces the same `<h1>` line in `(site)/installation/+page.svelte`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the site address**

The two settings `BASE_PATH` and `SITE_ORIGIN` have two readers: `vite.config.ts` sets `paths.base` and `paths.origin`, and `src/env.ts` gives the browser the same values. Both read them through one pure function, so the defaults and the checks exist in one place (owner decision O1).

Create `src/site/siteAddress.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_ORIGIN, siteAddress, siteRoot, stripBasePath } from './siteAddress.js';

describe('siteAddress', () => {
	it('gives the local defaults when no setting is present', () => {
		expect(siteAddress({})).toEqual({ basePath: '', origin: DEFAULT_SITE_ORIGIN });
		expect(siteAddress({ BASE_PATH: '', SITE_ORIGIN: '' })).toEqual({ basePath: '', origin: 'http://localhost:4173' });
	});

	it('keeps a base path and an origin, without a trailing slash', () => {
		expect(siteAddress({ BASE_PATH: '/threeui-svelte/', SITE_ORIGIN: 'https://example.test/' })).toEqual({
			basePath: '/threeui-svelte',
			origin: 'https://example.test'
		});
		expect(siteAddress({ BASE_PATH: '/a/b' }).basePath).toBe('/a/b');
	});

	it('refuses a base path without a leading slash', () => {
		expect(() => siteAddress({ BASE_PATH: 'threeui-svelte' })).toThrow(/BASE_PATH/);
		expect(() => siteAddress({ BASE_PATH: '/a?b' })).toThrow(/BASE_PATH/);
	});

	it('refuses an origin with a path or without a scheme', () => {
		expect(() => siteAddress({ SITE_ORIGIN: 'example.test' })).toThrow(/SITE_ORIGIN/);
		expect(() => siteAddress({ SITE_ORIGIN: 'https://example.test/threeui-svelte' })).toThrow(/SITE_ORIGIN/);
	});
});

describe('siteRoot', () => {
	it('joins the origin and the base path', () => {
		expect(siteRoot(siteAddress({ BASE_PATH: '/threeui-svelte', SITE_ORIGIN: 'https://example.test' }))).toBe(
			'https://example.test/threeui-svelte'
		);
		expect(siteRoot(siteAddress({}))).toBe('http://localhost:4173');
	});
});

describe('stripBasePath', () => {
	it('removes the base path from a browser path', () => {
		expect(stripBasePath('/threeui-svelte/mcp', '/threeui-svelte')).toBe('/mcp');
		expect(stripBasePath('/threeui-svelte', '/threeui-svelte')).toBe('/');
		expect(stripBasePath('/mcp', '')).toBe('/mcp');
	});

	it('leaves a path that only starts with the same letters', () => {
		expect(stripBasePath('/threeui-svelte-old/mcp', '/threeui-svelte')).toBe('/threeui-svelte-old/mcp');
	});
});
```

- [ ] **Step 2: Run the test and see it fail**

Run:

```bash
npx vitest run src/site/siteAddress.test.ts 2>&1 | grep -E "Failed to resolve|Test Files|Tests "
```

Expected:

```
Error: Failed to resolve import "./siteAddress.js" from "src/site/siteAddress.test.ts". Does the file exist?
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 3: Write the site address module**

Create `src/site/siteAddress.ts`:

```ts
/**
 * The site address (owner decision O1). vite.config.ts and src/env.ts both read the two build
 * settings through this one function, so the defaults and the checks exist in one place.
 */
export type SiteAddressEnv = { BASE_PATH?: string; SITE_ORIGIN?: string };

export type SiteAddress = {
	/** '' or a path such as /threeui-svelte, with a leading "/" and no trailing "/". */
	basePath: '' | `/${string}`;
	/** An origin such as https://example.test, with no path and no trailing "/". */
	origin: string;
};

export const DEFAULT_SITE_ORIGIN = 'http://localhost:4173';

export function siteAddress(env: SiteAddressEnv): SiteAddress {
	const basePath = (env.BASE_PATH ?? '').trim().replace(/\/+$/, '');
	if (basePath && !/^\/[^/?#\s]+(\/[^/?#\s]+)*$/.test(basePath)) {
		throw new Error(`BASE_PATH must be empty or start with "/", for example /threeui-svelte. Got "${env.BASE_PATH}".`);
	}
	const rawOrigin = (env.SITE_ORIGIN ?? '').trim() || DEFAULT_SITE_ORIGIN;
	let url: URL;
	try {
		url = new URL(rawOrigin);
	} catch {
		throw new Error(`SITE_ORIGIN must be an absolute URL, for example https://example.test. Got "${rawOrigin}".`);
	}
	if (url.origin === 'null' || url.href.replace(/\/$/, '') !== url.origin) {
		throw new Error(
			`SITE_ORIGIN must be an origin with no path, for example https://example.test. Got "${rawOrigin}".`
		);
	}
	return { basePath: basePath as SiteAddress['basePath'], origin: url.origin };
}

/** The absolute site root, for example https://example.test/threeui-svelte. */
export function siteRoot(address: SiteAddress): string {
	return `${address.origin}${address.basePath}`;
}

/** A browser path without the base path, as routes.ts expects it. */
export function stripBasePath(pathname: string, basePath: string): string {
	if (!basePath) return pathname;
	if (pathname === basePath) return '/';
	return pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname;
}
```

- [ ] **Step 4: Read the settings in `src/env.ts` and `vite.config.ts`**

SvelteKit reads `src/env.ts` with `loadEnv(mode, root, '')`, which merges `.env`, `.env.local`, `.env.[mode]` and `process.env` (`node_modules/@sveltejs/kit/src/exports/vite/plugins/env-vars.js:69`). `vite.config.ts` reads the same sources with the same call. So a value in a `.env` file reaches both readers. In SvelteKit 3 the prerender origin is `paths.origin`, not `prerender.origin`.

Create `src/env.ts`:

```ts
import { defineEnvVars } from '@sveltejs/kit/env';
import { siteAddress } from './site/siteAddress.js';

// O1: the site address. vite.config.ts reads the same two settings through siteAddress, from the
// same .env files, so paths.base and paths.origin equal these values. Static: the build inlines them.
export const variables = defineEnvVars({
	SITE_ORIGIN: {
		public: true,
		static: true,
		description: 'The origin of the deployed site, such as https://example.test, without a path',
		schema: (value: string | undefined) => siteAddress({ SITE_ORIGIN: value }).origin
	},
	BASE_PATH: {
		public: true,
		static: true,
		description: 'The sub-path that the site is served from, such as /threeui-svelte, or empty',
		schema: (value: string | undefined) => siteAddress({ BASE_PATH: value }).basePath
	}
});
```

Replace the whole of `vite.config.ts` with this file:

```ts
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { siteAddress } from './src/site/siteAddress.js';

export default defineConfig(({ mode }) => {
	// O1: the site address. SvelteKit reads src/env.ts from the same files (loadEnv with no prefix),
	// and src/env.ts reads the values through the same siteAddress function.
	const address = siteAddress(loadEnv(mode, process.cwd(), ''));

	return {
		plugins: [
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in Svelte 6.
					runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
				},
				// An unknown path in the browser gets 404.html, and the client router renders (site)/+error.svelte.
				adapter: adapter({ fallback: '404.html', strict: true }),
				paths: { base: address.basePath, origin: address.origin }
			})
		],
		test: {
			projects: [
				{
					extends: true,
					// The jsdom tests mount components, so they need the browser build of Svelte packages.
					resolve: { conditions: ['browser'] },
					test: {
						name: 'jsdom',
						environment: 'jsdom',
						include: ['src/**/*.test.ts', 'tests/**/*.test.mjs'],
						exclude: ['src/**/*.ssr.test.ts']
					}
				},
				{
					extends: true,
					// The SSR tests render components with svelte/server, as prerender does.
					test: {
						name: 'ssr',
						environment: 'node',
						include: ['src/**/*.ssr.test.ts']
					}
				}
			]
		}
	};
});
```

Run:

```bash
npx svelte-kit sync && npx vitest run src/site/siteAddress.test.ts 2>&1 | grep -E "Test Files|Tests "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  7 passed (7)
```

- [ ] **Step 5: Add the base path test of `seo.ts` and see it fail**

`absoluteUrl` in `src/site/seo.ts` joins a path with a leading `/` to the site root. That drops the base path: `new URL('/browse', 'https://example.test/threeui-svelte/')` gives `https://example.test/browse`. Under `BASE_PATH`, the build then fails with 818 `prerender_path_outside_base` errors (measurement A3).

Run this script. It adds one test after the media test:

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/seo.test.ts')
text = path.read_text()
old = """	it('gives clean metadata for every prerendered page', () => {
"""
new = """	it('keeps the base path of a site root in every absolute URL', () => {
		const root = 'https://example.test/threeui-svelte';
		const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
		const browse = buildRouteSeo(route('/browse'), root, VISIBLE_READY_SHADERS, { baseUrl: '' });
		expect(browse.canonical).toBe(`${root}/browse`);
		expect(browse.image).toBe(`${root}/thumbnails/threeui-intro.jpg`);
		expect(JSON.stringify(browse.structuredData)).toContain(`"url":"${root}/installation"`);
		expect(JSON.stringify(browse.structuredData)).not.toContain('"url":"https://example.test/installation"');
		expect(buildRouteSeo(route('/hero/sylva-hero'), root).canonical).toBe(`${root}/hero/sylva`);
		expect(buildRouteSeo(route('/browse'), `${root}/`).canonical).toBe(`${root}/browse`);
	});

""" + old
if text.count(old) != 1:
	raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
path.write_text(text.replace(old, new))
print('seo.test.ts: 1 edit')
EOF
```

Run:

```bash
npx vitest run src/site/seo.test.ts 2>&1 | grep -E "×|Tests "
```

Expected:

```
     × keeps the base path of a site root in every absolute URL 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 12 passed (13)
```

- [ ] **Step 6: Keep the base path in `absoluteUrl`**

`seo.ts` is a moved file. Change it only with this script, and do not format it. If the script stops, read the error and fix the script. Do not undo the file with `git checkout`.

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/seo.ts')
text = path.read_text()
old = """function absoluteUrl(origin: string, path: string): string {
  return new URL(path, `${origin}/`).href;
}
"""
new = """// origin may carry a base path (https://example.test/threeui-svelte). A path with a leading "/"
// would replace that base path, so the join removes the leading "/" first.
function absoluteUrl(origin: string, path: string): string {
  return new URL(path.replace(/^\\/+/, ""), `${origin.replace(/\\/+$/, "")}/`).href;
}
"""
if text.count(old) != 1:
	raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
path.write_text(text.replace(old, new))
print('seo.ts: 1 edit')
EOF
```

Run:

```bash
npx vitest run src/site/seo.test.ts 2>&1 | grep -E "×|Tests "
```

Expected: `Tests  13 passed (13)`. A media URL from `resolvePublicMediaUrl` is absolute and has no leading `/`, so the new `absoluteUrl` keeps it as it is.

- [ ] **Step 7: Write the tests of the route logic**

`routeFiles.test.ts` imports the `+page.ts` files directly. Their `./$types` imports are type-only, and `error` from `@sveltejs/kit` works in Vitest, so the test needs no mock. The last case of `routeFiles.test.ts` guards the kind check of `loadRoute`. SvelteKit sends `/browse` and `/installation` to their static routes, so only a direct call reaches that check.

Create `src/site/routePage.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { loadRoute, pathParams, routeKind } from './routePage.js';
import { resolveAppRoute } from './routes.js';

const kindOf = (pathname: string) => routeKind(resolveAppRoute({ pathname }, READY_SHADERS));

describe('routeKind', () => {
	it('gives the kind of each page', () => {
		expect(kindOf('/')).toBe('browse');
		expect(kindOf('/browse')).toBe('browse');
		expect(kindOf('/installation')).toBe('installation');
		expect(kindOf('/three-js')).toBe('category');
		expect(kindOf('/browse/tag/webgl')).toBe('tag');
		expect(kindOf('/hero/sylva')).toBe('detail');
		expect(kindOf('/backgrounds/portal-field/bell-field')).toBe('detail');
		expect(kindOf('/hero/sylva-hero')).toBe('legacy');
		expect(kindOf('/mcp')).toBe('not-found');
	});
});

describe('loadRoute', () => {
	it('gives the route and the kind', () => {
		const data = loadRoute('/hero/sylva-hero', ['detail', 'legacy']);
		expect(data.kind).toBe('legacy');
		expect(data.route.canonicalPath).toBe('/hero/sylva');
	});
});

describe('pathParams', () => {
	it('splits and decodes each path, with "" for a missing segment', () => {
		expect(
			pathParams(['/hero/sylva', '/backgrounds/portal-field/bell-field'], ['category', 'slug', 'variant'])
		).toEqual([
			{ category: 'hero', slug: 'sylva', variant: '' },
			{ category: 'backgrounds', slug: 'portal-field', variant: 'bell-field' }
		]);
		expect(pathParams(['/browse/tag/a%20b'], ['browse', 'segment', 'tag'])).toEqual([
			{ browse: 'browse', segment: 'tag', tag: 'a b' }
		]);
	});
});
```

Create `src/site/routeFiles.test.ts`:

```ts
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
```

Create `src/site/sitemap.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { prerenderRoutes } from './routeEntries.js';
import { robotsTxt, sitemapPaths, sitemapXml } from './sitemap.js';

describe('sitemapPaths', () => {
	const paths = sitemapPaths();
	const routes = prerenderRoutes();

	it('lists 237 indexable pages: 1 browse, 1 installation, 9 categories, 43 details, 163 variants, 20 tags', () => {
		expect(paths).toHaveLength(237);
		expect(new Set(paths).size).toBe(237);
		expect(paths.filter((path) => path.startsWith('/browse/tag/'))).toHaveLength(20);
	});

	it('leaves out "/", the legacy paths and the noindex tags', () => {
		expect(paths).not.toContain('/');
		expect(paths).toContain('/browse');
		for (const path of routes.legacy) expect(paths).not.toContain(path);
		expect(paths).toContain('/browse/tag/webgl');
	});
});

describe('sitemapXml and robotsTxt', () => {
	it('writes each path under the site root', () => {
		const xml = sitemapXml('https://example.test/threeui-svelte');
		expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true);
		expect(xml).toContain('<url><loc>https://example.test/threeui-svelte/hero/sylva</loc></url>');
		expect(xml.match(/<loc>/g)).toHaveLength(237);
	});

	it('points robots.txt at the sitemap', () => {
		expect(robotsTxt('https://example.test/threeui-svelte')).toBe(
			'User-agent: *\nAllow: /\n\nSitemap: https://example.test/threeui-svelte/sitemap.xml\n'
		);
	});
});
```

The Node test of the site modules imports every module of `src/site` already. This script adds the 5 new modules to its list, so a missing module fails the test:

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/siteModules.ssr.test.ts')
text = path.read_text()
old = """				'./theme.ts'
			])
"""
new = """				'./theme.ts',
				'./routePage.ts',
				'./siteAddress.ts',
				'./sitemap.ts',
				'./shell/jsonLd.ts',
				'./shell/siteUrl.ts'
			])
"""
if text.count(old) != 1:
	raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
path.write_text(text.replace(old, new))
print('siteModules.ssr.test.ts: 1 edit')
EOF
```

Run:

```bash
npx vitest run src/site/routePage.test.ts src/site/sitemap.test.ts src/site/routeFiles.test.ts src/site/siteModules.ssr.test.ts 2>&1 | grep -E "Failed to resolve|Test Files|Tests |×"
```

Expected:

```
     × finds the site modules 5ms
Error: Failed to resolve import "../routes/(site)/[category]/[slug]/[[variant]]/+page.js" from "src/site/routeFiles.test.ts". Does the file exist?
Error: Failed to resolve import "./routePage.js" from "src/site/routePage.test.ts". Does the file exist?
Error: Failed to resolve import "./sitemap.js" from "src/site/sitemap.test.ts". Does the file exist?
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  4 failed (4)
      Tests  1 failed | 17 passed (18)
```

- [ ] **Step 8: Write the route logic and the sitemap logic**

Each load builds its path from `params`, not from `url.pathname`. During prerender `url.pathname` holds the base path, and `resolveAppRoute` expects a path without it (measurement A1).

Create `src/site/routePage.ts`:

```ts
import { error } from '@sveltejs/kit';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { resolveAppRoute, type AppRoute } from './routes.js';

/** The kind of page that a route file renders. */
export type RouteKind = 'browse' | 'category' | 'tag' | 'installation' | 'detail' | 'legacy';

/** The data of every site page: page.data in the shell. */
export type RoutePageData = { route: AppRoute; kind: RouteKind };

/** The kind of page that a resolved route renders. */
export function routeKind(route: AppRoute): RouteKind | 'not-found' {
	if (route.page === 'not-found') return 'not-found';
	// "/" is a legacy browse route too, but it renders the browse page. Only a legacy detail path redirects.
	if (route.page === 'shader') return route.legacy ? 'legacy' : 'detail';
	if (route.page === 'installation') return 'installation';
	if (route.browseCategory) return 'category';
	if (route.browseTag) return 'tag';
	return 'browse';
}

/**
 * Resolve a path for a route file. The path has no base path. A path that resolves to nothing, or
 * to a kind that the file does not render, gives 404.
 */
export function loadRoute(pathname: string, kinds: readonly RouteKind[]): RoutePageData {
	const route = resolveAppRoute({ pathname }, READY_SHADERS);
	const kind = routeKind(route);
	if (kind === 'not-found' || !kinds.includes(kind)) error(404, 'Not found');
	return { route, kind };
}

/** Split each path into the params of a route file. A missing segment gives ''. */
export function pathParams<K extends string>(paths: readonly string[], names: readonly K[]): Record<K, string>[] {
	return paths.map((path) => {
		const segments = path.slice(1).split('/').map(decodeURIComponent);
		return Object.fromEntries(names.map((name, index) => [name, segments[index] ?? ''])) as Record<K, string>;
	});
}
```

Create `src/site/sitemap.ts`. The sitemap lists the indexable pages only (owner decision O2):

```ts
import { isIndexableBrowseTag } from './browseTaxonomy.js';
import { READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';

/**
 * The indexable pages (owner decision O2). "/" is left out, because its canonical is /browse.
 * The legacy paths and the noindex tag pages are left out too.
 */
export function sitemapPaths(): string[] {
	const routes = prerenderRoutes();
	const indexableTags = routes.tag.filter((path) => {
		const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
		return route.page === 'browse' && isIndexableBrowseTag(route.browseTag);
	});
	return [
		...routes.browse.filter((path) => path !== '/'),
		...routes.installation,
		...routes.category,
		...routes.detail,
		...routes.variant,
		...indexableTags
	];
}

/** The sitemap XML. root is the absolute site root, such as https://example.test/threeui-svelte. */
export function sitemapXml(root: string): string {
	const urls = sitemapPaths().map((path) => `  <url><loc>${root}${path}</loc></url>`);
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
		''
	].join('\n');
}

/** The robots.txt text. It points at the sitemap of this site. */
export function robotsTxt(root: string): string {
	return `User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`;
}
```

Run:

```bash
npx vitest run src/site/routePage.test.ts src/site/sitemap.test.ts 2>&1 | grep -E "Test Files|Tests |×"
```

Expected:

```
 Test Files  2 passed (2)
      Tests  7 passed (7)
```

`routeFiles.test.ts` and `siteModules.ssr.test.ts` pass after Step 12.

- [ ] **Step 9: Write the tests of the shell modules**

In jsdom, the browser build of `$app/env/public` reads `globalThis.__sveltekit_dev`, which only the dev server sets. So each jsdom test that reaches `siteUrl.ts` mocks `$app/env/public` with the defaults. `$app/paths` works in jsdom without a mock. `$app/navigation` is a `vi.mock`.

The browser build of Svelte skips the content of `<noscript>`. So the check of the meta refresh is a server render test, `head.ssr.test.ts`, as the prerender writes it.

A local `.env` file can set `BASE_PATH`. Then `resolve` adds the base path. So the href checks accept a base path before the expected path. The run in Step 15 with a `.env` file shows this.

Create `src/site/shell/siteUrl.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { appPathname, SITE_ROOT, siteHref } from './siteUrl.js';

describe('siteUrl', () => {
	it('builds the site root from the two settings', () => {
		expect(SITE_ROOT).toBe('http://localhost:4173');
	});

	it('keeps a path without a base path as it is', () => {
		expect(appPathname('/mcp')).toBe('/mcp');
	});

	it('gives an href for a catalog path and for the root, under the base path', () => {
		// The root href is the base path and a "/": "/" here, "/threeui-svelte/" in a sub-path build.
		const root = siteHref('/');
		expect(root).toMatch(/^(\/[^/]+)*\/$/);
		expect(siteHref('/hero/sylva')).toBe(`${root}hero/sylva`);
		expect(siteHref('/browse/tag/webgl')).toBe(`${root}browse/tag/webgl`);
	});
});
```

Create `src/site/shell/jsonLd.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { jsonLdScript } from './jsonLd.js';

describe('jsonLdScript', () => {
	it('gives no element for undefined data', () => {
		expect(jsonLdScript(undefined)).toBe('');
	});

	it('escapes "<" so that a text cannot end the element', () => {
		const html = jsonLdScript({ name: 'a</script><b>' });
		expect(html).toBe(
			'<script type="application/ld+json" id="threeui-structured-data">{"name":"a\\u003c/script>\\u003cb>"}</script>'
		);
		const json = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'));
		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toEqual({ name: 'a</script><b>' });
	});
});
```

Create `src/site/shell/Seo.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import Seo from './Seo.svelte';

const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute('content');

describe('Seo', () => {
	afterEach(() => {
		document.head.innerHTML = '';
	});

	it('writes every tag of React applyRouteSeo for a detail page', () => {
		const app = mount(Seo, { target: document.body, props: { route: route('/hero/sylva') } });
		flushSync();
		const canonical = 'http://localhost:4173/hero/sylva';
		expect(document.title).toMatch(/\| ThreeUI$/);
		expect(document.head.querySelectorAll('title')).toHaveLength(1);
		expect(meta('meta[name="description"]')).toBeTruthy();
		expect(meta('meta[name="robots"]')).toBe('index, follow, max-image-preview:large');
		expect(meta('meta[property="og:type"]')).toBe('website');
		expect(meta('meta[property="og:site_name"]')).toBe('ThreeUI');
		expect(meta('meta[property="og:title"]')).toBe(document.title);
		expect(meta('meta[property="og:description"]')).toBe(meta('meta[name="description"]'));
		expect(meta('meta[property="og:url"]')).toBe(canonical);
		expect(meta('meta[property="og:image"]')).toMatch(/^https:\/\//);
		expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
		expect(meta('meta[name="twitter:title"]')).toBe(document.title);
		expect(meta('meta[name="twitter:description"]')).toBe(meta('meta[name="description"]'));
		expect(meta('meta[name="twitter:image"]')).toBe(meta('meta[property="og:image"]'));
		expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonical);
		const jsonLd = document.head.querySelector('script#threeui-structured-data');
		expect(jsonLd?.getAttribute('type')).toBe('application/ld+json');
		expect(JSON.parse(jsonLd!.textContent!)).toMatchObject({ '@type': 'SoftwareSourceCode' });
		unmount(app);
	});

	it('writes noindex and no structured data for the not-found page', () => {
		const app = mount(Seo, { target: document.body, props: { route: { page: 'not-found', canonicalPath: '/mcp' } } });
		flushSync();
		expect(document.title).toBe('Page Not Found | ThreeUI');
		expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
		expect(document.head.querySelector('script#threeui-structured-data')).toBeNull();
		unmount(app);
	});
});
```

Create `src/site/shell/LegacyRedirect.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import LegacyRedirect from './LegacyRedirect.svelte';

describe('LegacyRedirect', () => {
	afterEach(() => {
		document.head.innerHTML = '';
		vi.mocked(goto).mockClear();
	});

	it('moves to the canonical path on mount, without a new history entry', () => {
		const app = mount(LegacyRedirect, { target: document.body, props: { canonicalPath: '/hero/sylva' } });
		flushSync();
		expect(goto).toHaveBeenCalledTimes(1);
		// A local .env can set BASE_PATH, so the href may start with a base path.
		expect(goto).toHaveBeenCalledWith(expect.stringMatching(/^(\/[^/]+)*\/hero\/sylva$/), { replaceState: true });
		unmount(app);
	});
});
```

Create `src/site/shell/LegacyQuery.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import LegacyQuery from './LegacyQuery.svelte';

function open(url: string, pathname: '/' | '/browse') {
	window.history.replaceState(null, '', url);
	const app = mount(LegacyQuery, { target: document.body, props: { pathname } });
	flushSync();
	return app;
}

describe('LegacyQuery', () => {
	afterEach(() => {
		vi.mocked(goto).mockClear();
		window.history.replaceState(null, '', '/');
	});

	it.each([
		['/', '/', '/browse'],
		['/?shader=sylva-hero', '/', '/hero/sylva'],
		['/browse?page=installation', '/browse', '/installation'],
		['/?page=mcp', '/', '/browse']
	] as const)('moves %s on the %s page to %s', (url, pathname, target) => {
		const app = open(url, pathname);
		// A local .env can set BASE_PATH, so the href may start with a base path.
		expect(goto).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`^(/[^/]+)*${target}$`)), {
			replaceState: true
		});
		unmount(app);
	});

	it.each([
		['/browse', '/browse'],
		['/browse?shader=nope', '/browse']
	] as const)('leaves %s where it is', (url, pathname) => {
		const app = open(url, pathname);
		expect(goto).not.toHaveBeenCalled();
		unmount(app);
	});
});
```

Create `src/site/shell/head.ssr.test.ts`:

```ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import LegacyRedirect from './LegacyRedirect.svelte';
import Seo from './Seo.svelte';
import { SITE_ROOT } from './siteUrl.js';

// The prerender writes the head with svelte/server. The browser build skips <noscript> content,
// so these checks run here.
describe('the prerendered head', () => {
	it('writes the meta refresh of a legacy page inside <noscript> only', () => {
		const { head } = render(LegacyRedirect, {
			props: { canonicalPath: '/hero/sylva' }
		});
		expect(head).toMatch(/<noscript><meta http-equiv="refresh" content="0; url=[^"]*hero\/sylva"\s*\/?><\/noscript>/);
		expect(head.replace(/<noscript>.*?<\/noscript>/gs, '')).not.toContain('http-equiv');
	});

	it('writes one JSON-LD element, with no "<" inside it', () => {
		const route = resolveAppRoute({ pathname: '/browse' }, READY_SHADERS);
		const { head } = render(Seo, { props: { route } });
		const scripts = [
			...head.matchAll(/<script type="application\/ld\+json" id="threeui-structured-data">(.*?)<\/script>/gs)
		];
		expect(scripts).toHaveLength(1);
		expect(scripts[0][1]).not.toContain('<');
		expect(JSON.parse(scripts[0][1])).toMatchObject({
			'@type': 'CollectionPage'
		});
		expect(head).toContain(`<link rel="canonical" href="${SITE_ROOT}/browse"`);
	});
});
```

Run:

```bash
npx vitest run src/site/shell 2>&1 | grep -E "Failed to resolve|Test Files|Tests "
```

Expected:

```
Error: Failed to resolve import "./LegacyQuery.svelte" from "src/site/shell/LegacyQuery.svelte.test.ts". Does the file exist?
Error: Failed to resolve import "./LegacyRedirect.svelte" from "src/site/shell/LegacyRedirect.svelte.test.ts". Does the file exist?
Error: Failed to resolve import "./Seo.svelte" from "src/site/shell/Seo.svelte.test.ts". Does the file exist?
Error: Failed to resolve import "./jsonLd.js" from "src/site/shell/jsonLd.test.ts". Does the file exist?
Error: Failed to resolve import "./siteUrl.js" from "src/site/shell/siteUrl.test.ts". Does the file exist?
 Test Files  6 failed (6)
      Tests  no tests
```

The sixth failed file is `head.ssr.test.ts`.

- [ ] **Step 10: Write the shell modules and the page data type**

The site root comes from build constants. After a client navigation `page.url.origin` is the real browser origin, so a canonical built from it is wrong (measurement A3).

`resolve` from `$app/paths` reads an argument with a leading `/` as a route id. With the route group, `/browse` is not a route id. So `siteHref` removes the leading `/` first. During the prerender, `resolve` gives relative hrefs, such as `./browse` or `../../hero/sylva`.

A `<script>` element cannot sit in the markup of a `.svelte` file. So `Seo.svelte` writes the JSON-LD with `{@html}`, from `jsonLdScript`, which escapes every `<`. The Svelte autofixer reports this `{@html}` as a possible XSS issue. The data is from the catalog, and every `<` is escaped, as the Svelte documentation of `{@html}` asks. The other form, `<svelte:element this={'script'}>{json}</svelte:element>`, escapes `&` to `&amp;`. A script element holds raw text, so the JSON then reads `A &amp; B` for `A & B`.

The legacy page uses the `<noscript>` meta refresh. A plain meta refresh also fires with JavaScript on, and loads the target a second time (measurement A4).

Create `src/site/shell/siteUrl.ts`:

```ts
import { BASE_PATH, SITE_ORIGIN } from '$app/env/public';
import { resolve } from '$app/paths';
import { siteRoot, stripBasePath } from '../siteAddress.js';

/**
 * The absolute site root with the base path, for example https://example.test/threeui-svelte.
 * It comes from build constants. page.url.origin is the real browser origin after a client navigation.
 */
export const SITE_ROOT = siteRoot({ origin: SITE_ORIGIN, basePath: BASE_PATH });

/** A path of the browser URL without the base path, as routes.ts expects it. */
export function appPathname(pathname: string): string {
	return stripBasePath(pathname, BASE_PATH);
}

/**
 * The href of a site path from the catalog or routes.ts, such as /hero/sylva.
 * resolve() reads an argument with a leading "/" as a route id, so the "/" goes first.
 */
export function siteHref(path: string): string {
	return resolve(path.replace(/^\/+/, ''));
}
```

Create `src/site/shell/jsonLd.ts`:

```ts
/**
 * The JSON-LD script element as an HTML string, for {@html} in <svelte:head>. A <script> element
 * cannot sit in the markup of a .svelte file. JSON.stringify does not escape "<", so a text with
 * "</script>" would end the element early. Each "<" becomes <, which JSON reads back as "<".
 */
export function jsonLdScript(data: Record<string, unknown> | undefined): string {
	if (!data) return '';
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json" id="threeui-structured-data">${json}</script>`;
}
```

Create `src/site/shell/Seo.svelte`:

```svelte
<script lang="ts">
	import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
	import type { AppRoute } from '../routes.js';
	import { buildRouteSeo } from '../seo.js';
	import { jsonLdScript } from './jsonLd.js';
	import { SITE_ROOT } from './siteUrl.js';

	let { route }: { route: AppRoute } = $props();

	// The tags of React applyRouteSeo (legacy/src/seo.js:262-298), written into the prerendered head.
	const seo = $derived(buildRouteSeo(route, SITE_ROOT, VISIBLE_READY_SHADERS));
	const jsonLd = $derived(jsonLdScript(seo.structuredData));
</script>

<svelte:head>
	<title>{seo.title}</title>
	<meta name="description" content={seo.description} />
	<meta name="robots" content={seo.robots} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="ThreeUI" />
	<meta property="og:title" content={seo.title} />
	<meta property="og:description" content={seo.description} />
	<meta property="og:url" content={seo.canonical} />
	<meta property="og:image" content={seo.image} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={seo.title} />
	<meta name="twitter:description" content={seo.description} />
	<meta name="twitter:image" content={seo.image} />
	<link rel="canonical" href={seo.canonical} />
	{#if jsonLd}
		<!-- jsonLdScript escapes every "<" of the data, so this HTML holds exactly one element. -->
		{@html jsonLd}
	{/if}
</svelte:head>
```

Create `src/site/shell/LegacyRedirect.svelte`:

```svelte
<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { siteHref } from './siteUrl.js';

	// A legacy detail path. The page has the canonical link of the target, which Seo writes.
	// With JavaScript on, goto moves to the target without a new history entry and without a second
	// document load. With JavaScript off, the <noscript> meta refresh moves. A plain meta refresh
	// would fire with JavaScript on too, and load the target a second time (measurement A4).
	let { canonicalPath }: { canonicalPath: string } = $props();

	const href = $derived(siteHref(canonicalPath));

	onMount(() => {
		goto(href, { replaceState: true });
	});
</script>

<svelte:head>
	<noscript><meta http-equiv="refresh" content="0; url={href}" /></noscript>
</svelte:head>
```

Create `src/site/shell/LegacyQuery.svelte`:

```svelte
<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { READY_SHADERS } from '../catalog/publicShaders.js';
	import { resolveAppRoute } from '../routes.js';
	import { siteHref } from './siteUrl.js';

	// The "/" and "/browse" pages. The legacy query URLs ?page=, ?shader= and ?variant=, and "/"
	// itself, move to their canonical path, as React does. location.search is read on mount only,
	// because a prerendered page cannot read the query.
	let { pathname }: { pathname: '/' | '/browse' } = $props();

	onMount(() => {
		const route = resolveAppRoute({ pathname, search: location.search }, READY_SHADERS);
		if (route.page !== 'not-found' && route.legacy) {
			goto(siteHref(route.canonicalPath), { replaceState: true });
		}
	});
</script>
```

Replace the whole of `src/app.d.ts` with this file:

```ts
// See https://svelte.dev/docs/kit/types#app.d.ts
import type { AppRoute } from '#site/routes.js';
import type { RouteKind } from '#site/routePage.js';

declare global {
	namespace App {
		// Every page of the (site) group returns { route, kind } from its load. The shell reads them
		// from page.data. The /dev/ pages and the error page have neither.
		interface PageData {
			route?: AppRoute;
			kind?: RouteKind;
		}
	}
}

export {};
```

Run:

```bash
npx svelte-kit sync && npx vitest run src/site/shell 2>&1 | grep -E "Test Files|Tests |×"
```

Expected:

```
 Test Files  6 passed (6)
      Tests  16 passed (16)
```

- [ ] **Step 11: Move the dev index to `/dev`**

The site needs `/` for the browse page. The dev index moves into `src/routes/dev/`, outside the `(site)` group, so the shell never wraps it. Its links use `resolve`, or a build with a base path fails with 126 `prerender_path_outside_base` errors (measurement A3).

Run:

```bash
git mv src/routes/+page.svelte src/routes/dev/+page.svelte
```

Then run this script. It changes the moved file:

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/routes/dev/+page.svelte')
text = path.read_text()
edits = [
	("<script lang=\"ts\">\n\timport { NEUFORM_DEV_EFFECTS } from './dev/neuform/effects.js';\n\timport { IFRAME_DEV_EFFECTS } from './dev/iframe/effects.js';\n\timport { CANVAS_DEV_EFFECTS } from './dev/canvas/effects.js';\n\timport { DOM_DEV_EFFECTS } from './dev/dom/effects.js';\n\timport { THREE_DEV_EFFECTS } from './dev/three/effects.js';\n",
	 "<script lang=\"ts\">\n\timport { resolve } from '$app/paths';\n\timport { NEUFORM_DEV_EFFECTS } from './neuform/effects.js';\n\timport { IFRAME_DEV_EFFECTS } from './iframe/effects.js';\n\timport { CANVAS_DEV_EFFECTS } from './canvas/effects.js';\n\timport { DOM_DEV_EFFECTS } from './dom/effects.js';\n\timport { THREE_DEV_EFFECTS } from './three/effects.js';\n", 1),
	('<p>Each page shows one ported component. The site shell replaces this page in stage 4.</p>',
	 '<p>Each page shows one ported component. Stage 5 moves the parity pairs to site routes and deletes these pages.</p>', 1),
	('<a href="/dev/condensation">', "<a href={resolve('/dev/condensation')}>", 1),
	('<a href="/dev/spark-badge">', "<a href={resolve('/dev/spark-badge')}>", 1),
]
for group in ['neuform', 'iframe', 'canvas', 'dom', 'three']:
	edits.append((f'<a href="/dev/{group}/{{name}}">', f"<a href={{resolve('/dev/{group}/[name]', {{ name }})}}>", 1))
for old, new, count in edits:
	found = text.count(old)
	if found != count:
		raise SystemExit(f'expected {count} of {old!r}, found {found}')
	text = text.replace(old, new)
path.write_text(text)
print('dev index: 9 edits')
EOF
```

Expected output: `dev index: 9 edits`.

- [ ] **Step 12: Write the route files, the sitemap, robots.txt and the 404 route**

The static routes `browse` and `installation` sort before `[category]`, so SvelteKit sends `/browse` and `/installation` to their own files. All 119 legacy paths fit `[category]/[slug]/[[variant]]`. A 2-segment entry gives `variant: ''`.

If no route matches a path, SvelteKit renders the root error page, without the shell. The catch-all `[...rest]` route makes every unknown path render `(site)/+error.svelte` inside the shell (measurement A1). It has `prerender = false`. The root `src/routes/+layout.ts` keeps `prerender = true` for every other page.

If `static/robots.txt` and the `robots.txt` route both exist, the build fails with `prerender_unseen_routes` (measurement A8). So the static file goes.

Create `src/routes/(site)/+layout.svelte`. Task 5 replaces it:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { VISIBLE_READY_SHADERS } from '#site/catalog/publicShaders.js';
	import { prerenderRoutes } from '#site/routeEntries.js';
	import { shaderRoutePath, STATIC_ROUTE_PATHS } from '#site/routes.js';
	import { siteHref } from '#site/shell/siteUrl.js';

	let { children }: { children: Snippet } = $props();

	const categories = prerenderRoutes().category;
</script>

<!-- Task 1 shell: Task 5 replaces this whole file with the real layout. -->
<nav data-shell="sidebar">
	<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>Browse</a>
	<a href={siteHref(STATIC_ROUTE_PATHS.installation)}>Installation</a>
	{#each categories as path (path)}
		<a href={siteHref(path)}>{path}</a>
	{/each}
	{#each VISIBLE_READY_SHADERS as shader (shader.id)}
		<a href={siteHref(shaderRoutePath(shader))}>{shader.label}</a>
	{/each}
</nav>
<main data-shell="main">{@render children()}</main>
```

Create `src/routes/(site)/+page.ts`:

```ts
import { loadRoute } from '#site/routePage.js';
import type { PageLoad } from './$types';

export const load: PageLoad = () => loadRoute('/', ['browse']);
```

Create `src/routes/(site)/+page.svelte`:

```svelte
<script lang="ts">
	import LegacyQuery from '#site/shell/LegacyQuery.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<LegacyQuery pathname="/" />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/browse/+page.ts`:

```ts
import { loadRoute } from '#site/routePage.js';
import type { PageLoad } from './$types';

export const load: PageLoad = () => loadRoute('/browse', ['browse']);
```

Create `src/routes/(site)/browse/+page.svelte`:

```svelte
<script lang="ts">
	import LegacyQuery from '#site/shell/LegacyQuery.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<LegacyQuery pathname="/browse" />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/browse/tag/[tag]/+page.ts`:

```ts
import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import { TAG_ROUTE_PREFIX } from '#site/routes.js';
import type { EntryGenerator, PageLoad } from './$types';

// Each tag path is /browse/tag/<tag>, so the tag is the third segment.
export const entries: EntryGenerator = () =>
	pathParams(prerenderRoutes().tag, ['browse', 'segment', 'tag']).map(({ tag }) => ({ tag }));

export const load: PageLoad = ({ params }) =>
	loadRoute(`${TAG_ROUTE_PREFIX}/${encodeURIComponent(params.tag)}`, ['tag']);
```

Create `src/routes/(site)/browse/tag/[tag]/+page.svelte`:

```svelte
<script lang="ts">
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/[category]/+page.ts`:

```ts
import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => pathParams(prerenderRoutes().category, ['category']);

export const load: PageLoad = ({ params }) => loadRoute(`/${encodeURIComponent(params.category)}`, ['category']);
```

Create `src/routes/(site)/[category]/+page.svelte`:

```svelte
<script lang="ts">
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/[category]/[slug]/[[variant]]/+page.ts`:

```ts
import { loadRoute, pathParams } from '#site/routePage.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import type { EntryGenerator, PageLoad } from './$types';

// A 2-segment path gives variant: '', which SvelteKit reads as "no variant".
export const entries: EntryGenerator = () => {
	const { detail, variant, legacy } = prerenderRoutes();
	return pathParams([...detail, ...variant, ...legacy], ['category', 'slug', 'variant']);
};

export const load: PageLoad = ({ params }) => {
	const segments = [params.category, params.slug, params.variant].filter((segment): segment is string =>
		Boolean(segment)
	);
	return loadRoute(`/${segments.map(encodeURIComponent).join('/')}`, ['detail', 'legacy']);
};
```

Create `src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte`:

```svelte
<script lang="ts">
	import LegacyRedirect from '#site/shell/LegacyRedirect.svelte';
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
{#if data.kind === 'legacy'}
	<LegacyRedirect canonicalPath={data.route.canonicalPath} />
{/if}
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/installation/+page.ts`:

```ts
import { loadRoute } from '#site/routePage.js';
import type { PageLoad } from './$types';

export const load: PageLoad = () => loadRoute('/installation', ['installation']);
```

Create `src/routes/(site)/installation/+page.svelte`:

```svelte
<script lang="ts">
	import Seo from '#site/shell/Seo.svelte';

	let { data } = $props();
</script>

<Seo route={data.route} />
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

Create `src/routes/(site)/+error.svelte`. Task 8 replaces its `<h1>` line with the not-found markup:

```svelte
<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#site/shell/Seo.svelte';
	import { appPathname } from '#site/shell/siteUrl.js';

	// page.url.pathname holds the base path. routes.ts and the canonical URL need the path without it.
	const route = $derived({ page: 'not-found' as const, canonicalPath: appPathname(page.url.pathname) });
</script>

<Seo {route} />
<h1 data-route-kind="not-found">{page.status}</h1>
```

Create `src/routes/(site)/[...rest]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';

// A path that matches no other route still gets the shell and the not-found SEO of (site)/+error.svelte.
// Without this route, SvelteKit renders the root error page, with no shell (measurement A1).
export const prerender = false;

export function load(): never {
	error(404, 'Not found');
}
```

Create `src/routes/sitemap.xml/+server.ts`:

```ts
import { SITE_ROOT } from '#site/shell/siteUrl.js';
import { sitemapXml } from '#site/sitemap.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(sitemapXml(SITE_ROOT), { headers: { 'content-type': 'application/xml' } });
```

Create `src/routes/robots.txt/+server.ts`:

```ts
import { SITE_ROOT } from '#site/shell/siteUrl.js';
import { robotsTxt } from '#site/sitemap.js';
import type { RequestHandler } from './$types';

// A static file cannot read SITE_ORIGIN, so robots.txt is a prerendered route (measurement A8).
export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(robotsTxt(SITE_ROOT), { headers: { 'content-type': 'text/plain' } });
```

Delete the static file, and change `package.json` with this script. The `files` entry `!static/robots.txt` has no target after the delete:

```bash
git rm -q static/robots.txt
```

```bash
python3 - <<'EOF'
import json
from pathlib import Path

path = Path('package.json')
text = path.read_text()
edits = [
	# static/robots.txt is gone. src/routes/robots.txt/+server.ts writes build/robots.txt.
	('    "!static/robots.txt",\n', '', 1),
	('    "test": "vitest run --passWithNoTests",\n',
	 '    "test": "vitest run --passWithNoTests",\n    "test:build": "vitest run --config vitest.build.config.ts",\n', 1),
]
for old, new, count in edits:
	found = text.count(old)
	if found != count:
		raise SystemExit(f'expected {count} of {old!r}, found {found}')
	text = text.replace(old, new)
json.loads(text)
path.write_text(text)
print('package.json: 2 edits')
EOF
```

Expected output: `package.json: 2 edits`.

Run:

```bash
npx svelte-kit sync && npx vitest run src/site 2>&1 | grep -E "Test Files|Tests |×"
```

Expected:

```
 Test Files  21 passed (21)
      Tests  168 passed (168)
```

- [ ] **Step 13: Prove that the kind check of `loadRoute` is tested**

This step removes the kind check, runs the route file test, and restores the file from a copy. It does not use `git checkout`.

```bash
cp src/site/routePage.ts "${TMPDIR:-/tmp}/routePage.ts.before"
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/routePage.ts')
text = path.read_text()
old = "if (kind === 'not-found' || !kinds.includes(kind)) error(404, 'Not found');"
if text.count(old) != 1:
	raise SystemExit('expected 1 kind check')
path.write_text(text.replace(old, "if (kind === 'not-found') error(404, 'Not found');"))
EOF
npx vitest run src/site/routeFiles.test.ts 2>&1 | grep -E "×|Tests "
cp "${TMPDIR:-/tmp}/routePage.ts.before" src/site/routePage.ts
cmp src/site/routePage.ts "${TMPDIR:-/tmp}/routePage.ts.before" && echo "routePage.ts restored"
```

Expected:

```
     × gives 404 when the path resolves to a kind that the file does not render 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 4 passed (5)
routePage.ts restored
```

- [ ] **Step 14: Write the post-build checks and the static host**

The post-build test reads `build/`, so it has its own Vitest settings file, and `npm test` does not run it. It reads the two settings through `siteAddress` and `loadEnv`, as the build does. If `build/index.html` is missing, it fails with a clear error and does not skip.

The crawler writes a page for any valid link, even one that no list holds, and gives no error (measurement A2). The second check catches such a page. The fourth check shows that every href stays inside the base path (decision D3).

`vite preview` does not serve `404.html` (measurement A7). So the probes of the 404 page use `scripts/static-host.mjs`. It never serves a file outside the build folder.

Create `vitest.build.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

// Checks of the prerendered site in build/. They need a build, so `npm test` does not run them.
// Run them after `npm run build`, with the same BASE_PATH and SITE_ORIGIN: npm run test:build.
export default defineConfig({
	test: { name: 'build', environment: 'node', include: ['tests/build/**/*.test.ts'] }
});
```

Create `tests/build/prerender.test.ts`:

```ts
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from '#site/catalog/publicShaders.js';
import { prerenderRoutes } from '#site/routeEntries.js';
import { resolveAppRoute } from '#site/routes.js';
import { siteAddress, siteRoot } from '#site/siteAddress.js';

const BUILD = 'build';
// The build reads the same settings in the same way (vite.config.ts), so the two cannot disagree.
const address = siteAddress(loadEnv('production', process.cwd(), ''));
const root = siteRoot(address);
const routes = prerenderRoutes();
const allPaths = Object.values(routes).flat();
const fileOf = (path: string) => join(BUILD, path === '/' ? 'index.html' : `${decodeURIComponent(path)}.html`);
const html = (path: string) => readFileSync(fileOf(path), 'utf8');
const canonical = (text: string) => /<link rel="canonical" href="([^"]*)"/.exec(text)?.[1];
const robots = (text: string) => /<meta name="robots" content="([^"]*)"/.exec(text)?.[1];

if (!existsSync(join(BUILD, 'index.html'))) {
	throw new Error('build/index.html is missing. Run npm run build first, with the same BASE_PATH and SITE_ORIGIN.');
}

function htmlFiles(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return htmlFiles(path);
		return name.endsWith('.html') ? [path] : [];
	});
}

/** An href that leaves the site, or stays inside the base path. */
function insideSite(href: string): boolean {
	if (href.startsWith('./') || href.startsWith('../') || href.startsWith('#')) return true;
	if (/^https?:\/\//.test(href))
		return !href.startsWith(address.origin) || href === root || href.startsWith(`${root}/`);
	if (href.startsWith('/'))
		return !address.basePath || href === address.basePath || href.startsWith(`${address.basePath}/`);
	return true;
}

describe('the prerendered site', () => {
	it('writes one file for each of the 812 paths, plus the 404 fallback', () => {
		expect(allPaths).toHaveLength(812);
		for (const path of allPaths) expect(existsSync(fileOf(path)), path).toBe(true);
		expect(existsSync(join(BUILD, '404.html'))).toBe(true);
	});

	it('writes no page outside the lists, except /dev and the static HTML files', () => {
		const expected = new Set([...allPaths.map(fileOf), join(BUILD, '404.html')]);
		const staticHtml = new Set(htmlFiles('static').map((path) => join(BUILD, path.slice('static/'.length))));
		const extra = htmlFiles(BUILD).filter(
			(path) => !expected.has(path) && !staticHtml.has(path) && !/^build\/dev(\/|\.html$)/.test(path)
		);
		expect(extra).toEqual([]);
	});

	it('gives each page the canonical URL of its route', () => {
		for (const path of allPaths) {
			const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
			expect(canonical(html(path)), path).toBe(`${root}${route.canonicalPath}`);
		}
	});

	it('keeps every href of every page inside the base path', () => {
		for (const path of allPaths) {
			const outside = [...html(path).matchAll(/href="([^"]*)"/g)]
				.map((match) => match[1])
				.filter((href) => !insideSite(href));
			expect(outside, path).toEqual([]);
		}
	});

	it('marks 20 tag pages as indexable and the other 455 as noindex', () => {
		const indexable = routes.tag.filter((path) => robots(html(path))?.startsWith('index'));
		expect(indexable).toHaveLength(20);
		expect(robots(html('/browse/tag/webgl'))).toBe('index, follow, max-image-preview:large');
	});

	it('moves a legacy page with a <noscript> meta refresh only', () => {
		const page = html('/hero/sylva-hero');
		expect(canonical(page)).toBe(`${root}/hero/sylva`);
		expect(page).toMatch(/<noscript><meta http-equiv="refresh" content="0; url=[^"]*hero\/sylva"\/?><\/noscript>/);
		expect(page.replace(/<noscript>.*?<\/noscript>/gs, '')).not.toContain('http-equiv="refresh"');
	});

	it('lists 237 URLs in the sitemap, without / and without a legacy path', () => {
		const sitemap = readFileSync(join(BUILD, 'sitemap.xml'), 'utf8');
		const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
		expect(locs).toHaveLength(237);
		expect(locs.every((loc) => loc.startsWith(`${root}/`))).toBe(true);
		expect(locs).not.toContain(`${root}/`);
		for (const path of routes.legacy) expect(locs).not.toContain(`${root}${path}`);
	});

	it('points robots.txt at the sitemap', () => {
		expect(readFileSync(join(BUILD, 'robots.txt'), 'utf8')).toBe(
			`User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`
		);
	});
});
```

Create `scripts/static-host.mjs`:

```js
// A small static host for build/, as GitHub Pages or Netlify serve it. It maps /a/b to build/a/b,
// build/a/b.html or build/a/b/index.html. Any other path gets build/404.html with status 404.
// vite preview does not serve 404.html, so the post-build probes use this host.
// Usage: node scripts/static-host.mjs <buildDir> <port> [basePath]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const [dir = 'build', port = '6181', base = ''] = process.argv.slice(2);
const root = resolve(dir);
const types = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.svg': 'image/svg+xml',
	'.xml': 'application/xml',
	'.txt': 'text/plain',
	'.json': 'application/json',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2'
};

async function file(path) {
	// A path outside the build folder, such as /../package.json, is never served.
	if (path !== root && !path.startsWith(root + sep)) return null;
	try {
		return (await stat(path)).isFile() ? path : null;
	} catch {
		return null;
	}
}

createServer(async (req, res) => {
	let path = decodeURIComponent(new URL(req.url ?? '/', 'http://host').pathname);
	if (base && path !== base && !path.startsWith(`${base}/`)) path = '/__outside_base__';
	else path = path.slice(base.length) || '/';
	const local = resolve(root, `.${path}`);
	const hit =
		(await file(local)) ??
		(await file(`${local.replace(/[/\\]$/, '')}.html`)) ??
		(await file(join(local, 'index.html')));
	const target = hit ?? join(root, '404.html');
	res.writeHead(hit ? 200 : 404, {
		'content-type': types[extname(target)] ?? 'application/octet-stream'
	});
	res.end(await readFile(target));
}).listen(Number(port), () => console.log(`static host on http://localhost:${port}${base}/`));
```

- [ ] **Step 15: Check the types, the whole test set, the format and the autofixer**

Run:

```bash
npm run check 2>&1 | tail -1
npm test 2>&1 | grep -E 'Test Files|Tests '
npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --check scripts/static-host.mjs tests/build/prerender.test.ts vitest.build.config.ts vite.config.ts src/env.ts src/app.d.ts src/site/routePage.ts src/site/routePage.test.ts src/site/routeFiles.test.ts src/site/sitemap.ts src/site/sitemap.test.ts src/site/siteAddress.ts src/site/siteAddress.test.ts src/site/shell/*.ts src/routes/robots.txt/+server.ts src/routes/sitemap.xml/+server.ts 'src/routes/(site)/+page.ts' 'src/routes/(site)/browse/+page.ts' 'src/routes/(site)/browse/tag/[tag]/+page.ts' 'src/routes/(site)/[category]/+page.ts' 'src/routes/(site)/[category]/[slug]/[[variant]]/+page.ts' 'src/routes/(site)/installation/+page.ts' 'src/routes/(site)/[...rest]/+page.ts'
```

Expected:
- The check: `COMPLETED 1347 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, after the known `legacy/vite.config.js` stack trace.
- `npm test`: `Test Files  114 passed (114)` and `Tests  1553 passed (1553)`. Before this task the counts were 104 files and 1512 tests. The 41 new tests are:
  - 7 in `siteAddress.test.ts`, 1 in `seo.test.ts`, 3 in `routePage.test.ts`, 5 in `routeFiles.test.ts` and 4 in `sitemap.test.ts`.
  - 3 in `siteUrl.test.ts`, 2 in `jsonLd.test.ts`, 2 in `Seo.svelte.test.ts` and 1 in `LegacyRedirect.svelte.test.ts`.
  - 6 in `LegacyQuery.svelte.test.ts` and 2 in `head.ssr.test.ts`.
  - 5 cases in `siteModules.ssr.test.ts`, one for each new module.
- Prettier: `All matched files use Prettier code style!`

Then run the tests of `src/site` with a local `.env` file, and delete the file:

```bash
printf 'BASE_PATH=/from-env\nSITE_ORIGIN=https://env.example\n' > .env
npx vitest run src/site 2>&1 | grep -E "Tests |×"
rm .env
```

Expected: `Tests  168 passed (168)`, with no `×` line.

Run the Svelte autofixer (`svelte-autofixer`, Svelte version `5.61.1`) on each `.svelte` file of this task: `Seo.svelte`, `LegacyRedirect.svelte`, `LegacyQuery.svelte`, `src/routes/dev/+page.svelte` and the 9 `.svelte` files under `src/routes/(site)/`. Expected: no issue, except one on `Seo.svelte`: "`{@html}` can lead to XSS attack". Step 10 explains why that `{@html}` stays.

- [ ] **Step 16: Build without settings and check the build**

Run:

```bash
rm -rf build
npm run build 2>&1 | tail -1
find build -name '*.html' | wc -l
npm run test:build 2>&1 | grep -E 'Test Files|Tests '
grep -c 'data-shell' build/dev/canvas/ribbon-field.html build/index.html
```

Expected:

```
All good!
     949
 Test Files  1 passed (1)
      Tests  8 passed (8)
build/dev/canvas/ribbon-field.html:0
build/index.html:1
```

The 949 HTML files are the 812 paths, `404.html`, 127 `/dev` pages and 9 copies of `static/*.html`. The `/dev` page has no `data-shell` attribute, so the shell does not wrap the parity pages.

- [ ] **Step 17: Build under a base path and probe the 404 page**

Run:

```bash
rm -rf build
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run build 2>&1 | tail -1
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run test:build 2>&1 | grep -E 'Test Files|Tests '
npm run test:build 2>&1 | grep -E '×|Tests '
grep -o '<link rel="canonical"[^>]*>' build/ui-elements/gallery.html
grep -o '<noscript>.*</noscript>' build/hero/sylva-hero.html
cat build/robots.txt
```

Expected:

```
All good!
 Test Files  1 passed (1)
      Tests  8 passed (8)
     × gives each page the canonical URL of its route 4ms
     × moves a legacy page with a <noscript> meta refresh only 1ms
     × lists 237 URLs in the sitemap, without / and without a legacy path 1ms
     × points robots.txt at the sitemap 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
      Tests  4 failed | 4 passed (8)
<link rel="canonical" href="https://example.test/threeui-svelte/ui-elements/gallery"/>
<noscript><meta http-equiv="refresh" content="0; url=../hero/sylva"/></noscript>
User-agent: *
Allow: /

Sitemap: https://example.test/threeui-svelte/sitemap.xml
```

The third command runs the post-build test without the settings. Its 4 failures prove that the test reads the settings and compares the URLs.

Probe the static host on port 6182:

```bash
node scripts/static-host.mjs build 6182 /threeui-svelte > /dev/null 2>&1 &
HOST=$!
sleep 1
for p in /threeui-svelte/ /threeui-svelte/browse /threeui-svelte/hero/sylva-hero /threeui-svelte/mcp /threeui-svelte/browse/tag/isometric /browse '/threeui-svelte/%2e%2e/package.json'; do
	printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:6182$p")" "$p"
done
kill $HOST
BASE_PATH=threeui npx vite build 2>&1 | grep -m1 'BASE_PATH must'
rm -rf build
```

Expected:

```
200 /threeui-svelte/
200 /threeui-svelte/browse
200 /threeui-svelte/hero/sylva-hero
404 /threeui-svelte/mcp
404 /threeui-svelte/browse/tag/isometric
404 /browse
404 /threeui-svelte/%2e%2e/package.json
  Error: BASE_PATH must be empty or start with "/", for example /threeui-svelte. Got "threeui".
```

- [ ] **Step 18: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short | wc -l
git commit -m "Add the site address settings, the route tree, SEO, the sitemap and the 404 route

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: `git status --short | wc -l` prints `48`, plus 5 for the untracked local folders, so `53`. The list holds `D  src/routes/+page.svelte`, `A  src/routes/dev/+page.svelte` and `D  static/robots.txt`.


### Task 2: The stylesheets

This task moves the React stylesheet and the sort toggle stylesheet to `src/site/styles/`. One script then deletes the rules of the removed site parts and the dead rules. The `(site)` layout imports both files once. No file under `src/lib` changes.

The facts come from measurement part B1 and B2 (`.superpowers/plan-drafts/4b/measure-4b-shell.md`). The script is the strip script of B1 with the dead classes of B2 added. Ruling R1 keeps the FAQ rules, so the script does not delete them. One commit holds the move and the script output. Git then still sees a rename, at 64%.

**Files:**
- Move with `git mv`:
  - `legacy/src/styles.css` to `src/site/styles/site.css`
  - `legacy/src/components/browse-sort-toggle.css` to `src/site/styles/browse-sort-toggle.css`
- Modify: `src/routes/(site)/+layout.svelte` (two import lines)
- Create: nothing else. The strip script runs from a heredoc and is not saved.
- Delete: nothing
- Test: `src/site/styles/siteStyles.test.ts`

**Interfaces:**
- Consumes, from Task 1: `src/routes/(site)/+layout.svelte`, which starts with the line `<script lang="ts">`.
- Consumes: `postcss` 8.5.35 in `node_modules`, as a dependency of Vite. It is not a direct dependency in `package.json`. The script loads it with `createRequire`.
- Produces:
  - `src/site/styles/site.css` (3,704 lines) without a rule for a removed part or a dead class. It keeps the FAQ rules `browse-faq`, `browse-faq__intro`, `browse-faq__items` and `browse-page--with-faq`.
  - `src/site/styles/browse-sort-toggle.css` (62 lines, unchanged).
  - The `(site)` layout loads both files: `import '#site/styles/site.css';` and `import '#site/styles/browse-sort-toggle.css';`. The `/dev/` pages do not load them.

- [ ] **Step 1: Write the test**

The test reads the files as text. It checks three facts. No class of a removed part is left. The shell classes and the FAQ classes stay. Only the `(site)` layout imports the files. The root layout `src/routes/+layout.svelte` must not import a stylesheet, because it wraps the `/dev/` pages too.

Create `src/site/styles/siteStyles.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the test and see it fail**

```bash
npx vitest run --project jsdom src/site/styles
```

Expected:

```
 FAIL  |jsdom| src/site/styles/siteStyles.test.ts [ src/site/styles/siteStyles.test.ts ]
Error: ENOENT: no such file or directory, open 'src/site/styles/site.css'
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 3: Move the two stylesheets**

```bash
mkdir -p src/site/styles
git mv legacy/src/styles.css src/site/styles/site.css
git mv legacy/src/components/browse-sort-toggle.css src/site/styles/browse-sort-toggle.css
wc -l src/site/styles/site.css src/site/styles/browse-sort-toggle.css
```

Expected:

```
    5773 src/site/styles/site.css
      62 src/site/styles/browse-sort-toggle.css
    5835 total
```

`legacy/src/components/BrowsePage.tsx` still imports `./browse-sort-toggle.css`. Nothing builds or checks `legacy/`, so the broken import does no harm.

- [ ] **Step 4: Delete the rules of the removed parts and the dead rules**

The script parses `site.css` with postcss. Do not edit `site.css` by hand, and do not run Prettier on it.

What the script does:

1. If a selector names a class of one of these groups outside `:not(...)`, the selector is removed:
   - The 17 removed families of measurement B1, by prefix. The list `REMOVED` in the script holds them.
   - The capture page of the spec "Removed" list, by the prefix `capture-`.
   - The 17 dead classes of measurement B2. The FAQ classes are not in this list (ruling R1).
2. If all selectors of a rule are removed, the script deletes the rule. If only some are removed, the rule keeps the other selectors.
3. It deletes each `@media` or `@supports` block that the pass leaves empty.
4. If no kept declaration names a `@keyframes` block of a removed part, it deletes the block.
5. If a kept selector still names a removed class, also inside `:not(...)`, it stops with an error and writes nothing.
6. It collapses three or more line breaks into two.

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// postcss is in node_modules as a dependency of Vite. It is not a direct dependency.
const postcss = createRequire(`${process.cwd()}/package.json`)('postcss');
const FILE = 'src/site/styles/site.css';

// The removed site parts (measurement B1). A class that starts with one of these names is removed.
const REMOVED = [
	'pricing-', 'pro-', 'sponsorship-', 'purchase-', 'account-', 'mcp-', 'auth-', 'feedback-', 'commerce-',
	'legal-', 'monitoring-', 'doc-promos', 'google-', 'sponsor-', 'beta-', 'become-', 'rail-promos'
];
// The dead classes that no kept component renders (measurement B2). The FAQ classes stay (ruling R1).
const DEAD = new Set([
	'sidebar-promos-mobile', 'rail-section-label', 'search-pro-badge', 'skill-source', 'status-tag', 'threeui-mount',
	'cross-beam-canvas', 'grid-illustrations', 'hypnotic-loops', 'isometric-motion-grid', 'mechanical-keyboard',
	'retro-metallic', 'scalability-bricks', 'sunset-valley-canvas', 'sunset-valley-scene', 'terrain-plume-canvas',
	'terrain-plume-component'
]);
const isGone = (name) => REMOVED.some((prefix) => name.startsWith(prefix)) || name.startsWith('capture-') || DEAD.has(name);

// A class inside :not(...) does not make a selector match, so the scan skips :not groups.
function withoutNot(selector) {
	let out = '';
	for (let i = 0; i < selector.length; i += 1) {
		if (!selector.startsWith(':not(', i)) {
			out += selector[i];
			continue;
		}
		let depth = 0;
		for (i += 4; i < selector.length; i += 1) {
			if (selector[i] === '(') depth += 1;
			else if (selector[i] === ')' && --depth === 0) break;
		}
	}
	return out;
}
const classes = (selector) => [...selector.matchAll(/\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g)].map((match) => match[1]);
const gone = (selector) => classes(withoutNot(selector)).some(isGone);
const inKeyframes = (node) => {
	for (let parent = node.parent; parent; parent = parent.parent) {
		if (parent.type === 'atrule' && /keyframes$/i.test(parent.name)) return true;
	}
	return false;
};

const before = readFileSync(FILE, 'utf8');
const root = postcss.parse(before, { from: FILE });
let deleted = 0;
let trimmed = 0;
root.walkRules((rule) => {
	if (inKeyframes(rule)) return;
	const kept = rule.selectors.filter((selector) => !gone(selector));
	if (kept.length === 0) {
		rule.remove();
		deleted += 1;
	} else if (kept.length < rule.selectors.length) {
		rule.selectors = kept;
		trimmed += 1;
	}
});

// Delete @media and @supports blocks that the pass left empty, innermost first.
let emptyAtRules = 0;
for (let changed = true; changed; ) {
	changed = false;
	root.walkAtRules((at) => {
		if (/keyframes$/i.test(at.name) || !at.nodes) return;
		if (at.nodes.every((node) => node.type === 'comment')) {
			at.remove();
			emptyAtRules += 1;
			changed = true;
		}
	});
}

// Delete the keyframes of a removed part that no kept declaration names.
const values = [];
root.walkDecls((decl) => {
	if (!inKeyframes(decl)) values.push(decl.value);
});
const used = values.join('\n');
const keyframes = [];
root.walkAtRules(/keyframes$/i, (at) => {
	const name = at.params.trim();
	if (isGone(name) && !new RegExp(`(^|[\\s,])${name}($|[\\s,;])`, 'm').test(used)) {
		keyframes.push(name);
		at.remove();
	}
});

// Every class that a kept selector names must be kept.
const left = [];
root.walkRules((rule) => {
	if (!inKeyframes(rule)) left.push(...rule.selectors.filter((selector) => classes(selector).some(isGone)));
});
if (left.length) throw new Error(`kept selectors still name a removed class: ${left.join(' | ')}`);

const after = root.toString().replace(/\n{3,}/g, '\n\n');
writeFileSync(FILE, after);
console.log(
	JSON.stringify({
		linesBefore: before.split('\n').length,
		linesAfter: after.split('\n').length,
		deleted,
		trimmed,
		emptyAtRules,
		keyframes
	})
);
EOF
```

Expected:

```
{"linesBefore":5774,"linesAfter":3705,"deleted":292,"trimmed":11,"emptyAtRules":2,"keyframes":["purchase-status-pulse"]}
```

The script counts the parts of a split on line breaks, so it gives one more line than `wc -l`. Check the result:

```bash
wc -l src/site/styles/site.css
grep -c 'browse-faq' src/site/styles/site.css
grep -cE '\.(pricing|pro|sponsor|purchase|account|mcp|auth|capture)-' src/site/styles/site.css
```

Expected: `3704 src/site/styles/site.css`, then `15`, then `0`.

- [ ] **Step 5: Check that Git still sees the renames**

```bash
git add src/site/styles
git diff --cached -M --summary -- legacy/src src/site/styles
```

Expected:

```
 rename {legacy/src/components => src/site/styles}/browse-sort-toggle.css (100%)
 rename legacy/src/styles.css => src/site/styles/site.css (64%)
```

If the similarity of `site.css` is under 50%, stop and report it. Git then shows a delete and an add, and `git log --follow` loses the React history.

- [ ] **Step 6: Import the stylesheets in the `(site)` layout**

The two imports go at the top of the script block of the layout. The script checks the count of the anchor before it writes.

```bash
python3 - <<'EOF'
path = 'src/routes/(site)/+layout.svelte'
text = open(path).read()
anchor = '<script lang="ts">\n'
if text.count(anchor) != 1:
    raise SystemExit(f'{path}: expected 1 anchor, found {text.count(anchor)}')
text = text.replace(anchor, anchor + "\timport '#site/styles/site.css';\n\timport '#site/styles/browse-sort-toggle.css';\n")
open(path, 'w').write(text)
print('imports added')
EOF
sed -n '1,3p' 'src/routes/(site)/+layout.svelte'
```

Expected:

```
imports added
<script lang="ts">
	import '#site/styles/site.css';
	import '#site/styles/browse-sort-toggle.css';
```

- [ ] **Step 7: Run the test and see it pass**

```bash
npx vitest run --project jsdom src/site/styles
```

Expected: `Tests  3 passed (3)`.

- [ ] **Step 8: Run all tests, the check and the build**

```bash
npx vitest run
npm run check
npm run build
```

Expected:

- Vitest: `Test Files  115 passed (115)` and `Tests  1556 passed (1556)`. Task 1 ends at 114 files and 1553 tests.
- Check: `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. The line holds `COMPLETED 1348 FILES`. Task 1 ends at 1347. The stack trace about `legacy/vite.config.js` comes first. It is known noise.
- Build: `Wrote site to "build"`, then `All good!` from publint.

- [ ] **Step 9: Check that the stylesheet reaches the site pages and not the `/dev/` pages**

```bash
css=$(grep -o '_app/immutable/assets/[^"]*\.css' build/browse.html | sort -u)
echo "$css"
grep -c 'browse-sort-toggle' "build/$css"
grep -rl "$(basename "$css")" build/dev | wc -l
```

Expected: one file name, such as `_app/immutable/assets/2.BowOoWtk.css`. Then `1`, because the one file holds both stylesheets. Then `0`, because no `/dev/` page links it. The hash in the file name can differ.

- [ ] **Step 10: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Move the site stylesheets and delete the rules of the removed parts

The React styles.css and browse-sort-toggle.css move to src/site/styles.
One postcss pass deletes the rules of the 17 removed families, the capture
page and 17 dead classes. The FAQ rules stay. The (site) layout imports
both files, so the /dev/ pages do not load them.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected `git status --short` before the commit:

```
R  legacy/src/components/browse-sort-toggle.css -> src/site/styles/browse-sort-toggle.css
R  legacy/src/styles.css -> src/site/styles/site.css
M  src/routes/(site)/+layout.svelte
A  src/site/styles/siteStyles.test.ts
```

After the commit, `git show --summary -M HEAD` must show `rename legacy/src/styles.css => src/site/styles/site.css (64%)`.


### Task 3: The theme and the document head

This task gives the site its theme. `src/app.html` gets the inline theme script of React, the favicon, the theme color and the font tags. A `Theme` class holds the mode and the two palettes. `ThemeButtons.svelte` renders the three buttons. The buttons need three icons, so this task also creates `Icon.svelte` with all kept icons.

**Files:**
- Create:
  - `src/site/shell/Icon.svelte`
  - `src/site/theme.svelte.ts`
  - `src/site/shell/ThemeButtons.svelte`
  - `src/site/test-utils/ThemeHost.svelte`
- Modify:
  - `src/app.html` (whole file)
  - `src/site/siteModules.ssr.test.ts` (one anchored replacement)
- Test:
  - `src/site/shell/Icon.svelte.test.ts`
  - `src/site/theme.svelte.test.ts`
  - `src/site/shell/ThemeButtons.svelte.test.ts`
  - `src/site/shell/theme.ssr.test.ts`

**Interfaces:**
- Consumes, from plan 4a, `src/site/theme.ts`: `type ThemeMode`, `type ThemePalette`, `THEME_PALETTE_LABELS`, the three storage keys, `nextThemePalette`, `resolveScheme`, `applyAppearance`, `readStoredTheme` and `readStoredPalette`.
- Consumes, from Task 1: the list in `src/site/siteModules.ssr.test.ts` that ends with `'./shell/siteUrl.ts'`.
- Produces:
  - `src/site/shell/Icon.svelte`: the module export `type IconName = 'search' | 'chevron' | 'maximize' | 'menu' | 'ellipsis' | 'sun' | 'moon' | 'system' | 'restart' | 'copy' | 'eye' | 'toc' | 'check' | 'github'`. The props are `{ name: IconName } & SVGAttributes<SVGSVGElement>`. The other props go on the `svg`.
  - `src/site/theme.svelte.ts`:
    - `class Theme` with the state `mode`, `lightPalette` and `darkPalette`, and the derived `scheme`, `palette` and `paletteLabel`.
    - `load(): void` reads `localStorage`. Call it in the browser only.
    - `select(mode: ThemeMode): void`.
    - `apply(): void` writes the attributes of `<html>`.
    - `getTheme(): Theme` and `setTheme(theme: Theme): Theme`, from `createContext`.
  - `src/site/shell/ThemeButtons.svelte`: the prop `{ compact?: boolean }`. It reads the theme from the context.

- [ ] **Step 1: Write the icon test**

Create `src/site/shell/Icon.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import Icon, { type IconName } from './Icon.svelte';

const LINE_ICONS: IconName[] = [
	'search',
	'chevron',
	'maximize',
	'menu',
	'sun',
	'moon',
	'system',
	'restart',
	'copy',
	'eye',
	'toc',
	'check'
];

function render(name: IconName, rest: Record<string, string> = {}) {
	const app = mount(Icon, { target: document.body, props: { name, ...rest } });
	flushSync();
	const svg = document.body.querySelector('svg')!;
	return { app, svg };
}

describe('Icon', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test.each(LINE_ICONS)('draws the line icon %s at 16 px with a 24 px view box', (name) => {
		const { app, svg } = render(name);
		expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
		expect(svg.getAttribute('width')).toBe('16');
		expect(svg.getAttribute('stroke')).toBe('currentColor');
		expect(svg.getAttribute('stroke-width')).toBe('1.5');
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(svg.children.length).toBeGreaterThan(0);
		unmount(app);
	});

	test('draws the filled ellipsis and GitHub icons', () => {
		const ellipsis = render('ellipsis');
		expect(ellipsis.svg.getAttribute('viewBox')).toBe('0 0 16 16');
		expect(ellipsis.svg.querySelectorAll('circle')).toHaveLength(3);
		unmount(ellipsis.app);
		const github = render('github');
		expect(github.svg.getAttribute('width')).toBe('18');
		expect(github.svg.getAttribute('fill')).toBe('currentColor');
		unmount(github.app);
	});

	test('puts the class and the style of the caller on the svg', () => {
		const { app, svg } = render('chevron', { class: 'chev', style: 'opacity: 0.7' });
		expect(svg.getAttribute('class')).toBe('chev');
		expect(svg.style.opacity).toBe('0.7');
		unmount(app);
	});
});
```

- [ ] **Step 2: Run the test and see it fail**

```bash
npx vitest run --project jsdom src/site/shell/Icon
```

Expected: `Failed to resolve import "./Icon.svelte"`, then `Test Files  1 failed (1)` and `Tests  no tests`.

- [ ] **Step 3: Write the icon component**

The paths are the paths of `legacy/src/components/icons.tsx`. `LockIcon`, `MailIcon`, `MinusIcon` and `PlusIcon` have no user in the port, so they are not here. Do not run Prettier on the GitHub path.

Create `src/site/shell/Icon.svelte`:

```svelte
<script lang="ts" module>
	/** The icons of legacy/src/components/icons.tsx that the site uses. */
	export type IconName =
		| 'search'
		| 'chevron'
		| 'maximize'
		| 'menu'
		| 'ellipsis'
		| 'sun'
		| 'moon'
		| 'system'
		| 'restart'
		| 'copy'
		| 'eye'
		| 'toc'
		| 'check'
		| 'github';
</script>

<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';

	// The rest props (class, style) go on the svg, as the React icons spread their props.
	let { name, ...rest }: { name: IconName } & SVGAttributes<SVGSVGElement> = $props();
</script>

{#if name === 'ellipsis'}
	<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...rest}>
		<circle cx="3" cy="8" r="1.15" />
		<circle cx="8" cy="8" r="1.15" />
		<circle cx="13" cy="8" r="1.15" />
	</svg>
{:else if name === 'github'}
	<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
		<path
			d="M12 2C6.48 2 2 6.59 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 7.01a9.3 9.3 0 0 1 2.5.35c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.89 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.25C22 6.59 17.52 2 12 2Z"
		/>
	</svg>
{:else}
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		{...rest}
	>
		{#if name === 'search'}
			<path d="M17 17l4 4" />
			<path d="M19 11a8 8 0 1 0-16 0 8 8 0 0 0 16 0Z" />
		{:else if name === 'chevron'}
			<path d="m9 6 6 6-6 6" />
		{:else if name === 'maximize'}
			<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
		{:else if name === 'menu'}
			<path d="M4 7h16M4 12h16M4 17h16" />
		{:else if name === 'sun'}
			<circle cx="12" cy="12" r="3.5" />
			<path
				d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"
			/>
		{:else if name === 'moon'}
			<path d="M20.2 15.3A8.8 8.8 0 0 1 8.7 3.8 9 9 0 1 0 20.2 15.3Z" />
		{:else if name === 'system'}
			<rect x="3" y="4" width="18" height="13" rx="2" />
			<path d="M8 21h8M12 17v4" />
		{:else if name === 'restart'}
			<path d="M20.49 15A9 9 0 1 1 20.29 8.5" />
			<path d="M15 9h3c1.41 0 2.12 0 2.56-.44C21 8.12 21 7.41 21 6V3" />
		{:else if name === 'copy'}
			<rect x="8" y="8" width="12" height="12" rx="2" />
			<path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
		{:else if name === 'eye'}
			<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
			<circle cx="12" cy="12" r="2.5" />
		{:else if name === 'toc'}
			<path
				d="M3.89 20.11C2.5 18.72 2.5 16.48 2.5 12s0-6.72 1.39-8.11C5.28 2.5 7.52 2.5 12 2.5s6.72 0 8.11 1.39C21.5 5.28 21.5 7.52 21.5 12s0 6.72-1.39 8.11C18.72 21.5 16.48 21.5 12 21.5s-6.72 0-8.11-1.39Z"
			/>
			<path d="M9.5 2.5v19M13 7.5h5M13 12h5" />
		{:else if name === 'check'}
			<path d="m5 12 4 4L19 6" />
		{/if}
	</svg>
{/if}
```

- [ ] **Step 4: Run the test and see it pass**

```bash
npx vitest run --project jsdom src/site/shell/Icon
```

Expected: `Tests  14 passed (14)`.

- [ ] **Step 5: Write the theme tests**

The test host does the work that the layout does in Task 5: it sets the context, loads the storage and applies the attributes.

Create `src/site/test-utils/ThemeHost.svelte`:

```svelte
<script lang="ts">
	import { Theme, setTheme } from '../theme.svelte.js';
	import ThemeButtons from '../shell/ThemeButtons.svelte';

	// The test host does what the (site) layout does: set the context, load the storage, apply.
	let { compact = false, load = true }: { compact?: boolean; load?: boolean } = $props();

	const theme = setTheme(new Theme());
	// svelte-ignore state_referenced_locally
	if (load) theme.load();
	$effect(() => theme.apply());
</script>

<ThemeButtons {compact} />
<output>{theme.scheme} {theme.paletteLabel}</output>
```

The first test file also runs the inline script of `src/app.html`. It checks that the script and the `Theme` class write the same attributes.

Create `src/site/theme.svelte.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import ThemeHost from './test-utils/ThemeHost.svelte';

type Listener = (event: Event) => void;

// A matchMedia stub for prefers-color-scheme. Svelte's listener needs an event object.
function installColorScheme(dark: boolean) {
	const listeners = new Set<Listener>();
	const media = {
		get matches() {
			return dark;
		},
		media: '(prefers-color-scheme: dark)',
		addEventListener: (_: string, listener: Listener) => listeners.add(listener),
		removeEventListener: (_: string, listener: Listener) => listeners.delete(listener)
	};
	vi.stubGlobal('matchMedia', vi.fn(() => media));
	return {
		set(next: boolean) {
			dark = next;
			listeners.forEach((listener) => listener(new Event('change')));
		}
	};
}

const root = document.documentElement;
const attrs = () => [root.dataset.theme, root.dataset.scheme, root.dataset.palette];
const clearAttrs = () => {
	delete root.dataset.theme;
	delete root.dataset.scheme;
	delete root.dataset.palette;
};
const button = (label: string) =>
	[...document.querySelectorAll('button')].find((element) => element.textContent?.trim() === label)!;
const output = () => document.querySelector('output')!.textContent;

// The inline script of src/app.html, run as the browser runs it before the first paint.
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('src/app.html', 'utf8'))![1];
const runInlineScript = () => new Function(inlineScript)();

describe('Theme', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		clearAttrs();
	});

	test('defaults to dark mono and writes the attributes', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(['dark', 'dark', 'mono']);
		expect(output()).toBe('dark Monotone');
		unmount(app);
	});

	test('reads the stored mode and palettes', () => {
		installColorScheme(false);
		localStorage.setItem('threeui-theme', 'light');
		localStorage.setItem('threeui-palette-light', 'moss');
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'moss']);
		expect(output()).toBe('light Moss');
		unmount(app);
	});

	test('a click on the active button cycles its palette and stores it', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		button('Dark').click();
		flushSync();
		expect(attrs()).toEqual(['dark', 'dark', 'sepia']);
		expect(localStorage.getItem('threeui-palette-dark')).toBe('sepia');
		button('Light').click();
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'mono']);
		expect(localStorage.getItem('threeui-theme')).toBe('light');
		unmount(app);
	});

	test('system mode follows prefers-color-scheme and removes data-theme', () => {
		const scheme = installColorScheme(false);
		localStorage.setItem('threeui-palette-dark', 'azure');
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		button('System').click();
		flushSync();
		expect(attrs()).toEqual([undefined, 'light', 'mono']);
		scheme.set(true);
		flushSync();
		expect(attrs()).toEqual([undefined, 'dark', 'azure']);
		expect(output()).toBe('dark Azure');
		expect(button('System').getAttribute('aria-pressed')).toBe('true');
		unmount(app);
	});

	test('a storage error keeps the choice for the page', () => {
		installColorScheme(false);
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		button('Light').click();
		flushSync();
		expect(attrs()).toEqual(['light', 'light', 'mono']);
		vi.restoreAllMocks();
		unmount(app);
	});
});

describe('the inline script of app.html', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		clearAttrs();
	});

	const cases: [string, Record<string, string>, boolean][] = [
		['nothing stored', {}, false],
		['light with a palette', { 'threeui-theme': 'light', 'threeui-palette-light': 'moss' }, false],
		['dark with a palette', { 'threeui-theme': 'dark', 'threeui-palette-dark': 'mauve' }, false],
		['system on a dark screen', { 'threeui-theme': 'system', 'threeui-palette-dark': 'azure' }, true],
		['system on a light screen', { 'threeui-theme': 'system', 'threeui-palette-light': 'sepia' }, false],
		['values that are not valid', { 'threeui-theme': 'blue', 'threeui-palette-dark': 'pink' }, false]
	];

	test.each(cases)('writes the same attributes as the Theme class: %s', (_, stored, dark) => {
		installColorScheme(dark);
		for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value);
		runInlineScript();
		const fromScript = attrs();
		clearAttrs();
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		expect(attrs()).toEqual(fromScript);
		unmount(app);
	});

	test('falls back to dark mono when storage throws', () => {
		installColorScheme(false);
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('denied');
		});
		runInlineScript();
		expect(attrs()).toEqual(['dark', 'dark', 'mono']);
		vi.restoreAllMocks();
	});
});
```

Create `src/site/shell/ThemeButtons.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import ThemeHost from '../test-utils/ThemeHost.svelte';

const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.theme-button')];
const describeButton = (button: HTMLButtonElement) => ({
	text: button.textContent?.trim(),
	label: button.getAttribute('aria-label'),
	pressed: button.getAttribute('aria-pressed'),
	title: button.title,
	active: button.classList.contains('active')
});

describe('ThemeButtons', () => {
	beforeEach(() => {
		localStorage.clear();
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the three buttons of React, with the dark button active', () => {
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		const group = document.querySelector('.theme-buttons')!;
		expect(group.getAttribute('role')).toBe('group');
		expect(group.getAttribute('aria-label')).toBe('Appearance');
		expect(group.classList.contains('compact')).toBe(false);
		expect(buttons().map(describeButton)).toEqual([
			{ text: 'Light', label: 'Use light mode', pressed: 'false', title: 'Light', active: false },
			{
				text: 'Dark',
				label: 'Dark mode, Monotone. Click to cycle palette',
				pressed: 'true',
				title: 'Dark · Monotone',
				active: true
			},
			{ text: 'System', label: 'Follow system appearance', pressed: 'false', title: 'System', active: false }
		]);
		expect(buttons().map((button) => button.type)).toEqual(['button', 'button', 'button']);
		expect(buttons().every((button) => button.querySelector('svg[aria-hidden="true"]'))).toBe(true);
		unmount(app);
	});

	test('names the next palette after a click on the active button', () => {
		const app = mount(ThemeHost, { target: document.body });
		flushSync();
		buttons()[1].click();
		flushSync();
		expect(describeButton(buttons()[1]).label).toBe('Dark mode, Sepia. Click to cycle palette');
		buttons()[0].click();
		flushSync();
		expect(describeButton(buttons()[0])).toMatchObject({
			label: 'Light mode, Monotone. Click to cycle palette',
			title: 'Light · Monotone',
			active: true
		});
		expect(describeButton(buttons()[1])).toMatchObject({ label: 'Use dark mode', title: 'Dark', active: false });
		unmount(app);
	});

	test('adds the compact class for the top bar', () => {
		const app = mount(ThemeHost, { target: document.body, props: { compact: true } });
		flushSync();
		expect(document.querySelector('.theme-buttons')!.classList.contains('compact')).toBe(true);
		unmount(app);
	});
});
```

Create `src/site/shell/theme.ssr.test.ts`:

```ts
import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import ThemeHost from '../test-utils/ThemeHost.svelte';

test('the theme buttons render on the server with the defaults', () => {
	const { body } = render(ThemeHost, { props: { load: false } });
	expect(body).toContain('dark Monotone');
	expect(body).toMatch(/aria-label="Dark mode, Monotone. Click to cycle palette" aria-pressed="true"/);
	expect(body).toContain('aria-label="Use light mode" aria-pressed="false"');
});
```

In `src/site/siteModules.ssr.test.ts`, make this replacement (1 match):

```ts
				'./shell/siteUrl.ts'
```

becomes

```ts
				'./shell/siteUrl.ts',
				'./theme.svelte.ts'
```

- [ ] **Step 6: Run the tests and see them fail**

```bash
npx vitest run src/site/theme.svelte.test.ts src/site/shell/ThemeButtons.svelte.test.ts src/site/shell/theme.ssr.test.ts src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  4 failed (4)` and `Tests  1 failed | 21 passed (22)`. Three files cannot import `../theme.svelte.js`. The failed test is `finds the site modules`.

- [ ] **Step 7: Write the theme class**

The class adds state to the functions of `theme.ts`. It does not compute the scheme or write the attributes a second time: `resolveScheme` and `applyAppearance` do that. `MediaQuery` from `svelte/reactivity` follows `prefers-color-scheme`. On the server it gives the fallback `false`.

Create `src/site/theme.svelte.ts`:

```ts
import { createContext } from 'svelte';
import { MediaQuery } from 'svelte/reactivity';
import {
	applyAppearance,
	DARK_PALETTE_STORAGE_KEY,
	LIGHT_PALETTE_STORAGE_KEY,
	nextThemePalette,
	readStoredPalette,
	readStoredTheme,
	resolveScheme,
	THEME_PALETTE_LABELS,
	THEME_STORAGE_KEY,
	type ThemeMode,
	type ThemePalette
} from './theme.js';

function store(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// The choice still applies when storage is unavailable, as in React.
	}
}

/** The site theme: the mode, one palette for each scheme, and the system scheme. */
export class Theme {
	mode = $state<ThemeMode>('dark');
	lightPalette = $state<ThemePalette>('mono');
	darkPalette = $state<ThemePalette>('mono');
	// On the server, MediaQuery gives the fallback, so the server renders the dark scheme.
	#prefersDark = new MediaQuery('(prefers-color-scheme: dark)', false);

	scheme = $derived(resolveScheme(this.mode, this.#prefersDark.current));
	palette = $derived(this.scheme === 'dark' ? this.darkPalette : this.lightPalette);
	paletteLabel = $derived(THEME_PALETTE_LABELS[this.palette]);

	/** Reads localStorage. Call it in the browser only. The server keeps the defaults. */
	load() {
		this.mode = readStoredTheme();
		this.lightPalette = readStoredPalette(LIGHT_PALETTE_STORAGE_KEY);
		this.darkPalette = readStoredPalette(DARK_PALETTE_STORAGE_KEY);
	}

	/** A click on a theme button. A click on the active light or dark button cycles its palette. */
	select(mode: ThemeMode) {
		if (mode !== 'system' && mode === this.mode) {
			if (mode === 'light') {
				this.lightPalette = nextThemePalette(this.lightPalette);
				store(LIGHT_PALETTE_STORAGE_KEY, this.lightPalette);
			} else {
				this.darkPalette = nextThemePalette(this.darkPalette);
				store(DARK_PALETTE_STORAGE_KEY, this.darkPalette);
			}
			return;
		}
		this.mode = mode;
		store(THEME_STORAGE_KEY, mode);
	}

	/** Writes data-theme, data-scheme and data-palette on <html>, as the script in app.html does. */
	apply() {
		applyAppearance(this.mode, this.lightPalette, this.darkPalette, this.#prefersDark.current);
	}
}

export const [getTheme, setTheme] = createContext<Theme>();
```

- [ ] **Step 8: Write the theme buttons**

Create `src/site/shell/ThemeButtons.svelte`:

```svelte
<script lang="ts">
	import { getTheme } from '../theme.svelte.js';
	import type { ThemeMode } from '../theme.js';
	import Icon, { type IconName } from './Icon.svelte';

	let { compact = false }: { compact?: boolean } = $props();

	const theme = getTheme();
	const BUTTONS: readonly { mode: ThemeMode; icon: IconName; label: string }[] = [
		{ mode: 'light', icon: 'sun', label: 'Light' },
		{ mode: 'dark', icon: 'moon', label: 'Dark' },
		{ mode: 'system', icon: 'system', label: 'System' }
	];

	// The active light or dark button names its palette, and a click on it cycles the palette.
	function ariaLabel(mode: ThemeMode, label: string) {
		if (mode === 'system') return 'Follow system appearance';
		return theme.mode === mode
			? `${label} mode, ${theme.paletteLabel}. Click to cycle palette`
			: `Use ${mode} mode`;
	}

	function title(mode: ThemeMode, label: string) {
		return mode !== 'system' && theme.mode === mode ? `${label} · ${theme.paletteLabel}` : label;
	}
</script>

<div class={['theme-buttons', compact && 'compact']} role="group" aria-label="Appearance">
	{#each BUTTONS as button (button.mode)}
		<button
			class={['theme-button', theme.mode === button.mode && 'active']}
			type="button"
			aria-label={ariaLabel(button.mode, button.label)}
			aria-pressed={theme.mode === button.mode}
			title={title(button.mode, button.label)}
			onclick={() => theme.select(button.mode)}
		>
			<Icon name={button.icon} />
			<span>{button.label}</span>
		</button>
	{/each}
</div>
```

- [ ] **Step 9: Run the tests again**

```bash
npx vitest run src/site/theme.svelte.test.ts src/site/shell/ThemeButtons.svelte.test.ts src/site/shell/theme.ssr.test.ts src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  1 failed | 3 passed (4)` and `Tests  27 passed (27)`. `theme.svelte.test.ts` stops with `TypeError: Cannot read properties of null (reading '1')`, because `app.html` has no inline script.

- [ ] **Step 10: Write `src/app.html`**

The script is `legacy/index.html:15-37` without a change. It stands before `%sveltekit.head%`, so it runs before the stylesheets. The script must not contain the text `%sveltekit.`, because SvelteKit replaces the first match. The favicon uses `%sveltekit.assets%`, so it works under `BASE_PATH`. The theme color is the page color of the dark monotone palette (`site.css`, `--page: #050608`). There is no Google Analytics tag.

Replace the whole file `src/app.html`:

```html
<!doctype html>
<html lang="en" data-theme="dark">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<script>
			(() => {
				const root = document.documentElement;
				const palettes = new Set(["mono", "sepia", "azure", "moss", "mauve"]);
				try {
					const savedTheme = localStorage.getItem("threeui-theme");
					const lightPalette = localStorage.getItem("threeui-palette-light");
					const darkPalette = localStorage.getItem("threeui-palette-dark");
					const mode = savedTheme === "light" || savedTheme === "system" ? savedTheme : "dark";
					if (mode === "system") root.removeAttribute("data-theme");
					else root.dataset.theme = mode;
					const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
					const scheme = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
					root.dataset.scheme = scheme;
					const palette = scheme === "dark" ? darkPalette : lightPalette;
					root.dataset.palette = palettes.has(palette) ? palette : "mono";
				} catch {
					root.dataset.theme = "dark";
					root.dataset.scheme = "dark";
					root.dataset.palette = "mono";
				}
			})();
		</script>
		<meta name="theme-color" content="#050608" />
		<link rel="icon" href="%sveltekit.assets%/threeui-mark.svg" type="image/svg+xml" />
		<link rel="preconnect" href="https://fonts.googleapis.com" />
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
		<link
			href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
			rel="stylesheet"
		/>
		%sveltekit.head%
	</head>
	<body data-sveltekit-preload-data="hover">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
```

- [ ] **Step 11: Run the tests and see them pass**

```bash
npx vitest run src/site/theme.svelte.test.ts src/site/shell/ThemeButtons.svelte.test.ts src/site/shell/theme.ssr.test.ts src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  4 passed (4)` and `Tests  39 passed (39)`.

- [ ] **Step 12: Run all tests, the check and the build**

```bash
npx vitest run
npm run check
npm run build
```

Expected:

- Vitest: `Test Files  119 passed (119)` and `Tests  1587 passed (1587)`.
- Check: `COMPLETED 1356 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- Build: `Wrote site to "build"`, then `All good!`.

- [ ] **Step 13: Check the parity pairs that the theme can change**

`app.html` also wraps the `/dev/` pages. The script sets `data-theme="dark"` there. Three modules of `src/lib` read that attribute in automatic mode. 19 parity pairs use these modules without an explicit mode prop. Run them.

```bash
npm run build
PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/run.mjs flux-vortex flow-field nebula fluid-field halftone-flow ember-storm engraved-certificate expanse-field logic-core dimensional-field cloud-field data-field topology-field void-field performance-gauges skeuomorphic-toggle-modern skeuomorphic-toggle-shader skeuomorphic-toggle-glass skeuomorphic-toggle
```

The run needs the React reference in `../threeui-svelte-react-reference`, and it takes several minutes.

Expected: the last line of each pair starts with `match`. In the dry run, 15 pairs gave `match` in the first run. `flux-vortex` failed on a blocked script from `unpkg.com`. `fluid-field` and `expanse-field` gave `random calls differ: result not valid`. `engraved-certificate` had a capture timeout. All 4 gave `match` with `0.00%` in a second run. The same run on the old `app.html` also had such results (`data-field`, `performance-gauges`).

If a pair fails, run that pair again. If it fails again, run it on the commit before this task and compare the two results.

- [ ] **Step 14: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the site theme and the document head

app.html gets the inline theme script of React, the favicon, the theme color
and the JetBrains Mono tags. The Theme class adds state to theme.ts, and
ThemeButtons renders the three buttons. Icon.svelte holds the kept icons.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```


### Task 4: The shell parts

This task creates the parts that the layout and the sidebar use: the shell state, the brand mark, the GitHub star link and the page footer. The layout does not render them yet. Task 5 does that.

**Files:**
- Create:
  - `src/site/shell/shell.svelte.ts`
  - `src/site/shell/BrandMark.svelte`
  - `src/site/shell/github.ts`
  - `src/site/shell/GitHubStars.svelte`
  - `src/site/shell/MainContentFooter.svelte`
- Modify: `src/site/siteModules.ssr.test.ts` (one anchored replacement)
- Test:
  - `src/site/shell/shell.svelte.test.ts`
  - `src/site/shell/BrandMark.svelte.test.ts`
  - `src/site/shell/GitHubStars.svelte.test.ts`
  - `src/site/shell/MainContentFooter.svelte.test.ts`

**Interfaces:**
- Consumes, from Task 3: `Icon.svelte` with `name="github"`, and the line `'./theme.svelte.ts'` in `src/site/siteModules.ssr.test.ts`.
- Consumes, from Task 1: `siteHref(path: string): string` from `src/site/shell/siteUrl.ts`.
- Consumes, from plan 4a: `STATIC_ROUTE_PATHS` and `browseCategoryRoutePath` from `src/site/routes.ts`.
- Produces:
  - `src/site/shell/shell.svelte.ts`:
    - `class Shell` with the state `searchOpen: boolean`, `searchQuery: string` and `sidebarOpen: boolean`.
    - `openSearch(query?: string): void`, `closeSearch(): void`, `toggleSidebar(): void` and `closeSidebar(): void`.
    - `getShell(): Shell` and `setShell(shell: Shell): Shell`, from `createContext`.
  - `BrandMark.svelte`: the prop `{ compact?: boolean }`.
  - `GitHubStars.svelte` and `MainContentFooter.svelte`: no props.
  - `src/site/shell/github.ts`: `GITHUB_REPOSITORY`, `GITHUB_REPOSITORY_URL`, `GITHUB_API_URL` and `formatStars(stars: number): string`.

- [ ] **Step 1: Write the tests**

Create `src/site/shell/shell.svelte.test.ts`:

```ts
import { flushSync } from 'svelte';
import { describe, expect, test } from 'vitest';
import { Shell } from './shell.svelte.js';

describe('Shell', () => {
	test('starts with search and the sidebar closed', () => {
		const shell = new Shell();
		expect([shell.searchOpen, shell.searchQuery, shell.sidebarOpen]).toEqual([false, '', false]);
	});

	test('opens search with a query, and with an empty query by default', () => {
		const shell = new Shell();
		shell.openSearch('glsl');
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, 'glsl']);
		shell.closeSearch();
		expect(shell.searchOpen).toBe(false);
		shell.openSearch();
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, '']);
	});

	test('toggles and closes the sidebar', () => {
		const shell = new Shell();
		shell.toggleSidebar();
		expect(shell.sidebarOpen).toBe(true);
		shell.toggleSidebar();
		expect(shell.sidebarOpen).toBe(false);
		shell.toggleSidebar();
		shell.closeSidebar();
		expect(shell.sidebarOpen).toBe(false);
	});

	test('is reactive state', () => {
		const shell = new Shell();
		const seen: boolean[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(shell.searchOpen);
			});
		});
		flushSync();
		shell.openSearch();
		flushSync();
		expect(seen).toEqual([false, true]);
		stop();
	});
});
```

Create `src/site/shell/BrandMark.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import BrandMark from './BrandMark.svelte';

describe('BrandMark', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('renders the sidebar logo and the compact top bar mark with different mask ids', () => {
		const logo = mount(BrandMark, { target: document.body });
		const compact = mount(BrandMark, { target: document.body, props: { compact: true } });
		flushSync();
		const [first, second] = [...document.body.children];
		expect(first.className).toBe('logo');
		expect(second.className).toBe('topbar-brand');
		const ids = [...document.querySelectorAll('mask')].map((mask) => mask.id);
		expect(ids).toEqual(['threeui-mark', 'threeui-mark-compact']);
		expect(second.querySelector('.brand-mark > rect')!.getAttribute('mask')).toBe('url(#threeui-mark-compact)');
		expect(document.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(4);
		unmount(logo);
		unmount(compact);
	});
});
```

Create `src/site/shell/GitHubStars.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import GitHubStars from './GitHubStars.svelte';
import { formatStars } from './github.js';

const link = () => document.querySelector<HTMLAnchorElement>('a.github-stars')!;
// Lets the fetch promise chain of the component finish.
const settle = () => new Promise((done) => setTimeout(done, 0));

describe('GitHubStars', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('formats the count as React does', () => {
		expect([formatStars(0), formatStars(950), formatStars(1234), formatStars(25_000)]).toEqual([
			'0',
			'950',
			'1.2K',
			'25K'
		]);
	});

	test('links the Svelte repository and shows its star count', async () => {
		const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ stargazers_count: 1234 }) }));
		vi.stubGlobal('fetch', fetch);
		const app = mount(GitHubStars, { target: document.body });
		flushSync();
		expect(link().textContent?.trim()).toBe('0');
		await settle();
		flushSync();
		expect(fetch).toHaveBeenCalledWith(
			'https://api.github.com/repos/voiji/threeui-svelte',
			expect.objectContaining({ headers: { Accept: 'application/vnd.github+json' } })
		);
		expect(link().href).toBe('https://github.com/voiji/threeui-svelte');
		expect(link().target).toBe('_blank');
		expect(link().rel).toBe('noreferrer');
		expect(link().getAttribute('aria-label')).toBe('View ThreeUI on GitHub, 1234 stars');
		expect(link().textContent?.trim()).toBe('1.2K');
		unmount(app);
	});

	test('keeps 0 when the request fails, and aborts it on unmount', async () => {
		let signal: AbortSignal | undefined;
		vi.stubGlobal(
			'fetch',
			vi.fn(async (_: string, init: RequestInit) => {
				signal = init.signal ?? undefined;
				return { ok: false, json: async () => ({}) };
			})
		);
		const app = mount(GitHubStars, { target: document.body });
		flushSync();
		await settle();
		flushSync();
		expect(link().getAttribute('aria-label')).toBe('View ThreeUI on GitHub, 0 stars');
		unmount(app);
		expect(signal?.aborted).toBe(true);
	});
});
```

The footer reaches `siteUrl.ts`, so its test mocks `$app/env/public`, as the tests of Task 1 do.

Create `src/site/shell/MainContentFooter.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import MainContentFooter from './MainContentFooter.svelte';

describe('MainContentFooter', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('links the kept pages and the Svelte repository only', () => {
		const app = mount(MainContentFooter, { target: document.body });
		flushSync();
		const footer = document.querySelector('footer.main-content-footer')!;
		expect(footer.hasAttribute('data-main-content-footer')).toBe(true);
		expect(footer.getAttribute('aria-label')).toBe('ThreeUI footer');
		const links = [...footer.querySelectorAll('a')].map((a) => [a.textContent?.trim(), a.getAttribute('href')]);
		expect(links).toEqual([
			['threeui', '/browse'],
			['Browse', '/browse'],
			['Installation', '/installation'],
			['Three.js Components', '/three-js'],
			['Landing Page Templates', '/landing-pages'],
			['Hero Sections', '/hero'],
			['WebGL Backgrounds', '/backgrounds'],
			['GitHub', 'https://github.com/voiji/threeui-svelte']
		]);
		expect([...footer.querySelectorAll('nav')].map((nav) => nav.getAttribute('aria-label'))).toEqual([
			'Product',
			'Explore',
			'More'
		]);
		expect(footer.textContent).not.toMatch(/MCP|Pricing|Affiliates|Privacy|Terms/);
		expect(footer.querySelector('.main-content-footer__meta')!.textContent).toContain(
			`© ${new Date().getFullYear()} ThreeUI`
		);
		unmount(app);
	});
});
```

In `src/site/siteModules.ssr.test.ts`, make this replacement (1 match):

```ts
				'./theme.svelte.ts'
```

becomes

```ts
				'./theme.svelte.ts',
				'./shell/github.ts',
				'./shell/shell.svelte.ts'
```

- [ ] **Step 2: Run the tests and see them fail**

```bash
npx vitest run src/site/shell/shell.svelte.test.ts src/site/shell/BrandMark src/site/shell/GitHubStars src/site/shell/MainContentFooter src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  5 failed (5)` and `Tests  1 failed | 22 passed (23)`. Four files cannot resolve their import. The failed test is `finds the site modules`.

- [ ] **Step 3: Write the shell state**

Create `src/site/shell/shell.svelte.ts`:

```ts
import { createContext } from 'svelte';

/** The state of the shell that the layout, the sidebar, the search dialog and the tags share. */
export class Shell {
	searchOpen = $state(false);
	searchQuery = $state('');
	sidebarOpen = $state(false);

	/** Opens the search dialog. A tag click passes the tag as the query. */
	openSearch(query = '') {
		this.searchQuery = query;
		this.searchOpen = true;
	}

	closeSearch() {
		this.searchOpen = false;
	}

	toggleSidebar() {
		this.sidebarOpen = !this.sidebarOpen;
	}

	closeSidebar() {
		this.sidebarOpen = false;
	}
}

export const [getShell, setShell] = createContext<Shell>();
```

- [ ] **Step 4: Write the brand mark**

The top bar and the sidebar both show the mark, so the two masks need different ids. Do not run Prettier on the wordmark path.

Create `src/site/shell/BrandMark.svelte`:

```svelte
<script lang="ts">
	let { compact = false }: { compact?: boolean } = $props();

	const TRIWAVE_TOP = 'M36 178C112 252 184 264 260 196C336 128 404 114 482 180';
	const TRIWAVE_BOTTOM = 'M36 292C112 366 184 378 260 310C336 242 404 228 482 294';
	const THREEUI_WORDMARK =
		'M214 1061H59V857H209V300C209 83 296-6 560-6C613-6 660-1 680 3V198C668 197 646 196 624 196C515 196 470 228 470 334V857H676V1061H470V1315H214ZM835 0H1098V622C1098 756 1173 854 1309 854C1424 854 1517 789 1517 626V0H1780V683C1780 943 1627 1078 1413 1078C1237 1078 1143 979 1109 906H1098V1437H835ZM1967 0H2236V605C2236 747 2296 851 2469 851C2510 851 2552 848 2573 842V1070C2552 1074 2525 1077 2489 1077C2344 1077 2265 983 2241 915H2230V1061H1967ZM3114-19C3398-19 3536 150 3561 320H3317C3295 234 3221 182 3116 182C2982 182 2891 284 2891 445V474H3571V578C3571 883 3392 1080 3103 1080C2824 1080 2633 896 2633 585V488C2633 163 2823-19 3114-19ZM2891 641V643C2891 779 2976 884 3105 884C3233 884 3316 780 3316 643V641ZM4165-19C4449-19 4587 150 4612 320H4368C4346 234 4272 182 4167 182C4033 182 3942 284 3942 445V474H4622V578C4622 883 4443 1080 4154 1080C3875 1080 3684 896 3684 585V488C3684 163 3874-19 4165-19ZM3942 641V643C3942 779 4027 884 4156 884C4284 884 4367 780 4367 643V641ZM5704 1061H5440V433C5440 284 5350 207 5232 207C5128 207 5029 255 5029 430V1061H4766V360C4766 110 4912-16 5129-16C5304-16 5402 72 5435 155H5447V0H5704ZM5915 0H6178V1061H5915Z';

	// The top bar and the sidebar both show the mark, so each copy needs its own mask id.
	const maskId = $derived(compact ? 'threeui-mark-compact' : 'threeui-mark');
</script>

<span class={compact ? 'topbar-brand' : 'logo'}>
	<span class="brand-symbol">
		<svg class="brand-mark" viewBox="0 0 512 512" aria-hidden="true">
			<defs>
				<mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
					<rect width="512" height="512" fill="#000" />
					<circle cx="256" cy="256" r="208" fill="#fff" />
					<g fill="none" stroke="#000" stroke-linecap="round" stroke-width="28">
						<path d={TRIWAVE_TOP} />
						<path d={TRIWAVE_BOTTOM} />
					</g>
				</mask>
			</defs>
			<rect width="512" height="512" fill="currentColor" mask="url(#{maskId})" />
		</svg>
	</span>
	<svg class="brand-wordmark" viewBox="0 0 6319 1482" aria-hidden="true">
		<g transform="translate(0 1463) scale(1 -1)" fill="currentColor">
			<path d={THREEUI_WORDMARK} />
			<circle cx="6046" cy="1324" r="139" />
		</g>
	</svg>
</span>
```

- [ ] **Step 5: Write the GitHub star link**

The repository is the Svelte port, not the React repository (spec "Shell"). The request runs in `onMount`, so only the browser sends it.

Create `src/site/shell/github.ts`:

```ts
/** The repository of the Svelte port. The GitHub star count and the footer link point at it. */
export const GITHUB_REPOSITORY = 'voiji/threeui-svelte';
export const GITHUB_REPOSITORY_URL = `https://github.com/${GITHUB_REPOSITORY}`;
export const GITHUB_API_URL = `https://api.github.com/repos/${GITHUB_REPOSITORY}`;

/** The star count as React shows it: 950, then 1.2K. */
export function formatStars(stars: number): string {
	return new Intl.NumberFormat('en', {
		notation: stars >= 1_000 ? 'compact' : 'standard',
		maximumFractionDigits: 1
	}).format(stars);
}
```

Create `src/site/shell/GitHubStars.svelte`:

```svelte
<script lang="ts">
	import { onMount } from 'svelte';
	import { formatStars, GITHUB_API_URL, GITHUB_REPOSITORY_URL } from './github.js';
	import Icon from './Icon.svelte';

	let stars = $state(0);

	// The count loads in the browser only. The prerendered page shows 0, as React does before its fetch.
	onMount(() => {
		const controller = new AbortController();
		fetch(GITHUB_API_URL, { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal })
			.then((response) => (response.ok ? (response.json() as Promise<{ stargazers_count?: number }>) : undefined))
			.then((repository) => {
				if (typeof repository?.stargazers_count === 'number') stars = repository.stargazers_count;
			})
			.catch(() => undefined);
		return () => controller.abort();
	});
</script>

<a
	class="github-stars inset-shadow"
	href={GITHUB_REPOSITORY_URL}
	target="_blank"
	rel="noreferrer"
	aria-label="View ThreeUI on GitHub, {stars} stars"
>
	<Icon name="github" />
	<span>{formatStars(stars)}</span>
</a>
```

- [ ] **Step 6: Write the footer**

The links of the removed pages are gone: MCP, Pricing, Affiliates, Privacy and Terms. The column "More" keeps the GitHub link only.

Create `src/site/shell/MainContentFooter.svelte`:

```svelte
<script lang="ts">
	import { browseCategoryRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import { GITHUB_REPOSITORY_URL } from './github.js';
	import { siteHref } from './siteUrl.js';

	// React also linked MCP, Pricing, Affiliates, Privacy and Terms. The spec removes those pages.
	const PRODUCT_LINKS = [
		{ href: siteHref(STATIC_ROUTE_PATHS.browse), label: 'Browse' },
		{ href: siteHref(STATIC_ROUTE_PATHS.installation), label: 'Installation' }
	];
	const EXPLORE_LINKS = [
		{ href: siteHref(browseCategoryRoutePath('Three.js')), label: 'Three.js Components' },
		{ href: siteHref(browseCategoryRoutePath('Landing Pages')), label: 'Landing Page Templates' },
		{ href: siteHref(browseCategoryRoutePath('Hero')), label: 'Hero Sections' },
		{ href: siteHref(browseCategoryRoutePath('Backgrounds')), label: 'WebGL Backgrounds' }
	];
</script>

<footer class="main-content-footer" data-main-content-footer aria-label="ThreeUI footer">
	<div class="main-content-footer__grid">
		<div class="main-content-footer__identity">
			<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>
				<span class="main-content-footer__brand" aria-label="ThreeUI">
					<svg viewBox="0 0 32 32" aria-hidden="true">
						<circle cx="16" cy="16" r="14" />
						<path d="M5 12.2c4.3 4.2 8.2 4.8 12.4.9 4.1-3.7 7.7-4.5 9.6-2.9" />
						<path d="M5 19.7c4.3 4.2 8.2 4.8 12.4.9 4.1-3.7 7.7-4.5 9.6-2.9" />
					</svg>
					<strong>threeui</strong>
				</span>
			</a>
			<p>Procedural Three.js components, templates, and shaders for interactive websites.</p>
		</div>

		<nav class="main-content-footer__nav" aria-label="Product">
			<h2>Product</h2>
			{#each PRODUCT_LINKS as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>

		<nav class="main-content-footer__nav" aria-label="Explore">
			<h2>Explore</h2>
			{#each EXPLORE_LINKS as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>

		<nav class="main-content-footer__nav" aria-label="More">
			<h2>More</h2>
			<a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer">GitHub</a>
		</nav>
	</div>

	<div class="main-content-footer__meta">
		<span>© {new Date().getFullYear()} ThreeUI</span>
		<span>Three.js · WebGL · GLSL</span>
	</div>
</footer>
```

- [ ] **Step 7: Run the tests and see them pass**

```bash
npx vitest run src/site/shell/shell.svelte.test.ts src/site/shell/BrandMark src/site/shell/GitHubStars src/site/shell/MainContentFooter src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  5 passed (5)` and `Tests  34 passed (34)`.

- [ ] **Step 8: Run all tests and the check**

```bash
npx vitest run
npm run check
```

Expected: `Test Files  123 passed (123)`, `Tests  1598 passed (1598)` and `COMPLETED 1365 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

No route changes in this task, so it needs no build.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the shell state, the brand mark, the GitHub link and the footer

The Shell class holds the search and sidebar state for the layout, the
sidebar and the search dialog. The GitHub star count reads the Svelte
repository. The footer drops the links of the removed pages.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```


### Task 5: The layout, the sidebar, the keyboard and the scroll

This task replaces the plain layout of Task 1 with the real shell: the top bar, the sidebar, the page pane and the footer. Every sidebar item is a link, so the prerender crawler and a reader without JavaScript reach each page (ruling R4). The layout also handles the keyboard and the scroll.

**Files:**
- Create:
  - `src/site/catalog/newestOrder.ts`
  - `src/site/shell/Sidebar.svelte`
  - `src/site/test-utils/fakePage.svelte.ts`
  - `src/site/test-utils/SidebarHost.svelte`
  - `src/site/test-utils/ShellProbe.svelte`
  - `src/site/test-utils/LayoutHost.svelte`
- Modify:
  - `src/routes/(site)/+layout.svelte` (whole file)
  - `src/site/siteModules.ssr.test.ts` (one anchored replacement)
- Test:
  - `src/site/catalog/newestOrder.test.ts`
  - `src/site/shell/Sidebar.svelte.test.ts`
  - `src/routes/(site)/layout.svelte.test.ts`

**Interfaces:**
- Consumes, from Task 1: `siteHref`, and `page.data.route` with the type `App.PageData`.
- Consumes, from Task 2: the two stylesheet imports of the layout.
- Consumes, from Task 3: `Icon.svelte`, `ThemeButtons.svelte`, `Theme` and `setTheme`.
- Consumes, from Task 4: `Shell`, `setShell`, `getShell`, `BrandMark.svelte`, `GitHubStars.svelte` and `MainContentFooter.svelte`.
- Consumes, from plan 4a: `COMMUNITY_NEWEST_SHADER_IDS`, `VISIBLE_READY_SHADERS`, `READY_SHADER_CATEGORIES`, `resolvePublicMediaUrl`, `shaderRoutePath` and `STATIC_ROUTE_PATHS`.
- Produces:
  - `src/site/catalog/newestOrder.ts`, for the sidebar and the browse page of Task 7:
    - `orderNewestFirst(shaders: readonly ReadyShader[]): ReadyShader[]`.
    - `COMMUNITY_SHADERS: readonly ReadyShader[]`, the 43 visible entries, newest first.
    - `RECENT_SHADERS: readonly ReadyShader[]`, the 12 entries of the newest list.
  - `Sidebar.svelte`: no props. It reads the shell and the theme from the context.
  - The layout sets both contexts. Task 6 mounts `SearchDialog` in it, after the `<div class="app">` block.
  - `src/site/test-utils/fakePage.svelte.ts`: `fakePage`, a `$state` object that stands in for `page` of `$app/state` in tests.

- [ ] **Step 1: Write the test of the newest order**

Create `src/site/catalog/newestOrder.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';
import { COMMUNITY_SHADERS, orderNewestFirst, RECENT_SHADERS } from './newestOrder.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';

describe('newest order', () => {
	it('puts the 12 newest entries first, in the order of communityOrder.ts', () => {
		expect(RECENT_SHADERS.map((shader) => shader.id)).toEqual([...COMMUNITY_NEWEST_SHADER_IDS]);
		expect(COMMUNITY_SHADERS.slice(0, 12)).toEqual(RECENT_SHADERS);
	});

	it('keeps every visible entry once, and the catalog order after the newest', () => {
		expect(COMMUNITY_SHADERS).toHaveLength(43);
		expect(new Set(COMMUNITY_SHADERS)).toEqual(new Set(VISIBLE_READY_SHADERS));
		const rest = VISIBLE_READY_SHADERS.filter((shader) => !RECENT_SHADERS.includes(shader));
		expect(COMMUNITY_SHADERS.slice(12)).toEqual(rest);
	});

	it('orders any list without changing it', () => {
		const input = [...VISIBLE_READY_SHADERS].reverse();
		const copy = [...input];
		expect(orderNewestFirst(input)[0].id).toBe('meng-to-sketchbook-landing-page');
		expect(input).toEqual(copy);
	});
});
```

In `src/site/siteModules.ssr.test.ts`, make this replacement (1 match):

```ts
				'./shell/shell.svelte.ts'
```

becomes

```ts
				'./shell/shell.svelte.ts',
				'./catalog/newestOrder.ts'
```

- [ ] **Step 2: Run the test and see it fail**

```bash
npx vitest run src/site/catalog/newestOrder.test.ts src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  2 failed (2)` and `Tests  1 failed | 24 passed (25)`. The test file cannot resolve `./newestOrder.js`.

- [ ] **Step 3: Write the newest order**

React computes this order in `Sidebar.tsx`, and the browse page imports it from there. Here it is a plain module, so both readers use one copy.

Create `src/site/catalog/newestOrder.ts`:

```ts
import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';
import type { ReadyShader } from './data.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';

// legacy/src/components/Sidebar.tsx:49-67. The sidebar and the browse page both use this order.
const NEWEST_RANK = new Map<string, number>(COMMUNITY_NEWEST_SHADER_IDS.map((id, index) => [id, index]));

/** The entries of the newest list first, in its order. The other entries keep their catalog order. */
export function orderNewestFirst(shaders: readonly ReadyShader[]): ReadyShader[] {
	return shaders
		.map((shader, index) => ({ shader, index }))
		.sort(
			(a, b) =>
				(NEWEST_RANK.get(a.shader.id) ?? Number.MAX_SAFE_INTEGER) -
					(NEWEST_RANK.get(b.shader.id) ?? Number.MAX_SAFE_INTEGER) || a.index - b.index
		)
		.map(({ shader }) => shader);
}

/** The visible entries, newest first: the order of the sidebar. */
export const COMMUNITY_SHADERS: readonly ReadyShader[] = orderNewestFirst(VISIBLE_READY_SHADERS);

/** The visible entries of the newest list, newest first: the start of the "Recent" browse order. */
export const RECENT_SHADERS: readonly ReadyShader[] = COMMUNITY_SHADERS.filter((shader) =>
	NEWEST_RANK.has(shader.id)
);
```

- [ ] **Step 4: Run the test and see it pass**

```bash
npx vitest run src/site/catalog/newestOrder.test.ts src/site/siteModules.ssr.test.ts
```

Expected: `Test Files  2 passed (2)` and `Tests  29 passed (29)`.

- [ ] **Step 5: Write the sidebar test and its helpers**

Create `src/site/test-utils/fakePage.svelte.ts`:

```ts
// A stand-in for `page` from $app/state in jsdom tests. Tests set `fakePage.url` and `fakePage.data`.
export const fakePage = $state({
	url: new URL('http://localhost/browse'),
	params: {} as Record<string, string>,
	route: { id: '/(site)/browse' as string | null },
	status: 200,
	error: null,
	data: {} as App.PageData,
	state: {},
	form: null
});
```

Create `src/site/test-utils/SidebarHost.svelte`:

```svelte
<script lang="ts">
	import { Shell, setShell } from '../shell/shell.svelte.js';
	import Sidebar from '../shell/Sidebar.svelte';
	import { Theme, setTheme } from '../theme.svelte.js';

	// The contexts that the (site) layout sets. The test reads and changes the shell through the prop.
	let { shell = new Shell() }: { shell?: Shell } = $props();

	// svelte-ignore state_referenced_locally
	setShell(shell);
	setTheme(new Theme());
</script>

<Sidebar />
```

Create `src/site/shell/Sidebar.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('../test-utils/fakePage.svelte.js');
	return { page: fakePage };
});

import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import { fakePage } from '../test-utils/fakePage.svelte.js';
import SidebarHost from '../test-utils/SidebarHost.svelte';
import { Shell } from './shell.svelte.js';

const routeOf = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
const current = () =>
	[...document.querySelectorAll('.sidebar [aria-current="page"]')].map((a) => a.textContent?.trim());
const navLinks = () => [...document.querySelectorAll<HTMLAnchorElement>('.sb-nav a.nav-link')];

describe('Sidebar', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
		fakePage.data = { route: routeOf('/browse'), kind: 'browse' };
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders every item as a link, so the crawler and a reader without JavaScript reach each page', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const links = navLinks();
		expect(links).toHaveLength(2 + 43);
		expect(links.slice(0, 2).map((a) => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
			['Browse', '/browse'],
			['Installation', '/installation']
		]);
		expect(links[2].getAttribute('href')).toBe('/landing-pages/meng-to-sketchbook-landing-page');
		expect(document.querySelector('a.brand-button')!.getAttribute('href')).toBe('/browse');
		expect(document.querySelector('.sidebar')!.textContent).not.toMatch(/MCP|Get Pro|Upgrade/);
		expect(document.querySelectorAll('.nav-block')).toHaveLength(8);
		unmount(app);
	});

	test('marks the active item from page.data.route', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		expect(current()).toEqual(['Browse']);
		fakePage.data = { route: routeOf('/installation'), kind: 'installation' };
		flushSync();
		expect(current()).toEqual(['Installation']);
		fakePage.data = { route: routeOf('/backgrounds/portal-field/bell-field'), kind: 'detail' };
		flushSync();
		const active = document.querySelector('.sb-nav a.nav-link.active')!;
		expect(active.getAttribute('href')).toBe('/backgrounds/portal-field');
		expect(current()).toHaveLength(1);
		fakePage.data = {};
		flushSync();
		expect(current()).toEqual([]);
		unmount(app);
	});

	test('shows the variant count for an entry with more than one variant', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const portal = navLinks().find((a) => a.getAttribute('href') === '/backgrounds/portal-field')!;
		const count = portal.querySelector('.variant-count')!;
		expect(count.getAttribute('aria-label')).toBe(`${count.textContent} variants`);
		expect(Number(count.textContent)).toBeGreaterThan(1);
		unmount(app);
	});

	test('folds the section and each category', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const section = document.querySelector<HTMLButtonElement>('.nav-section-toggle')!;
		expect(section.getAttribute('aria-expanded')).toBe('true');
		section.click();
		flushSync();
		expect(section.getAttribute('aria-expanded')).toBe('false');
		expect(section.closest('.nav-section')!.querySelector('.nav-children')!.classList.contains('is-open')).toBe(false);
		const group = document.querySelector<HTMLButtonElement>('.nav-group')!;
		expect(group.textContent?.trim()).toBe('Landing Pages');
		group.click();
		flushSync();
		expect(group.getAttribute('aria-expanded')).toBe('false');
		expect(group.nextElementSibling!.classList.contains('is-open')).toBe(false);
		group.click();
		flushSync();
		expect(group.nextElementSibling!.classList.contains('is-open')).toBe(true);
		unmount(app);
	});

	test('opens search and follows the shell for the open class', () => {
		const shell = new Shell();
		const app = mount(SidebarHost, { target: document.body, props: { shell } });
		flushSync();
		document.querySelector<HTMLButtonElement>('button.search')!.click();
		expect([shell.searchOpen, shell.searchQuery]).toEqual([true, '']);
		expect(document.querySelector('.sidebar')!.classList.contains('open')).toBe(false);
		shell.toggleSidebar();
		flushSync();
		expect(document.querySelector('.sidebar')!.classList.contains('open')).toBe(true);
		unmount(app);
	});

	test('shows the hover thumbnail outside .sb-scroll, through the media base URL', () => {
		const app = mount(SidebarHost, { target: document.body });
		flushSync();
		const link = navLinks()[2];
		link.dispatchEvent(new PointerEvent('pointerenter'));
		flushSync();
		const tooltip = document.querySelector<HTMLElement>('.sidebar-preview-tooltip')!;
		expect(tooltip.parentElement!.classList.contains('sidebar')).toBe(true);
		expect(tooltip.getAttribute('aria-hidden')).toBe('true');
		expect(tooltip.style.getPropertyValue('--sidebar-preview-top')).toBe('12px');
		expect(tooltip.querySelector('img')!.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		link.dispatchEvent(new PointerEvent('pointerleave'));
		flushSync();
		expect(document.querySelector('.sidebar-preview-tooltip')).toBeNull();
		link.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		document.querySelector('.sb-scroll')!.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(document.querySelector('.sidebar-preview-tooltip')).toBeNull();
		unmount(app);
	});
});
```

- [ ] **Step 6: Run the test and see it fail**

```bash
npx vitest run --project jsdom src/site/shell/Sidebar
```

Expected: `Failed to resolve import "../shell/Sidebar.svelte"`, then `Test Files  1 failed (1)` and `Tests  no tests`.

- [ ] **Step 7: Write the sidebar**

The markup is the markup of `legacy/src/components/Sidebar.tsx`, without the MCP link, the promo cards and the upgrade link. The hover thumbnail needs no portal. It is a fixed element outside `.sb-scroll`, because the `mask-image` of `.sb-scroll` clips its descendants (measurement B4).

Create `src/site/shell/Sidebar.svelte`:

```svelte
<script lang="ts">
	import { page } from '$app/state';
	import { SvelteSet } from 'svelte/reactivity';
	import { READY_SHADER_CATEGORIES, type ReadyShader, type ReadyShaderCategory } from '../catalog/data.js';
	import { COMMUNITY_SHADERS } from '../catalog/newestOrder.js';
	import { resolvePublicMediaUrl } from '../mediaUrls.js';
	import { shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import BrandMark from './BrandMark.svelte';
	import GitHubStars from './GitHubStars.svelte';
	import Icon from './Icon.svelte';
	import ThemeButtons from './ThemeButtons.svelte';
	import { getShell } from './shell.svelte.js';
	import { siteHref } from './siteUrl.js';

	type Preview = { thumbnail: string; top: number; left: number };

	const shell = getShell();
	// Each +page.ts load returns the resolved route (ruling R3). The error page has none.
	const route = $derived(page.data.route);
	const activeShaderId = $derived(route?.page === 'shader' ? route.shader.id : undefined);
	const browseActive = $derived(route?.page === 'browse');
	const installationActive = $derived(route?.page === 'installation');

	const categories = READY_SHADER_CATEGORIES.filter((category) =>
		COMMUNITY_SHADERS.some((shader) => shader.category === category)
	).map((category) => ({
		category,
		shaders: COMMUNITY_SHADERS.filter((shader) => shader.category === category)
	}));

	let expanded = $state(true);
	const openCategories = new SvelteSet<ReadyShaderCategory>(READY_SHADER_CATEGORIES);
	let preview = $state<Preview | null>(null);

	function toggleCategory(category: ReadyShaderCategory) {
		if (openCategories.has(category)) openCategories.delete(category);
		else openCategories.add(category);
	}

	// Sidebar.tsx:156-167: a 240 by 135 thumbnail beside the item, kept 12 px inside the window.
	function showPreview(shader: ReadyShader, target: HTMLElement) {
		const bounds = target.getBoundingClientRect();
		const width = 240;
		const height = 135;
		const padding = 12;
		const top = Math.min(
			window.innerHeight - height - padding,
			Math.max(padding, bounds.top + bounds.height / 2 - height / 2)
		);
		const left = Math.min(window.innerWidth - width - padding, bounds.right + 12);
		preview = { thumbnail: shader.variants?.[0]?.thumbnail ?? shader.thumbnail, top, left };
	}

	function hidePreview() {
		preview = null;
	}
</script>

<aside class={['sidebar', shell.sidebarOpen && 'open']} id="sidebar">
	<div class="sb-head">
		<div class="sb-brand-row">
			<a class="brand-button" href={siteHref(STATIC_ROUTE_PATHS.browse)} aria-label="Browse ThreeUI">
				<BrandMark />
			</a>
			<GitHubStars />
		</div>
		<button class="search inset-shadow" type="button" onclick={() => shell.openSearch()}>
			<Icon name="search" style="opacity: 0.7" />
			<span class="ph">Search...</span>
			<kbd>⌘ K</kbd>
		</button>
	</div>
	<div class="sb-scroll scroll-area" onscroll={hidePreview}>
		<nav class="sb-nav" aria-label="ThreeUI documentation">
			<div class="nav-section">
				<h2 class="nav-label">Documentation</h2>
				<div class="nav-list nav-list-root">
					<a
						class={['nav-link', browseActive && 'active']}
						href={siteHref(STATIC_ROUTE_PATHS.browse)}
						aria-current={browseActive ? 'page' : undefined}
					>
						<span>Browse</span>
					</a>
					<a
						class={['nav-link', installationActive && 'active']}
						href={siteHref(STATIC_ROUTE_PATHS.installation)}
						aria-current={installationActive ? 'page' : undefined}
					>
						<span>Installation</span>
					</a>
				</div>
			</div>
			<div class="nav-section">
				<h2 class="nav-label">
					<button
						class="nav-section-toggle"
						type="button"
						aria-expanded={expanded}
						onclick={() => (expanded = !expanded)}
					>
						<span>ThreeUI</span>
						<Icon name="maximize" class="maximize-icon" />
					</button>
				</h2>
				<div class={['nav-children', expanded && 'is-open']}>
					<div>
						{#each categories as group (group.category)}
							{@const open = openCategories.has(group.category)}
							<div class="nav-block">
								<button
									class="nav-group"
									type="button"
									aria-expanded={open}
									onclick={() => toggleCategory(group.category)}
								>
									{group.category}
									<Icon name="chevron" class="chev" />
								</button>
								<div class={['nav-children', open && 'is-open']}>
									<div>
										<div class="nav-list">
											{#each group.shaders as shader (shader.id)}
												{@const active = shader.id === activeShaderId}
												{@const variantCount = shader.variants?.length ?? 0}
												<a
													class={['nav-link', active && 'active']}
													href={siteHref(shaderRoutePath(shader))}
													aria-current={active ? 'page' : undefined}
													onpointerenter={(event) => showPreview(shader, event.currentTarget)}
													onpointerleave={hidePreview}
													onfocus={(event) => showPreview(shader, event.currentTarget)}
													onblur={hidePreview}
													onclick={hidePreview}
												>
													<span>{shader.label}</span>
													<span class="nav-link-badges">
														{#if variantCount > 1}
															<span
																class="variant-count"
																aria-label="{variantCount} variants"
																title="{variantCount} variants">{variantCount}</span
															>
														{/if}
													</span>
												</a>
											{/each}
										</div>
									</div>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</nav>
	</div>
	<div class="sb-foot">
		<ThemeButtons />
	</div>
	<!-- Outside .sb-scroll, whose mask-image would clip it. position: fixed places it (measurement B4). -->
	{#if preview}
		<div
			class="sidebar-preview-tooltip"
			style:--sidebar-preview-top="{preview.top}px"
			style:--sidebar-preview-left="{preview.left}px"
			aria-hidden="true"
		>
			<img src={resolvePublicMediaUrl(preview.thumbnail)} alt="" />
		</div>
	{/if}
</aside>
```

- [ ] **Step 8: Run the test and see it pass**

```bash
npx vitest run --project jsdom src/site/shell/Sidebar
```

Expected: `Tests  6 passed (6)`.

- [ ] **Step 9: Write the layout test and its helpers**

Create `src/site/test-utils/ShellProbe.svelte`:

```svelte
<script lang="ts">
	import { getShell } from '../shell/shell.svelte.js';

	const shell = getShell();
</script>

<output data-shell-probe>{shell.searchOpen ? `search:${shell.searchQuery}` : 'closed'}</output>
```

Create `src/site/test-utils/LayoutHost.svelte`:

```svelte
<script lang="ts">
	import Layout from '../../routes/(site)/+layout.svelte';
	import ShellProbe from './ShellProbe.svelte';
</script>

<Layout>
	<main class="browse-page" data-page-content><ShellProbe /></main>
</Layout>
```

Create `src/routes/(site)/layout.svelte.test.ts`. The name has no `+`, because SvelteKit reserves names with `+`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the defaults of siteAddress.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn(), goto: vi.fn() }));

import { afterNavigate, type AfterNavigate } from '$app/navigation';
import LayoutHost from '#site/test-utils/LayoutHost.svelte';

const probe = () => document.querySelector('[data-shell-probe]')!.textContent;
const sidebarOpen = () => document.querySelector('.sidebar')!.classList.contains('open');
const press = (init: KeyboardEventInit) => {
	const event = new KeyboardEvent('keydown', { cancelable: true, ...init });
	window.dispatchEvent(event);
	flushSync();
	return event;
};
// The callback that the layout gave to afterNavigate, called as SvelteKit calls it.
const navigate = (type: AfterNavigate['type'], from: string, to: string) => {
	const callback = vi.mocked(afterNavigate).mock.calls.at(-1)![0];
	callback({ type, from: { url: new URL(from) }, to: { url: new URL(to) } } as AfterNavigate);
	flushSync();
};

describe('the (site) layout', () => {
	let scrollTo: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		localStorage.clear();
		vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
		vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })));
		scrollTo = vi.fn();
		HTMLElement.prototype.scrollTo = scrollTo as unknown as HTMLElement['scrollTo'];
		vi.mocked(afterNavigate).mockClear();
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the top bar, the sidebar, the page in .pane-scroll and the footer, and applies the theme', () => {
		localStorage.setItem('threeui-theme', 'light');
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		const topbar = document.querySelector('header.topbar')!;
		expect(topbar.querySelector('button.icon-btn')!.getAttribute('aria-label')).toBe('Open navigation');
		expect(topbar.querySelector('a.topbar-brand-button')!.getAttribute('href')).toBe('/browse');
		expect(topbar.querySelector('.topbar-brand')).not.toBeNull();
		expect(topbar.querySelector('.theme-buttons.compact')).not.toBeNull();
		const scroll = document.querySelector('.app > .pane > .pane-scroll.scroll-area')!;
		expect(scroll.firstElementChild!.hasAttribute('data-page-content')).toBe(true);
		expect(scroll.lastElementChild!.matches('footer.main-content-footer')).toBe(true);
		expect(document.querySelector('.app > aside.sidebar')).not.toBeNull();
		expect(document.documentElement.dataset.theme).toBe('light');
		unmount(app);
	});

	test('opens search on Cmd or Ctrl and K, and closes search and the sidebar on Escape', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(probe()).toBe('closed');
		expect(press({ key: 'k', metaKey: true }).defaultPrevented).toBe(true);
		expect(probe()).toBe('search:');
		press({ key: 'Escape' });
		expect(probe()).toBe('closed');
		expect(press({ key: 'K', ctrlKey: true }).defaultPrevented).toBe(true);
		expect(probe()).toBe('search:');
		expect(press({ key: 'k' }).defaultPrevented).toBe(false);
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		expect(sidebarOpen()).toBe(true);
		press({ key: 'Escape' });
		expect([probe(), sidebarOpen()]).toEqual(['closed', false]);
		unmount(app);
	});

	test('opens the sidebar from the menu button and closes it from the scrim', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(document.querySelector('.mobile-nav-scrim')).toBeNull();
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		const scrim = document.querySelector<HTMLButtonElement>('.app > button.mobile-nav-scrim')!;
		expect(scrim.getAttribute('aria-label')).toBe('Close navigation');
		scrim.click();
		flushSync();
		expect(sidebarOpen()).toBe(false);
		expect(document.querySelector('.mobile-nav-scrim')).toBeNull();
		unmount(app);
	});

	test('scrolls .pane-scroll to the top after a navigation to a new path, and closes search and the sidebar', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		navigate('enter', 'http://localhost/browse', 'http://localhost/browse');
		expect(scrollTo).not.toHaveBeenCalled();
		press({ key: 'k', metaKey: true });
		document.querySelector<HTMLButtonElement>('button.icon-btn')!.click();
		flushSync();
		navigate('link', 'http://localhost/browse', 'http://localhost/installation');
		expect(scrollTo).toHaveBeenCalledTimes(1);
		expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(scrollTo.mock.contexts[0]).toBe(document.querySelector('.pane-scroll'));
		expect([probe(), sidebarOpen()]).toEqual(['closed', false]);
		navigate('goto', 'http://localhost/installation', 'http://localhost/installation#usage');
		navigate('popstate', 'http://localhost/installation#usage', 'http://localhost/installation');
		expect(scrollTo).toHaveBeenCalledTimes(1);
		navigate('popstate', 'http://localhost/installation', 'http://localhost/browse');
		expect(scrollTo).toHaveBeenCalledTimes(2);
		unmount(app);
	});
});
```

- [ ] **Step 10: Run the test and see it fail**

```bash
npx vitest run --project jsdom "src/routes/(site)/layout"
```

Expected: `Tests  4 failed (4)`, because the layout of Task 1 has no top bar and no keyboard handler.

- [ ] **Step 11: Write the layout**

The page scrolls inside `.pane-scroll`, not in the window, and SvelteKit restores only the window. So the layout scrolls the pane in `afterNavigate`. A hash change keeps the pathname, so it does not scroll.

Replace the whole file `src/routes/(site)/+layout.svelte`:

```svelte
<script lang="ts">
	import '#site/styles/site.css';
	import '#site/styles/browse-sort-toggle.css';
	import type { Snippet } from 'svelte';
	import { browser } from '$app/env';
	import { afterNavigate } from '$app/navigation';
	import BrandMark from '#site/shell/BrandMark.svelte';
	import Icon from '#site/shell/Icon.svelte';
	import MainContentFooter from '#site/shell/MainContentFooter.svelte';
	import Sidebar from '#site/shell/Sidebar.svelte';
	import ThemeButtons from '#site/shell/ThemeButtons.svelte';
	import { Shell, setShell } from '#site/shell/shell.svelte.js';
	import { siteHref } from '#site/shell/siteUrl.js';
	import { STATIC_ROUTE_PATHS } from '#site/routes.js';
	import { Theme, setTheme } from '#site/theme.svelte.js';

	let { children }: { children: Snippet } = $props();

	const theme = setTheme(new Theme());
	const shell = setShell(new Shell());
	// The inline script of app.html already set the attributes from storage. Loading here, before
	// the first effect, keeps them as they are. The server renders the defaults.
	if (browser) theme.load();
	// Svelte has no element for the attributes of <html>, so one effect writes them.
	$effect(() => theme.apply());

	let paneScroll: HTMLElement | undefined;

	// The page scrolls inside .pane-scroll, not the window, and SvelteKit restores only the window.
	afterNavigate(({ type, from, to }) => {
		shell.closeSearch();
		shell.closeSidebar();
		if (type === 'enter' || !from || !to) return;
		// A hash change keeps the pathname, so it does not scroll.
		if (from.url.pathname === to.url.pathname) return;
		paneScroll?.scrollTo({ top: 0, behavior: 'smooth' });
	});

	function onkeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			shell.openSearch();
		}
		if (event.key === 'Escape') {
			shell.closeSearch();
			shell.closeSidebar();
		}
	}
</script>

<svelte:window {onkeydown} />

<header class="topbar">
	<button class="icon-btn" type="button" aria-label="Open navigation" onclick={() => shell.toggleSidebar()}>
		<Icon name="menu" />
	</button>
	<a class="topbar-brand-button" href={siteHref(STATIC_ROUTE_PATHS.browse)} aria-label="Browse ThreeUI">
		<BrandMark compact />
	</a>
	<div class="topbar-actions">
		<ThemeButtons compact />
	</div>
</header>
<div class="app">
	<Sidebar />
	{#if shell.sidebarOpen}
		<button
			class="mobile-nav-scrim"
			type="button"
			aria-label="Close navigation"
			onclick={() => shell.closeSidebar()}
		></button>
	{/if}
	<div class="pane">
		<div class="pane-scroll scroll-area" bind:this={paneScroll}>
			{@render children()}
			<MainContentFooter />
		</div>
	</div>
</div>
```

- [ ] **Step 12: Run the test and see it pass**

```bash
npx vitest run --project jsdom "src/routes/(site)/layout"
```

Expected: `Tests  4 passed (4)`.

- [ ] **Step 13: Run all tests, the check, the build and the build tests**

```bash
npx vitest run
npm run check
npm run build
npm run test:build
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run build
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run test:build
npm run build
```

Expected:

- Vitest: `Test Files  126 passed (126)` and `Tests  1613 passed (1613)`.
- Check: `COMPLETED 1374 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- Build: `Wrote site to "build"`, then `All good!`.
- Each `test:build` run: `Tests  8 passed (8)`. The second run proves that each link of the shell stays inside the base path. The last build restores the default output for Step 14.

- [ ] **Step 14: Check the shell in a browser**

jsdom has no layout, so look at the built site once. Write this file to `$TMPDIR/probe-shell.mjs`. Do not add it to the repository.

```js
import { createRequire } from 'node:module';

const { chromium } = createRequire(`${process.cwd()}/package.json`)('@playwright/test');
const base = 'http://localhost:6175';
const shot = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
await page.route('https://api.github.com/**', (route) => route.fulfill({ json: { stargazers_count: 1234 } }));
await page.addInitScript(() => localStorage.setItem('threeui-theme', 'light'));
await page.goto(`${base}/installation`);
await page.waitForLoadState('networkidle');
const pressed = await page.locator('.sb-foot .theme-button[aria-pressed="true"]').textContent();
const active = await page.locator('.sb-nav [aria-current="page"]').textContent();
await page.locator('.sb-nav a.nav-link').nth(2).hover();
// The thumbnail fades in, and it comes from threeui.com.
await page.waitForTimeout(1500);
const tooltip = await page.locator('.sidebar-preview-tooltip').boundingBox();
const image = await page.locator('.sidebar-preview-tooltip img').evaluate((img) => img.naturalWidth);
await page.screenshot({ path: shot });
// The placeholder page is short, so a low window gives the pane something to scroll.
await page.setViewportSize({ width: 1440, height: 300 });
const before = await page.locator('.pane-scroll').evaluate((node) => {
	node.scrollTop = node.scrollHeight;
	return node.scrollTop;
});
await page.locator('.main-content-footer a', { hasText: 'Hero Sections' }).click();
await page.waitForURL(`${base}/hero`);
await page.waitForTimeout(1000);
const top = await page.locator('.pane-scroll').evaluate((node) => node.scrollTop);
console.log(JSON.stringify({ pressed: pressed.trim(), active: active.trim(), tooltip, image, before, top, errors }));
await browser.close();
```

```bash
node scripts/static-host.mjs build 6175 & server=$!
sleep 1
node "$TMPDIR/probe-shell.mjs" "$TMPDIR/probe-shell.png"
kill $server
```

Expected, with other positions possible:

```
{"pressed":"Light","active":"Installation","tooltip":{"x":255,"y":268.5,"width":240,"height":135},"image":1280,"before":49,"top":0,"errors":[]}
```

`before` is the scroll position of the pane before the click, and it must be above 0. `top` is the position after the navigation, and it must be 0. The dry run also removed the `scrollTo` line once, and `top` stayed at 49. If `threeui.com` does not answer, `image` is 0. Open `$TMPDIR/probe-shell.png`. The light theme, the sidebar and the thumbnail beside the third item show. The sidebar does not clip the thumbnail.

- [ ] **Step 15: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the site layout and the sidebar

The (site) layout renders the top bar, the sidebar, the page pane and the
footer. The sidebar items are links, and the active item comes from
page.data.route. Cmd or Ctrl and K opens search, Escape closes search and
the sidebar, and a new path scrolls the pane to the top.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```


### Task 6: The search dialog and the tags

This task ports `SearchDialog.tsx` and `ShaderTags.tsx`. The `(site)` layout mounts the dialog while `shell.searchOpen` is true. A tag is a link to its tag page, and a plain click on it opens search with the tag. One new function, `catalogResultMedia`, gives the thumbnail and the hover video of a result to Tasks 6, 7 and 8.

**Files:**
- Create:
  - `src/site/shell/ShaderTags.svelte`
  - `src/site/shell/SearchDialog.svelte`
  - `src/site/shell/HoverPreview.svelte`
  - `src/site/test-utils/WithShell.svelte`
- Modify:
  - `src/site/catalog/catalogResults.ts` (one import and one function)
  - `src/routes/(site)/+layout.svelte` (one import line and one mount line)
  - `src/routes/(site)/layout.svelte.test.ts` (one mock)
- Test:
  - `src/site/catalog/catalogResults.test.ts`
  - `src/site/shell/ShaderTags.svelte.test.ts`
  - `src/site/shell/SearchDialog.svelte.test.ts`
  - `src/routes/(site)/searchMount.svelte.test.ts`

**Interfaces:**
- Consumes, from plan 4a: `CATALOG_RESULTS`, `type CatalogResult`, `catalogResultId`, `catalogResultLabel` and `catalogResultMatchesQuery` from `src/site/catalog/catalogResults.ts`. `resolvePublicMediaUrl` from `src/site/mediaUrls.ts`. `shaderRoutePath` and `browseTagRoutePath` from `src/site/routes.ts`.
- Consumes, from Task 1: `siteHref(path: string): string` from `src/site/shell/siteUrl.ts`.
- Consumes, from Task 4: `class Shell` (`searchOpen`, `searchQuery`, `sidebarOpen`, `openSearch(query?)`, `closeSearch()`), `getShell` and `setShell` from `src/site/shell/shell.svelte.ts`. `Icon.svelte` with the names `search` and `ellipsis`.
- Consumes, from Task 5: the layout `src/routes/(site)/+layout.svelte` with `const shell = setShell(new Shell())`, and `src/site/test-utils/LayoutHost.svelte` and `fakePage.svelte.ts`.
- Produces:
  - `catalogResultMedia(result: CatalogResult): { thumbnail: string; preview: string }` in `catalogResults.ts`. Both values are browser URLs.
  - `src/site/shell/HoverPreview.svelte`: props `{ src: string; poster: string; class?: string }`. Its module script exports `previewAllowed(): boolean`. If the reader prefers reduced motion, it returns false.
  - `src/site/shell/ShaderTags.svelte`: props `{ tags: readonly string[] }`. It needs the shell context.
  - `src/site/shell/SearchDialog.svelte`: no props. It needs the shell context.
  - `src/site/test-utils/WithShell.svelte`: props `{ shell: Shell; component: Component; props?: Record<string, unknown> }`. The tests of Tasks 6 and 8 mount components inside it.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the media URLs**

Create `src/site/catalog/catalogResults.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { CATALOG_RESULTS, catalogResultId, catalogResultMedia } from './catalogResults.js';

const byId = (id: string) => CATALOG_RESULTS.find((result) => catalogResultId(result) === id)!;

describe('catalogResultMedia', () => {
	it('gives the remote thumbnail and preview of a variant', () => {
		const result = byId('sylva-hero--living-green');
		expect(catalogResultMedia(result)).toEqual({
			thumbnail: `https://threeui.com${result.variant!.thumbnail}`,
			preview: `https://threeui.com${result.variant!.preview}`
		});
	});

	it('falls back to /previews/<id>.webm for a result without a preview', () => {
		const result = CATALOG_RESULTS.find((item) => !item.variant && !item.shader.preview)!;
		expect(catalogResultMedia(result).preview).toBe(`https://threeui.com/previews/${result.shader.id}.webm`);
	});

	it('falls back for a variant with an empty preview', () => {
		expect(catalogResultMedia(byId('liquid-metal-button--play-circle')).preview).toBe(
			'https://threeui.com/previews/liquid-metal-button.webm'
		);
	});

	it('gives a remote URL for every result', () => {
		for (const result of CATALOG_RESULTS) {
			const media = catalogResultMedia(result);
			expect(media.thumbnail, catalogResultId(result)).toMatch(/^https:\/\/threeui\.com\//);
			expect(media.preview, catalogResultId(result)).toMatch(/^https:\/\/threeui\.com\//);
		}
	});
});
```

```bash
npx vitest run src/site/catalog/catalogResults.test.ts
```

Expected: `TypeError: catalogResultMedia is not a function`, and `Tests  4 failed (4)`.

- [ ] **Step 2: Add `catalogResultMedia`**

In `src/site/catalog/catalogResults.ts`, replace this line (1 occurrence):

```ts
import type { ReadyShader, ShaderVariant } from "./data.js";
```

with:

```ts
import { resolvePublicMediaUrl } from "../mediaUrls.js";
import type { ReadyShader, ShaderVariant } from "./data.js";
```

In the same file, replace this line (1 occurrence):

```ts
function normalizedSearchTerm(value: string) {
```

with:

```ts
/**
 * The thumbnail and the hover video of a result, as browser URLs. A result without a preview
 * uses /previews/<id>.webm, as React did. One variant has an empty preview, and it takes the fallback too.
 */
export function catalogResultMedia({ shader, variant }: CatalogResult): { thumbnail: string; preview: string } {
  return {
    thumbnail: resolvePublicMediaUrl(variant?.thumbnail ?? shader.thumbnail),
    preview: resolvePublicMediaUrl(variant?.preview || shader.preview || `/previews/${shader.id}.webm`),
  };
}

function normalizedSearchTerm(value: string) {
```

```bash
npx vitest run src/site/catalog/catalogResults.test.ts
```

Expected: `Tests  4 passed (4)`.

- [ ] **Step 3: Write the test wrapper and the test of the tags**

The tags and the dialog read the shell context. The wrapper `WithShell.svelte` sets the context, as the layout does. A jsdom test that reaches `siteUrl.ts` must mock `$app/env/public`.

Create `src/site/test-utils/WithShell.svelte`:

```svelte
<!-- Test harness: sets the shell context, as the (site) layout does, and renders one component. -->
<script lang="ts">
	import { untrack, type Component } from 'svelte';
	import { setShell, type Shell } from '../shell/shell.svelte.js';

	// The harness takes any component. mount() cannot infer a generic harness, so the props stay loose.
	type AnyComponent = Component<any>;

	let {
		shell,
		component: Inner,
		props = {}
	}: { shell: Shell; component: AnyComponent; props?: Record<string, unknown> } = $props();

	// The context holds one shell for the life of the harness, as in the layout.
	setShell(untrack(() => shell));
</script>

<Inner {...props} />
```

Create `src/site/shell/ShaderTags.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
import WithShell from '../test-utils/WithShell.svelte';
import ShaderTags from './ShaderTags.svelte';
import { Shell } from './shell.svelte.js';

const TAGS = ['webgl', 'glsl', 'flow field', 'noise', 'hover', 'particles', 'canvas'];

function render(tags: readonly string[]) {
	const shell = new Shell();
	const app = mount(WithShell, { target: document.body, props: { shell, component: ShaderTags, props: { tags } } });
	flushSync();
	return { shell, app };
}

const links = () => [...document.querySelectorAll<HTMLAnchorElement>('a.tag.search-tag.tag-link')];
const toggle = () => document.querySelector<HTMLButtonElement>('button.tag.tag-toggle');

describe('ShaderTags', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('links the first 5 tags to their tag pages', () => {
		const { app } = render(TAGS);
		expect(links().map((link) => link.getAttribute('href'))).toEqual([
			'/browse/tag/webgl',
			'/browse/tag/glsl',
			'/browse/tag/flow-field',
			'/browse/tag/noise',
			'/browse/tag/hover'
		]);
		expect(links()[2].getAttribute('aria-label')).toBe('Browse components tagged flow field');
		unmount(app);
	});

	it('shows the other tags after a click on the toggle, and hides them again', () => {
		const { app } = render(TAGS);
		expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
		expect(toggle()?.getAttribute('aria-label')).toBe('Show 2 additional tags');
		toggle()!.click();
		flushSync();
		expect(links()).toHaveLength(7);
		expect(toggle()?.getAttribute('aria-expanded')).toBe('true');
		expect(toggle()?.getAttribute('aria-label')).toBe('Hide 2 additional tags');
		toggle()!.click();
		flushSync();
		expect(links()).toHaveLength(5);
		unmount(app);
	});

	it('has no toggle for 5 tags or fewer', () => {
		const { app } = render(TAGS.slice(0, 5));
		expect(toggle()).toBeNull();
		unmount(app);
	});

	it('opens search with the tag on a click, and does not follow the link', () => {
		const { shell, app } = render(TAGS);
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		links()[1].dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
		expect(shell.searchOpen).toBe(true);
		expect(shell.searchQuery).toBe('glsl');
		unmount(app);
	});

	it('leaves a modified click to the browser, so the tag page opens in a new tab', () => {
		const { shell, app } = render(TAGS);
		const event = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });
		links()[1].dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/shell/ShaderTags
```

Expected: `Failed to resolve import "./ShaderTags.svelte"`, and `Test Files  1 failed (1)`.

- [ ] **Step 4: Write `ShaderTags.svelte`**

React prevents the default action of every click on a tag. This component keeps a modified click, so the reader can open the tag page in a new tab.

Create `src/site/shell/ShaderTags.svelte`:

```svelte
<!-- The tags of one entry (React ShaderTags.tsx). The first 5 show, and a button shows the others. -->
<script lang="ts">
	import { browseTagRoutePath } from '../routes.js';
	import Icon from './Icon.svelte';
	import { getShell } from './shell.svelte.js';
	import { siteHref } from './siteUrl.js';

	const COLLAPSED_TAG_COUNT = 5;

	let { tags }: { tags: readonly string[] } = $props();

	const shell = getShell();
	let expanded = $state(false);
	const visibleTags = $derived(expanded ? tags : tags.slice(0, COLLAPSED_TAG_COUNT));
	const hiddenTagCount = $derived(tags.length - COLLAPSED_TAG_COUNT);

	// A plain click opens search, as in React. The href keeps the tag page for the crawler and for a new tab.
	function searchTag(event: MouseEvent, tag: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		shell.openSearch(tag);
	}
</script>

{#each visibleTags as tag (tag)}
	<a
		class="tag search-tag tag-link"
		aria-label="Browse components tagged {tag}"
		href={siteHref(browseTagRoutePath(tag))}
		onclick={(event) => searchTag(event, tag)}>{tag}</a
	>
{/each}
{#if hiddenTagCount > 0}
	<button
		type="button"
		class="tag tag-toggle"
		aria-expanded={expanded}
		aria-label={expanded ? `Hide ${hiddenTagCount} additional tags` : `Show ${hiddenTagCount} additional tags`}
		onclick={() => (expanded = !expanded)}
	>
		<Icon name="ellipsis" />
	</button>
{/if}
```

```bash
npx vitest run src/site/shell/ShaderTags
```

Expected: `Tests  5 passed (5)`.

- [ ] **Step 5: Write the test of the search dialog**

Create `src/site/shell/SearchDialog.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

import { goto } from '$app/navigation';
import { installFakeAnimationFrames } from '#lib/test-utils/observers.js';
import { CATALOG_RESULTS, catalogResultMatchesQuery } from '../catalog/catalogResults.js';
import { shaderRoutePath } from '../routes.js';
import WithShell from '../test-utils/WithShell.svelte';
import SearchDialog from './SearchDialog.svelte';
import { Shell } from './shell.svelte.js';

function stubReducedMotion(reduce: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((media: string) => ({
			matches: reduce && media === '(prefers-reduced-motion: reduce)',
			media,
			addEventListener: () => {},
			removeEventListener: () => {}
		}))
	);
}

function render(query = '') {
	const shell = new Shell();
	shell.openSearch(query);
	shell.sidebarOpen = true;
	const app = mount(WithShell, { target: document.body, props: { shell, component: SearchDialog, props: {} } });
	flushSync();
	return { shell, app };
}

const input = () => document.querySelector<HTMLInputElement>('.dialog .field input')!;
const results = () => [...document.querySelectorAll<HTMLButtonElement>('.dialog .results button')];
const expected = (query: string) => CATALOG_RESULTS.filter((result) => catalogResultMatchesQuery(result, query));

function type(text: string) {
	input().value = text;
	input().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

function key(name: string) {
	input().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
	flushSync();
}

describe('SearchDialog', () => {
	beforeEach(() => stubReducedMotion(false));
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		vi.mocked(goto).mockClear();
		document.body.innerHTML = '';
	});

	it('renders the scrim and the dialog, with every visible result for an empty query', () => {
		const { app } = render();
		expect(document.querySelector('button.scrim.open')?.getAttribute('aria-label')).toBe('Close search');
		const dialog = document.querySelector('.dialog.card.open')!;
		expect(dialog.getAttribute('role')).toBe('dialog');
		expect(dialog.getAttribute('aria-modal')).toBe('true');
		expect(dialog.getAttribute('aria-label')).toBe('Search verified shaders');
		expect(input().placeholder).toBe('Search shaders...');
		expect(results()).toHaveLength(176);
		unmount(app);
	});

	it('starts with the query of the shell and filters as the reader types', () => {
		const { app } = render('glow');
		expect(input().value).toBe('glow');
		expect(results()).toHaveLength(expected('glow').length);
		type('no such shader at all');
		expect(results()).toHaveLength(0);
		expect(document.querySelector('.dialog .empty')?.textContent).toBe('No verified shader found.');
		unmount(app);
	});

	it('takes a new query of the shell while it is open', () => {
		const { shell, app } = render('glow');
		shell.openSearch();
		flushSync();
		expect(input().value).toBe('');
		expect(results()).toHaveLength(176);
		unmount(app);
	});

	it('focuses the field on the next animation frame', () => {
		const frames = installFakeAnimationFrames();
		const { app } = render();
		expect(document.activeElement).not.toBe(input());
		frames.step();
		expect(document.activeElement).toBe(input());
		unmount(app);
	});

	it('loads each thumbnail from the media host', () => {
		const { app } = render();
		for (const img of document.querySelectorAll('.search-result-thumbnail img')) {
			expect(img.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		}
		unmount(app);
	});

	it('goes to the first result on Enter and closes search', () => {
		const { shell, app } = render('sylva');
		const [first] = expected('sylva');
		key('Enter');
		expect(goto).toHaveBeenCalledWith(shaderRoutePath(first.shader, first.variant?.id));
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});

	it('goes to a result on a click', () => {
		const { shell, app } = render('koi');
		const [first] = expected('koi');
		results()[0].click();
		expect(goto).toHaveBeenCalledWith(shaderRoutePath(first.shader, first.variant?.id));
		expect(shell.searchOpen).toBe(false);
		unmount(app);
	});

	it('closes on Escape in the field and on a click on the scrim', () => {
		const { shell, app } = render();
		key('Escape');
		expect(shell.searchOpen).toBe(false);
		shell.openSearch();
		document.querySelector<HTMLButtonElement>('button.scrim')!.click();
		expect(shell.searchOpen).toBe(false);
		expect(goto).not.toHaveBeenCalled();
		unmount(app);
	});

	it('plays the preview and shows the tooltip on hover, and hides both 180 ms after the pointer leaves', () => {
		vi.useFakeTimers();
		const { app } = render('koi');
		const [button] = results();
		button.dispatchEvent(new MouseEvent('mouseenter'));
		flushSync();
		const video = button.querySelector('video.search-result-preview-video')!;
		expect(video.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/previews\//);
		expect(video.getAttribute('poster')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		const tooltip = document.querySelector('.search-result-tooltip')!;
		expect(tooltip.getAttribute('role')).toBe('tooltip');
		expect(button.getAttribute('aria-describedby')).toBe(tooltip.id);
		expect(tooltip.querySelector('strong')?.textContent).toBe(expected('koi')[0].shader.label);
		expect(tooltip.querySelectorAll('.search-result-tooltip-tags span').length).toBeLessThanOrEqual(5);
		button.dispatchEvent(new MouseEvent('mouseleave'));
		vi.advanceTimersByTime(179);
		flushSync();
		expect(document.querySelector('.search-result-tooltip')).not.toBeNull();
		vi.advanceTimersByTime(1);
		flushSync();
		expect(document.querySelector('.search-result-tooltip')).toBeNull();
		expect(button.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('shows the tooltip but no video when the reader prefers reduced motion', () => {
		stubReducedMotion(true);
		const { app } = render('koi');
		const [button] = results();
		button.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		expect(button.querySelector('video')).toBeNull();
		expect(document.querySelector('.search-result-tooltip')).not.toBeNull();
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/shell/SearchDialog
```

Expected: `Failed to resolve import "./SearchDialog.svelte"`, and `Test Files  1 failed (1)`.

- [ ] **Step 6: Write `HoverPreview.svelte` and `SearchDialog.svelte`**

The layout mounts the dialog only while search is open, so each open starts with a new state. `query` is a writable `$derived`. The reader types into it, and a new shell query replaces it. The dialog does not close the sidebar, because the layout does that after each navigation.

Create `src/site/shell/HoverPreview.svelte`:

```svelte
<!-- The muted preview video of a hovered result. The search dialog and the browse grid share it. -->
<script lang="ts" module>
	/** React reads the setting on each hover, so a change applies at once. Call it in the browser only. */
	export function previewAllowed(): boolean {
		return !matchMedia('(prefers-reduced-motion: reduce)').matches;
	}
</script>

<script lang="ts">
	let { src, poster, class: className }: { src: string; poster: string; class?: string } = $props();

	function onloadeddata(event: Event & { currentTarget: HTMLVideoElement }) {
		event.currentTarget.dataset.ready = 'true';
		void event.currentTarget.play().catch(() => undefined);
	}
</script>

<video class={className} {src} {poster} muted loop playsinline autoplay preload="metadata" tabindex="-1" {onloadeddata}
></video>
```

Create `src/site/shell/SearchDialog.svelte`:

```svelte
<!-- The search dialog. The (site) layout mounts it only while shell.searchOpen is true, so each open starts fresh. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import {
		CATALOG_RESULTS,
		catalogResultId,
		catalogResultLabel,
		catalogResultMatchesQuery,
		catalogResultMedia,
		type CatalogResult
	} from '../catalog/catalogResults.js';
	import { shaderRoutePath } from '../routes.js';
		import HoverPreview, { previewAllowed } from './HoverPreview.svelte';
	import Icon from './Icon.svelte';
	import { getShell } from './shell.svelte.js';
	import { siteHref } from './siteUrl.js';

	type Tooltip = { result: CatalogResult; left: number; top: number; side: 'top' | 'bottom' };

	const TOOLTIP_WIDTH = 280;
	const TOOLTIP_HEIGHT = 96;
	const TOOLTIP_GAP = 10;
	const TOOLTIP_DISMISS_DELAY = 180;
	const MAX_TOOLTIP_TAGS = 5;

	const shell = getShell();
	// A writable derived: the reader types into it, and a new shell query replaces it.
	let query = $derived(shell.searchQuery);
	let activePreview = $state<string | null>(null);
	let tooltip = $state<Tooltip | null>(null);
	let dismissTimer: ReturnType<typeof setTimeout> | undefined;

	const results = $derived(CATALOG_RESULTS.filter((result) => catalogResultMatchesQuery(result, query)));
	const tooltipResultId = $derived(tooltip ? catalogResultId(tooltip.result) : undefined);

	const tooltipId = (id: string) => `search-result-tooltip-${id}`;

	function cancelDismiss() {
		if (dismissTimer === undefined) return;
		clearTimeout(dismissTimer);
		dismissTimer = undefined;
	}

	function clearHover() {
		cancelDismiss();
		activePreview = null;
		tooltip = null;
	}

	function scheduleDismiss(id: string) {
		cancelDismiss();
		dismissTimer = setTimeout(() => {
			dismissTimer = undefined;
			if (activePreview === id) activePreview = null;
			if (tooltipResultId === id) tooltip = null;
		}, TOOLTIP_DISMISS_DELAY);
	}

	function showResult(result: CatalogResult, trigger: HTMLButtonElement) {
		cancelDismiss();
		if (previewAllowed()) activePreview = catalogResultId(result);
		const dialog = trigger.closest('.dialog');
		if (!dialog) return;
		const triggerRect = trigger.getBoundingClientRect();
		const dialogRect = dialog.getBoundingClientRect();
		const side = triggerRect.top - dialogRect.top >= TOOLTIP_HEIGHT + TOOLTIP_GAP ? 'top' : 'bottom';
		const halfWidth = Math.min(TOOLTIP_WIDTH, dialogRect.width - 24) / 2;
		const centeredLeft = triggerRect.left + triggerRect.width / 2 - dialogRect.left;
		const left = Math.min(dialogRect.width - halfWidth - 12, Math.max(halfWidth + 12, centeredLeft));
		const top =
			side === 'top' ? triggerRect.top - dialogRect.top - TOOLTIP_GAP : triggerRect.bottom - dialogRect.top + TOOLTIP_GAP;
		tooltip = { result, left, top, side };
	}

	function select({ shader, variant }: CatalogResult) {
		shell.closeSearch();
		// The layout closes the sidebar after each navigation.
		goto(siteHref(shaderRoutePath(shader, variant?.id)));
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') shell.closeSearch();
		if (event.key === 'Enter' && results[0]) select(results[0]);
	}

	function focusOnNextFrame(node: HTMLInputElement) {
		const frame = requestAnimationFrame(() => node.focus());
		return () => cancelAnimationFrame(frame);
	}

	onDestroy(cancelDismiss);
</script>

<button class="scrim open" aria-label="Close search" onclick={() => shell.closeSearch()}></button>
<div class="dialog card open" role="dialog" aria-modal="true" aria-label="Search verified shaders">
	<div class="field">
		<Icon name="search" width={18} height={18} style="opacity: 0.6" />
		<input
			bind:value={query}
			{onkeydown}
			placeholder="Search shaders..."
			autocomplete="off"
			spellcheck={false}
			{@attach focusOnNextFrame}
		/>
		<kbd>ESC</kbd>
	</div>
	<div class="results" onscroll={clearHover}>
		{#each results as result (catalogResultId(result))}
			{@const { shader, variant } = result}
			{@const resultId = catalogResultId(result)}
			{@const media = catalogResultMedia(result)}
			<button
				aria-label="{catalogResultLabel(result)}: {variant?.description ??
					shader.description} {shader.category}, {shader.runtime}. Tags: {shader.tags.join(', ')}"
				aria-describedby={tooltipResultId === resultId ? tooltipId(resultId) : undefined}
				onmouseenter={(event) => showResult(result, event.currentTarget)}
				onmouseleave={() => scheduleDismiss(resultId)}
				onfocus={(event) => showResult(result, event.currentTarget)}
				onblur={() => scheduleDismiss(resultId)}
				onclick={() => select(result)}
			>
				<span class="search-result-thumbnail" aria-hidden="true">
					<img src={media.thumbnail} alt="" width="320" height="180" decoding="async" />
					{#if activePreview === resultId}
						<HoverPreview class="search-result-preview-video" src={media.preview} poster={media.thumbnail} />
					{/if}
				</span>
			</button>
		{:else}
			<div class="empty">No verified shader found.</div>
		{/each}
	</div>
	{#if tooltip && tooltipResultId}
		<div
			id={tooltipId(tooltipResultId)}
			class="search-result-tooltip"
			data-side={tooltip.side}
			role="tooltip"
			style:left="{tooltip.left}px"
			style:top="{tooltip.top}px"
			onmouseenter={cancelDismiss}
			onmouseleave={() => scheduleDismiss(tooltipResultId)}
		>
			<div class="search-result-tooltip-title">
				<strong>{catalogResultLabel(tooltip.result)}</strong>
			</div>
			<div class="search-result-tooltip-tags" aria-label="Tags">
				{#each tooltip.result.shader.tags.slice(0, MAX_TOOLTIP_TAGS) as tag (tag)}
					<span>{tag}</span>
				{/each}
			</div>
		</div>
	{/if}
</div>
```

```bash
npx vitest run src/site/shell/SearchDialog
```

Expected: `Tests  10 passed (10)`.

- [ ] **Step 7: Write the test of the mount, and mount the dialog**

Create `src/routes/(site)/searchMount.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});
vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn(), goto: vi.fn() }));

import LayoutHost from '#site/test-utils/LayoutHost.svelte';

const dialog = () => document.querySelector('.dialog[role="dialog"]');
const press = (init: KeyboardEventInit) => {
	window.dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, ...init }));
	flushSync();
};

describe('the search dialog in the (site) layout', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => new Promise(() => {}))
		);
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
		);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('opens on Cmd and K, and closes on Escape', () => {
		const app = mount(LayoutHost, { target: document.body });
		flushSync();
		expect(dialog()).toBeNull();
		press({ key: 'k', metaKey: true });
		expect(dialog()?.getAttribute('aria-label')).toBe('Search verified shaders');
		press({ key: 'Escape' });
		expect(dialog()).toBeNull();
		unmount(app);
	});
});
```

```bash
npx vitest run "src/routes/(site)/searchMount"
```

Expected: `AssertionError: expected undefined to be 'Search verified shaders'`, and `Tests  1 failed (1)`.

In `src/routes/(site)/+layout.svelte`, replace this line (1 occurrence):

```svelte
	import MainContentFooter from '#site/shell/MainContentFooter.svelte';
```

with:

```svelte
	import MainContentFooter from '#site/shell/MainContentFooter.svelte';
	import SearchDialog from '#site/shell/SearchDialog.svelte';
```

In the same file, replace these lines (1 occurrence):

```svelte
			<MainContentFooter />
		</div>
	</div>
</div>
```

with:

```svelte
			<MainContentFooter />
		</div>
	</div>
</div>
{#if shell.searchOpen}<SearchDialog />{/if}
```

The layout now reaches `siteUrl.ts`, so the layout test of Task 5 needs the mock. In `src/routes/(site)/layout.svelte.test.ts`, replace this line (1 occurrence):

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
```

with:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
```

Without this mock, the layout test stops with `Cannot destructure property 'env' of 'globalThis.__sveltekit_dev'`.

```bash
npx vitest run src/routes
```

Expected: `Test Files  2 passed (2)`, and `Tests  5 passed (5)`.

- [ ] **Step 8: Run the full checks**

Run the Svelte autofixer on the four new `.svelte` files. Expected: no issues and no suggestions.

```bash
npx vitest run 2>&1 | grep -E "Test Files|Tests  "
npm run check 2>&1 | grep COMPLETED
npm run build > /dev/null 2>&1; echo $?
npm run test:build 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  130 passed (130)
      Tests  1633 passed (1633)
... COMPLETED 1382 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
0
 Test Files  1 passed (1)
      Tests  8 passed (8)
```

The counts add 4 test files, 20 tests and 8 checked files to the state after Task 5.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the search dialog and the shader tags

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `11`.


### Task 7: The browse pages

This task ports `BrowsePage.tsx`. One component renders `/`, `/browse`, the 9 category pages and the 475 tag pages. The list logic is pure and lives in its own module. The category pages with FAQs show the FAQ block (ruling R1).

**Files:**
- Create:
  - `src/site/browse/browseResults.ts`
  - `src/site/browse/BrowsePage.svelte`
- Modify:
  - `src/routes/(site)/+page.svelte`
  - `src/routes/(site)/browse/+page.svelte`
  - `src/routes/(site)/browse/tag/[tag]/+page.svelte`
  - `src/routes/(site)/[category]/+page.svelte`
  - `src/site/siteModules.ssr.test.ts` (one line)
- Test:
  - `src/site/browse/browseResults.test.ts`
  - `src/site/browse/BrowsePage.svelte.test.ts`

**Interfaces:**
- Consumes, from plan 4a: `BROWSE_CATEGORIES`, `browseRouteContent`, `browseRouteFaqs` and `type BrowseRouteFilter` from `browseTaxonomy.ts`. `CATALOG_RESULTS`, `createCatalogResults` and the result functions from `catalog/catalogResults.ts`. `sortCatalogResultsByPopularity` from `catalogPresentation.ts`. `type AppRoute` and the route path functions from `routes.ts`.
- Consumes, from drafter B's tasks: `RECENT_SHADERS` from `src/site/catalog/newestOrder.ts`, the one source of the "Recent" order. `Icon.svelte` with the name `search`.
- Consumes, from Task 1: `siteHref`. The line `<h1 data-route-kind={data.kind}>{data.kind}</h1>` in the four route files.
- Consumes, from Task 6: `catalogResultMedia`, and `HoverPreview.svelte` with `previewAllowed`.
- Produces:
  - `src/site/browse/browseResults.ts`: `type BrowseSortMode = 'popular' | 'recent'`, `BROWSE_SORT_MODES`, `BROWSE_RESULTS` (176 results), `BROWSE_CATEGORY_CHIPS` (8 categories), `browseFilterOf(route: AppRoute): BrowseRouteFilter`, `routeResultCount(filter): number` and `browseResults(filter, query: string, mode: BrowseSortMode): CatalogResult[]`.
  - `src/site/browse/BrowsePage.svelte`: props `{ filter: BrowseRouteFilter }`. It renders `main.browse-page`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the list logic**

One test compares the visible questions with the FAQPage of the structured data on all 486 browse routes.

Create `src/site/browse/browseResults.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { browseRouteFaqs } from '../browseTaxonomy.js';
import { catalogResultId } from '../catalog/catalogResults.js';
import { RECENT_SHADERS } from '../catalog/newestOrder.js';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { prerenderRoutes } from '../routeEntries.js';
import { resolveAppRoute } from '../routes.js';
import { buildRouteSeo } from '../seo.js';
import {
	BROWSE_CATEGORY_CHIPS,
	BROWSE_RESULTS,
	browseFilterOf,
	browseResults,
	routeResultCount
} from './browseResults.js';

const ids = (mode: 'popular' | 'recent', count: number) =>
	browseResults({}, '', mode).slice(0, count).map(catalogResultId);

describe('browse results', () => {
	it('lists the 12 newest entries first, then the other 164 results', () => {
		expect(RECENT_SHADERS).toHaveLength(12);
		expect(BROWSE_RESULTS.slice(0, 1).map(({ shader }) => shader)).toEqual(RECENT_SHADERS.slice(0, 1));
		expect(BROWSE_RESULTS).toHaveLength(176);
		expect(new Set(BROWSE_RESULTS.map(catalogResultId)).size).toBe(176);
	});

	it('sorts by the fixed popularity list, or keeps the recent order', () => {
		expect(ids('popular', 8)).toEqual([
			'sylva-hero--living-green',
			'meng-to-sketchbook-landing-page',
			'kage-landing-page',
			'complete-shelf-landing-page',
			'predictive-arc--predictive',
			'predictive-arc--data-pixel',
			'predictive-arc--signal-particles',
			'predictive-arc--override-grid'
		]);
		expect(ids('recent', 8)).toEqual([
			'meng-to-sketchbook-landing-page',
			'koi-studies',
			'sylva-hero--living-green',
			'kage-landing-page',
			'complete-shelf-landing-page',
			'bestsellers-book-showcase',
			'sylva-living-world--living-green',
			'circle-buttons--play'
		]);
	});

	it('filters by category, by tag and by the search query', () => {
		expect(browseResults({ browseCategory: 'Backgrounds' }, '', 'popular')).toHaveLength(37);
		expect(browseResults({ browseTag: 'glsl' }, '', 'popular')).toHaveLength(47);
		expect(browseResults({}, 'glow', 'popular')).toHaveLength(20);
		expect(browseResults({ browseCategory: 'Sections' }, '', 'popular')).toHaveLength(0);
	});

	it('counts the results of a route without the query', () => {
		expect(routeResultCount({})).toBe(176);
		expect(routeResultCount({ browseCategory: 'Backgrounds' })).toBe(37);
		expect(routeResultCount({ browseTag: 'glsl' })).toBe(47);
	});

	it('gives a chip for each category of BROWSE_CATEGORIES that has a visible entry', () => {
		expect(BROWSE_CATEGORY_CHIPS).toEqual([
			'Landing Pages',
			'Hero',
			'Three.js',
			'Backgrounds',
			'Buttons',
			'Text Animation',
			'UI Elements',
			'CSS'
		]);
	});

	// Ruling R1: a page shows the FAQ block if and only if its structured data holds an FAQPage.
	it('gives the same questions as the FAQPage of the structured data, on every browse route', () => {
		const { browse, category, tag } = prerenderRoutes();
		let pagesWithFaqs = 0;
		for (const pathname of [...browse, ...category, ...tag]) {
			const route = resolveAppRoute({ pathname }, READY_SHADERS);
			const data = buildRouteSeo(route, 'https://example.test', VISIBLE_READY_SHADERS).structuredData as {
				hasPart: { '@type': string; mainEntity?: { name: string }[] }[];
			};
			const structured = data.hasPart.find((part) => part['@type'] === 'FAQPage')?.mainEntity ?? [];
			const visible = browseRouteFaqs(browseFilterOf(route));
			expect(
				visible.map((faq) => faq.question),
				pathname
			).toEqual(structured.map((item) => item.name));
			if (visible.length > 0) pagesWithFaqs += 1;
		}
		expect(pagesWithFaqs).toBe(5);
	});

	it('takes the filter from a browse route, and no filter from any other route', () => {
		const route = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);
		expect(browseFilterOf(route('/'))).toEqual({});
		expect(browseFilterOf(route('/browse'))).toEqual({});
		expect(browseFilterOf(route('/backgrounds'))).toEqual({ browseCategory: 'Backgrounds' });
		expect(browseFilterOf(route('/browse/tag/flow-field'))).toEqual({ browseTag: 'flow field' });
		expect(browseFilterOf(route('/installation'))).toEqual({});
	});
});
```

In `src/site/siteModules.ssr.test.ts`, replace this line (1 occurrence):

```ts
				'./routes.ts',
```

with:

```ts
				'./browse/browseResults.ts',
				'./routes.ts',
```

```bash
npx vitest run src/site/browse/browseResults src/site/siteModules
```

Expected: `Failed to resolve import "./browseResults.js"`, and one failed test `finds the site modules`. `Test Files  2 failed (2)`.

- [ ] **Step 2: Write `browseResults.ts`**

Create `src/site/browse/browseResults.ts`:

```ts
import { BROWSE_CATEGORIES, type BrowseRouteFilter } from '../browseTaxonomy.js';
import {
	CATALOG_RESULTS,
	catalogResultMatchesQuery,
	createCatalogResults,
	type CatalogResult
} from '../catalog/catalogResults.js';
import type { ReadyShaderCategory } from '../catalog/data.js';
import { RECENT_SHADERS } from '../catalog/newestOrder.js';
import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { sortCatalogResultsByPopularity } from '../catalogPresentation.js';
import type { AppRoute } from '../routes.js';

export type BrowseSortMode = 'popular' | 'recent';

export const BROWSE_SORT_MODES: readonly { id: BrowseSortMode; label: string }[] = [
	{ id: 'popular', label: 'Popular' },
	{ id: 'recent', label: 'Recent' }
];

// The public snapshot of the live Popular order of React (BrowsePage.tsx:41-59).
const COMMUNITY_POPULAR_SHADER_IDS = [
	'sylva-hero',
	'meng-to-sketchbook-landing-page',
	'kage-landing-page',
	'complete-shelf-landing-page',
	'predictive-arc',
	'sylva-living-world',
	'structure-flow',
	'koi-studies',
	'japanese-tower',
	'character-carousel',
	'bestsellers-book-showcase',
	'circle-buttons',
	'brand-orbs',
	'energy-orb',
	'crt',
	'temple-night',
	'rectangle-buttons'
] as const;

const COMMUNITY_POPULARITY = Object.fromEntries(
	COMMUNITY_POPULAR_SHADER_IDS.map((id, index) => [
		id,
		{ views: COMMUNITY_POPULAR_SHADER_IDS.length - index, copies: 0 }
	])
);

const RECENT_SHADER_IDS = new Set(RECENT_SHADERS.map((shader) => shader.id));

/** The "Recent" order: the results of the recent entries, then all other results. */
export const BROWSE_RESULTS: readonly CatalogResult[] = [
	...createCatalogResults(RECENT_SHADERS),
	...CATALOG_RESULTS.filter(({ shader }) => !RECENT_SHADER_IDS.has(shader.id))
];

const SORTED_RESULTS: Readonly<Record<BrowseSortMode, readonly CatalogResult[]>> = {
	popular: sortCatalogResultsByPopularity(BROWSE_RESULTS, COMMUNITY_POPULARITY),
	recent: BROWSE_RESULTS
};

/** The category chips: React's BROWSE_CATEGORIES order, without a category that has no visible entry. */
export const BROWSE_CATEGORY_CHIPS: readonly ReadyShaderCategory[] = (
	BROWSE_CATEGORIES as readonly ReadyShaderCategory[]
).filter((category) => VISIBLE_READY_SHADERS.some((shader) => shader.category === category));

/** The category or tag filter of a browse route. Any other route gives no filter. */
export function browseFilterOf(route: AppRoute): BrowseRouteFilter {
	if (route.page !== 'browse') return {};
	if (route.browseCategory) return { browseCategory: route.browseCategory };
	if (route.browseTag) return { browseTag: route.browseTag };
	return {};
}

function inRoute({ shader }: CatalogResult, { browseCategory, browseTag }: BrowseRouteFilter): boolean {
	return (!browseCategory || shader.category === browseCategory) && (!browseTag || shader.tags.includes(browseTag));
}

/** The results of a route without the search query. The search placeholder and the tag description show it. */
export function routeResultCount(filter: BrowseRouteFilter): number {
	return BROWSE_RESULTS.filter((result) => inRoute(result, filter)).length;
}

/** The tiles of a browse page: the route filter, the search query and the sort. */
export function browseResults(filter: BrowseRouteFilter, query: string, mode: BrowseSortMode): CatalogResult[] {
	return SORTED_RESULTS[mode].filter((result) => inRoute(result, filter) && catalogResultMatchesQuery(result, query));
}
```

```bash
npx vitest run src/site/browse/browseResults src/site/siteModules
```

Expected: `Test Files  2 passed (2)`. `browseResults.test.ts` holds 7 tests.

- [ ] **Step 3: Write the test of the page**

Create `src/site/browse/BrowsePage.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrowseRouteFilter } from '../browseTaxonomy.js';
import BrowsePage from './BrowsePage.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

function stubReducedMotion(reduce: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((media: string) => ({
			matches: reduce && media === '(prefers-reduced-motion: reduce)',
			media,
			addEventListener: () => {},
			removeEventListener: () => {}
		}))
	);
}

function render(filter: BrowseRouteFilter = {}) {
	const app = mount(BrowsePage, { target: document.body, props: { filter } });
	flushSync();
	return app;
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const tiles = () => all('.browse-grid article.browse-item');
const chips = () => all<HTMLAnchorElement>('.browse-category-filters a');
const search = () => one<HTMLInputElement>('.browse-filter input')!;

function type(text: string) {
	search().value = text;
	search().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

describe('BrowsePage', () => {
	beforeEach(() => stubReducedMotion(false));
	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	it('renders the browse header, the 8 category chips and every result', () => {
		const app = render();
		expect(one('main.browse-page')?.getAttribute('aria-labelledby')).toBe('browse-title');
		expect(one('#browse-title')?.textContent).toBe('Three.js components, templates and interactive shaders');
		expect(chips().map((chip) => chip.getAttribute('href'))).toEqual([
			'/landing-pages',
			'/hero',
			'/three-js',
			'/backgrounds',
			'/buttons',
			'/text-animation',
			'/ui-elements',
			'/css'
		]);
		expect(chips().filter((chip) => chip.hasAttribute('aria-current'))).toHaveLength(0);
		expect(search().placeholder).toBe('Search 176 components');
		expect(search().getAttribute('aria-label')).toBe('Search 176 components');
		expect(tiles()).toHaveLength(176);
		expect(one('.browse-faq')).toBeNull();
		unmount(app);
	});

	it('links each tile to its detail page and its first 3 tags to their tag pages', () => {
		const app = render();
		const [first] = tiles();
		const link = first.querySelector('a.browse-item-link')!;
		expect(link.getAttribute('href')).toBe('/hero/sylva/living-green');
		expect(link.getAttribute('aria-label')).toMatch(/^Sylva — Living Green\. .+\. Community component\.$/);
		expect(first.getAttribute('style')).toBe('--browse-index: 0;');
		const tags = [...first.querySelectorAll('nav.browse-tags a')];
		expect(tags).toHaveLength(3);
		for (const tag of tags) expect(tag.getAttribute('href')).toMatch(/^\/browse\/tag\/[a-z0-9-]+$/);
		unmount(app);
	});

	it('loads every thumbnail from the media host, the first 6 eagerly', () => {
		const app = render();
		const images = all<HTMLImageElement>('.browse-media img');
		for (const img of images) expect(img.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		expect(images.slice(0, 6).every((img) => img.getAttribute('loading') === 'eager')).toBe(true);
		expect(images[6].getAttribute('loading')).toBe('lazy');
		unmount(app);
	});

	it('marks the active category chip, links it back to /browse, and shows the FAQ block', () => {
		const app = render({ browseCategory: 'Backgrounds' });
		expect(one('#browse-title')?.textContent).toBe('Animated Three.js and WebGL backgrounds');
		const active = chips().find((chip) => chip.getAttribute('aria-current') === 'page')!;
		expect(active.textContent).toBe('Backgrounds');
		expect(active.getAttribute('href')).toBe('/browse');
		expect(active.getAttribute('title')).toBe('Show all categories');
		expect(tiles()).toHaveLength(37);
		expect(one('main.browse-page')?.classList.contains('browse-page--with-faq')).toBe(true);
		expect(one('.browse-faq h2')?.textContent).toBe(
			'Frequently asked questions about Animated Three.js and WebGL backgrounds'
		);
		expect(all('.browse-faq__items details')).toHaveLength(4);
		expect(one('.browse-faq__items summary')?.textContent).toBe('What is a Three.js background?');
		unmount(app);
	});

	it('shows the tag heading and a link that clears the tag', () => {
		const app = render({ browseTag: 'glsl' });
		expect(one('#browse-title')?.textContent).toBe('GLSL components and templates');
		expect(one('.lede')?.textContent).toContain('Explore 47 ThreeUI components');
		const clear = one('a.browse-active-filter')!;
		expect(clear.getAttribute('href')).toBe('/browse');
		expect(clear.textContent).toBe('Tagged glsl ×');
		expect(tiles()).toHaveLength(47);
		expect(one('.browse-faq')).toBeNull();
		unmount(app);
	});

	it('filters by the query and shows the empty state', () => {
		const app = render();
		type('glow');
		expect(tiles()).toHaveLength(20);
		type('zzzz');
		expect(tiles()).toHaveLength(0);
		expect(one('.browse-empty')?.getAttribute('role')).toBe('status');
		expect(one('.browse-empty strong')?.textContent).toBe('No components match “zzzz”.');
		unmount(app);
	});

	it('shows the category empty state for a category without visible entries', () => {
		const app = render({ browseCategory: 'Sections' });
		expect(tiles()).toHaveLength(0);
		expect(one('.browse-empty strong')?.textContent).toBe('No components match this category.');
		unmount(app);
	});

	it('sorts by Popular first and by Recent after a click', () => {
		const app = render();
		const [popular, recent] = all<HTMLButtonElement>('.browse-sort-toggle button');
		expect(popular.getAttribute('aria-pressed')).toBe('true');
		recent.click();
		flushSync();
		expect(recent.getAttribute('aria-pressed')).toBe('true');
		expect(popular.getAttribute('aria-pressed')).toBe('false');
		expect(tiles()[0].querySelector('a')?.getAttribute('href')).toBe('/landing-pages/meng-to-sketchbook-landing-page');
		unmount(app);
	});

	it('plays the hover video of one tile from the media host', () => {
		const app = render();
		const link = tiles()[0].querySelector('a.browse-item-link')!;
		link.dispatchEvent(new Event('pointerenter'));
		flushSync();
		const video = link.querySelector('video')!;
		expect(video.getAttribute('src')).toMatch(/^https:\/\/threeui\.com\/previews\//);
		expect(video.getAttribute('poster')).toMatch(/^https:\/\/threeui\.com\/thumbnails\//);
		expect(all('.browse-media video')).toHaveLength(1);
		link.dispatchEvent(new Event('pointerleave'));
		flushSync();
		expect(link.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('plays no hover video when the reader prefers reduced motion', () => {
		stubReducedMotion(true);
		const app = render();
		const link = tiles()[0].querySelector('a.browse-item-link')!;
		link.dispatchEvent(new FocusEvent('focus'));
		flushSync();
		expect(link.querySelector('video')).toBeNull();
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/browse/BrowsePage
```

Expected: `Failed to resolve import "./BrowsePage.svelte"`, and `Test Files  1 failed (1)`.

- [ ] **Step 4: Write `BrowsePage.svelte`**

Every tile, chip and tag is an `<a href>` link, so the prerender crawler reaches each page. SvelteKit follows the links, so the component has no click handler for navigation. The search query and the sort stay in component state.

Create `src/site/browse/BrowsePage.svelte`:

```svelte
<!-- The browse, category and tag pages (React BrowsePage.tsx). The query and the sort stay in component state. -->
<script lang="ts">
	import { browseRouteContent, browseRouteFaqs, type BrowseRouteFilter } from '../browseTaxonomy.js';
	import { catalogResultId, catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import { browseCategoryRoutePath, browseTagRoutePath, shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import HoverPreview, { previewAllowed } from '../shell/HoverPreview.svelte';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import {
		BROWSE_CATEGORY_CHIPS,
		BROWSE_SORT_MODES,
		browseResults,
		routeResultCount,
		type BrowseSortMode
	} from './browseResults.js';

	const MAX_VISIBLE_TAGS = 3;

	let { filter }: { filter: BrowseRouteFilter } = $props();

	let query = $state('');
	let sortMode = $state<BrowseSortMode>('popular');
	let activePreview = $state<string | null>(null);

	const results = $derived(browseResults(filter, query, sortMode));
	const resultCount = $derived(routeResultCount(filter));
	const content = $derived(browseRouteContent(filter, resultCount));
	// The same call as the FAQPage of seo.ts, so the visible questions match the structured data.
	const faqs = $derived(browseRouteFaqs(filter));
	const browseHref = siteHref(STATIC_ROUTE_PATHS.browse);

	function beginPreview(id: string) {
		if (previewAllowed()) activePreview = id;
	}

	function endPreview() {
		activePreview = null;
	}
</script>

<main class={['browse-page', faqs.length > 0 && 'browse-page--with-faq']} aria-labelledby="browse-title">
	<header class="browse-header">
		<div class="browse-heading-row">
			<div>
				<h1 id="browse-title">{content.heading}</h1>
				<p class="lede">{content.description}</p>
				{#if filter.browseTag}
					<a class="browse-active-filter" href={browseHref}>Tagged {filter.browseTag} <span aria-hidden="true">×</span></a>
				{/if}
			</div>
		</div>
		<div class="browse-controls-row">
			<div class="browse-category-filters" role="group" aria-label="Filter components by category">
				{#each BROWSE_CATEGORY_CHIPS as category (category)}
					{@const isActive = filter.browseCategory === category}
					<a
						aria-current={isActive ? 'page' : undefined}
						href={isActive ? browseHref : siteHref(browseCategoryRoutePath(category))}
						title={isActive ? 'Show all categories' : `Filter by ${category}`}
						onclick={endPreview}>{category}</a
					>
				{/each}
			</div>
			<div class="browse-search-controls">
				<label class="browse-filter">
					<Icon name="search" />
					<input
						type="search"
						bind:value={query}
						placeholder="Search {resultCount} components"
						aria-label="Search {resultCount} components"
						autocomplete="off"
						spellcheck={false}
						oninput={endPreview}
					/>
				</label>
				<div class="browse-sort-toggle" role="group" aria-label="Sort components">
					{#each BROWSE_SORT_MODES as mode (mode.id)}
						<button
							type="button"
							aria-pressed={sortMode === mode.id}
							onclick={() => {
								sortMode = mode.id;
								endPreview();
							}}>{mode.label}</button
						>
					{/each}
				</div>
			</div>
		</div>
	</header>

	{#if results.length > 0}
		<div class="browse-grid">
			{#each results as result, index (catalogResultId(result))}
				{@const { shader, variant } = result}
				{@const resultId = catalogResultId(result)}
				{@const label = catalogResultLabel(result)}
				{@const media = catalogResultMedia(result)}
				{@const tags = shader.tags.slice(0, MAX_VISIBLE_TAGS)}
				<article class="browse-item" style:--browse-index={index}>
					<a
						class="browse-item-link"
						href={siteHref(shaderRoutePath(shader, variant?.id))}
						aria-label="{label}. {tags.join(', ')}. Community component."
						onpointerenter={() => beginPreview(resultId)}
						onpointerleave={endPreview}
						onfocus={() => beginPreview(resultId)}
						onblur={endPreview}
					>
						<span class="browse-media" aria-hidden="true">
							<img
								src={media.thumbnail}
								alt=""
								width="640"
								height="360"
								loading={index < 6 ? 'eager' : 'lazy'}
								decoding="async"
							/>
							{#if activePreview === resultId}
								<HoverPreview src={media.preview} poster={media.thumbnail} />
							{/if}
						</span>
						<span class="browse-details">
							<span class="browse-title-row">
								<strong>{label}</strong>
							</span>
						</span>
					</a>
					<nav class="browse-tags" aria-label="{label} tags">
						{#each tags as tag (tag)}
							<a href={siteHref(browseTagRoutePath(tag))} onclick={endPreview}>{tag}</a>
						{/each}
					</nav>
				</article>
			{/each}
		</div>
	{:else}
		<div class="browse-empty" role="status">
			<strong>{query ? `No components match “${query}”.` : 'No components match this category.'}</strong>
			<span>Try another title, tag, category, or technology.</span>
		</div>
	{/if}

	{#if faqs.length > 0}
		<section class="browse-faq" aria-labelledby="browse-faq-title">
			<div class="browse-faq__intro">
				<span>FAQ</span>
				<h2 id="browse-faq-title">Frequently asked questions about {content.heading}</h2>
			</div>
			<div class="browse-faq__items">
				{#each faqs as faq (faq.question)}
					<details>
						<summary
							>{faq.question}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary
						>
						<p>{faq.answer}</p>
					</details>
				{/each}
			</div>
		</section>
	{/if}
</main>
```

```bash
npx vitest run src/site/browse/BrowsePage
```

Expected: `Tests  10 passed (10)`.

- [ ] **Step 5: Render the page from the four route files**

Make the same two replacements in each of these files:

- `src/routes/(site)/+page.svelte`
- `src/routes/(site)/browse/+page.svelte`
- `src/routes/(site)/browse/tag/[tag]/+page.svelte`
- `src/routes/(site)/[category]/+page.svelte`

Replace this line (1 occurrence in each file):

```svelte
<script lang="ts">
```

with:

```svelte
<script lang="ts">
	import { browseFilterOf } from '#site/browse/browseResults.js';
	import BrowsePage from '#site/browse/BrowsePage.svelte';
```

Replace this line (1 occurrence in each file):

```svelte
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

with:

```svelte
<BrowsePage filter={browseFilterOf(data.route)} />
```

The `<Seo>` line and the `<LegacyQuery>` line stay.

- [ ] **Step 6: Run the full checks**

Run the Svelte autofixer on `BrowsePage.svelte` and on the four route files. Expected: no issues.

```bash
npx vitest run 2>&1 | grep -E "Test Files|Tests  "
npm run check 2>&1 | grep COMPLETED
npm run build > /dev/null 2>&1; echo $?
npm run test:build 2>&1 | grep -E "Test Files|Tests  "
grep -o '<h1 id="browse-title">[^<]*' build/backgrounds.html
grep -o 'class="browse-faq__items' build/backgrounds.html | wc -l
```

Expected:

```
 Test Files  132 passed (132)
      Tests  1651 passed (1651)
... COMPLETED 1386 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
0
 Test Files  1 passed (1)
      Tests  8 passed (8)
<h1 id="browse-title">Animated Three.js and WebGL backgrounds
1
```

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the browse, category and tag pages

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `9`.


### Task 8: The detail header, the thumbnail and the not-found page

This task gives the detail route a crumb, a title, a lede, tags, metrics and the thumbnail. The thumbnail sits in the box where plan 4c puts the live preview. The task also gives `(site)/+error.svelte` the not-found markup of `App.tsx:377-386`.

**Files:**
- Create:
  - `src/site/detail/DetailHeader.svelte`
  - `src/site/detail/ShaderDetail.svelte`
- Modify:
  - `src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte`
  - `src/routes/(site)/+error.svelte`
  - `src/site/styles/site.css` (one rule)
- Test:
  - `src/site/detail/DetailHeader.svelte.test.ts`
  - `src/site/detail/ShaderDetail.svelte.test.ts`
  - `src/routes/(site)/error.svelte.test.ts`

**Interfaces:**
- Consumes, from plan 4a: `type ReadyShader`, `browseCategoryRoutePath`, `STATIC_ROUTE_PATHS`, `recordShaderView` and `type ShaderMetrics`.
- Consumes, from Task 1: `siteHref`, `appPathname`, the `<h1>` line of the detail route file, and the line `<h1 data-route-kind="not-found">{page.status}</h1>` of `+error.svelte`.
- Consumes, from Task 2: the `.preview.tall-page-preview` rule of `site.css`.
- Consumes, from Task 4: `Icon.svelte` with the names `eye` and `copy`.
- Consumes, from Task 5: `src/site/test-utils/fakePage.svelte.ts`.
- Consumes, from Task 6: `ShaderTags.svelte`, `WithShell.svelte` and `catalogResultMedia`.
- Produces:
  - `src/site/detail/DetailHeader.svelte`: props `{ shader: ReadyShader; metrics: ShaderMetrics; actions?: Snippet }`. It renders `div.crumb` and `div.doc-intro`. Plan 4c gives the export control to `actions`.
  - `src/site/detail/ShaderDetail.svelte`: props `{ shader: ReadyShader; variantId?: string }`. It renders `div.pane-inner > main.doc#doc`, with the header and `section.demo#usage > div.preview.shader-preview`. It owns the `metrics` state and records one view for each entry. Plan 4c extends this file.
  - `.preview-thumbnail` in `site.css`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the header**

Create `src/site/detail/DetailHeader.svelte.test.ts`:

```ts
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import WithShell from '../test-utils/WithShell.svelte';
import { Shell } from '../shell/shell.svelte.js';
import DetailHeader from './DetailHeader.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const shader = getReadyShader('sylva-hero');

function render(props: Record<string, unknown>) {
	const app = mount(WithShell, {
		target: document.body,
		props: { shell: new Shell(), component: DetailHeader, props: { shader, ...props } }
	});
	flushSync();
	return app;
}

const one = (selector: string) => document.querySelector(selector);

describe('DetailHeader', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the crumb, the title, the lede and the tags', () => {
		const app = render({ metrics: { views: 0, copies: 0 } });
		// Outside .doc-intro, whose grid puts an extra child into the column of the actions.
		expect(one('.crumb + .doc-intro')).not.toBeNull();
		expect(one('.crumb a')?.getAttribute('href')).toBe('/hero');
		expect(one('.crumb a')?.textContent).toBe('Hero');
		expect(one('.doc-topline h1')?.textContent).toBe(shader.label);
		expect(one('p.lede')?.textContent).toBe(`Hero • ${shader.description}`);
		expect(one('.tagrow a.tag-link')?.textContent).toBe(shader.tags[0]);
		expect(one('.doc-actions')).toBeNull();
		unmount(app);
	});

	it('shows the views and the copies, with a label for each', () => {
		const app = render({ metrics: { views: 1200, copies: 1 } });
		const tags = [...document.querySelectorAll('.tagrow .metric-tag')];
		expect(tags.map((tag) => tag.getAttribute('aria-label'))).toEqual([
			`${(1200).toLocaleString()} views`,
			'1 prompt copy'
		]);
		expect(tags.map((tag) => tag.textContent?.trim())).toEqual([(1200).toLocaleString(), '1']);
		expect(tags.every((tag) => tag.querySelector('svg'))).toBe(true);
		unmount(app);
	});

	it('renders the actions of the caller beside the title', () => {
		const actions = createRawSnippet(() => ({ render: () => '<button type="button">Copy</button>' }));
		const app = render({ metrics: { views: 0, copies: 0 }, actions });
		expect(one('.doc-topline .doc-actions button')?.textContent).toBe('Copy');
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/detail/DetailHeader
```

Expected: `Failed to resolve import "./DetailHeader.svelte"`, and `Test Files  1 failed (1)`.

- [ ] **Step 2: Write `DetailHeader.svelte`**

The crumb stays outside `.doc-intro`. From 1024px to 1535px, `site.css` makes `.doc-intro` a grid with two columns. A crumb inside that grid goes to the right column.

Create `src/site/detail/DetailHeader.svelte`:

```svelte
<!--
	The head of a detail page (React ShaderDocumentation.tsx:545-591). Plan 4c puts the export
	control into `actions`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ReadyShader } from '../catalog/data.js';
	import { browseCategoryRoutePath } from '../routes.js';
	import type { ShaderMetrics } from '../shaderMetrics.js';
	import Icon from '../shell/Icon.svelte';
	import ShaderTags from '../shell/ShaderTags.svelte';
	import { siteHref } from '../shell/siteUrl.js';

	let { shader, metrics, actions }: { shader: ReadyShader; metrics: ShaderMetrics; actions?: Snippet } = $props();

	const viewLabel = $derived(`${metrics.views.toLocaleString()} ${metrics.views === 1 ? 'view' : 'views'}`);
	const copyLabel = $derived(
		`${metrics.copies.toLocaleString()} ${metrics.copies === 1 ? 'prompt copy' : 'prompt copies'}`
	);
</script>

<!-- The crumb stays outside .doc-intro, which is a two-column grid from 1024px to 1535px. -->
<div class="crumb"><a href={siteHref(browseCategoryRoutePath(shader.category))}>{shader.category}</a></div>
<div class="doc-intro">
	<div class="doc-topline">
		<h1>{shader.label}</h1>
		{#if actions}<div class="doc-actions">{@render actions()}</div>{/if}
	</div>
	<!-- The spaces stay outside the span of the dot, because Svelte trims the spaces inside an element. -->
	<p class="lede"><span>{shader.category}</span> <span aria-hidden="true">•</span> {shader.description}</p>
	<div class="tagrow">
		<!-- A new entry starts with collapsed tags, as React's key={shader.id} did. -->
		{#key shader.id}
			<ShaderTags tags={shader.tags} />
		{/key}
		<span class="metric-tag" title={viewLabel} aria-label={viewLabel}>
			<Icon name="eye" />{metrics.views.toLocaleString()}
		</span>
		<span class="metric-tag" title={copyLabel} aria-label={copyLabel}>
			<Icon name="copy" />{metrics.copies.toLocaleString()}
		</span>
	</div>
</div>
```

```bash
npx vitest run src/site/detail/DetailHeader
```

Expected: `Tests  3 passed (3)`.

- [ ] **Step 3: Write the test of the detail body**

Create `src/site/detail/ShaderDetail.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import { readShaderMetrics } from '../shaderMetrics.js';
import { Shell } from '../shell/shell.svelte.js';
import WithShell from '../test-utils/WithShell.svelte';
import ShaderDetail from './ShaderDetail.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');

function render(initial: { shader: typeof sylva; variantId?: string }) {
	// The state object lets a test move to another page, as a client navigation does.
	const props = $state(initial);
	const app = mount(WithShell, {
		target: document.body,
		props: { shell: new Shell(), component: ShaderDetail, props }
	});
	flushSync();
	return { app, props };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const views = () => one('.metric-tag').textContent?.trim();

describe('ShaderDetail', () => {
	afterEach(() => {
		localStorage.clear();
		document.body.innerHTML = '';
	});

	it('shows the thumbnail of the first variant where plan 4c puts the preview', () => {
		const { app } = render({ shader: predictive });
		const preview = one('main.doc#doc section.demo#usage > .preview.shader-preview.predictive-arc');
		expect(preview.getAttribute('data-variant')).toBe(predictive.variants![0].id);
		expect(preview.classList.contains('tall-page-preview')).toBe(false);
		const image = preview.querySelector('img.preview-thumbnail')!;
		expect(image.getAttribute('src')).toBe(`https://threeui.com${predictive.variants![0].thumbnail}`);
		expect(image.getAttribute('alt')).toBe(`${predictive.label} — ${predictive.variants![0].label} preview`);
		unmount(app);
	});

	it('shows the thumbnail of the routed variant', () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variantId: variant.id });
		expect(one('.preview').getAttribute('data-variant')).toBe(variant.id);
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`https://threeui.com${variant.thumbnail}`);
		unmount(app);
	});

	it('gives a Hero or a Landing Pages entry the tall preview', () => {
		const { app } = render({ shader: sylva });
		expect(one('.preview').classList.contains('tall-page-preview')).toBe(true);
		unmount(app);
	});

	it('records one view for each entry, and no view for a change of variant', () => {
		const { app, props } = render({ shader: predictive });
		expect(views()).toBe('1');
		props.variantId = predictive.variants![1].id;
		flushSync();
		expect(views()).toBe('1');
		props.shader = sylva;
		props.variantId = undefined;
		flushSync();
		expect(views()).toBe('1');
		expect(readShaderMetrics('predictive-arc').views).toBe(1);
		expect(readShaderMetrics('sylva-hero').views).toBe(1);
		unmount(app);
	});

	it('collapses the tags again on a move to another entry', () => {
		const { app, props } = render({ shader: sylva });
		one<HTMLButtonElement>('.tag-toggle').click();
		flushSync();
		expect(one('.tag-toggle').getAttribute('aria-expanded')).toBe('true');
		props.shader = predictive;
		flushSync();
		expect(one('.tag-toggle').getAttribute('aria-expanded')).toBe('false');
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/detail/ShaderDetail
```

Expected: `Failed to resolve import "./ShaderDetail.svelte"`, and `Test Files  1 failed (1)`.

- [ ] **Step 4: Write `ShaderDetail.svelte`**

Create `src/site/detail/ShaderDetail.svelte`:

```svelte
<!--
	The detail page of one entry. Plan 4b shows the header and the thumbnail. Plan 4c puts the live
	preview inside .shader-preview, and adds the variant picker and the panels after section.demo.
-->
<script lang="ts">
	import { catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader } from '../catalog/data.js';
	import { recordShaderView, type ShaderMetrics } from '../shaderMetrics.js';
	import DetailHeader from './DetailHeader.svelte';

	let { shader, variantId }: { shader: ReadyShader; variantId?: string } = $props();

	// A route without a variant shows the first variant, as React did.
	const variant = $derived(shader.variants?.find((item) => item.id === variantId) ?? shader.variants?.[0]);
	const tall = $derived(shader.category === 'Landing Pages' || shader.category === 'Hero');

	// The server renders 0, and the browser then reads localStorage.
	let metrics = $state<ShaderMetrics>({ views: 0, copies: 0 });
	// The derived id keeps a change of variant from recording a second view.
	const shaderId = $derived(shader.id);
	$effect(() => {
		metrics = recordShaderView(shaderId);
	});
</script>

<div class="pane-inner">
	<main class="doc" id="doc">
		<DetailHeader {shader} {metrics} />
		<section class="demo inset-shadow" id="usage" aria-label="Usage">
			<div class={['preview', 'shader-preview', shader.id, tall && 'tall-page-preview']} data-variant={variant?.id}>
				<img
					class="preview-thumbnail"
					src={catalogResultMedia({ shader, variant }).thumbnail}
					alt="{catalogResultLabel({ shader, variant })} preview"
					width="1280"
					height="720"
				/>
			</div>
		</section>
	</main>
</div>
```

```bash
npx vitest run src/site/detail
```

Expected: `Test Files  2 passed (2)`, and `Tests  8 passed (8)`.

The autofixer gives three suggestions for the `$effect` in this file. Keep the effect. `recordShaderView` writes `localStorage`, so it must run only in the browser and only after a change of entry. A `$derived` value must not write storage.

- [ ] **Step 5: Write the test of the not-found page**

Create `src/routes/(site)/error.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('$app/state', async () => {
	const { fakePage } = await import('#site/test-utils/fakePage.svelte.js');
	return { page: fakePage };
});

import ErrorPage from './+error.svelte';

describe('the (site) error page', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		document.head.innerHTML = '';
	});

	test('shows the not-found text of React and a link to the browse page', () => {
		const app = mount(ErrorPage, { target: document.body });
		flushSync();
		const main = document.querySelector('main.browse-page')!;
		expect(main.getAttribute('aria-labelledby')).toBe('not-found-title');
		expect(main.querySelector('header.browse-header h1#not-found-title')?.textContent).toBe('Page not found');
		expect(main.querySelector('p.lede')?.textContent).toBe(
			'This ThreeUI URL does not match a component, variant, or documentation page.'
		);
		const link = main.querySelector('a')!;
		expect(link.getAttribute('href')).toBe('/browse');
		expect(link.textContent).toBe('Browse all components');
		unmount(app);
	});
});
```

```bash
npx vitest run "src/routes/(site)/error"
```

Expected: `TypeError: Cannot read properties of null (reading 'getAttribute')`, and `Tests  1 failed (1)`.

- [ ] **Step 6: Edit the error page, the detail route and the stylesheet**

In `src/routes/(site)/+error.svelte`, make these three replacements (1 occurrence each):

| Replace | With |
| --- | --- |
| `	import { page } from '$app/state';` | the same line, then `	import { STATIC_ROUTE_PATHS } from '#site/routes.js';` |
| `	import { appPathname } from '#site/shell/siteUrl.js';` | `	import { appPathname, siteHref } from '#site/shell/siteUrl.js';` |
| `<h1 data-route-kind="not-found">{page.status}</h1>` | the block below |

```svelte
<main class="browse-page" aria-labelledby="not-found-title">
	<header class="browse-header">
		<h1 id="not-found-title">Page not found</h1>
		<p class="lede">This ThreeUI URL does not match a component, variant, or documentation page.</p>
		<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>Browse all components</a>
	</header>
</main>
```

In `src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte`, replace this line (1 occurrence):

```svelte
<script lang="ts">
```

with:

```svelte
<script lang="ts">
	import ShaderDetail from '#site/detail/ShaderDetail.svelte';
```

In the same file, replace this line (1 occurrence):

```svelte
<h1 data-route-kind={data.kind}>{data.kind}</h1>
```

with:

```svelte
<!-- Both kinds of this file, detail and legacy, resolve to a shader route. -->
{#if data.route.page === 'shader'}
	<ShaderDetail shader={data.route.shader} variantId={data.route.variantId} />
{/if}
```

In `src/site/styles/site.css`, replace these lines (1 occurrence):

```css
.preview.tall-page-preview {
  height: 720px;
  aspect-ratio: auto;
}
```

with:

```css
.preview.tall-page-preview {
  height: 720px;
  aspect-ratio: auto;
}

/* The still image of the detail page. It fills the box that the live preview of plan 4c uses. */
.preview-thumbnail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

- [ ] **Step 7: Run the full checks**

Run the Svelte autofixer on `DetailHeader.svelte`, `+error.svelte` and the detail route file. Expected: no issues.

```bash
npx vitest run 2>&1 | grep -E "Test Files|Tests  "
npm run check 2>&1 | grep COMPLETED
npm run build > /dev/null 2>&1; echo $?
npm run test:build 2>&1 | grep -E "Test Files|Tests  "
grep -o '<img class="preview-thumbnail"[^>]*>' build/hero/sylva.html
```

Expected:

```
 Test Files  135 passed (135)
      Tests  1660 passed (1660)
... COMPLETED 1391 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
0
 Test Files  1 passed (1)
      Tests  8 passed (8)
<img class="preview-thumbnail" src="https://threeui.com/thumbnails/sylva-hero.jpg" alt="Sylva — Living Green preview" width="1280" height="720"/>
```

- [ ] **Step 8: Check the pages in a browser**

The jsdom tests do not run the SvelteKit router. This probe checks that a click on a tag opens search and keeps the address.

```bash
cat > zz-probe.mjs <<'PROBE'
import { chromium } from '@playwright/test';
const base = 'http://localhost:6181';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(`${base}/hero/sylva`, { waitUntil: 'networkidle' });
await page.locator('.tagrow a.tag-link').first().click();
await page.locator('.dialog').waitFor();
console.log('tag', new URL(page.url()).pathname, await page.locator('.dialog input').inputValue());
await page.locator('.dialog input').fill('koi');
await page.keyboard.press('Enter');
await page.waitForURL(/koi/);
await page.locator('.dialog').waitFor({ state: 'detached' });
console.log('enter', new URL(page.url()).pathname);
const response = await page.goto(`${base}/nope/nothing`, { waitUntil: 'networkidle' });
console.log('unknown', response.status(), await page.locator('#not-found-title').innerText());
console.log('page errors', errors.length);
await browser.close();
PROBE
node scripts/static-host.mjs build 6181 > /dev/null 2>&1 & HOST=$!
sleep 1
node zz-probe.mjs
kill $HOST
rm zz-probe.mjs
```

Expected:

```
tag /hero/sylva landing page
enter /css/koi-studies
unknown 404 Page not found
page errors 0
```

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the detail header, the thumbnail and the not-found page

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `8`.


### Task 9: Full checks, screenshots, spec notes and results

This task changes no site code. It runs all checks, compares the new pages with React by eye, and writes the results.

**Files:**
- Create: `docs/superpowers/specs/2026-12-22-stage-4b-results.md`
- Modify: `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md`, one table row and one new paragraph
- Test: none new

**Interfaces:**
- Consumes: the commits and the reports of Tasks 1 to 8, and the decisions of this plan.
- Produces: the results document, which plan 4c reads.

- [ ] **Step 1: Run the tests and the type check**

```bash
npm test 2>&1 | grep -E 'Test Files|Tests '
npm run check 2>&1 | tail -1
```

Expected: all tests pass, and the check reports `0 ERRORS 0 WARNINGS`. Before plan 4b there were 104 test files and 1512 tests. The dry run of Task 8 had 135 test files. Write both lines into the results.

- [ ] **Step 2: Build with and without a base path**

```bash
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run build 2>&1 | tail -1
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run test:build 2>&1 | grep -E 'Test Files|Tests '
npm run build 2>&1 | tail -1
npm run test:build 2>&1 | grep -E 'Test Files|Tests '
```

Expected: both builds end with `All good!` from `publint`. Both `test:build` runs pass 8 of 8 tests. The last build has no base path, so Step 4 can use it.

- [ ] **Step 3: Show that the package does not ship `src/site`**

```bash
find dist -path '*site*' | wc -l
grep -rlE "READY_SHADERS|resolveAppRoute|buildRouteSeo|prerenderRoutes" dist | wc -l
```

Expected: `0` and `0`.

- [ ] **Step 4: Take screenshots of both apps**

Start both servers in the background. If a port is in use, the script fails.

```bash
PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/serve.mjs
```

The React server serves the last build in `../threeui-svelte-react-reference/dist`. In a second shell, write this script to the scratchpad and run it from the repository folder:

```js
import { chromium } from '@playwright/test';

const out = process.argv[2];
const pages = ['/browse', '/buttons', '/browse/tag/webgl', '/buttons/liquid-metal-button', '/no-such-page'];
const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const browser = await chromium.launch();
for (const [app, origin] of [['react', 'http://localhost:6174'], ['svelte', 'http://localhost:6173']]) {
	for (const [size, viewport] of Object.entries(sizes)) {
		for (const scheme of ['dark', 'light']) {
			const context = await browser.newContext({ viewport, colorScheme: scheme });
			const page = await context.newPage();
			for (const path of pages) {
				await page.goto(origin + path, { waitUntil: 'networkidle' });
				const name = `${path.slice(1).replaceAll('/', '_')}-${size}-${scheme}-${app}.png`;
				await page.screenshot({ path: `${out}/${name}` });
			}
			await context.close();
		}
	}
}
await browser.close();
```

```bash
cp <scratchpad>/shots.mjs ./zz-shots.mjs && node zz-shots.mjs <scratchpad>/shots; rm zz-shots.mjs
```

Expected: 40 PNG files. If a path does not exist in the catalog, pick another one from `prerenderRoutes()`.

- [ ] **Step 5: Compare the screenshots**

Read each React image next to its Svelte image. A difference that a decision of this plan or a task's notes names is accepted. The detail page has no live preview in this plan. For any other difference, write it into the results with both file paths. If a difference is a clear defect of one task, fix it with a test and a separate commit. Stop both servers.

- [ ] **Step 6: Add the plan 4b notes to the spec**

In the "Routes" table of the spec, keep the rows. After the table paragraph about legacy redirects, add this paragraph:

```markdown
The site address comes from the build settings `SITE_ORIGIN` and `BASE_PATH`. The build writes `/sitemap.xml` with the indexable pages, and `robots.txt` points at it. An unknown path gets the adapter file `404.html`. The owner chose these on 2026-12-22.
```

In the first row of the Section 3 "Shell" table, find the text about `+layout.svelte`. Add the route group `src/routes/(site)/` to that text.

- [ ] **Step 7: Write the results**

Write `docs/superpowers/specs/2026-12-22-stage-4b-results.md` with these sections: what was built, the check counts of Steps 1 to 3, the screenshot differences, the differences from React, what plan 4c consumes, and open items. Each open item names a condition. Plan 4c consumes the detail route, `DetailHeader.svelte`, the shell state and the post-build test. Run the plain-English lint hook on the file and on the spec.

- [ ] **Step 8: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Record the stage 4b results

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

