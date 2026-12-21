# Stage 4a: Catalog and Logic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the React catalog and the site logic modules into `src/site/` as typed, tested TypeScript, with no UI. Plan 4b builds the site shell on them.

**Architecture:** The catalog `shaders.tsx` moves with `git mv` to `src/site/catalog/data.ts`, and one script turns it into plain typed data and writes `loaders.ts`. A generated contract file lets `npm run check` prove that every catalog control is a prop of its component. The logic modules move with `git mv` to `src/site/*.ts`, lose the branches of removed parts, and get unit tests. A new `routeEntries.ts` lists the 812 pages that plan 4b prerenders.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, and the `ssr` project in the Node environment.
- Node 24 built-in type stripping for the contract generator script.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 4). Read Section 1 ("Routes", "Removed", "Open item"), Section 3, Section 4 "Other checks", and "Order of work" item 4. The facts behind this plan are in `docs/superpowers/specs/2026-12-21-stage-4-inventory.md` and `.superpowers/plan-drafts/4/measure-4a.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-4a`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- `browser` comes from `$app/env`. This SvelteKit version has no `$app/environment`.
- Site code lives in `src/site/`. It imports package code only through `#lib/...`. Inside `src/site`, use relative imports with the `.js` extension. Outside `src/site`, import site code through `#site/...`.
- Every site module is TypeScript. A moved `.js` file becomes `.ts` in the same `git mv`.
- Site code imports catalog values from `src/site/catalog/publicShaders.ts` and catalog types from `src/site/catalog/data.ts`.
- Move each React module with `git mv`. Change a moved module only with the anchored replacement script of its task. The script checks the count of each old text before it writes. Never undo an edit with `git checkout`.
- Never paste `legacy/src/data/shaders.tsx` or `src/site/catalog/data.ts` whole into a file, a prompt or a report. Read them with `sed -n 'A,Bp' <file> | cut -c1-200`.
- `src/site` is not part of the package. `svelte-package` builds only `src/lib`, and no `dist/` file can come from `src/site`.
- No `.svelte` file and no route file changes in this plan. The `/dev/` test pages and the parity pairs stay as they are.
- The React files that no new module imports stay in `legacy/` until the port deletes that folder.
- The repository has no Prettier configuration. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format moved files.
- `npm run check` prints a stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before its result. It is known noise. Ignore it.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. They hold the owner's local tool configuration. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

The owner approves these before execution starts. Each line names the cost of a wrong decision.

1. Layout. Site code goes in `src/site/`, the catalog in `src/site/catalog/`, and `package.json` gets the import alias `#site/*`. The measurement tried it in Vite, Vitest, `svelte-check` and a prerendering build. If wrong, the imports change to relative paths.
2. Moves. Every React module moves with `git mv`, so `git log --follow` reaches its React history. The catalog keeps 88% similarity. `catalogPresentation.ts` keeps 68%, the lowest of the single-commit moves. `seo.ts` keeps only 42% of the React file, which is under git's 50% rename limit. So Task 4 commits the `seo.ts` move first, with `// @ts-nocheck`, and then commits its edits. If wrong, `git log --follow` loses the history of `seo.ts`.
3. Catalog shape. `data.ts` is a typed array literal, `READY_SHADERS: readonly ReadyShader[]`. TypeScript checks every entry, so a wrong category fails `npm run check`. A `.json` file was also measured, and it checked nothing. If wrong, the catalog becomes a `.json` file.
4. Media URLs. The split script turns the 429 absolute `https://threeui.com/thumbnails/` and `/previews/` URLs into paths. `mediaUrls.ts` resolves each path with one setting, `VITE_MEDIA_BASE_URL`, which the spec asks for. Its default is `https://threeui.com`, so the site shows the upstream media with no configuration. React had no default, and it fell back to a local path. If wrong, the default becomes empty and the site needs the setting.
5. Contract test. A generator writes `contract.generated.ts` with one `satisfies ComponentProps<typeof X>` object for each of the 176 page states, and `npm run check` checks it. If the file is stale, a Vitest test fails. The measurement planted a wrong key in each of the 176 objects, and the check caught every one. If wrong, the plan needs another way to compare catalog keys with props.
6. The 14 controls that no component reads. `sylva-hero` has 1, `meng-to-sketchbook-landing-page` has 8, and `spark-badge` has 5. React shows these controls, and they do nothing there either. The plan keeps them in the data, as React does, and lists them in `UNUSED_CONTROL_KEYS`. If a component gains the prop, `npm run check` reports it, and the list entry goes. The other choice is to delete the 14 controls from `data.ts`, so the site shows only controls that work. If wrong, the detail pages of 3 components show controls that do nothing.
7. Removed parts. Each of the 9 removed paths resolves to `not-found`. The old query URLs `?page=mcp`, `?page=pricing` and `?page=sponsorship` resolve to the browse page, as the measurement found. If wrong, those three query URLs give 404.
8. New text. The plan replaces the React text with text about the Svelte package. The owner approves these texts. The installation description drops "add the shared styles", because the Svelte package ships no global stylesheet. If wrong, a later plan changes the text.

   ```text
   FAQ "Do ThreeUI components require Svelte?"
     The components ship as the Svelte 5 package @voiji/threeui-svelte. Each item identifies
     its runtime and implementation source, so the visual idea can also be adapted to another stack.
   FAQ about Pro access
     Every component in this collection is free. The @voiji/threeui-svelte package is open source
     under the MIT license.
   FAQ "Can I use these UI components in SvelteKit?"
     Yes. Install @voiji/threeui-svelte and import a component into any Svelte 5 or SvelteKit page.
     Check each item's runtime and source before you adapt it to another framework.
   Installation title and headline
     Install ThreeUI for Svelte
   Installation description
     Install @voiji/threeui-svelte, check peer requirements, and verify your first interactive
     Three.js component.
   ```
9. Route lists. `prerenderRoutes()` returns 2 browse, 1 installation, 9 category, 43 detail, 163 variant, 475 tag and 119 legacy paths, 812 in all. Tag pages exist only for a tag that lists at least one visible component, as the owner chose. Only 20 of them are indexable, because 2 of the 22 indexable tags that the catalog uses sit only on hidden entries. Task 5 corrects that number in the spec. If wrong, plan 4b prerenders a different set of pages.
10. Removed exports. `applyRouteSeo` (plan 4b uses `<svelte:head>`), `navigationUrl` (SvelteKit navigation replaces it), `LEGAL_ROUTE_PATHS`, `OAUTH_CONSENT_PATH`, `AFFILIATES_ROUTE_PATH` and `getShaderAccess` go. `theme.ts` moves whole, because nothing in it reads a browser global at module load. If wrong, plan 4b brings a function back.
11. Loaders. `COMPONENT_LOADERS` maps the 43 visible ids to a dynamic import of their component. The two eager React imports become lazy like the others. Only visible entries render a component. If wrong, a hidden id needs a loader too.

## The tasks

| Task | What it produces | Moved modules |
| --- | --- | --- |
| 1 | `#site` alias, `data.ts`, `loaders.ts`, catalog modules | `shaders.tsx`, `publicShaders.ts`, `catalogResults.ts`, `communityOrder.ts`, `catalogPresentation.js` |
| 2 | catalog contract test | none |
| 3 | route logic and prerender route lists | `routes.js`, `browseTaxonomy.js` |
| 4 | SEO, media, metrics and theme logic | `seo.js`, `mediaUrls.js`, `shaderMetrics.ts`, `theme.ts` |
| 5 | full checks, spec correction, results | none |

## Order of execution

Run the tasks one at a time, in the order 1, 2, 3, 4, 5. Tasks 2 and 3 need the catalog of Task 1. Task 4 needs the routes of Task 3. No task runs the parity tool.

---


### Task 1: The `#site` alias, the catalog split, the loaders, and the moved catalog modules

This task moves the React catalog into `src/site/catalog/`. It adds the `#site` import alias and writes `loaders.ts`. It adds no UI and no route file.

The React catalog `legacy/src/data/shaders.tsx` has 17,277 lines. Lines 2 to 103 hold 102 renderer constants: 100 lazy imports and 2 eager imports. Lines 105 to 138 hold the types. Line 139 holds `getShaderAccess`. Lines 140 to 17274 hold the `READY_SHADERS` array, and lines 17275 to 17277 hold 3 derived exports. Each entry is written as `{ ...{ <JSON> }, component: CommunityRendererN },`. The split script removes the React parts and keeps the data (measurement M2, shape A).

The file moves with `git mv`, and the split script then edits it in place. So git keeps the history of `data.ts`. Never paste `data.ts` or `shaders.tsx` whole into a file, a prompt or a report. Read at most 10 lines at a time with `sed -n 'A,Bp' <file> | cut -c1-200`.

This task also moves `catalogPresentation.js` to `src/site/catalogPresentation.ts`, with its type edits and a test. `publicShaders.ts` imports `catalogLabel` from `../catalogPresentation.js`, and `npm run check` must end with 0 errors after this task. Task 3 uses that file and does not move it again.

Line numbers in this task:
- "React line N" is a line of the file at `HEAD`, before the move.
- `data.ts` line numbers after the split are not used. The split script finds every part by its text.

**Files:**
- Move with `git mv`:
  - `legacy/src/data/shaders.tsx` to `src/site/catalog/data.ts`
  - `legacy/src/data/publicShaders.ts` to `src/site/catalog/publicShaders.ts`
  - `legacy/src/data/catalogResults.ts` to `src/site/catalog/catalogResults.ts`
  - `legacy/src/data/communityOrder.ts` to `src/site/catalog/communityOrder.ts`
  - `legacy/src/catalogPresentation.js` to `src/site/catalogPresentation.ts`
- Create: `src/site/catalog/loaders.ts` (written by the split script)
- Modify: `package.json` (the `#site/*` entry of `imports`)
- Delete: nothing. `legacy/src/data/mainCatalogSummary.ts` and `legacy/src/detailPreviews.ts` stay in `legacy/` until the port deletes that folder. No module of the new site imports them.
- Test: `src/site/catalog/data.test.ts`, `src/site/catalogPresentation.test.ts`

**Interfaces:**
- Consumes:
  - The 43 ported components in `src/lib/components/<importName>.svelte`, through `#lib/components/...`.
  - `Component` from `svelte` (a type).
- Produces:
  - `package.json` `imports`: `"#site/*": "./src/site/*"`, after `"#lib/*"`. A `.js` specifier finds the `.ts` file in Vite, Vitest and svelte-check. Plain Node needs the `.ts` name, for example `#site/catalog/data.ts`.
  - `src/site/catalog/data.ts`:
    - Types: `ContractRow`, `RangeControl`, `ChoiceControl`, `CheckpointControl`, `ColorControl`, `TextControl`, `ShaderControl`, `ShaderVariant`, `ReadyShaderCategory`, `ReadyShader`. `ReadyShader` has no `component` field.
    - Values: `READY_SHADER_CATEGORIES` (10 names), `READY_SHADERS: readonly ReadyShader[]` (104 entries, raw labels), `VISIBLE_READY_SHADERS` (43), `READY_SHADER_COLLECTION_COUNT` (176), `getReadyShader(id: string): ReadyShader`.
    - Every `thumbnail` and `preview` is a path that starts with `/thumbnails/` or `/previews/`, or the one empty preview of the variant `play-circle`. `mediaUrls.ts` (Task 4) turns a path into a full URL.
  - `src/site/catalog/publicShaders.ts`: `READY_SHADERS`, `VISIBLE_READY_SHADERS`, `READY_SHADER_COLLECTION_COUNT` and `getReadyShader`, with the labels from `catalogLabel`. Site code imports the catalog from this module, as the React app did (`App.tsx:14`). Import `data.js` for the types, for `READY_SHADER_CATEGORIES`, and in the contract test.
  - `src/site/catalog/catalogResults.ts`: `CatalogResult`, `createCatalogResults`, `catalogResultId`, `catalogResultLabel`, `catalogResultMatchesQuery`, `CATALOG_RESULTS` (176 results).
  - `src/site/catalog/communityOrder.ts`: `COMMUNITY_NEWEST_SHADER_IDS` (12 ids).
  - `src/site/catalog/loaders.ts`: `COMPONENT_LOADERS: Readonly<Record<string, () => Promise<{ default: Component<any> }>>>`, one entry for each of the 43 visible ids.
  - `src/site/catalogPresentation.ts`:
    - `catalogLabel(shader: { label: string }): string`
    - `catalogSlug(shader: { id: string }): string`
    - `sortCatalogResultsByPopularity<T extends { shader: { id: string } }>(results: readonly T[], popularityByShaderId: Readonly<Record<string, { views?: number | string; copies?: number | string }>>): T[]`

- [ ] **Step 1: Write the failing tests**

The tests check the counts of the inventory (section 1.2), the media paths, the alias and the moved modules. They import modules that do not exist yet.

Create the folder first:

```bash
mkdir -p src/site/catalog
```

If the folder is missing, `git mv` in Step 2 stops with `fatal: destination directory does not exist`.

Create `src/site/catalog/data.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import * as data from './data.js';
import { READY_SHADER_COLLECTION_COUNT, READY_SHADERS, VISIBLE_READY_SHADERS, getReadyShader } from './data.js';
import * as publicShaders from './publicShaders.js';
import { CATALOG_RESULTS, catalogResultId } from './catalogResults.js';
import { COMMUNITY_NEWEST_SHADER_IDS } from './communityOrder.js';

// Every thumbnail and preview of the catalog, on the entries and on their variants.
const mediaFields = READY_SHADERS.flatMap((shader) => [
	shader.thumbnail,
	...(shader.preview === undefined ? [] : [shader.preview]),
	...(shader.variants ?? []).flatMap((variant) => [variant.thumbnail, variant.preview])
]);

describe('catalog data', () => {
	test('holds the React counts: 104 entries, 43 visible, 163 variants', () => {
		expect(READY_SHADERS).toHaveLength(104);
		expect(VISIBLE_READY_SHADERS).toHaveLength(43);
		expect(READY_SHADERS.filter((shader) => shader.variantOf)).toHaveLength(61);
		expect(READY_SHADERS.reduce((total, shader) => total + (shader.variants?.length ?? 0), 0)).toBe(163);
		expect(READY_SHADER_COLLECTION_COUNT).toBe(176);
	});

	test('references no component', () => {
		expect(READY_SHADERS.filter((shader) => 'component' in shader)).toEqual([]);
	});

	test('holds media paths, not threeui.com URLs', () => {
		expect(JSON.stringify(READY_SHADERS)).not.toContain('threeui.com');
		expect(mediaFields.filter((value) => value.startsWith('/thumbnails/'))).toHaveLength(267);
		expect(mediaFields.filter((value) => value.startsWith('/previews/'))).toHaveLength(162);
		// The variant play-circle of liquid-metal-button has an empty preview in React too.
		expect(mediaFields.filter((value) => value === '')).toHaveLength(1);
		expect(mediaFields).toHaveLength(267 + 162 + 1);
	});

	test('getReadyShader finds an entry by id, and falls back to the first entry as React did', () => {
		expect(getReadyShader('crt').importName).toBe('CrtBackground');
		expect(getReadyShader('no-such-id')).toBe(READY_SHADERS[0]);
	});

	test('the #site alias resolves to the same module', async () => {
		expect(await import('#site/catalog/data.js')).toBe(data);
	});
});

describe('publicShaders', () => {
	test('keeps every entry, and the label pass changes no label today', () => {
		expect(publicShaders.READY_SHADERS).toHaveLength(104);
		expect(publicShaders.READY_SHADERS.map((shader) => shader.label)).toEqual(
			READY_SHADERS.map((shader) => shader.label)
		);
		expect(publicShaders.VISIBLE_READY_SHADERS).toHaveLength(43);
		expect(publicShaders.READY_SHADER_COLLECTION_COUNT).toBe(176);
	});
});

describe('catalogResults', () => {
	test('lists one result for each visible entry without variants and for each variant', () => {
		expect(CATALOG_RESULTS).toHaveLength(176);
		expect(new Set(CATALOG_RESULTS.map(catalogResultId)).size).toBe(176);
	});
});

describe('communityOrder', () => {
	test('lists 12 visible ids', () => {
		const visibleIds = new Set(VISIBLE_READY_SHADERS.map((shader) => shader.id));
		expect(COMMUNITY_NEWEST_SHADER_IDS).toHaveLength(12);
		expect(COMMUNITY_NEWEST_SHADER_IDS.filter((id) => !visibleIds.has(id))).toEqual([]);
	});
});
```

Create `src/site/catalogPresentation.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { catalogLabel, catalogSlug, sortCatalogResultsByPopularity } from './catalogPresentation.js';

describe('catalogLabel', () => {
	test('strips a trailing " Hero"', () => {
		expect(catalogLabel({ label: 'Sylva Hero' })).toBe('Sylva');
		expect(catalogLabel({ label: 'Hero Section' })).toBe('Hero Section');
	});
});

describe('catalogSlug', () => {
	test('strips a trailing "-hero"', () => {
		expect(catalogSlug({ id: 'sylva-hero' })).toBe('sylva');
		expect(catalogSlug({ id: 'crt' })).toBe('crt');
	});
});

describe('sortCatalogResultsByPopularity', () => {
	const results = [{ shader: { id: 'a' } }, { shader: { id: 'b' } }, { shader: { id: 'c' } }, { shader: { id: 'd' } }];

	test('sorts by views, then copies, then the original order', () => {
		const sorted = sortCatalogResultsByPopularity(results, {
			a: { views: 1 },
			b: { views: '5', copies: 1 },
			c: { views: 5, copies: 2 },
			d: {}
		});
		expect(sorted.map((result) => result.shader.id)).toEqual(['c', 'b', 'a', 'd']);
	});

	test('counts a missing, negative or non-numeric value as 0, and floors fractions', () => {
		const sorted = sortCatalogResultsByPopularity(results, {
			a: { views: -3 },
			b: { views: 'many' },
			c: { views: 0.9 },
			d: { views: 1.5 }
		});
		expect(sorted.map((result) => result.shader.id)).toEqual(['d', 'a', 'b', 'c']);
	});

	test('does not change the input array', () => {
		sortCatalogResultsByPopularity(results, { d: { views: 9 } });
		expect(results.map((result) => result.shader.id)).toEqual(['a', 'b', 'c', 'd']);
	});
});
```

Run:

```bash
npx vitest run src/site 2>&1 | grep -E 'FAIL|Error:|Test Files'
```

Expected, with the two files in either order:

```
 FAIL  |jsdom| src/site/catalogPresentation.test.ts [ src/site/catalogPresentation.test.ts ]
Error: Failed to resolve import "./catalogPresentation.js" from "src/site/catalogPresentation.test.ts". Does the file exist?
 FAIL  |jsdom| src/site/catalog/data.test.ts [ src/site/catalog/data.test.ts ]
Error: Failed to resolve import "./data.js" from "src/site/catalog/data.test.ts". Does the file exist?
 Test Files  2 failed (2)
```

- [ ] **Step 2: Move the five files**

Run:

```bash
git mv legacy/src/data/shaders.tsx src/site/catalog/data.ts
git mv legacy/src/data/publicShaders.ts src/site/catalog/publicShaders.ts
git mv legacy/src/data/catalogResults.ts src/site/catalog/catalogResults.ts
git mv legacy/src/data/communityOrder.ts src/site/catalog/communityOrder.ts
git mv legacy/src/catalogPresentation.js src/site/catalogPresentation.ts
git diff --cached -M --name-status
```

Expected:

```
R100	legacy/src/data/catalogResults.ts	src/site/catalog/catalogResults.ts
R100	legacy/src/data/communityOrder.ts	src/site/catalog/communityOrder.ts
R100	legacy/src/data/shaders.tsx	src/site/catalog/data.ts
R100	legacy/src/data/publicShaders.ts	src/site/catalog/publicShaders.ts
R100	legacy/src/catalogPresentation.js	src/site/catalogPresentation.ts
```

- [ ] **Step 3: Split the catalog**

The script in this step makes every change to `data.ts`, and it writes `loaders.ts`. It checks every count before it writes. If a count differs, it stops with an error and writes nothing. Do not edit `data.ts` by hand. Do not run Prettier on it. Never use `git checkout` to undo an edit. If the script stops, read the error, fix the script, and run it again on the file as it is.

What the script does:

1. It reads the 102 renderer constants of React lines 2 to 103: 100 lazy imports and 2 eager imports (React lines 7 and 8). It keeps the export name of each one. It then checks that the `importName` of each entry is the export that React rendered for it. So the loaders load the same component as React.
2. It drops React line 1 (the `react` import), lines 2 to 103 and the blank line 104.
3. It keeps the types of React lines 105 to 138, without `component?: ComponentType<any>;` (React line 127).
4. It drops `getShaderAccess` (React line 139). Nothing calls it.
5. It turns the 104 `{ ...{` openers into `{`, and it removes the 104 `}, component: CommunityRendererN }` tails.
6. It rewrites 267 `https://threeui.com/thumbnails/` prefixes and 162 `https://threeui.com/previews/` prefixes to `/thumbnails/` and `/previews/`. That is 429 URLs. The spec puts the media base URL in one setting, and `mediaUrls.ts` (Task 4) adds it back. After the rewrite, the data holds no `threeui.com` string.
7. It runs `JSON.parse` on the array body. The body must give 104 entries, 43 of them visible. Each visible `importName` must have a file in `src/lib/components`.
8. It keeps the 3 derived exports of React lines 17275 to 17277.
9. It adds a 2-line header that says what the file is.
10. It writes `loaders.ts` with one lazy import for each visible id, in catalog order. React loaded `predictive-arc` and `liquid-form` eagerly (React lines 7 and 8). Here they load lazily, like the others. The keys follow the Prettier style. If a key is a plain name, it has no quotes.

The script leaves the labels as they are. The `catalogLabel` pass stays in `publicShaders.ts`, as in React.

Run:

```bash
node --input-type=module <<'EOF'
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const DATA = 'src/site/catalog/data.ts';
const LOADERS = 'src/site/catalog/loaders.ts';

function expectCount(what, found, expected) {
	if (found !== expected) throw new Error(`${what}: expected ${expected}, found ${found}`);
}
function occurrences(text, part) {
	return text.split(part).length - 1;
}

const lines = readFileSync(DATA, 'utf8').split('\n');

// 1. The 102 renderer constants of React lines 2-103: 100 lazy, 2 eager.
const start = lines.findIndex((line) => line.startsWith('export const READY_SHADERS: readonly ReadyShader[] = ['));
const end = lines.findIndex((line, index) => index > start && line === '];');
const lazyForm =
	/^const (CommunityRenderer\d+) = lazy\(\(\) => import\("([^"]+)"\)\.then\(\(module\) => \(\{ default: module\.(\w+) \}\)\)\);$/;
const eagerForm = /^import \{ (\w+) as (CommunityRenderer\d+) \} from "([^"]+)";$/;
const head = lines.slice(0, start);
expectCount('lazy renderer constants', head.filter((line) => lazyForm.test(line)).length, 100);
expectCount('eager renderer imports', head.filter((line) => eagerForm.test(line)).length, 2);
// Renderer constant -> the export name that React rendered.
const rendererExports = new Map();
for (const line of head) {
	const lazy = line.match(lazyForm);
	if (lazy) rendererExports.set(lazy[1], lazy[3]);
	const eager = line.match(eagerForm);
	if (eager) rendererExports.set(eager[2], eager[1]);
}
expectCount('renderer constants', rendererExports.size, 102);
expectCount(
	'react import',
	head.filter((line) => line === 'import { lazy, type ComponentType } from "react";').length,
	1
);

// 2. The types of React lines 105-138, without the component field. getShaderAccess (:139) goes.
const typesStart = head.findIndex((line) => line.startsWith('export type ContractRow = '));
const accessLine = head.findIndex((line) => line === 'export function getShaderAccess() { return undefined; }');
expectCount('getShaderAccess line', accessLine, start - 1);
let types = head.slice(typesStart, accessLine);
expectCount('type lines', types.length, 34);
expectCount('component field', types.filter((line) => line === '  component?: ComponentType<any>;').length, 1);
types = types.filter((line) => line !== '  component?: ComponentType<any>;');
expectCount('lines before the types', typesStart, 1 + 102 + 1);
expectCount('blank line 104', head[103].length, 0);

// 3. The array body: drop the 104 spread openers and the 104 component tails.
let body = lines.slice(start + 1, end).join('\n');
expectCount('entry openers', occurrences(body, '{ ...{'), 104);
const tailRenderers = [...body.matchAll(/\}, component: (CommunityRenderer\d+) \}/g)].map((match) => match[1]);
expectCount('component tails', tailRenderers.length, 104);
body = body
	.split('{ ...{')
	.join('{')
	.replace(/\}, component: CommunityRenderer\d+ \}/g, '}');

// 4. Media URLs become paths. mediaUrls.ts resolves them with one base URL setting.
const media = [
	['"thumbnail": "https://threeui.com/thumbnails/', '"thumbnail": "/thumbnails/', 267],
	['"preview": "https://threeui.com/previews/', '"preview": "/previews/', 162]
];
for (const [before, after, count] of media) {
	expectCount(before, occurrences(body, before), count);
	body = body.split(before).join(after);
}
expectCount(
	'media URLs',
	media.reduce((total, [, , count]) => total + count, 0),
	429
);
expectCount('threeui.com left in the data', occurrences(body, 'threeui.com'), 0);

// 5. The rest must be plain JSON objects.
const entries = JSON.parse('[' + body + ']');
expectCount('entries', entries.length, 104);
// The loaders use importName. It must name the export that React rendered for the entry.
entries.forEach((entry, index) => {
	const rendered = rendererExports.get(tailRenderers[index]);
	if (rendered !== entry.importName)
		throw new Error(`${entry.id}: importName ${entry.importName}, React rendered ${rendered}`);
});
const visible = entries.filter((entry) => !entry.variantOf);
expectCount('visible entries', visible.length, 43);
for (const entry of visible) {
	if (!existsSync(`src/lib/components/${entry.importName}.svelte`))
		throw new Error(`no component for ${entry.id}: ${entry.importName}`);
}

// 6. The derived exports of React lines 17275-17277 stay.
const derived = lines.slice(end + 1).filter((line) => line.trim());
expectCount('derived exports', derived.length, 3);

const header = [
	'// The catalog data, split from legacy/src/data/shaders.tsx by plan 4a Task 1.',
	'// It references no component. src/site/catalog/loaders.ts maps each visible id to its component.'
];
writeFileSync(DATA, [...header, ...types, lines[start], body, '];', ...derived, ''].join('\n'));

writeFileSync(
	LOADERS,
	[
		"import type { Component } from 'svelte';",
		'',
		'// One lazy import for each visible catalog id, in catalog order. Written by plan 4a Task 1 from the',
		'// importName of each entry. The tests in contract.test.ts (plan 4a Task 2) check it against the catalog.',
		'export const COMPONENT_LOADERS: Readonly<Record<string, () => Promise<{ default: Component<any> }>>> = {',
		...visible.map((entry, index) => {
			// Prettier quotes a key only when it is not a plain name.
			const key = /^[a-z]+$/.test(entry.id) ? entry.id : `'${entry.id}'`;
			const comma = index === visible.length - 1 ? '' : ',';
			return `\t${key}: () => import('#lib/components/${entry.importName}.svelte')${comma}`;
		}),
		'};',
		''
	].join('\n')
);

console.log(
	JSON.stringify({
		entries: entries.length,
		visible: visible.length,
		typeLines: types.length,
		derived: derived.length,
		media: 429
	})
);
EOF
```

Expected:

```
{"entries":104,"visible":43,"typeLines":33,"derived":3,"media":429}
```

Check the parts that the script wrote:

```bash
sed -n '1,4p' src/site/catalog/data.ts | cut -c1-120
grep -n '^export const READY_SHADERS\|^export const VISIBLE\|^export const READY_SHADER_COLLECTION\|^export function getReadyShader' src/site/catalog/data.ts | cut -c1-80
grep -c 'CommunityRenderer\|threeui.com\|ComponentType\|getShaderAccess' src/site/catalog/data.ts
sed -n '1,8p' src/site/catalog/loaders.ts
grep -c "import('#lib/components/" src/site/catalog/loaders.ts
```

Expected:

```
// The catalog data, split from legacy/src/data/shaders.tsx by plan 4a Task 1.
// It references no component. src/site/catalog/loaders.ts maps each visible id to its component.
export type ContractRow = { name: string; type: string; value: string };
export type RangeControl = { kind?: "range"; key: string; label: string; min: number; max: number; step: number; digits:
36:export const READY_SHADERS: readonly ReadyShader[] = [
17171:export const VISIBLE_READY_SHADERS = READY_SHADERS.filter((shader) => !sha
17172:export const READY_SHADER_COLLECTION_COUNT = VISIBLE_READY_SHADERS.reduce(
17173:export function getReadyShader(id: string): ReadyShader { return READY_SHA
0
import type { Component } from 'svelte';

// One lazy import for each visible catalog id, in catalog order. Written by plan 4a Task 1 from the
// importName of each entry. The tests in contract.test.ts (plan 4a Task 2) check it against the catalog.
export const COMPONENT_LOADERS: Readonly<Record<string, () => Promise<{ default: Component<any> }>>> = {
	'kage-landing-page': () => import('#lib/components/KageLandingPage.svelte'),
	'complete-shelf-landing-page': () => import('#lib/components/CompleteShelfLandingPage.svelte'),
	'bestsellers-book-showcase': () => import('#lib/components/BestsellersBookShowcase.svelte'),
43
```

- [ ] **Step 4: Change the other four moved files with anchored replacements**

The script in this step makes every change to the four files and to `package.json`. Each replacement names the exact old text and the new text. It asserts how often the old text occurs. The script checks every count of every file first. If all of them match, it writes the files. Do not edit the files by hand. Do not run Prettier on them.

The changes:

1. `publicShaders.ts`, React lines 2 and 3. The catalog module is now `data.ts` in the same folder. Inside `src/site`, a relative import names the file with the `.js` extension. React line 1, `import { catalogLabel } from "../catalogPresentation.js";`, stays: `catalogPresentation.ts` is now one folder up, as before.

Before:

```ts
import type { ReadyShader } from "./shaders";
import { READY_SHADERS as INTERNAL_READY_SHADERS } from "./shaders";
```

After:

```ts
import type { ReadyShader } from "./data.js";
import { READY_SHADERS as INTERNAL_READY_SHADERS } from "./data.js";
```

2. `catalogResults.ts`, React lines 1 and 2. The same reason.

Before:

```ts
import type { ReadyShader, ShaderVariant } from "./shaders";
import { VISIBLE_READY_SHADERS } from "./publicShaders";
```

After:

```ts
import type { ReadyShader, ShaderVariant } from "./data.js";
import { VISIBLE_READY_SHADERS } from "./publicShaders.js";
```

3. `communityOrder.ts`, React line 1. The comment names the sync script, which the spec removes ("Removed"). Nothing updates the list now.

Before:

```ts
// Updated by scripts/sync-community-from-main.mjs.
```

After:

```ts
// The newest entries, in the order of the React site. The sync script that updated this list is removed.
```

4. `catalogPresentation.ts`, React lines 1, 7 and 13. The `.ts` file runs under `strict`, so each parameter needs a type. Each type is the smallest one that the body reads. Without these edits, `npm run check` gives 10 errors in this file (measurement M3).

Before:

```ts
export function catalogLabel(shader) {
```

After:

```ts
export function catalogLabel(shader: { label: string }): string {
```

Before:

```ts
export function catalogSlug(shader) {
```

After:

```ts
export function catalogSlug(shader: { id: string }): string {
```

Before:

```ts
function popularityCount(value) {
```

After:

```ts
function popularityCount(value: number | string | undefined): number {
```

5. `catalogPresentation.ts`, React lines 20 to 26. TypeScript ignores JSDoc types in a `.ts` file. So the JSDoc block goes, and its types move into the signature unchanged. The inner callbacks get their types from `results`. The React formatting stays: 2 spaces, double quotes and a trailing comma.

Before:

```ts
/**
 * @template {{ shader: { id: string } }} T
 * @param {readonly T[]} results
 * @param {Record<string, { views?: number | string, copies?: number | string }>} popularityByShaderId
 * @returns {T[]}
 */
export function sortCatalogResultsByPopularity(results, popularityByShaderId) {
```

After:

```ts
export function sortCatalogResultsByPopularity<T extends { shader: { id: string } }>(
  results: readonly T[],
  popularityByShaderId: Readonly<Record<string, { views?: number | string; copies?: number | string }>>,
): T[] {
```

6. `package.json` lines 42 and 43. The new alias `#site/*` lets route files and tests outside `src/site` import site code (spec Section 1). `svelte-package` builds only `src/lib`, so the alias does not reach the package.

Before:

```json
    "#lib/*": "./src/lib/*"
  },
```

After:

```json
    "#lib/*": "./src/lib/*",
    "#site/*": "./src/site/*"
  },
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

// Each edit names the exact old text, the new text, and how often the old text occurs.
// The script checks every count of every file first, and writes only when all of them match.
const results = new Map();
function apply(file, edits) {
	let text = readFileSync(file, 'utf8');
	for (const [before, after, count] of edits) {
		const found = text.split(before).length - 1;
		if (found !== count) throw new Error(`${file}: expected ${count} of ${JSON.stringify(before)}, found ${found}`);
		text = text.split(before).join(after);
	}
	results.set(file, text);
}

apply('src/site/catalog/publicShaders.ts', [
	[
		'import type { ReadyShader } from "./shaders";\nimport { READY_SHADERS as INTERNAL_READY_SHADERS } from "./shaders";\n',
		'import type { ReadyShader } from "./data.js";\nimport { READY_SHADERS as INTERNAL_READY_SHADERS } from "./data.js";\n',
		1
	]
]);

apply('src/site/catalog/catalogResults.ts', [
	[
		'import type { ReadyShader, ShaderVariant } from "./shaders";\nimport { VISIBLE_READY_SHADERS } from "./publicShaders";\n',
		'import type { ReadyShader, ShaderVariant } from "./data.js";\nimport { VISIBLE_READY_SHADERS } from "./publicShaders.js";\n',
		1
	]
]);

apply('src/site/catalog/communityOrder.ts', [
	[
		'// Updated by scripts/sync-community-from-main.mjs.\n',
		'// The newest entries, in the order of the React site. The sync script that updated this list is removed.\n',
		1
	]
]);

apply('src/site/catalogPresentation.ts', [
	[
		'export function catalogLabel(shader) {\n',
		'export function catalogLabel(shader: { label: string }): string {\n',
		1
	],
	['export function catalogSlug(shader) {\n', 'export function catalogSlug(shader: { id: string }): string {\n', 1],
	[
		'function popularityCount(value) {\n',
		'function popularityCount(value: number | string | undefined): number {\n',
		1
	],
	[
		'/**\n * @template {{ shader: { id: string } }} T\n * @param {readonly T[]} results\n * @param {Record<string, { views?: number | string, copies?: number | string }>} popularityByShaderId\n * @returns {T[]}\n */\nexport function sortCatalogResultsByPopularity(results, popularityByShaderId) {\n',
		'export function sortCatalogResultsByPopularity<T extends { shader: { id: string } }>(\n  results: readonly T[],\n  popularityByShaderId: Readonly<Record<string, { views?: number | string; copies?: number | string }>>,\n): T[] {\n',
		1
	]
]);

apply('package.json', [
	['    "#lib/*": "./src/lib/*"\n  },\n', '    "#lib/*": "./src/lib/*",\n    "#site/*": "./src/site/*"\n  },\n', 1]
]);

for (const [file, text] of results) writeFileSync(file, text);
console.log('edits applied');
EOF
```

Expected: `edits applied`.

- [ ] **Step 5: Show that git still sees five renames**

Run:

```bash
git add -- src/site/catalog/data.ts src/site/catalog/publicShaders.ts src/site/catalog/catalogResults.ts src/site/catalog/communityOrder.ts src/site/catalogPresentation.ts
git diff --cached -M --name-status
git diff --cached -M --stat
```

Expected:

```
R094	legacy/src/data/catalogResults.ts	src/site/catalog/catalogResults.ts
R076	legacy/src/data/communityOrder.ts	src/site/catalog/communityOrder.ts
R088	legacy/src/data/shaders.tsx	src/site/catalog/data.ts
R083	legacy/src/data/publicShaders.ts	src/site/catalog/publicShaders.ts
R068	legacy/src/catalogPresentation.js	src/site/catalogPresentation.ts
 .../data => src/site/catalog}/catalogResults.ts    |    4 +-
 .../data => src/site/catalog}/communityOrder.ts    |    2 +-
 .../data/shaders.tsx => src/site/catalog/data.ts   | 1382 +++++++++-----------
 .../src/data => src/site/catalog}/publicShaders.ts |    4 +-
 .../site/catalogPresentation.ts                    |   17 +-
 5 files changed, 651 insertions(+), 758 deletions(-)
```

All five stay renames, well above the 50% limit of git. The `data.ts` diff has 637 changed lines: 104 openers, 104 tails and 429 media URLs. It also has 2 added header lines and 106 removed lines: line 1, the 102 renderer constants, the blank line 104, the `component` field and `getShaderAccess`. If a count differs, a replacement matched more or less than this step expects. Find the cause before you go on.

- [ ] **Step 6: Check the alias in plain Node**

Task 2 runs a Node script that imports the catalog through `#site`. Node does not map `.js` to `.ts`, so the script names the `.ts` file. Node 24 strips the types.

Run:

```bash
node --input-type=module -e "const m = await import('#site/catalog/data.ts'); console.log(m.READY_SHADERS.length, m.VISIBLE_READY_SHADERS.length, m.READY_SHADER_COLLECTION_COUNT)"
```

Expected: `104 43 176`.

- [ ] **Step 7: Run the tests**

Run:

```bash
npx vitest run src/site 2>&1 | grep -E 'Test Files|Tests '
```

Expected:

```
 Test Files  2 passed (2)
      Tests  13 passed (13)
```

- [ ] **Step 8: Run the type check**

Run:

```bash
npm run check 2>&1 | tail -1
```

Expected: the last line ends with `COMPLETED 1278 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. The line starts with a time stamp. The run prints the known stack trace about `legacy/vite.config.js` first.

The baseline was 1270 files. This task adds 8 files that svelte-check reads: the 5 moved modules, `loaders.ts` and the 2 tests. `data.ts` type-checks as a typed array literal, so a wrong category name in the data is an error (measurement M2). If `catalogPresentation.ts` reports errors, compare it with the replacements of Step 4.

- [ ] **Step 9: Check the format of the created files**

Prettier formats only the files that this task created. The moved files keep the React format.

Run:

```bash
npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --check src/site/catalog/data.test.ts src/site/catalogPresentation.test.ts src/site/catalog/loaders.ts
```

Expected:

```
Checking formatting...
All matched files use Prettier code style!
```

- [ ] **Step 10: Run the whole test suite**

Run:

```bash
npm test 2>&1 | grep -E 'Test Files|Tests '
```

Expected:

```
 Test Files  95 passed (95)
      Tests  1398 passed (1398)
```

The baseline was 1385 tests in 93 files. This task adds 13 tests in 2 files.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Split the catalog into data and loaders, move the catalog modules to src/site, and add the #site alias

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: `git status --short` lists these, and the untracked local folders:

```
M  package.json
R  legacy/src/data/catalogResults.ts -> src/site/catalog/catalogResults.ts
R  legacy/src/data/communityOrder.ts -> src/site/catalog/communityOrder.ts
A  src/site/catalog/data.test.ts
R  legacy/src/data/shaders.tsx -> src/site/catalog/data.ts
A  src/site/catalog/loaders.ts
R  legacy/src/data/publicShaders.ts -> src/site/catalog/publicShaders.ts
A  src/site/catalogPresentation.test.ts
R  legacy/src/catalogPresentation.js -> src/site/catalogPresentation.ts
```


### Task 2: The catalog contract test

The spec asks for a catalog contract test: every catalog id has a loader, and every control `key` is a prop of its component (spec Section 4, "Other checks"). This task builds it in the shape of measurement M1.

- A generator writes `src/site/catalog/contract.generated.ts`. The file holds one object for each state that a detail page renders: 176 objects. Each object holds the props that the page passes, `{...variant.props, ...control defaults}` (React `ShaderDocumentation.tsx:224`). Each object ends with `satisfies ComponentProps<typeof X>`. So `npm run check` reports a key that is not a prop, and a value of the wrong type.
- An object without a `variant` key uses `Exclude<ComponentProps<typeof X>, { variant: string }>`. Without the `Exclude`, a key of any variant of a collection passes (measurement M1, the `pointerAmount` plant).
- The file uses `import type` only. The project has `verbatimModuleSyntax`, so the import goes away in the output, and no component code loads.
- Vitest tests check that the file is current, that `COMPONENT_LOADERS` matches the visible ids, and that each loader imports the right file.

14 catalog keys are not props (measurement M1). React shows these controls, and they do nothing there either. This plan keeps the controls in the data, as React does. The generator leaves these keys out of the objects through the list `UNUSED_CONTROL_KEYS`. Each list entry names the condition to remove it. The list cannot go stale:
- A Vitest test checks that each listed key is still in the data of its entry.
- The generated file has one line for each listed key, under `// @ts-expect-error`. If the component gains the prop, the line no longer has an error, and `npm run check` reports `Unused '@ts-expect-error' directive`. Step 7 shows this.

The plan head records this as a decision for the owner. The other choice is to delete the 14 controls from `data.ts`.

The 3 entries:

| Entry | Keys | Where the keys come from |
|---|---|---|
| `sylva-hero` | `variant` | the props of the variant `living-green` |
| `meng-to-sketchbook-landing-page` | `headingFont`, `bodyFont`, `headingWeight`, `bodyWeight`, `primaryColor`, `headingSize`, `bodySize`, `headingLetterSpacing` | the entry controls |
| `spark-badge` | `speed`, `particleAmount`, `rainAmount`, `turbulence`, `spread` | the entry controls. The variant `badge` has none. |

**Files:**
- Create:
  - `src/site/catalog/contract.ts`
  - `src/site/catalog/contract.generated.ts` (written by the generator)
  - `scripts/generate-catalog-contract.mjs`
- Modify: `package.json` (the script `catalog:contract`)
- Move with `git mv`: nothing
- Delete: nothing
- Test: `src/site/catalog/contract.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `READY_SHADERS`, `VISIBLE_READY_SHADERS` and the types `ReadyShader` and `ShaderControl` from `src/site/catalog/data.ts`. `COMPONENT_LOADERS` from `src/site/catalog/loaders.ts`. The `#site/*` alias.
  - `ComponentProps` from `svelte` (a type).
- Produces:
  - `src/site/catalog/contract.ts`:
    - `type PageState = { id: string; variant: string | null; component: string; props: Readonly<Record<string, boolean | number | string>> }`
    - `UNUSED_CONTROL_KEYS: Readonly<Record<string, { keys: readonly string[]; removeWhen: string }>>`, keyed by entry id.
    - `pageStates(shaders: readonly ReadyShader[]): PageState[]`
    - `renderCatalogContract(shaders: readonly ReadyShader[]): string`
  - `src/site/catalog/contract.generated.ts`: 176 objects `p0` to `p175`, and 14 objects `u0` to `u13`. Nothing imports it. `npm run check` reads it.
  - `npm run catalog:contract`: writes `contract.generated.ts` again. Run it after each change to the catalog data, to `UNUSED_CONTROL_KEYS` or to the generator.

- [ ] **Step 1: Write the failing test**

Create `src/site/catalog/contract.test.ts`:

```ts
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { pageStates, renderCatalogContract, UNUSED_CONTROL_KEYS } from './contract.js';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './data.js';
import { COMPONENT_LOADERS } from './loaders.js';

const catalogFolder = dirname(fileURLToPath(import.meta.url));
const componentsFolder = join(catalogFolder, '../../lib/components');

describe('the contract file', () => {
	test('matches the catalog. If it fails, run npm run catalog:contract', () => {
		const committed = readFileSync(join(catalogFolder, 'contract.generated.ts'), 'utf8');
		expect(committed).toBe(renderCatalogContract(READY_SHADERS));
	});

	test('has one object for each of the 176 page states', () => {
		const states = pageStates(READY_SHADERS);
		expect(states).toHaveLength(176);
		expect(states.filter((state) => state.variant === null)).toHaveLength(13);
		expect(new Set(states.map((state) => `${state.id}/${state.variant}`)).size).toBe(176);
	});
});

describe('UNUSED_CONTROL_KEYS', () => {
	test('lists 14 keys of 3 entries', () => {
		expect(Object.keys(UNUSED_CONTROL_KEYS)).toEqual(['sylva-hero', 'meng-to-sketchbook-landing-page', 'spark-badge']);
		expect(Object.values(UNUSED_CONTROL_KEYS).flatMap((entry) => entry.keys)).toHaveLength(14);
	});

	test('lists only keys that a page of the entry still passes', () => {
		const states = pageStates(READY_SHADERS);
		for (const [id, { keys }] of Object.entries(UNUSED_CONTROL_KEYS)) {
			const passed = new Set(states.filter((state) => state.id === id).flatMap((state) => Object.keys(state.props)));
			expect(
				keys.filter((key) => !passed.has(key)),
				id
			).toEqual([]);
		}
	});
});

describe('COMPONENT_LOADERS', () => {
	test('has a loader for each visible id, and no other id', () => {
		expect(Object.keys(COMPONENT_LOADERS).sort()).toEqual(VISIBLE_READY_SHADERS.map((shader) => shader.id).sort());
		expect(Object.values(COMPONENT_LOADERS).every((loader) => typeof loader === 'function')).toBe(true);
	});

	test("imports the entry's component from a file in src/lib/components", () => {
		// The text, not the functions: Vite rewrites the dynamic imports.
		const source = readFileSync(join(catalogFolder, 'loaders.ts'), 'utf8');
		const imports = [
			...source.matchAll(/^\t'?([a-z0-9-]+)'?: \(\) => import\('#lib\/components\/(\w+)\.svelte'\),?$/gm)
		];
		expect(imports).toHaveLength(43);
		const importNames = new Map(VISIBLE_READY_SHADERS.map((shader) => [shader.id, shader.importName]));
		for (const [, id, component] of imports) {
			expect(component, id).toBe(importNames.get(id));
			expect(existsSync(join(componentsFolder, `${component}.svelte`)), component).toBe(true);
		}
	});
});
```

The last test reads the text of `loaders.ts` and does not call the loaders. A call loads the component code. Vite also rewrites dynamic imports, so the text of a loader function does not show the path.

Run:

```bash
npx vitest run src/site/catalog/contract.test.ts 2>&1 | grep -E 'FAIL|Error:|Test Files'
```

Expected:

```
 FAIL  |jsdom| src/site/catalog/contract.test.ts [ src/site/catalog/contract.test.ts ]
Error: Failed to resolve import "./contract.js" from "src/site/catalog/contract.test.ts". Does the file exist?
 Test Files  1 failed (1)
```

- [ ] **Step 2: Create the generator module**

The module is pure: it takes the catalog and returns text. `pageStates` follows the detail page of React. The controls are the variant's own, else those of the entry with the variant id, else the parent's (`ShaderDocumentation.tsx:197-199`). So it needs all 104 entries: 40 variants take their controls from a hidden entry (inventory 1.4).

The module has only an `import type` at the top. Node strips it, so the Node script of Step 3 can import this `.ts` file.

Create `src/site/catalog/contract.ts`:

```ts
import type { ReadyShader, ShaderControl } from './data.js';

type PropValue = boolean | number | string;

/** One state of a detail page: the props that the page passes to the component. */
export type PageState = {
	id: string;
	/** The variant id, or `null` for an entry without variants. */
	variant: string | null;
	/** The component file name in `src/lib/components`. */
	component: string;
	props: Readonly<Record<string, PropValue>>;
};

/**
 * Catalog keys that are not props of the component. React shows these controls, and they do
 * nothing there either (plan 4a measurement M1). The contract file leaves them out, and it checks
 * that each one is still not a prop.
 */
export const UNUSED_CONTROL_KEYS: Readonly<Record<string, { keys: readonly string[]; removeWhen: string }>> = {
	'sylva-hero': {
		keys: ['variant'],
		removeWhen: 'SylvaHero gains a variant prop, or the data drops the variant prop of living-green.'
	},
	'meng-to-sketchbook-landing-page': {
		keys: [
			'headingFont',
			'bodyFont',
			'headingWeight',
			'bodyWeight',
			'primaryColor',
			'headingSize',
			'bodySize',
			'headingLetterSpacing'
		],
		removeWhen: 'MengToSketchbookLandingPage gains the typography props, or the data drops these controls.'
	},
	'spark-badge': {
		keys: ['speed', 'particleAmount', 'rainAmount', 'turbulence', 'spread'],
		removeWhen: 'SparkBadge gains these props, or the data drops these controls.'
	}
};

function controlDefaults(controls: readonly ShaderControl[] | undefined): Record<string, PropValue> {
	return Object.fromEntries((controls ?? []).map((control) => [control.key, control.default]));
}

/**
 * Every state that a detail page renders, with all the keys that the page passes. The page renders
 * `{...variant.props, ...controlValues}` (React `ShaderDocumentation.tsx:224`). The controls are
 * the variant's own, else those of the entry with the variant id, else the parent's (:197-199).
 * Pass all entries: 40 variants take their controls from a hidden entry.
 */
export function pageStates(shaders: readonly ReadyShader[]): PageState[] {
	const byId = new Map(shaders.map((shader) => [shader.id, shader]));
	return shaders
		.filter((shader) => !shader.variantOf)
		.flatMap((shader): PageState[] =>
			shader.variants?.length
				? shader.variants.map((variant) => ({
						id: shader.id,
						variant: variant.id,
						component: shader.importName,
						props: {
							...variant.props,
							...controlDefaults(variant.controls ?? byId.get(variant.id)?.controls ?? shader.controls)
						}
					}))
				: [{ id: shader.id, variant: null, component: shader.importName, props: controlDefaults(shader.controls) }]
		);
}

function withoutUnusedKeys(state: PageState): Record<string, PropValue> {
	const unused = UNUSED_CONTROL_KEYS[state.id]?.keys ?? [];
	return Object.fromEntries(Object.entries(state.props).filter(([key]) => !unused.includes(key)));
}

/**
 * The text of `contract.generated.ts`. `npm run check` type-checks each object against the props of
 * its component. An object without a `variant` key is checked against the default variant only.
 */
export function renderCatalogContract(shaders: readonly ReadyShader[]): string {
	const states = pageStates(shaders);
	const components = [...new Set(states.map((state) => state.component))];
	const lines = [
		'// Generated by `npm run catalog:contract` from src/site/catalog/data.ts. Do not edit by hand.',
		'// `npm run check` checks each object against the props of the component that the detail page renders.',
		"import type { ComponentProps } from 'svelte';",
		...components.map((component) => `import type ${component} from '#lib/components/${component}.svelte';`),
		''
	];
	states.forEach((state, index) => {
		const props = withoutUnusedKeys(state);
		const type =
			'variant' in props
				? `ComponentProps<typeof ${state.component}>`
				: `Exclude<ComponentProps<typeof ${state.component}>, { variant: string }>`;
		const label = state.variant ? `${state.id} / ${state.variant}` : state.id;
		lines.push(`export const p${index} = ${JSON.stringify(props)} as const satisfies ${type}; // ${label}`);
	});
	lines.push(
		'',
		'// UNUSED_CONTROL_KEYS. Each line fails when its key becomes a prop. Then remove the key from the list.'
	);
	let unusedIndex = 0;
	for (const [id, { keys }] of Object.entries(UNUSED_CONTROL_KEYS)) {
		const state = states.find((item) => item.id === id && keys.some((key) => key in item.props));
		if (!state) throw new Error(`UNUSED_CONTROL_KEYS: no page state of ${id} has its keys`);
		for (const key of keys) {
			lines.push(`// @ts-expect-error -- ${key} is not a prop of ${state.component}`);
			lines.push(
				`export const u${unusedIndex++} = ${JSON.stringify({ [key]: state.props[key] })} as const satisfies Partial<ComponentProps<typeof ${state.component}>>; // ${id}`
			);
		}
	}
	return lines.join('\n') + '\n';
}
```

- [ ] **Step 3: Create the generator script and the npm script**

The repository has no `scripts/` folder yet. Create it:

```bash
mkdir -p scripts
```

Create `scripts/generate-catalog-contract.mjs`:

```js
// Writes src/site/catalog/contract.generated.ts from the catalog. Run it with `npm run catalog:contract`.
import { writeFileSync } from 'node:fs';
import { READY_SHADERS } from '#site/catalog/data.ts';
import { pageStates, renderCatalogContract } from '#site/catalog/contract.ts';

const file = new URL('../src/site/catalog/contract.generated.ts', import.meta.url);
writeFileSync(file, renderCatalogContract(READY_SHADERS));
console.log(`wrote src/site/catalog/contract.generated.ts: ${pageStates(READY_SHADERS).length} page states`);
```

The script names the `.ts` files, because plain Node does not map `.js` to `.ts`. Node 24 strips the types. `tsconfig.json` does not include `scripts/`, so svelte-check does not read this file.

Add the npm script with an anchored replacement. It goes after `test`, at `package.json` line 68 after Task 1.

Before:

```json
    "test": "vitest run --passWithNoTests",
```

After:

```json
    "test": "vitest run --passWithNoTests",
    "catalog:contract": "node scripts/generate-catalog-contract.mjs",
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'package.json';
const before = '    "test": "vitest run --passWithNoTests",\n';
const after = before + '    "catalog:contract": "node scripts/generate-catalog-contract.mjs",\n';
const text = readFileSync(file, 'utf8');
const found = text.split(before).length - 1;
if (found !== 1) throw new Error(`${file}: expected 1 of ${JSON.stringify(before)}, found ${found}`);
writeFileSync(file, text.split(before).join(after));
console.log('package.json changed');
EOF
```

Expected: `package.json changed`.

- [ ] **Step 4: Generate the contract file**

Run:

```bash
npm run catalog:contract
wc -l < src/site/catalog/contract.generated.ts
grep -c '^export const p' src/site/catalog/contract.generated.ts
grep -c 'Exclude<ComponentProps' src/site/catalog/contract.generated.ts
grep -c '^// @ts-expect-error' src/site/catalog/contract.generated.ts
grep -c '^import type .* from .#lib/components/' src/site/catalog/contract.generated.ts
sed -n '1,4p' src/site/catalog/contract.generated.ts
grep 'sylva-hero / living-green' src/site/catalog/contract.generated.ts | grep -o 'satisfies .*'
```

Expected:

```

> @voiji/threeui-svelte@0.1.0 catalog:contract
> node scripts/generate-catalog-contract.mjs

wrote src/site/catalog/contract.generated.ts: 176 page states
     253
176
33
14
43
// Generated by `npm run catalog:contract` from src/site/catalog/data.ts. Do not edit by hand.
// `npm run check` checks each object against the props of the component that the detail page renders.
import type { ComponentProps } from 'svelte';
import type KageLandingPage from '#lib/components/KageLandingPage.svelte';
satisfies Exclude<ComponentProps<typeof SylvaHero>, { variant: string }>; // sylva-hero / living-green
```

The counts:
- 176 objects: 13 entries without variants and 163 variants.
- 33 objects use the `Exclude` form. The measurement counted 32. The 33rd is `sylva-hero / living-green`, which has no `variant` key once the list removes it.
- 14 `@ts-expect-error` lines, one for each listed key.
- 43 type imports, one for each visible component.

Do not run Prettier on the generated file. The test of Step 5 compares its exact text.

- [ ] **Step 5: Run the tests**

Run:

```bash
npx vitest run src/site 2>&1 | grep -E 'Test Files|Tests '
```

Expected:

```
 Test Files  3 passed (3)
      Tests  19 passed (19)
```

- [ ] **Step 6: Run the type check**

Run:

```bash
npm run check 2>&1 | tail -1
```

Expected: the last line ends with `COMPLETED 1281 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. Task 1 ended with 1278 files. This task adds 3: `contract.ts`, `contract.generated.ts` and the test. No object has a wrong key or a wrong value type, and every `@ts-expect-error` line has its error.

- [ ] **Step 7: Prove that the check fails on a wrong key**

This step plants two faults in the generated file:
- a key `__planted_wrong_key` in the object `p0` (`kage-landing-page`).
- a real prop, `sourceUrl`, in place of the key `spread` in the object `u13` (`spark-badge`). If `SparkBadge` gains the prop, the file looks like this.

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/site/catalog/contract.generated.ts';
let text = readFileSync(file, 'utf8');
for (const [before, after] of [
	['export const p0 = {', 'export const p0 = {"__planted_wrong_key":1,'],
	['export const u13 = {"spread":1}', 'export const u13 = {"sourceUrl":"/spark-badge.html"}']
]) {
	const found = text.split(before).length - 1;
	if (found !== 1) throw new Error(`expected 1 of ${JSON.stringify(before)}, found ${found}`);
	text = text.split(before).join(after);
}
writeFileSync(file, text);
console.log('planted 2 faults');
EOF
npx svelte-check --tsconfig ./tsconfig.json --output machine 2>&1 | grep -E ' ERROR | COMPLETED ' | sed -E 's/^[0-9]+ //' | cut -c1-120
npx vitest run src/site/catalog/contract.test.ts 2>&1 | grep -E 'Tests '
```

Expected:

```
planted 2 faults
ERROR "src/site/catalog/contract.generated.ts" 48:20 "Object literal may only specify known properties, and '\"__planted
ERROR "src/site/catalog/contract.generated.ts" 252:1 "Unused '@ts-expect-error' directive."
COMPLETED 1281 FILES 2 ERRORS 0 WARNINGS 1 FILES_WITH_PROBLEMS
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 5 passed (6)
```

The first error names the planted key. The second error is the `@ts-expect-error` line above `u13`, at line 252. The Vitest test sees that the file differs from the catalog.

Restore the file with the generator, and check again:

```bash
npm run catalog:contract
npm run check 2>&1 | tail -1
```

Expected: after the npm header, `wrote src/site/catalog/contract.generated.ts: 176 page states`. Then a line that ends with `COMPLETED 1281 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

- [ ] **Step 8: Prove that a key removed from the list fails**

This step removes `speed` from the `spark-badge` keys of `UNUSED_CONTROL_KEYS`. It acts as a key that someone deletes by mistake. The generator then puts `speed` into the `spark-badge` object.

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/site/catalog/contract.ts';
const before = "keys: ['speed', 'particleAmount', ";
const after = "keys: ['particleAmount', ";
const text = readFileSync(file, 'utf8');
const found = text.split(before).length - 1;
if (found !== 1) throw new Error(`expected 1 of ${JSON.stringify(before)}, found ${found}`);
writeFileSync(file, text.split(before).join(after));
console.log('removed speed from the list');
EOF
npm run catalog:contract
npx svelte-check --tsconfig ./tsconfig.json --output machine 2>&1 | grep -E ' ERROR | COMPLETED ' | sed -E 's/^[0-9]+ //' | cut -c1-120
```

Expected:

```
removed speed from the list

> @voiji/threeui-svelte@0.1.0 catalog:contract
> node scripts/generate-catalog-contract.mjs

wrote src/site/catalog/contract.generated.ts: 176 page states
ERROR "src/site/catalog/contract.generated.ts" 67:21 "Object literal may only specify known properties, and '\"speed\"' 
COMPLETED 1281 FILES 1 ERRORS 0 WARNINGS 1 FILES_WITH_PROBLEMS
```

Put the key back with the opposite replacement, and generate the file again:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/site/catalog/contract.ts';
const before = "keys: ['particleAmount', ";
const after = "keys: ['speed', 'particleAmount', ";
const text = readFileSync(file, 'utf8');
const found = text.split(before).length - 1;
if (found !== 1) throw new Error(`expected 1 of ${JSON.stringify(before)}, found ${found}`);
writeFileSync(file, text.split(before).join(after));
console.log('put speed back');
EOF
npm run catalog:contract
npm run check 2>&1 | tail -1
npx vitest run src/site 2>&1 | grep -E 'Tests '
```

Expected, after the npm header: `put speed back`, `wrote src/site/catalog/contract.generated.ts: 176 page states`, a line that ends with `COMPLETED 1281 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, and `Tests  19 passed (19)`.

- [ ] **Step 9: Check the format of the created files**

Run:

```bash
npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --check src/site/catalog/contract.ts src/site/catalog/contract.test.ts scripts/generate-catalog-contract.mjs
```

Expected:

```
Checking formatting...
All matched files use Prettier code style!
```

Do not run Prettier on `contract.generated.ts`.

- [ ] **Step 10: Run the whole test suite**

Run:

```bash
npm test 2>&1 | grep -E 'Test Files|Tests '
```

Expected:

```
 Test Files  96 passed (96)
      Tests  1404 passed (1404)
```

Task 1 ended with 1398 tests in 95 files. This task adds 6 tests in 1 file.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Add the catalog contract test: a generated props file for npm run check, and loader tests

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: `git status --short` lists these, and the untracked local folders:

```
M  package.json
A  scripts/generate-catalog-contract.mjs
A  src/site/catalog/contract.generated.ts
A  src/site/catalog/contract.test.ts
A  src/site/catalog/contract.ts
```


### Task 3: The route logic and the prerender route lists

This task moves two React modules, `routes.js` and `browseTaxonomy.js`, to `src/site/` as TypeScript. It cuts the branches of the removed pages and adds the prerender route lists. It adds no route file and no UI. Plan 4b writes the route files and their `entries` functions from `prerenderRoutes()`.

The two modules move with `git mv`. Task 1 already moved `catalogPresentation.js`, which `routes.ts` imports. Step 4 changes them with one script of anchored replacements. The edits add types, cut the removed branches of measurement M4, and change the React text of M4. They do not restructure the logic.

Line numbers in this task: "React line N" is a line of the file in `legacy/src/` at the commit before this task.

**Files:**
- Move with `git mv`:
  - `legacy/src/routes.js` to `src/site/routes.ts`
  - `legacy/src/browseTaxonomy.js` to `src/site/browseTaxonomy.ts`
- Create: `src/site/routeEntries.ts`
- Modify: nothing else
- Delete: nothing. The React importers of these modules stay in `legacy/` until the port deletes that folder. Nothing builds or checks `legacy/`.
- Test: `src/site/routes.test.ts`, `src/site/routeEntries.test.ts`, `src/site/browseTaxonomy.test.ts`

**Interfaces:**
- Consumes, from Task 1:
  - `READY_SHADERS` and `VISIBLE_READY_SHADERS` from `src/site/catalog/publicShaders.ts`, both `readonly ReadyShader[]`, with the `catalogLabel` pass.
  - The types `ReadyShader` and `ReadyShaderCategory` from `src/site/catalog/data.ts`.
  - `catalogSlug` from `src/site/catalogPresentation.ts`, which `routes.ts` imports as `./catalogPresentation.js`.
- Produces:
  - `src/site/routes.ts`:
    - `type AppRoute`, a union of four members: `browse` (with optional `browseCategory: ReadyShaderCategory` and `browseTag: string`), `installation`, `shader` (with `shader: ReadyShader` and `variantId: string | undefined`), and `not-found`. Each has `canonicalPath: string`. All but `not-found` have an optional `legacy: boolean`.
    - `resolveAppRoute(locationLike: { pathname?: string; search?: string }, catalog: readonly ReadyShader[]): AppRoute`.
    - `STATIC_ROUTE_PATHS` (`{ browse: "/browse", installation: "/installation" }`) and `TAG_ROUTE_PREFIX` (`"/browse/tag"`).
    - `categoryRouteSegment(category: string): string`, `tagRouteSegment(tag: string): string`, `browseCategoryRoutePath(category: string): string`, `browseTagRoutePath(tag: string): string` and `shaderRoutePath(shader: ReadyShader, variantId?: string): string`.
    - `RENAMED_SHADER_IDS`, `RENAMED_SHADER_VARIANTS` and `LEGACY_SHADER_CATEGORY_SEGMENTS`, typed as `Readonly<Record<...>>`.
    - Removed exports: `LEGAL_ROUTE_PATHS`, `OAUTH_CONSENT_PATH`, `AFFILIATES_ROUTE_PATH` and `navigationUrl`.
  - `src/site/browseTaxonomy.ts`: the types `BrowseContent`, `BrowseFaq` and `BrowseRouteFilter`. The values `INDEXABLE_BROWSE_TAGS` (27 tags), `BROWSE_CATEGORIES`, `browseCategoryContent`, `browseRouteFaqs`, `browseTagLabel`, `isIndexableBrowseTag`, `browseTagContent` and `browseRouteContent`.
  - `src/site/routeEntries.ts`: `type PrerenderRoutes = { browse; installation; category; detail; variant; tag; legacy }`, each a `string[]`, and `prerenderRoutes(): PrerenderRoutes`. The counts are 2, 1, 9, 43, 163, 475 and 119, so 812 paths.

- [ ] **Step 1: Write the tests**

The tests import the modules with relative paths, because they sit inside `src/site` (decision D1). They pass the catalog with labels from `publicShaders.ts`, as `App.tsx:61` does.

Create `src/site/routes.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from './catalog/publicShaders.js';
import {
	browseCategoryRoutePath,
	browseTagRoutePath,
	categoryRouteSegment,
	resolveAppRoute,
	shaderRoutePath,
	STATIC_ROUTE_PATHS,
	tagRouteSegment,
	type AppRoute
} from './routes.js';

function resolve(url: string): AppRoute {
	const [pathname, search = ''] = url.split('?');
	return resolveAppRoute({ pathname, search: search ? `?${search}` : '' }, READY_SHADERS);
}

function shaderId(route: AppRoute): string | undefined {
	return route.page === 'shader' ? route.shader.id : undefined;
}

describe('path helpers', () => {
	it('builds the path segments from labels', () => {
		expect(categoryRouteSegment('Three.js')).toBe('three-js');
		expect(categoryRouteSegment('Landing Pages')).toBe('landing-pages');
		expect(tagRouteSegment('flow field')).toBe('flow-field');
		expect(tagRouteSegment('three.js')).toBe('three-js');
		expect(browseCategoryRoutePath('UI Elements')).toBe('/ui-elements');
		expect(browseTagRoutePath('point cloud')).toBe('/browse/tag/point-cloud');
	});

	it('builds detail paths from the catalog slug', () => {
		const sylva = READY_SHADERS.find((shader) => shader.id === 'sylva-hero')!;
		const portal = READY_SHADERS.find((shader) => shader.id === 'portal-field')!;
		expect(shaderRoutePath(sylva)).toBe('/hero/sylva');
		expect(shaderRoutePath(portal, 'bell-field')).toBe('/backgrounds/portal-field/bell-field');
	});

	it('keeps only the two static pages of the Svelte site', () => {
		expect(STATIC_ROUTE_PATHS).toEqual({ browse: '/browse', installation: '/installation' });
	});
});

describe('resolveAppRoute: canonical URLs', () => {
	it('resolves the browse pages', () => {
		expect(resolve('/')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
		expect(resolve('/browse')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: false });
	});

	it('resolves the installation page, with or without a trailing slash', () => {
		expect(resolve('/installation')).toEqual({ page: 'installation', canonicalPath: '/installation' });
		expect(resolve('/installation/')).toEqual({ page: 'installation', canonicalPath: '/installation' });
	});

	it('resolves a category page', () => {
		expect(resolve('/three-js')).toEqual({ page: 'browse', browseCategory: 'Three.js', canonicalPath: '/three-js' });
		expect(resolve('/sections')).toEqual({ page: 'browse', browseCategory: 'Sections', canonicalPath: '/sections' });
	});

	it('resolves a tag page', () => {
		expect(resolve('/browse/tag/webgl')).toEqual({
			page: 'browse',
			browseTag: 'webgl',
			canonicalPath: '/browse/tag/webgl'
		});
	});

	it('resolves a detail page and a variant page', () => {
		const detail = resolve('/landing-pages/kage-landing-page');
		expect(detail).toMatchObject({
			page: 'shader',
			variantId: undefined,
			canonicalPath: '/landing-pages/kage-landing-page'
		});
		expect(shaderId(detail)).toBe('kage-landing-page');
		expect(detail).not.toHaveProperty('legacy');

		const variant = resolve('/backgrounds/portal-field/bell-field');
		expect(variant).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field'
		});
		expect(shaderId(variant)).toBe('portal-field');
		expect(variant).not.toHaveProperty('legacy');
	});
});

describe('resolveAppRoute: not found', () => {
	it.each([
		'/mcp',
		'/pricing',
		'/purchase/success',
		'/claim/designcode',
		'/sponsorship',
		'/privacy',
		'/terms',
		'/affiliates',
		'/oauth/consent'
	])('gives not-found for the removed path %s', (path) => {
		expect(resolve(path)).toEqual({ page: 'not-found', canonicalPath: path });
	});

	it.each([
		'/motion-design',
		'/browse/tag/no-such-tag',
		'/backgrounds/kage-landing-page',
		'/landing-pages/kage-landing-page/no-such-variant',
		'/landing-pages/no-such-entry',
		'/a/b/c/d',
		'/text-animation/neon-sign'
	])('gives not-found for %s', (path) => {
		expect(resolve(path)).toEqual({ page: 'not-found', canonicalPath: path });
	});
});

describe('resolveAppRoute: legacy paths', () => {
	it('redirects a hidden entry to its variant of the parent', () => {
		const route = resolve('/backgrounds/bell-field');
		expect(route).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
		expect(shaderId(route)).toBe('portal-field');
	});

	it('redirects the old variant order', () => {
		expect(resolve('/backgrounds/bell-field/portal-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
	});

	it('redirects a renamed id, as a slug and as a variant', () => {
		const expected = {
			page: 'shader',
			variantId: 'thinking-button',
			canonicalPath: '/buttons/star-portal/thinking-button',
			legacy: true
		};
		expect(resolve('/buttons/uploading-button')).toMatchObject(expected);
		expect(resolve('/buttons/star-portal/uploading-button')).toMatchObject(expected);
	});

	it('redirects an id that ends in -hero to its slug', () => {
		const route = resolve('/hero/sylva-hero');
		expect(route).toMatchObject({ page: 'shader', canonicalPath: '/hero/sylva', legacy: true });
		expect(shaderId(route)).toBe('sylva-hero');
		expect(resolve('/hero/sylva')).not.toHaveProperty('legacy');
	});
});

describe('resolveAppRoute: legacy query URLs', () => {
	it('redirects ?page= on / and /browse', () => {
		expect(resolve('/?page=installation')).toEqual({
			page: 'installation',
			canonicalPath: '/installation',
			legacy: true
		});
		expect(resolve('/browse?page=browse')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
	});

	it('sends ?page= of a removed page to browse', () => {
		for (const page of ['mcp', 'pricing', 'sponsorship']) {
			expect(resolve(`/?page=${page}`)).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
		}
	});

	it('redirects ?shader= and ?variant=', () => {
		expect(resolve('/?shader=kage-landing-page')).toMatchObject({
			page: 'shader',
			canonicalPath: '/landing-pages/kage-landing-page',
			legacy: true
		});
		expect(resolve('/browse?shader=portal-field&variant=bell-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
		expect(resolve('/?shader=bell-field')).toMatchObject({
			page: 'shader',
			variantId: 'bell-field',
			canonicalPath: '/backgrounds/portal-field/bell-field',
			legacy: true
		});
	});

	it('falls back to browse for an unknown ?shader=', () => {
		expect(resolve('/?shader=no-such-entry')).toEqual({ page: 'browse', canonicalPath: '/browse', legacy: true });
	});

	it('ignores the query on other pages', () => {
		expect(resolve('/installation?page=browse')).toEqual({ page: 'installation', canonicalPath: '/installation' });
	});
});
```

Create `src/site/routeEntries.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes, type PrerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';

const routes = prerenderRoutes();
const resolve = (pathname: string) => resolveAppRoute({ pathname }, READY_SHADERS);

describe('prerenderRoutes', () => {
	it('gives the measured count of each page kind', () => {
		const counts = Object.fromEntries(Object.entries(routes).map(([kind, paths]) => [kind, paths.length]));
		expect(counts).toEqual({
			browse: 2,
			installation: 1,
			category: 9,
			detail: 43,
			variant: 163,
			tag: 475,
			legacy: 119
		});
		expect(Object.values(routes).flat()).toHaveLength(812);
	});

	it('gives no path twice', () => {
		const all = Object.values(routes).flat();
		expect(new Set(all).size).toBe(all.length);
	});

	it('gives the static pages', () => {
		expect(routes.browse).toEqual(['/', '/browse']);
		expect(routes.installation).toEqual(['/installation']);
	});

	it('gives the nine category pages', () => {
		expect(routes.category.toSorted()).toEqual([
			'/backgrounds',
			'/buttons',
			'/css',
			'/hero',
			'/landing-pages',
			'/sections',
			'/text-animation',
			'/three-js',
			'/ui-elements'
		]);
	});

	const expectedPage: Record<keyof PrerenderRoutes, string> = {
		browse: 'browse',
		installation: 'installation',
		category: 'browse',
		detail: 'shader',
		variant: 'shader',
		tag: 'browse',
		legacy: 'shader'
	};

	it.each(Object.keys(expectedPage) as (keyof PrerenderRoutes)[])('resolves every %s path to its page kind', (kind) => {
		for (const path of routes[kind]) expect(resolve(path).page, path).toBe(expectedPage[kind]);
	});

	it('keeps canonical paths canonical and marks every legacy path as legacy', () => {
		for (const path of [...routes.category, ...routes.detail, ...routes.variant, ...routes.tag]) {
			const route = resolve(path);
			expect(route.canonicalPath, path).toBe(path);
			expect('legacy' in route && route.legacy, path).toBeFalsy();
		}
		for (const path of routes.legacy) {
			const route = resolve(path);
			expect(route.page === 'shader' && route.legacy, path).toBe(true);
			expect(route.canonicalPath, path).not.toBe(path);
		}
	});

	it('gives a tag page only for a tag that a visible entry has', () => {
		for (const path of routes.tag) {
			const route = resolve(path);
			const tag = route.page === 'browse' ? route.browseTag : undefined;
			expect(tag, path).toBeDefined();
			expect(
				VISIBLE_READY_SHADERS.some((shader) => shader.tags.includes(tag!)),
				path
			).toBe(true);
		}
	});

	it('leaves out the legacy candidates that resolve to no page', () => {
		for (const path of [
			'/sections/editorial-intro',
			'/sections/newsletter-footer',
			'/text-animation/neon-sign',
			'/text-animation/neon-sign/article-headings'
		]) {
			expect(routes.legacy).not.toContain(path);
			expect(resolve(path).page).toBe('not-found');
		}
	});
});
```


Create `src/site/browseTaxonomy.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
	BROWSE_CATEGORIES,
	browseCategoryContent,
	browseRouteContent,
	browseRouteFaqs,
	browseTagContent,
	browseTagLabel,
	INDEXABLE_BROWSE_TAGS,
	isIndexableBrowseTag
} from './browseTaxonomy.js';

describe('browseTaxonomy', () => {
	it('lists the categories that have their own content', () => {
		expect(BROWSE_CATEGORIES).toEqual([
			'Landing Pages',
			'Hero',
			'Three.js',
			'Backgrounds',
			'Buttons',
			'Text Animation',
			'UI Elements',
			'CSS',
			'Motion Design'
		]);
	});

	it('falls back to the default content for a category without its own', () => {
		expect(browseCategoryContent('Sections')).toBe(browseRouteContent({}));
		expect(browseCategoryContent('Hero').heading).toBe('Three.js hero sections and templates');
	});

	it('labels tags with the known tokens', () => {
		expect(browseTagLabel('webgl')).toBe('WebGL');
		expect(browseTagLabel('flow field')).toBe('Flow Field');
		expect(browseTagLabel(' 3d  ui ')).toBe('3D UI');
	});

	it('marks the 27 indexable tags, case and space blind', () => {
		expect(INDEXABLE_BROWSE_TAGS).toHaveLength(27);
		expect(isIndexableBrowseTag('WebGL ')).toBe(true);
		expect(isIndexableBrowseTag('mcp')).toBe(false);
		expect(isIndexableBrowseTag(undefined)).toBe(false);
	});

	it('builds tag content with the result count', () => {
		expect(browseTagContent('glsl', 12).description).toContain('Explore 12 ThreeUI components');
		expect(browseTagContent('glsl').description).toContain('Explore ThreeUI components');
		expect(browseRouteContent({ browseTag: 'glsl', browseCategory: 'Hero' }, 3).title).toBe(
			'GLSL Components & Templates'
		);
	});

	it('gives FAQs only on a category page', () => {
		expect(browseRouteFaqs({ browseCategory: 'Hero' })).toHaveLength(4);
		expect(browseRouteFaqs({ browseCategory: 'Hero', browseTag: 'glsl' })).toEqual([]);
		expect(browseRouteFaqs({ browseCategory: 'Buttons' })).toEqual([]);
		expect(browseRouteFaqs({})).toEqual([]);
	});

	it('describes the Svelte package in the FAQ text, not React or Pro access', () => {
		const text = JSON.stringify(BROWSE_CATEGORIES.flatMap((category) => browseRouteFaqs({ browseCategory: category })));
		expect(text).not.toMatch(/React|Next\.js|Pro access|marked Pro/);
		expect(text).toContain('@voiji/threeui-svelte');
	});
});
```

- [ ] **Step 2: Run the tests and see them fail**

Run:

```bash
npx vitest run src/site/routes.test.ts src/site/routeEntries.test.ts src/site/browseTaxonomy.test.ts
```

Expected: 3 failed files and no tests. Each file prints `Failed to resolve import`, for `./routes.js`, `./routeEntries.js` and `./browseTaxonomy.js`. The last lines read:

```
 Test Files  3 failed (3)
      Tests  no tests
```

- [ ] **Step 3: Move the two modules**

Run:

```bash
git mv legacy/src/routes.js src/site/routes.ts
git mv legacy/src/browseTaxonomy.js src/site/browseTaxonomy.ts
git diff --cached -M --stat
```

Expected:

```
 legacy/src/browseTaxonomy.js => src/site/browseTaxonomy.ts | 0
 legacy/src/routes.js => src/site/routes.ts                 | 0
 2 files changed, 0 insertions(+), 0 deletions(-)
```

Task 1 created `src/site/`, so `git mv` needs no `mkdir`.

- [ ] **Step 4: Change the two moved files with anchored replacements**

The script in this step makes every change to the two files. Each replacement names the exact old text and the new text. It asserts how often the old text occurs. If the count differs, the script stops with an error. Do not edit the files by hand. Do not run Prettier on them. Never use `git checkout` on a file to undo an edit. If the script stops, read the error, fix the script, and run it again on the file as it is.

The changes in `src/site/routes.ts`. The numbers start again at 1 in each file:

1. React line 1. The functions take catalog entries, so the file imports their types. The new type `AppRoute` lists the four results of `resolveAppRoute`. Plan 4b and `seo.ts` (Task 4) read it.

Before:

```ts
import { catalogSlug } from "./catalogPresentation.js";
```

After:

```ts
import { catalogSlug } from "./catalogPresentation.js";
import type { ReadyShader, ReadyShaderCategory } from "./catalog/data.js";

export type AppRoute =
  | { page: "browse"; canonicalPath: string; browseCategory?: ReadyShaderCategory; browseTag?: string; legacy?: boolean }
  | { page: "installation"; canonicalPath: string; legacy?: boolean }
  | { page: "shader"; shader: ReadyShader; variantId: string | undefined; canonicalPath: string; legacy?: boolean }
  | { page: "not-found"; canonicalPath: string };
```

2. React lines 5 to 19. Measurement M4. These paths serve the removed pages: claim, MCP, pricing, purchase, sponsorship, privacy, terms, OAuth consent and affiliates (spec "Removed"). `browse` and `installation` stay.

Before:

```ts
  browse: "/browse",
  designcodeClaim: "/claim/designcode",
  installation: "/installation",
  mcp: "/mcp",
  pricing: "/pricing",
  purchaseSuccess: "/purchase/success",
  sponsorship: "/sponsorship",
};

export const LEGAL_ROUTE_PATHS = {
  privacy: "/privacy",
  terms: "/terms",
};

export const OAUTH_CONSENT_PATH = "/oauth/consent";
export const AFFILIATES_ROUTE_PATH = "/affiliates";
```

After:

```ts
  browse: "/browse",
  installation: "/installation",
};
```

3. React line 22. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function categoryRouteSegment(category) {
```

After:

```ts
export function categoryRouteSegment(category: string): string {
```

4. React line 30. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function tagRouteSegment(tag) {
```

After:

```ts
export function tagRouteSegment(tag: string): string {
```

5. React line 38. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseCategoryRoutePath(category) {
```

After:

```ts
export function browseCategoryRoutePath(category: string): string {
```

6. React line 42. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseTagRoutePath(tag) {
```

After:

```ts
export function browseTagRoutePath(tag: string): string {
```

7. React line 46. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. `variantId` was optional in React too.

Before:

```ts
export function shaderRoutePath(shader, variantId) {
```

After:

```ts
export function shaderRoutePath(shader: ReadyShader, variantId?: string): string {
```

8. React line 54. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function decodePathSegment(segment) {
```

After:

```ts
function decodePathSegment(segment: string): string {
```

9. React line 62. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function normalizedPathname(pathname) {
```

After:

```ts
function normalizedPathname(pathname: string): string {
```

10. React line 69. TypeScript rejects an index by any string into an object literal type. The `Record` type allows it, and the values stay the same.

Before:

```ts
export const RENAMED_SHADER_IDS = {
```

After:

```ts
export const RENAMED_SHADER_IDS: Readonly<Record<string, string>> = {
```

11. React line 75. The same reason as replacement 10.

Before:

```ts
export const RENAMED_SHADER_VARIANTS = {
```

After:

```ts
export const RENAMED_SHADER_VARIANTS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
```

12. React line 83. The same reason as replacement 10.

Before:

```ts
export const LEGACY_SHADER_CATEGORY_SEGMENTS = {
```

After:

```ts
export const LEGACY_SHADER_CATEGORY_SEGMENTS: Readonly<Record<string, string>> = {
```

13. React line 102. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function findShader(catalog, id) {
```

After:

```ts
function findShader(catalog: readonly ReadyShader[], id: string): ReadyShader | undefined {
```

14. React lines 108 to 112. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. The return type names the shader member of `AppRoute`.

Before:

```ts
function resolveShaderSelection(catalog, requestedShader, requestedVariantId) {
```

After:

```ts
function resolveShaderSelection(
  catalog: readonly ReadyShader[],
  requestedShader: ReadyShader,
  requestedVariantId: string | undefined,
): Extract<AppRoute, { page: "shader" }> | null {
```

15. React lines 114 and 115. TypeScript rejects `undefined` as an index. The empty string is no key in either table, so the result is the same as in React.

Before:

```ts
  const requestedVariant = RENAMED_SHADER_VARIANTS[shader.id]?.[requestedVariantId]
    ?? RENAMED_SHADER_IDS[requestedVariantId]
```

After:

```ts
  const requestedVariant = RENAMED_SHADER_VARIANTS[shader.id]?.[requestedVariantId ?? ""]
    ?? RENAMED_SHADER_IDS[requestedVariantId ?? ""]
```

16. React lines 130 to 132. M4: `LEGAL_ROUTE_PATHS` is gone. The parameter type allows only the two static pages, so the index always finds a path.

Before:

```ts
function staticRoute(page) {
  return { page, canonicalPath: STATIC_ROUTE_PATHS[page] ?? LEGAL_ROUTE_PATHS[page] };
}
```

After:

```ts
function staticRoute(page: keyof typeof STATIC_ROUTE_PATHS): Extract<AppRoute, { page: "browse" | "installation" }> {
  return { page, canonicalPath: STATIC_ROUTE_PATHS[page] };
}
```

17. React lines 134 to 136. M4. If `mcp`, `pricing` or `sponsorship` stayed, `?page=mcp` gave the page `mcp` with no canonical path. Without them, `?page=mcp` falls through to the browse page, with `legacy: true`. The return type leaves out `not-found`, because this function returns `null` instead.

Before:

```ts
function resolveLegacyRoute(searchParams, catalog) {
  const page = searchParams.get("page");
  if (page === "browse" || page === "installation" || page === "mcp" || page === "pricing" || page === "sponsorship") {
```

After:

```ts
function resolveLegacyRoute(searchParams: URLSearchParams, catalog: readonly ReadyShader[]): Extract<AppRoute, { page: "browse" | "installation" | "shader" }> | null {
  const page = searchParams.get("page");
  if (page === "browse" || page === "installation") {
```

18. React line 147. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. React passed `window.location`. The shell passes a SvelteKit `URL`, and both have `pathname` and `search`.

Before:

```ts
export function resolveAppRoute(locationLike, catalog) {
```

After:

```ts
export function resolveAppRoute(locationLike: { pathname?: string; search?: string }, catalog: readonly ReadyShader[]): AppRoute {
```

19. React lines 161 to 171. M4. The nine removed paths fall through to the generic code. Each one gives `{ page: "not-found", canonicalPath: <path> }`. The tests check all nine.

Before:

```ts
  if (pathname === STATIC_ROUTE_PATHS.mcp) return staticRoute("mcp");
  if (pathname === STATIC_ROUTE_PATHS.pricing) return staticRoute("pricing");
  if (pathname === STATIC_ROUTE_PATHS.purchaseSuccess) return staticRoute("purchaseSuccess");
  if (pathname === STATIC_ROUTE_PATHS.designcodeClaim) {
    return { page: "designcode-claim", canonicalPath: STATIC_ROUTE_PATHS.designcodeClaim };
  }
  if (pathname === STATIC_ROUTE_PATHS.sponsorship) return staticRoute("sponsorship");
  if (pathname === LEGAL_ROUTE_PATHS.privacy) return staticRoute("privacy");
  if (pathname === LEGAL_ROUTE_PATHS.terms) return staticRoute("terms");
  if (pathname === AFFILIATES_ROUTE_PATH) return { page: "affiliates", canonicalPath: AFFILIATES_ROUTE_PATH };
  if (pathname === OAUTH_CONSENT_PATH) return { page: "oauth-consent", canonicalPath: OAUTH_CONSENT_PATH };
```

After:

Nothing. The script deletes the text.

20. React lines 233 to 242. M4. `navigationUrl` reads `window.location` by default. SvelteKit `goto` replaces it, and nothing imports it.

Before:

```ts

export function navigationUrl(path, locationLike = window.location) {
  const url = new URL(locationLike.href);
  url.pathname = path;
  url.searchParams.delete("page");
  url.searchParams.delete("shader");
  url.searchParams.delete("variant");
  url.hash = "";
  return url;
}
```

After:

Nothing. The script deletes the text.

The changes in `src/site/browseTaxonomy.ts`. The numbers start again at 1 in each file:

1. React line 1. Three new types name the shapes that the functions take and return. Task 4 imports `BrowseFaq`.

Before:

```ts
const DEFAULT_BROWSE_CONTENT = Object.freeze({
```

After:

```ts
export type BrowseContent = { title: string; heading: string; description: string };
export type BrowseFaq = { question: string; answer: string };
export type BrowseRouteFilter = { browseCategory?: string; browseTag?: string };

const DEFAULT_BROWSE_CONTENT: BrowseContent = Object.freeze({
```

2. React line 7. TypeScript rejects an index by any string into a frozen object literal. The `Record` type allows it.

Before:

```ts
const CATEGORY_CONTENT = Object.freeze({
```

After:

```ts
const CATEGORY_CONTENT: Readonly<Record<string, BrowseContent>> = Object.freeze({
```

3. React line 55. The same reason as replacement 2.

Before:

```ts
const CATEGORY_FAQS = Object.freeze({
```

After:

```ts
const CATEGORY_FAQS: Readonly<Record<string, readonly BrowseFaq[]>> = Object.freeze({
```

4. React lines 98 and 99. M4. The FAQ asked whether the components need React. The answer now names the Svelte package.

Before:

```ts
      question: "Do ThreeUI components require React?",
      answer: "Each item identifies its runtime and implementation source. Many can be adapted for React, Next.js, or vanilla JavaScript rather than locking the visual idea to one stack.",
```

After:

```ts
      question: "Do ThreeUI components require Svelte?",
      answer: "The components ship as the Svelte 5 package @voiji/threeui-svelte. Each item identifies its runtime and implementation source, so the visual idea can also be adapted to another stack.",
```

5. React line 107. M4. The answer named Pro access and items marked Pro, which the port removes (spec "Removed"). The new answer says that the collection is free, with the package license. The owner approves this text.

Before:

```ts
      answer: "Community components can be explored without Pro access. Premium items are marked Pro in the gallery so the access level is clear before you open one.",
```

After:

```ts
      answer: "Every component in this collection is free. The @voiji/threeui-svelte package is open source under the MIT license.",
```

6. React lines 142 and 143. M4. The FAQ asked about React and Next.js. It now asks about SvelteKit.

Before:

```ts
      question: "Can I use these UI components in React or Next.js?",
      answer: "Check each item’s runtime and source. The interaction and visual treatment can usually be integrated into a React or Next.js interface with project-specific adaptation.",
```

After:

```ts
      question: "Can I use these UI components in SvelteKit?",
      answer: "Yes. Install @voiji/threeui-svelte and import a component into any Svelte 5 or SvelteKit page. Check each item’s runtime and source before you adapt it to another framework.",
```

7. React line 184. The same reason as replacement 2.

Before:

```ts
const TOKEN_LABELS = Object.freeze({
```

After:

```ts
const TOKEN_LABELS: Readonly<Record<string, string>> = Object.freeze({
```

8. React line 210. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseCategoryContent(category) {
```

After:

```ts
export function browseCategoryContent(category: string): BrowseContent {
```

9. React line 214. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. An `AppRoute` value fits `BrowseRouteFilter`.

Before:

```ts
export function browseRouteFaqs(route) {
```

After:

```ts
export function browseRouteFaqs(route: BrowseRouteFilter): readonly BrowseFaq[] {
```

10. React line 219. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseTagLabel(tag) {
```

After:

```ts
export function browseTagLabel(tag: string): string {
```

11. React line 227. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. The function checks `typeof` itself, so the parameter is `unknown`.

Before:

```ts
export function isIndexableBrowseTag(tag) {
```

After:

```ts
export function isIndexableBrowseTag(tag: unknown): boolean {
```

12. React line 231. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseTagContent(tag, resultCount = 0) {
```

After:

```ts
export function browseTagContent(tag: string, resultCount = 0): BrowseContent {
```

13. React line 241. The `.ts` rename makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function browseRouteContent(route, resultCount = 0) {
```

After:

```ts
export function browseRouteContent(route: BrowseRouteFilter, resultCount = 0): BrowseContent {
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

// Each edit names the exact old text, the new text, and how often the old text occurs.
function apply(file, edits) {
	let text = readFileSync(file, 'utf8');
	for (const [before, after, count] of edits) {
		const found = text.split(before).length - 1;
		if (found !== count) throw new Error(`${file}: expected ${count} of ${JSON.stringify(before)}, found ${found}`);
		text = text.split(before).join(after);
	}
	writeFileSync(file, text);
}

apply('src/site/routes.ts', [
	[
		'import { catalogSlug } from "./catalogPresentation.js";\n',
		'import { catalogSlug } from "./catalogPresentation.js";\nimport type { ReadyShader, ReadyShaderCategory } from "./catalog/data.js";\n\nexport type AppRoute =\n  | { page: "browse"; canonicalPath: string; browseCategory?: ReadyShaderCategory; browseTag?: string; legacy?: boolean }\n  | { page: "installation"; canonicalPath: string; legacy?: boolean }\n  | { page: "shader"; shader: ReadyShader; variantId: string | undefined; canonicalPath: string; legacy?: boolean }\n  | { page: "not-found"; canonicalPath: string };\n',
		1
	],
	[
		'  browse: "/browse",\n  designcodeClaim: "/claim/designcode",\n  installation: "/installation",\n  mcp: "/mcp",\n  pricing: "/pricing",\n  purchaseSuccess: "/purchase/success",\n  sponsorship: "/sponsorship",\n};\n\nexport const LEGAL_ROUTE_PATHS = {\n  privacy: "/privacy",\n  terms: "/terms",\n};\n\nexport const OAUTH_CONSENT_PATH = "/oauth/consent";\nexport const AFFILIATES_ROUTE_PATH = "/affiliates";\n',
		'  browse: "/browse",\n  installation: "/installation",\n};\n\n',
		1
	],
	['export function categoryRouteSegment(category) {\n', 'export function categoryRouteSegment(category: string): string {\n', 1],
	['export function tagRouteSegment(tag) {\n', 'export function tagRouteSegment(tag: string): string {\n', 1],
	['export function browseCategoryRoutePath(category) {\n', 'export function browseCategoryRoutePath(category: string): string {\n', 1],
	['export function browseTagRoutePath(tag) {\n', 'export function browseTagRoutePath(tag: string): string {\n', 1],
	['export function shaderRoutePath(shader, variantId) {\n', 'export function shaderRoutePath(shader: ReadyShader, variantId?: string): string {\n', 1],
	['function decodePathSegment(segment) {\n', 'function decodePathSegment(segment: string): string {\n', 1],
	['function normalizedPathname(pathname) {\n', 'function normalizedPathname(pathname: string): string {\n', 1],
	['export const RENAMED_SHADER_IDS = {\n', 'export const RENAMED_SHADER_IDS: Readonly<Record<string, string>> = {\n', 1],
	['export const RENAMED_SHADER_VARIANTS = {\n', 'export const RENAMED_SHADER_VARIANTS: Readonly<Record<string, Readonly<Record<string, string>>>> = {\n', 1],
	['export const LEGACY_SHADER_CATEGORY_SEGMENTS = {\n', 'export const LEGACY_SHADER_CATEGORY_SEGMENTS: Readonly<Record<string, string>> = {\n', 1],
	['function findShader(catalog, id) {\n', 'function findShader(catalog: readonly ReadyShader[], id: string): ReadyShader | undefined {\n', 1],
	[
		'function resolveShaderSelection(catalog, requestedShader, requestedVariantId) {\n',
		'function resolveShaderSelection(\n  catalog: readonly ReadyShader[],\n  requestedShader: ReadyShader,\n  requestedVariantId: string | undefined,\n): Extract<AppRoute, { page: "shader" }> | null {\n',
		1
	],
	[
		'  const requestedVariant = RENAMED_SHADER_VARIANTS[shader.id]?.[requestedVariantId]\n    ?? RENAMED_SHADER_IDS[requestedVariantId]\n',
		'  const requestedVariant = RENAMED_SHADER_VARIANTS[shader.id]?.[requestedVariantId ?? ""]\n    ?? RENAMED_SHADER_IDS[requestedVariantId ?? ""]\n',
		1
	],
	[
		'function staticRoute(page) {\n  return { page, canonicalPath: STATIC_ROUTE_PATHS[page] ?? LEGAL_ROUTE_PATHS[page] };\n}\n',
		'function staticRoute(page: keyof typeof STATIC_ROUTE_PATHS): Extract<AppRoute, { page: "browse" | "installation" }> {\n  return { page, canonicalPath: STATIC_ROUTE_PATHS[page] };\n}\n',
		1
	],
	[
		'function resolveLegacyRoute(searchParams, catalog) {\n  const page = searchParams.get("page");\n  if (page === "browse" || page === "installation" || page === "mcp" || page === "pricing" || page === "sponsorship") {\n',
		'function resolveLegacyRoute(searchParams: URLSearchParams, catalog: readonly ReadyShader[]): Extract<AppRoute, { page: "browse" | "installation" | "shader" }> | null {\n  const page = searchParams.get("page");\n  if (page === "browse" || page === "installation") {\n',
		1
	],
	[
		'export function resolveAppRoute(locationLike, catalog) {\n',
		'export function resolveAppRoute(locationLike: { pathname?: string; search?: string }, catalog: readonly ReadyShader[]): AppRoute {\n',
		1
	],
	[
		'  if (pathname === STATIC_ROUTE_PATHS.mcp) return staticRoute("mcp");\n  if (pathname === STATIC_ROUTE_PATHS.pricing) return staticRoute("pricing");\n  if (pathname === STATIC_ROUTE_PATHS.purchaseSuccess) return staticRoute("purchaseSuccess");\n  if (pathname === STATIC_ROUTE_PATHS.designcodeClaim) {\n    return { page: "designcode-claim", canonicalPath: STATIC_ROUTE_PATHS.designcodeClaim };\n  }\n  if (pathname === STATIC_ROUTE_PATHS.sponsorship) return staticRoute("sponsorship");\n  if (pathname === LEGAL_ROUTE_PATHS.privacy) return staticRoute("privacy");\n  if (pathname === LEGAL_ROUTE_PATHS.terms) return staticRoute("terms");\n  if (pathname === AFFILIATES_ROUTE_PATH) return { page: "affiliates", canonicalPath: AFFILIATES_ROUTE_PATH };\n  if (pathname === OAUTH_CONSENT_PATH) return { page: "oauth-consent", canonicalPath: OAUTH_CONSENT_PATH };\n',
		'',
		1
	],
	[
		'\nexport function navigationUrl(path, locationLike = window.location) {\n  const url = new URL(locationLike.href);\n  url.pathname = path;\n  url.searchParams.delete("page");\n  url.searchParams.delete("shader");\n  url.searchParams.delete("variant");\n  url.hash = "";\n  return url;\n}\n',
		'',
		1
	]
]);

apply('src/site/browseTaxonomy.ts', [
	[
		'const DEFAULT_BROWSE_CONTENT = Object.freeze({\n',
		'export type BrowseContent = { title: string; heading: string; description: string };\nexport type BrowseFaq = { question: string; answer: string };\nexport type BrowseRouteFilter = { browseCategory?: string; browseTag?: string };\n\nconst DEFAULT_BROWSE_CONTENT: BrowseContent = Object.freeze({\n',
		1
	],
	['const CATEGORY_CONTENT = Object.freeze({\n', 'const CATEGORY_CONTENT: Readonly<Record<string, BrowseContent>> = Object.freeze({\n', 1],
	['const CATEGORY_FAQS = Object.freeze({\n', 'const CATEGORY_FAQS: Readonly<Record<string, readonly BrowseFaq[]>> = Object.freeze({\n', 1],
	[
		'      question: "Do ThreeUI components require React?",\n      answer: "Each item identifies its runtime and implementation source. Many can be adapted for React, Next.js, or vanilla JavaScript rather than locking the visual idea to one stack.",\n',
		'      question: "Do ThreeUI components require Svelte?",\n      answer: "The components ship as the Svelte 5 package @voiji/threeui-svelte. Each item identifies its runtime and implementation source, so the visual idea can also be adapted to another stack.",\n',
		1
	],
	[
		'      answer: "Community components can be explored without Pro access. Premium items are marked Pro in the gallery so the access level is clear before you open one.",\n',
		'      answer: "Every component in this collection is free. The @voiji/threeui-svelte package is open source under the MIT license.",\n',
		1
	],
	[
		'      question: "Can I use these UI components in React or Next.js?",\n      answer: "Check each item’s runtime and source. The interaction and visual treatment can usually be integrated into a React or Next.js interface with project-specific adaptation.",\n',
		'      question: "Can I use these UI components in SvelteKit?",\n      answer: "Yes. Install @voiji/threeui-svelte and import a component into any Svelte 5 or SvelteKit page. Check each item’s runtime and source before you adapt it to another framework.",\n',
		1
	],
	['const TOKEN_LABELS = Object.freeze({\n', 'const TOKEN_LABELS: Readonly<Record<string, string>> = Object.freeze({\n', 1],
	['export function browseCategoryContent(category) {\n', 'export function browseCategoryContent(category: string): BrowseContent {\n', 1],
	['export function browseRouteFaqs(route) {\n', 'export function browseRouteFaqs(route: BrowseRouteFilter): readonly BrowseFaq[] {\n', 1],
	['export function browseTagLabel(tag) {\n', 'export function browseTagLabel(tag: string): string {\n', 1],
	['export function isIndexableBrowseTag(tag) {\n', 'export function isIndexableBrowseTag(tag: unknown): boolean {\n', 1],
	['export function browseTagContent(tag, resultCount = 0) {\n', 'export function browseTagContent(tag: string, resultCount = 0): BrowseContent {\n', 1],
	['export function browseRouteContent(route, resultCount = 0) {\n', 'export function browseRouteContent(route: BrowseRouteFilter, resultCount = 0): BrowseContent {\n', 1]
]);
EOF
```

Expected: no output and exit code 0.

- [ ] **Step 5: Write the prerender route lists**

The lists follow the measurement script `m5.mjs`. A tag page exists only for a tag that a visible entry has (the owner chose this on 2026-12-21). The categories come from all entries, so `/sections` is in the list with 0 visible items, as React shows it. If `resolveAppRoute` gives a component page with `legacy: true`, a legacy candidate stays. This rule leaves out 4 of the 123 candidates: 2 hidden entries whose parent is not in the catalog, and the 2 paths of `neon-sign`, which no variant names.

Create `src/site/routeEntries.ts`:

```ts
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import {
	browseCategoryRoutePath,
	browseTagRoutePath,
	categoryRouteSegment,
	RENAMED_SHADER_IDS,
	resolveAppRoute,
	shaderRoutePath,
	STATIC_ROUTE_PATHS
} from './routes.js';

/** The paths that the prerender step writes, one list per page kind. */
export type PrerenderRoutes = {
	browse: string[];
	installation: string[];
	category: string[];
	detail: string[];
	variant: string[];
	tag: string[];
	legacy: string[];
};

function unique(paths: readonly string[]): string[] {
	return [...new Set(paths)];
}

/**
 * Old detail URLs that still resolve to a component page. Each one becomes a prerendered page
 * that redirects in the browser. A candidate that resolves to no component page is left out.
 */
function legacyPaths(): string[] {
	const byId = new Map(READY_SHADERS.map((shader) => [shader.id, shader]));
	const candidates: string[] = [];
	const hidden = READY_SHADERS.filter((shader) => shader.variantOf);
	// A hidden entry under its own id: /<category>/<hidden id>.
	for (const shader of hidden) candidates.push(`/${categoryRouteSegment(shader.category)}/${shader.id}`);
	// The old variant order: /<category>/<hidden id>/<parent id>.
	for (const shader of hidden) {
		const parent = byId.get(shader.variantOf ?? '');
		if (parent && !parent.variantOf) {
			candidates.push(`/${categoryRouteSegment(parent.category)}/${shader.id}/${parent.id}`);
		}
	}
	// An id from before a rename.
	for (const [oldId, currentId] of Object.entries(RENAMED_SHADER_IDS)) {
		const shader = byId.get(currentId);
		if (shader) candidates.push(`/${categoryRouteSegment(shader.category)}/${oldId}`);
	}
	// A visible id that ends in "-hero". Its canonical slug drops the suffix.
	for (const shader of VISIBLE_READY_SHADERS) {
		if (shader.id.endsWith('-hero')) candidates.push(`/${categoryRouteSegment(shader.category)}/${shader.id}`);
	}
	return unique(candidates).filter((path) => {
		const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
		return route.page === 'shader' && route.legacy === true;
	});
}

export function prerenderRoutes(): PrerenderRoutes {
	return {
		browse: ['/', STATIC_ROUTE_PATHS.browse],
		installation: [STATIC_ROUTE_PATHS.installation],
		category: unique(READY_SHADERS.map((shader) => browseCategoryRoutePath(shader.category))),
		detail: VISIBLE_READY_SHADERS.map((shader) => shaderRoutePath(shader)),
		variant: VISIBLE_READY_SHADERS.flatMap((shader) =>
			(shader.variants ?? []).map((variant) => shaderRoutePath(shader, variant.id))
		),
		// A tag page exists only for a tag that at least one visible entry has.
		tag: unique(VISIBLE_READY_SHADERS.flatMap((shader) => shader.tags.map(browseTagRoutePath))),
		legacy: legacyPaths()
	};
}
```

- [ ] **Step 6: Run the tests and see them pass**

Run:

```bash
npx vitest run src/site/routes.test.ts src/site/routeEntries.test.ts src/site/browseTaxonomy.test.ts
```

Expected:

```
 Test Files  3 passed (3)
      Tests  54 passed (54)
```

The 54 tests are 33 in `routes.test.ts`, 14 in `routeEntries.test.ts` and 7 in `browseTaxonomy.test.ts`.

- [ ] **Step 7: Prove that a removed page in the legacy query fails the test**

This step puts `mcp` back into the legacy query branch, runs the test, and restores the file from a copy. It does not use `git checkout`.

```bash
cp src/site/routes.ts "${TMPDIR:-/tmp}/routes.ts.before"
node --input-type=module -e "
import { readFileSync, writeFileSync } from 'node:fs';
const file = 'src/site/routes.ts';
const before = 'if (page === \"browse\" || page === \"installation\") {';
const text = readFileSync(file, 'utf8');
if (text.split(before).length - 1 !== 1) throw new Error('expected 1 legacy page test');
writeFileSync(file, text.replace(before, 'if (page === \"browse\" || page === \"installation\" || page === \"mcp\") {'));
"
npx vitest run src/site/routes.test.ts 2>&1 | grep -E "×|Tests "
cp "${TMPDIR:-/tmp}/routes.ts.before" src/site/routes.ts
cmp src/site/routes.ts "${TMPDIR:-/tmp}/routes.ts.before" && echo "routes.ts restored"
```

Expected: the output holds the line `× sends ?page= of a removed page to browse`, with a time after it. It also holds `Failed Tests 1` and `Tests  1 failed | 32 passed (33)`. The last line is `routes.ts restored`.

- [ ] **Step 8: Check the types, the whole test set and the format**

Run:

```bash
npm run check 2>&1 | tail -1
npm test 2>&1 | grep -E 'Test Files|Tests '
npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --check src/site/routeEntries.ts src/site/routes.test.ts src/site/routeEntries.test.ts src/site/browseTaxonomy.test.ts
```

Expected for `npm test`: `Test Files  99 passed (99)` and `Tests  1458 passed (1458)`. Expected for Prettier: `All matched files use Prettier code style!`.

Expected for the check: `0 ERRORS 0 WARNINGS`. After Tasks 1 and 2 the check reads 1281 files. This task adds 6: `routes.ts`, `browseTaxonomy.ts`, `routeEntries.ts` and the 3 tests. So the line reads `COMPLETED 1287 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

- [ ] **Step 9: Show that git still sees the renames**

Run:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached -M --stat
git diff --cached -M --summary | grep rename
```

Expected:

```
 src/site/browseTaxonomy.test.ts                    |  66 +++++++
 .../site/browseTaxonomy.ts                         |  34 ++--
 src/site/routeEntries.test.ts                      |  98 ++++++++++
 src/site/routeEntries.ts                           |  72 ++++++++
 src/site/routes.test.ts                            | 201 +++++++++++++++++++++
 legacy/src/routes.js => src/site/routes.ts         |  82 +++------
 6 files changed, 486 insertions(+), 67 deletions(-)
 rename legacy/src/browseTaxonomy.js => src/site/browseTaxonomy.ts (85%)
 rename legacy/src/routes.js => src/site/routes.ts (73%)
```

Both similarities are above the 50% limit of `git diff -M` and `git log --follow`.

- [ ] **Step 10: Commit**

```bash
git status --short
git commit -m "Move the route logic to src/site and add the prerender route lists

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git log --follow --oneline src/site/routes.ts | wc -l
```

Expected: `git status --short` lists these, and the untracked local folders:
- `R  legacy/src/browseTaxonomy.js -> src/site/browseTaxonomy.ts`
- `R  legacy/src/routes.js -> src/site/routes.ts`
- `A` for the 4 new files of Steps 1 and 5

The `git log` count is `6`: the 5 commits of `legacy/src/routes.js` and this one.


### Task 4: SEO, media URLs, shader metrics and theme

This task moves the last four logic modules to `src/site/`: `seo.js`, `mediaUrls.js`, `shaderMetrics.ts` and `theme.ts`. `seo.ts` keeps `SITE_TITLE`, `SITE_DESCRIPTION` and `buildRouteSeo`, and loses `applyRouteSeo` (decision D6). `mediaUrls.ts` becomes the one media setting of the spec. `shaderMetrics.ts` and `theme.ts` move whole. A new test imports every module of `src/site` in Node, so a module that reads `window` at load time fails.

This task has two commits. The edit removes 150 of the 298 lines of `seo.js`, so the edited file keeps only 42% of the React text. That is under the 50% limit of `git diff -M` and `git log --follow`. In one commit, git records a delete and an add. So Step 2 commits the move first, and the history follows the file through it. In that commit, each moved file that fails the type check gets a first line `// @ts-nocheck`, so `npm run check` passes there. The anchored replacements of Step 5 remove those lines again.

Line numbers in this task: "React line N" is a line of the file in `legacy/src/` at the commit before this task. The `// @ts-nocheck` line of Step 1 comes before React line 1.

**Files:**
- Move with `git mv`:
  - `legacy/src/seo.js` to `src/site/seo.ts`
  - `legacy/src/mediaUrls.js` to `src/site/mediaUrls.ts`
  - `legacy/src/shaderMetrics.ts` to `src/site/shaderMetrics.ts`
  - `legacy/src/theme.ts` to `src/site/theme.ts`, unchanged
- Create: nothing outside the tests
- Modify: nothing else. `vite.config.ts` does not change: its `ssr` project already runs `src/**/*.ssr.test.ts` in the Node environment, without the `browser` condition.
- Delete: nothing. The React importers stay in `legacy/`.
- Test: `src/site/seo.test.ts`, `src/site/mediaUrls.test.ts`, `src/site/shaderMetrics.test.ts`, `src/site/theme.test.ts`, `src/site/siteModules.ssr.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `READY_SHADERS` and `VISIBLE_READY_SHADERS` from `src/site/catalog/publicShaders.ts`, and the types `ReadyShader` and `ShaderVariant` from `src/site/catalog/data.ts`. Every `thumbnail` and `preview` in the data is a path that starts with `/thumbnails/` or `/previews/`.
  - From Task 2: `src/site/catalog/contract.ts` and `contract.generated.ts`. The Node import test loads both.
  - From Task 3: `AppRoute`, `resolveAppRoute`, `shaderRoutePath` and `STATIC_ROUTE_PATHS` from `src/site/routes.ts`. `BrowseFaq`, `browseRouteContent`, `browseRouteFaqs` and `isIndexableBrowseTag` from `src/site/browseTaxonomy.ts`. `prerenderRoutes` from `src/site/routeEntries.ts`.
- Produces:
  - `src/site/seo.ts`: `SITE_TITLE`, `SITE_DESCRIPTION`, `type SeoRoute = AppRoute & { variant?: ShaderVariant }`, `type RouteSeo = { title; description; canonical; image; robots: string; structuredData: Record<string, unknown> | undefined }` and `buildRouteSeo(route: SeoRoute, origin: string, catalog?: readonly ReadyShader[], mediaOptions?: MediaOptions): RouteSeo`. Removed: `applyRouteSeo`.
  - `src/site/mediaUrls.ts`: `DEFAULT_MEDIA_BASE_URL` (`"https://threeui.com"`), `type MediaOptions = { baseUrl?: string; cacheNonce?: string | null }`, `type ResilientPlaybackOptions`, `isPublicMediaPath(value: unknown): boolean`, `resolvePublicMediaUrl(localPath: string, options?: MediaOptions): string`, `localPublicMediaPath(value: string, options?: MediaOptions): string`, `fallbackToLocalMedia(element, localPath): boolean` and `startResilientVideoPlayback(element: HTMLVideoElement | null | undefined, localPath: string, options?: ResilientPlaybackOptions): () => void`. It reads `import.meta.env.VITE_MEDIA_BASE_URL` and `VITE_MEDIA_CACHE_NONCE`.
  - `src/site/shaderMetrics.ts`: `THREEUI_METRICS_STORAGE_KEY` (`"threeui-metrics-v1"`), `type ShaderMetrics`, `readShaderMetrics`, `recordShaderView` and `recordShaderCopy`. Unchanged from React.
  - `src/site/theme.ts`, unchanged from React:
    - The types `ThemeMode` and `ThemePalette`, and `THEME_PALETTES` and `THEME_PALETTE_LABELS`.
    - The storage keys `threeui-theme`, `threeui-palette-light` and `threeui-palette-dark`.
    - `isThemeMode`, `isThemePalette`, `nextThemePalette`, `resolveScheme` and `applyAppearance`.
    - `readStoredTheme` and `readStoredPalette`.

- [ ] **Step 1: Move the four modules**

The script asserts the first line of each file before it adds `// @ts-nocheck`. `theme.ts` gets no line, because it passes the type check as it is.

Run:

```bash
git mv legacy/src/seo.js src/site/seo.ts
git mv legacy/src/mediaUrls.js src/site/mediaUrls.ts
git mv legacy/src/shaderMetrics.ts src/site/shaderMetrics.ts
git mv legacy/src/theme.ts src/site/theme.ts
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

// The first line of each file. The script puts `// @ts-nocheck` above it.
const firstLines = {
	'src/site/seo.ts': 'import { shaderRoutePath, STATIC_ROUTE_PATHS } from "./routes.js";\n',
	'src/site/mediaUrls.ts': 'const PUBLIC_MEDIA_PATH = /^\\/(?:previews|thumbnails)\\//;\n',
	'src/site/shaderMetrics.ts': 'import type { ReadyShader } from "./data/shaders";\n'
};
for (const [file, first] of Object.entries(firstLines)) {
	const text = readFileSync(file, 'utf8');
	if (!text.startsWith(first)) throw new Error(`${file}: unexpected first line`);
	writeFileSync(file, `// @ts-nocheck\n${text}`);
}
EOF
git add src/site/seo.ts src/site/mediaUrls.ts src/site/shaderMetrics.ts
git diff --cached -M --stat
```

Expected: the script prints nothing, and `git diff --cached -M --stat` prints:

```
 legacy/src/mediaUrls.js => src/site/mediaUrls.ts | 1 +
 legacy/src/seo.js => src/site/seo.ts             | 1 +
 {legacy/src => src/site}/shaderMetrics.ts        | 1 +
 {legacy/src => src/site}/theme.ts                | 0
 4 files changed, 3 insertions(+)
```

Run: `git diff --cached -M --summary`

Expected: `rename legacy/src/mediaUrls.js => src/site/mediaUrls.ts (99%)`, the same 99% for `seo.ts` and `shaderMetrics.ts`, and 100% for `theme.ts`.

Run: `npm run check 2>&1 | tail -1`

Expected: `0 ERRORS 0 WARNINGS`. After Task 3 the check reads 1287 files. The 4 moved files make it `COMPLETED 1291 FILES`.

- [ ] **Step 2: Commit the move**

```bash
git status --short
git commit -m "Move seo, mediaUrls, shaderMetrics and theme to src/site

The next commit changes seo.ts too much for git to see a rename, so the
move comes first. The ts-nocheck lines go in the next commit.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git log --follow --oneline src/site/seo.ts | wc -l
```

Expected: `git status --short` lists the four `R` lines of Step 1, and the untracked local folders. The `git log` count is `7`: the 6 commits of `legacy/src/seo.js` and this one.

- [ ] **Step 3: Write the tests**

The seo and media tests set `VITE_MEDIA_BASE_URL` and `VITE_MEDIA_CACHE_NONCE` to empty strings before each test, so a local `.env` file cannot change the results. The seo test builds the metadata of all 812 prerendered pages and checks that none names `/undefined`, React, the upstream repository or Pro access. jsdom has no `matchMedia`, so the theme test stubs it.

Create `src/site/seo.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './catalog/publicShaders.js';
import { prerenderRoutes } from './routeEntries.js';
import { resolveAppRoute } from './routes.js';
import { buildRouteSeo, SITE_DESCRIPTION, SITE_TITLE, type SeoRoute } from './seo.js';

const ORIGIN = 'https://site.example';

// The shell adds the variant object to a shader route, as App.tsx:142 does.
function seoRoute(pathname: string): SeoRoute {
	const route = resolveAppRoute({ pathname }, READY_SHADERS);
	if (route.page !== 'shader') return route;
	return { ...route, variant: route.shader.variants?.find((variant) => variant.id === route.variantId) };
}

function seo(pathname: string, mediaOptions?: { baseUrl?: string }) {
	return buildRouteSeo(seoRoute(pathname), ORIGIN, VISIBLE_READY_SHADERS, mediaOptions);
}

// A local .env file must not change these results.
beforeEach(() => {
	vi.stubEnv('VITE_MEDIA_BASE_URL', '');
	vi.stubEnv('VITE_MEDIA_CACHE_NONCE', '');
});
afterEach(() => {
	vi.unstubAllEnvs();
});

describe('buildRouteSeo', () => {
	it('keeps the site title and description', () => {
		expect(SITE_TITLE).toBe('Three.js Components & Interactive Shaders');
		expect(SITE_DESCRIPTION).toContain('Three.js hero components');
	});

	it('builds the browse page with every visible item', () => {
		const result = seo('/browse');
		expect(result.title).toBe('Three.js Components, Templates & Interactive Shaders | ThreeUI');
		expect(result.canonical).toBe(`${ORIGIN}/browse`);
		expect(result.robots).toBe('index, follow, max-image-preview:large');
		expect(result.image).toBe('https://threeui.com/thumbnails/threeui-intro.jpg');
		const data = result.structuredData as {
			hasPart: { name: string; url: string }[];
			mainEntity: { numberOfItems: number };
		};
		expect(data.hasPart).toEqual([{ '@type': 'TechArticle', name: 'Installation', url: `${ORIGIN}/installation` }]);
		expect(data.mainEntity.numberOfItems).toBe(176);
	});

	it('adds the FAQ to a category page that has one', () => {
		const data = seo('/hero').structuredData as { name: string; hasPart: { '@type': string }[] };
		expect(data.name).toBe('Three.js hero sections and templates');
		expect(data.hasPart.map((part) => part['@type'])).toEqual(['TechArticle', 'FAQPage']);
	});

	it('indexes only the listed tags', () => {
		expect(seo('/browse/tag/webgl').robots).toBe('index, follow, max-image-preview:large');
		expect(seo('/browse/tag/japanese').robots).toBe('noindex, follow');
	});

	it('builds a detail page and a variant page', () => {
		const detail = seo('/landing-pages/kage-landing-page');
		expect(detail.title).toBe('Kage Landing Page | ThreeUI');
		expect(detail.canonical).toBe(`${ORIGIN}/landing-pages/kage-landing-page`);
		expect(detail.image).toBe('https://threeui.com/thumbnails/kage-landing-page.jpg');
		expect(detail.structuredData).toMatchObject({
			'@type': 'SoftwareSourceCode',
			codeRepository: 'https://github.com/voiji/threeui-svelte',
			runtimePlatform: 'Full HTML + DOM/CSS + Three.js'
		});

		const variant = seo('/backgrounds/portal-field/bell-field');
		expect(variant.title).toBe('Bell Field WebGL Background — Portal Field | ThreeUI');
		expect(variant.description).toBe(
			'A Chladni-inspired bell field with nodal metal patterns and rising foundry embers.'
		);
		expect(variant.image).toBe('https://threeui.com/thumbnails/bell-field.jpg');
		expect(variant.structuredData).toMatchObject({ isBasedOn: `${ORIGIN}/backgrounds/portal-field` });
	});

	it('points a legacy path at the canonical page', () => {
		expect(seo('/backgrounds/bell-field').canonical).toBe(`${ORIGIN}/backgrounds/portal-field/bell-field`);
	});

	it('describes the Svelte package on the installation page', () => {
		const result = seo('/installation');
		expect(result.title).toBe('Install ThreeUI for Svelte | ThreeUI');
		expect(result.description).toContain('@voiji/threeui-svelte');
		expect(result.structuredData).toMatchObject({ headline: 'Install ThreeUI for Svelte' });
	});

	it('does not index the not-found page or a removed page', () => {
		for (const path of ['/no-such-page', '/mcp', '/pricing', '/privacy']) {
			const result = seo(path);
			expect(result.title).toBe('Page Not Found | ThreeUI');
			expect(result.robots).toBe('noindex, nofollow');
			expect(result.structuredData).toBeUndefined();
		}
	});

	it('resolves media against the base URL option', () => {
		expect(seo('/browse', { baseUrl: 'https://media.example/' }).image).toBe(
			'https://media.example/thumbnails/threeui-intro.jpg'
		);
		expect(seo('/browse', { baseUrl: '' }).image).toBe(`${ORIGIN}/thumbnails/threeui-intro.jpg`);
	});

	it('gives clean metadata for every prerendered page', () => {
		for (const path of Object.values(prerenderRoutes()).flat()) {
			const text = JSON.stringify(seo(path));
			expect(text, path).not.toMatch(/\/undefined|for React|MengTo|designcodeio|Pro access/);
		}
	});
});
```

Create `src/site/mediaUrls.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	DEFAULT_MEDIA_BASE_URL,
	fallbackToLocalMedia,
	isPublicMediaPath,
	localPublicMediaPath,
	resolvePublicMediaUrl,
	startResilientVideoPlayback
} from './mediaUrls.js';

// A local .env file must not change these results.
beforeEach(() => {
	vi.stubEnv('VITE_MEDIA_BASE_URL', '');
	vi.stubEnv('VITE_MEDIA_CACHE_NONCE', '');
});
afterEach(() => {
	vi.unstubAllEnvs();
});

describe('media paths', () => {
	it('knows the two public media folders', () => {
		expect(isPublicMediaPath('/thumbnails/a.jpg')).toBe(true);
		expect(isPublicMediaPath('/previews/a.webm')).toBe(true);
		expect(isPublicMediaPath('/fonts/a.woff2')).toBe(false);
		expect(isPublicMediaPath('https://threeui.com/thumbnails/a.jpg')).toBe(false);
		expect(isPublicMediaPath(undefined)).toBe(false);
	});

	it('resolves a path against the upstream host by default', () => {
		expect(DEFAULT_MEDIA_BASE_URL).toBe('https://threeui.com');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('https://threeui.com/thumbnails/a.jpg');
	});

	it('reads the one setting VITE_MEDIA_BASE_URL', () => {
		vi.stubEnv('VITE_MEDIA_BASE_URL', 'https://env.example/');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('https://env.example/thumbnails/a.jpg');
		expect(localPublicMediaPath('https://env.example/previews/a.webm')).toBe('/previews/a.webm');
		vi.stubEnv('VITE_MEDIA_CACHE_NONCE', 'n1');
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg')).toBe('https://env.example/thumbnails/a.jpg?cacheNonce=n1');
	});

	it('resolves a path against the base URL option and adds the cache nonce', () => {
		expect(resolvePublicMediaUrl('/previews/a.webm', { baseUrl: 'https://cdn.example/media/' })).toBe(
			'https://cdn.example/media/previews/a.webm'
		);
		expect(resolvePublicMediaUrl('/previews/a.webm', { baseUrl: 'https://cdn.example', cacheNonce: '7' })).toBe(
			'https://cdn.example/previews/a.webm?cacheNonce=7'
		);
	});

	it('keeps the local path for an empty base URL and leaves other values alone', () => {
		expect(resolvePublicMediaUrl('/thumbnails/a.jpg', { baseUrl: '' })).toBe('/thumbnails/a.jpg');
		expect(resolvePublicMediaUrl('/fonts/a.woff2')).toBe('/fonts/a.woff2');
	});

	it('turns a remote media URL back into its local path', () => {
		expect(localPublicMediaPath('https://threeui.com/thumbnails/a.jpg')).toBe('/thumbnails/a.jpg');
		expect(
			localPublicMediaPath('https://cdn.example/media/previews/a.webm', { baseUrl: 'https://cdn.example/media' })
		).toBe('/previews/a.webm');
		expect(localPublicMediaPath('/previews/a.webm')).toBe('/previews/a.webm');
		expect(localPublicMediaPath('https://other.example/a.jpg')).toBe('https://other.example/a.jpg');
	});
});

describe('fallbackToLocalMedia', () => {
	it('switches an image to the local path once', () => {
		const image = document.createElement('img');
		image.src = 'https://threeui.com/thumbnails/a.jpg';
		expect(fallbackToLocalMedia(image, '/thumbnails/a.jpg')).toBe(true);
		expect(image.getAttribute('src')).toBe('/thumbnails/a.jpg');
		expect(image.dataset.mediaFallback).toBe('local');
		expect(fallbackToLocalMedia(image, '/thumbnails/a.jpg')).toBe(false);
	});

	it('ignores a missing element and a path outside the media folders', () => {
		expect(fallbackToLocalMedia(null, '/thumbnails/a.jpg')).toBe(false);
		expect(fallbackToLocalMedia(document.createElement('img'), '/fonts/a.woff2')).toBe(false);
	});
});

describe('startResilientVideoPlayback', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	function video() {
		const element = document.createElement('video');
		element.src = 'https://threeui.com/previews/a.webm';
		const play = vi.fn(() => Promise.resolve());
		element.play = play;
		element.load = vi.fn();
		element.pause = vi.fn();
		return { element, play };
	}

	it('plays at once and falls back to the local copy when no metadata arrives', () => {
		vi.useFakeTimers();
		const { element, play } = video();
		const stop = startResilientVideoPlayback(element, '/previews/a.webm');
		expect(play).toHaveBeenCalledTimes(1);
		expect(element.muted).toBe(true);
		vi.advanceTimersByTime(2_500);
		expect(element.getAttribute('src')).toBe('/previews/a.webm');
		expect(element.dataset.mediaFallback).toBe('local');
		stop();
		expect(element.hasAttribute('src')).toBe(false);
	});

	it('does not play while the document is hidden', () => {
		const { element, play } = video();
		const hidden = {
			visibilityState: 'hidden' as DocumentVisibilityState,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		};
		const stop = startResilientVideoPlayback(element, '/previews/a.webm', { document: hidden });
		expect(play).not.toHaveBeenCalled();
		expect(hidden.addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
		stop();
		expect(hidden.removeEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
	});

	it('gives a no-op cleanup for a missing element', () => {
		expect(startResilientVideoPlayback(null, '/previews/a.webm')()).toBeUndefined();
	});
});
```

Create `src/site/shaderMetrics.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readShaderMetrics, recordShaderCopy, recordShaderView, THREEUI_METRICS_STORAGE_KEY } from './shaderMetrics.js';

describe('shaderMetrics', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => vi.restoreAllMocks());

	it('keeps the React storage key', () => {
		expect(THREEUI_METRICS_STORAGE_KEY).toBe('threeui-metrics-v1');
	});

	it('starts at zero and counts views and copies', () => {
		expect(readShaderMetrics('kage-landing-page')).toEqual({ views: 0, copies: 0 });
		expect(recordShaderView('kage-landing-page')).toEqual({ views: 1, copies: 0 });
		expect(recordShaderView('kage-landing-page')).toEqual({ views: 2, copies: 0 });
		expect(recordShaderCopy('kage-landing-page')).toEqual({ views: 2, copies: 1 });
		expect(JSON.parse(localStorage.getItem(THREEUI_METRICS_STORAGE_KEY)!)).toEqual({
			'kage-landing-page': { views: 2, copies: 1 }
		});
	});

	it('cleans stored counts and survives bad JSON', () => {
		localStorage.setItem(THREEUI_METRICS_STORAGE_KEY, JSON.stringify({ a: { views: 2.7, copies: -3 }, b: 'x' }));
		expect(readShaderMetrics('a')).toEqual({ views: 2, copies: 0 });
		expect(readShaderMetrics('b')).toEqual({ views: 0, copies: 0 });
		localStorage.setItem(THREEUI_METRICS_STORAGE_KEY, '{not json');
		expect(readShaderMetrics('a')).toEqual({ views: 0, copies: 0 });
	});

	it('still returns the increment when storage fails', () => {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		expect(recordShaderView('a')).toEqual({ views: 1, copies: 0 });
	});
});
```

Create `src/site/theme.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	applyAppearance,
	DARK_PALETTE_STORAGE_KEY,
	isThemeMode,
	isThemePalette,
	LIGHT_PALETTE_STORAGE_KEY,
	nextThemePalette,
	readStoredPalette,
	readStoredTheme,
	resolveScheme,
	THEME_PALETTES,
	THEME_STORAGE_KEY
} from './theme.js';

function stubPrefersDark(matches: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({ matches, media: query }))
	);
}

describe('theme', () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.documentElement.removeAttribute('data-theme');
		document.documentElement.removeAttribute('data-scheme');
		document.documentElement.removeAttribute('data-palette');
	});

	it('keeps the React storage keys', () => {
		expect([THEME_STORAGE_KEY, LIGHT_PALETTE_STORAGE_KEY, DARK_PALETTE_STORAGE_KEY]).toEqual([
			'threeui-theme',
			'threeui-palette-light',
			'threeui-palette-dark'
		]);
	});

	it('checks modes and palettes', () => {
		expect(isThemeMode('system')).toBe(true);
		expect(isThemeMode('sepia')).toBe(false);
		expect(isThemeMode(null)).toBe(false);
		expect(THEME_PALETTES.every((palette) => isThemePalette(palette))).toBe(true);
		expect(isThemePalette('dark')).toBe(false);
	});

	it('cycles the five palettes', () => {
		expect(THEME_PALETTES.map(nextThemePalette)).toEqual(['sepia', 'azure', 'moss', 'mauve', 'mono']);
	});

	it('resolves the system mode from the media query', () => {
		expect(resolveScheme('light', true)).toBe('light');
		expect(resolveScheme('system', true)).toBe('dark');
		expect(resolveScheme('system', false)).toBe('light');
		stubPrefersDark(true);
		expect(resolveScheme('system')).toBe('dark');
	});

	it('writes the theme, scheme and palette on the root element', () => {
		applyAppearance('light', 'azure', 'moss', true);
		expect(document.documentElement.dataset).toMatchObject({ theme: 'light', scheme: 'light', palette: 'azure' });
		stubPrefersDark(true);
		applyAppearance('system', 'azure', 'moss');
		expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
		expect(document.documentElement.dataset).toMatchObject({ scheme: 'dark', palette: 'moss' });
	});

	it('reads stored values and falls back to dark and mono', () => {
		expect(readStoredTheme()).toBe('dark');
		expect(readStoredPalette(LIGHT_PALETTE_STORAGE_KEY)).toBe('mono');
		localStorage.setItem(THEME_STORAGE_KEY, 'system');
		localStorage.setItem(LIGHT_PALETTE_STORAGE_KEY, 'sepia');
		localStorage.setItem(DARK_PALETTE_STORAGE_KEY, 'rainbow');
		expect(readStoredTheme()).toBe('system');
		expect(readStoredPalette(LIGHT_PALETTE_STORAGE_KEY)).toBe('sepia');
		expect(readStoredPalette(DARK_PALETTE_STORAGE_KEY)).toBe('mono');
	});

	it('falls back when storage throws', () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked');
		});
		expect(readStoredTheme()).toBe('dark');
		expect(readStoredPalette(DARK_PALETTE_STORAGE_KEY)).toBe('mono');
	});
});
```

Create `src/site/siteModules.ssr.test.ts`. Its name ends in `.ssr.test.ts`, so the `ssr` project of `vite.config.ts` runs it in Node, and the `jsdom` project leaves it out. The glob finds every `.ts` file of `src/site` except the tests, so a module that a later plan adds is checked too.

```ts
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
				'./catalog/contract.generated.ts',
				'./catalog/contract.ts',
				'./catalog/data.ts',
				'./catalog/loaders.ts',
				'./catalog/publicShaders.ts',
				'./routes.ts',
				'./routeEntries.ts',
				'./seo.ts',
				'./mediaUrls.ts',
				'./shaderMetrics.ts',
				'./theme.ts'
			])
		);
	});

	it.each(Object.keys(modules))('imports %s without reading a browser global', async (path) => {
		await expect(modules[path]()).resolves.toBeTypeOf('object');
	});
});
```

- [ ] **Step 4: Run the tests and see them fail**

Run:

```bash
npx vitest run src/site/seo.test.ts src/site/mediaUrls.test.ts src/site/shaderMetrics.test.ts src/site/theme.test.ts src/site/siteModules.ssr.test.ts
```

Expected: 2 failed files and 7 failed tests.
- `mediaUrls.test.ts`: `× resolves a path against the upstream host by default` and `× turns a remote media URL back into its local path`. React has no default base URL.
- `seo.test.ts`: `× builds the browse page with every visible item`, `× adds the FAQ to a category page that has one`, `× builds a detail page and a variant page`, `× describes the Svelte package on the installation page` and `× gives clean metadata for every prerendered page`.
- The shader metrics, theme and Node tests pass already. They pin the React behavior that this task keeps.

The last lines read:

```
 Test Files  2 failed | 3 passed (5)
      Tests  7 failed | 42 passed (49)
```

The Node test makes one test for each site module. Task 2 adds `contract.ts` and `contract.generated.ts`, so the Node test has 2 more tests than the dry run, which gave `7 failed | 40 passed (47)` without Task 2.

- [ ] **Step 5: Change the three moved files with anchored replacements**

The script in this step makes every change to the three files. Each replacement names the exact old text and the new text. It asserts how often the old text occurs. If the count differs, the script stops with an error. Do not edit the files by hand. Do not run Prettier on them. Never use `git checkout` on a file to undo an edit. If the script stops, read the error, fix the script, and run it again on the file as it is. `theme.ts` does not change.

The changes in `src/site/seo.ts`. The numbers start again at 1 in each file:

1. The `// @ts-nocheck` line of Step 1 and React lines 1 to 3. The edit removes the `// @ts-nocheck` line, so the file is checked again. It imports the types that the signatures use. `SeoRoute` is the route that the shell passes: `resolveAppRoute` gives `variantId`, and the shell adds the variant object, as `App.tsx:142` does. `RouteSeo` names the result.

Before:

```ts
// @ts-nocheck
import { shaderRoutePath, STATIC_ROUTE_PATHS } from "./routes.js";
import { browseRouteContent, browseRouteFaqs, isIndexableBrowseTag } from "./browseTaxonomy.js";
import { resolvePublicMediaUrl } from "./mediaUrls.js";
```

After:

```ts
import { shaderRoutePath, STATIC_ROUTE_PATHS, type AppRoute } from "./routes.js";
import { browseRouteContent, browseRouteFaqs, isIndexableBrowseTag, type BrowseFaq } from "./browseTaxonomy.js";
import { resolvePublicMediaUrl, type MediaOptions } from "./mediaUrls.js";
import type { ReadyShader, ShaderVariant } from "./catalog/data.js";

/** A resolved route. A shader page also carries the variant object that its variantId names. */
export type SeoRoute = AppRoute & { variant?: ShaderVariant };

export type RouteSeo = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  robots: string;
  structuredData: Record<string, unknown> | undefined;
};
```

2. React line 8. TypeScript rejects an index by any string into an object literal type. The `Record` type allows it.

Before:

```ts
const CATEGORY_DESCRIPTORS = {
```

After:

```ts
const CATEGORY_DESCRIPTORS: Readonly<Record<string, string>> = {
```

3. React line 21. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function compactText(value, maxLength) {
```

After:

```ts
function compactText(value: string, maxLength: number): string {
```

4. React line 30. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function brandedTitle(primary) {
```

After:

```ts
function brandedTitle(primary: string): string {
```

5. React line 35. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function absoluteUrl(origin, path) {
```

After:

```ts
function absoluteUrl(origin: string, path: string): string {
```

6. React line 39. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. The media options type comes from `mediaUrls.ts`.

Before:

```ts
function absoluteMediaUrl(origin, path, mediaOptions) {
```

After:

```ts
function absoluteMediaUrl(origin: string, path: string, mediaOptions: MediaOptions | undefined): string {
```

7. React line 43. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function catalogItems(catalog, origin) {
```

After:

```ts
function catalogItems(catalog: readonly ReadyShader[], origin: string) {
```

8. React line 55. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function faqPage(faqs, name, url) {
```

After:

```ts
function faqPage(faqs: readonly BrowseFaq[], name: string, url: string) {
```

9. React line 71. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. React took the same four arguments.

Before:

```ts
export function buildRouteSeo(route, origin, catalog = [], mediaOptions) {
```

After:

```ts
export function buildRouteSeo(
  route: SeoRoute,
  origin: string,
  catalog: readonly ReadyShader[] = [],
  mediaOptions?: MediaOptions,
): RouteSeo {
```

10. React lines 76 to 81. M4. The pages `capture`, `designcode-claim`, `oauth-consent` and `purchaseSuccess` are removed (spec "Removed"). `not-found` and the tag rule stay.

Before:

```ts
  const indexable = route.page !== "not-found"
    && route.page !== "capture"
    && route.page !== "designcode-claim"
    && route.page !== "oauth-consent"
    && route.page !== "purchaseSuccess"
    && !nonIndexableBrowseTag;
```

After:

```ts
  const indexable = route.page !== "not-found"
    && !nonIndexableBrowseTag;
```

11. React line 86. Without a type, TypeScript reports the variable as an implicit `any` where the function returns it.

Before:

```ts
  let structuredData;
```

After:

```ts
  let structuredData: Record<string, unknown> | undefined;
```

12. React lines 89 and 90. M4. The installation page describes the Svelte package. The Svelte package ships no global stylesheet (spec "Styles"), so the text drops "add the shared styles". The owner approves this text.

Before:

```ts
    title = brandedTitle("Install ThreeUI for React");
    description = "Install @designcodeio/threeui, add the shared styles, check peer requirements, and verify your first interactive Three.js component.";
```

After:

```ts
    title = brandedTitle("Install ThreeUI for Svelte");
    description = "Install @voiji/threeui-svelte, check peer requirements, and verify your first interactive Three.js component.";
```

13. React line 94. M4. The same change as replacement 12.

Before:

```ts
      headline: "Install ThreeUI for React",
```

After:

```ts
      headline: "Install ThreeUI for Svelte",
```

14. React line 97. M4. The same change as replacement 12.

Before:

```ts
      about: { "@type": "SoftwareApplication", name: "ThreeUI for React", applicationCategory: "DeveloperApplication" },
```

After:

```ts
      about: { "@type": "SoftwareApplication", name: "ThreeUI for Svelte", applicationCategory: "DeveloperApplication" },
```

15. React lines 99 to 174. M4. The branches of the nine removed pages go. The shader test drops the removed capture page (spec "Removed": `?capture=preview`). `AppRoute` always has `shader` on a shader page, so `&& route.shader` goes too. That lets TypeScript narrow the last `else` to the browse page.

Before:

```ts
  } else if (route.page === "mcp") {
    title = brandedTitle("ThreeUI MCP for Pro");
    description = "Connect the authenticated ThreeUI MCP to access every template, component, prompt, and source file with a verified Pro membership.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "ThreeUI MCP for Pro",
      description,
      url: absoluteUrl(origin, canonicalPath),
      about: { "@type": "SoftwareApplication", name: "ThreeUI MCP", applicationCategory: "DeveloperApplication" },
    };
  } else if (route.page === "pricing") {
    title = brandedTitle("ThreeUI Pro Pricing");
    description = "Compare ThreeUI Community, yearly Pro, and lifetime access for production-ready Three.js and WebGL components.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "ThreeUI Pro Pricing",
      description,
      url: absoluteUrl(origin, canonicalPath),
    };
  } else if (route.page === "purchaseSuccess") {
    title = brandedTitle("ThreeUI purchase status");
    description = "Verify a recent ThreeUI Pro purchase and activate access for the signed-in account.";
  } else if (route.page === "designcode-claim") {
    title = brandedTitle("Activate DesignCode Product Pass");
    description = "Activate a verified complimentary year of ThreeUI Pro from DesignCode Product Pass.";
  } else if (route.page === "sponsorship") {
    title = brandedTitle("Sponsor ThreeUI Community");
    description = "Support open-source ThreeUI with a linked GitHub README banner, website documentation placement, or a scoped integration partnership.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Sponsor ThreeUI Community",
      description,
      url: absoluteUrl(origin, canonicalPath),
    };
  } else if (route.page === "affiliates") {
    title = brandedTitle("Affiliate Program — Earn 50%");
    description = "Join the ThreeUI affiliate program and earn 50% of eligible referred revenue for up to 12 months with a 60-day attribution window.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "ThreeUI Affiliate Program",
      description,
      url: absoluteUrl(origin, canonicalPath),
      about: {
        "@type": "Organization",
        name: "ThreeUI",
        url: absoluteUrl(origin, "/"),
      },
    };
  } else if (route.page === "privacy") {
    title = brandedTitle("Privacy Policy");
    description = "Learn how ThreeUI handles account, checkout, analytics, and component usage data.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "ThreeUI Privacy Policy",
      description,
      url: absoluteUrl(origin, canonicalPath),
    };
  } else if (route.page === "terms") {
    title = brandedTitle("Terms of Use");
    description = "Review the ThreeUI terms for Community and Pro access, purchases, commercial use, and source distribution.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "ThreeUI Terms of Use",
      description,
      url: absoluteUrl(origin, canonicalPath),
    };
  } else if (route.page === "oauth-consent") {
    title = brandedTitle("Authorize MCP access");
    description = "Review and approve an MCP client's request to access your ThreeUI Pro catalog.";
  } else if ((route.page === "shader" || route.page === "capture") && route.shader) {
```

After:

```ts
  } else if (route.page === "shader") {
```

16. React line 184. M4. Without the capture page, every shader page gets structured data.

Before:

```ts
    structuredData = route.page === "capture" ? undefined : {
```

After:

```ts
    structuredData = {
```

17. React line 208. TypeScript does not keep the narrowing of `route.browseTag` inside the callback. The value is a non-empty string in this branch, so `?? ""` changes no result.

Before:

```ts
        ? catalog.filter((shader) => shader.tags?.includes(route.browseTag))
```

After:

```ts
        ? catalog.filter((shader) => shader.tags?.includes(route.browseTag ?? ""))
```

18. React line 191. M4. The source is the Svelte port, not the upstream React repository.

Before:

```ts
      codeRepository: "https://github.com/MengTo/threeui",
```

After:

```ts
      codeRepository: "https://github.com/voiji/threeui-svelte",
```

19. React lines 224 to 226. M4. The links named the MCP, pricing and sponsorship pages. Their `STATIC_ROUTE_PATHS` keys are gone, so these lines gave `<origin>/undefined`. The installation link stays.

Before:

```ts
        { "@type": "TechArticle", name: "MCP", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.mcp) },
        { "@type": "WebPage", name: "Pricing", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.pricing) },
        { "@type": "WebPage", name: "Sponsorship", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.sponsorship) },
```

After:

Nothing. The script deletes the text.

20. React lines 252 to 298. Decision D6. `upsertMeta` and `applyRouteSeo` write the tags into `document.head`. Plan 4b writes them with `<svelte:head>` from `buildRouteSeo`.

Before:

```ts

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.append(element);
  }
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
}

export function applyRouteSeo(route, catalog = []) {
  const seo = buildRouteSeo(route, window.location.origin, catalog);
  document.title = seo.title;
  upsertMeta('meta[name="description"]', { name: "description", content: seo.description });
  upsertMeta('meta[name="robots"]', { name: "robots", content: seo.robots });
  upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
  upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: "ThreeUI" });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: seo.title });
  upsertMeta('meta[property="og:description"]', { property: "og:description", content: seo.description });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: seo.canonical });
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: seo.image });
  upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: seo.title });
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: seo.description });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: seo.image });

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.append(canonical);
  }
  canonical.setAttribute("href", seo.canonical);

  let structuredData = document.head.querySelector("#threeui-structured-data");
  if (seo.structuredData) {
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "threeui-structured-data";
      structuredData.setAttribute("type", "application/ld+json");
      document.head.append(structuredData);
    }
    structuredData.textContent = JSON.stringify(seo.structuredData);
  } else {
    structuredData?.remove();
  }
}
```

After:

Nothing. The script deletes the text.

The changes in `src/site/mediaUrls.ts`. The numbers start again at 1 in each file:

1. The `// @ts-nocheck` line of Step 1 and React line 1. The edit removes the `// @ts-nocheck` line. `DEFAULT_MEDIA_BASE_URL` is the default of the one setting (spec "Open item: remote thumbnails"). The new types describe the options and elements that React passed without types.

Before:

```ts
// @ts-nocheck
const PUBLIC_MEDIA_PATH = /^\/(?:previews|thumbnails)\//;
```

After:

```ts
const PUBLIC_MEDIA_PATH = /^\/(?:previews|thumbnails)\//;

/** The host of the upstream thumbnails and previews. VITE_MEDIA_BASE_URL replaces it. */
export const DEFAULT_MEDIA_BASE_URL = "https://threeui.com";

export type MediaOptions = { baseUrl?: string; cacheNonce?: string | null };

type TimerHandle = ReturnType<typeof globalThis.setTimeout> | number;

export type ResilientPlaybackOptions = {
  document?: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
  setTimeout?: (callback: () => void, ms: number) => TimerHandle;
  clearTimeout?: (timer: TimerHandle) => void;
  startupWatchdogMs?: number;
  playbackRetryMs?: number;
  maxPlaybackRetries?: number;
  maxLocalReloadAttempts?: number;
};

type FallbackMediaElement = HTMLElement & {
  src: string;
  autoplay?: boolean;
  load?: () => void;
  play?: () => Promise<void>;
};
```

2. React line 3. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function runtimeEnv(name) {
```

After:

```ts
function runtimeEnv(name: string): string {
```

3. React line 8. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
function normalizedBaseUrl(value) {
```

After:

```ts
function normalizedBaseUrl(value: unknown): string {
```

4. React lines 12 to 16. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. If `VITE_MEDIA_BASE_URL` is empty or not set, the base URL is now `https://threeui.com`. React used the local path then. An explicit `baseUrl: ""` option still gives the local path.

Before:

```ts
function mediaOptions(options = {}) {
  return {
    baseUrl: normalizedBaseUrl(
      Object.hasOwn(options, "baseUrl") ? options.baseUrl : runtimeEnv("VITE_MEDIA_BASE_URL"),
    ),
```

After:

```ts
function mediaOptions(options: MediaOptions = {}) {
  return {
    baseUrl: normalizedBaseUrl(
      Object.hasOwn(options, "baseUrl") ? options.baseUrl : runtimeEnv("VITE_MEDIA_BASE_URL") || DEFAULT_MEDIA_BASE_URL,
    ),
```

5. React line 23. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic. The return type stays `boolean`. If a type guard returns `false` for a `string` argument, TypeScript narrows the argument to `never`. That breaks `localPublicMediaPath`.

Before:

```ts
export function isPublicMediaPath(value) {
```

After:

```ts
export function isPublicMediaPath(value: unknown): boolean {
```

6. React line 27. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function resolvePublicMediaUrl(localPath, options) {
```

After:

```ts
export function resolvePublicMediaUrl(localPath: string, options?: MediaOptions): string {
```

7. React line 37. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function localPublicMediaPath(value, options) {
```

After:

```ts
export function localPublicMediaPath(value: string, options?: MediaOptions): string {
```

8. React line 46. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function fallbackToLocalMedia(element, localPath) {
```

After:

```ts
export function fallbackToLocalMedia(element: FallbackMediaElement | null | undefined, localPath: string): boolean {
```

9. React line 59. The `.ts` file makes the parameter an implicit `any`, which `strict` rejects. The edit adds the types and changes no logic.

Before:

```ts
export function startResilientVideoPlayback(element, localPath, options = {}) {
```

After:

```ts
export function startResilientVideoPlayback(
  element: HTMLVideoElement | null | undefined,
  localPath: string,
  options: ResilientPlaybackOptions = {},
): () => void {
```

10. React lines 72 and 73. Without a type, the two timer variables are implicit `any`.

Before:

```ts
  let playbackRetryTimer;
  let startupTimer;
```

After:

```ts
  let playbackRetryTimer: TimerHandle | undefined;
  let startupTimer: TimerHandle | undefined;
```

11. React line 75. The same reason as replacement 10.

Before:

```ts
  const mediaErrorTimers = new Set();
```

After:

```ts
  const mediaErrorTimers = new Set<TimerHandle>();
```

The changes in `src/site/shaderMetrics.ts`. The numbers start again at 1 in each file:

1. The `// @ts-nocheck` line of Step 1 and React line 1. The edit removes the `// @ts-nocheck` line. The catalog types moved to `src/site/catalog/data.ts` in Task 1.

Before:

```ts
// @ts-nocheck
import type { ReadyShader } from "./data/shaders";
```

After:

```ts
import type { ReadyShader } from "./catalog/data.js";
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

// Each edit names the exact old text, the new text, and how often the old text occurs.
function apply(file, edits) {
	let text = readFileSync(file, 'utf8');
	for (const [before, after, count] of edits) {
		const found = text.split(before).length - 1;
		if (found !== count) throw new Error(`${file}: expected ${count} of ${JSON.stringify(before)}, found ${found}`);
		text = text.split(before).join(after);
	}
	writeFileSync(file, text);
}

apply('src/site/seo.ts', [
	[
		'// @ts-nocheck\nimport { shaderRoutePath, STATIC_ROUTE_PATHS } from "./routes.js";\nimport { browseRouteContent, browseRouteFaqs, isIndexableBrowseTag } from "./browseTaxonomy.js";\nimport { resolvePublicMediaUrl } from "./mediaUrls.js";\n',
		'import { shaderRoutePath, STATIC_ROUTE_PATHS, type AppRoute } from "./routes.js";\nimport { browseRouteContent, browseRouteFaqs, isIndexableBrowseTag, type BrowseFaq } from "./browseTaxonomy.js";\nimport { resolvePublicMediaUrl, type MediaOptions } from "./mediaUrls.js";\nimport type { ReadyShader, ShaderVariant } from "./catalog/data.js";\n\n/** A resolved route. A shader page also carries the variant object that its variantId names. */\nexport type SeoRoute = AppRoute & { variant?: ShaderVariant };\n\nexport type RouteSeo = {\n  title: string;\n  description: string;\n  canonical: string;\n  image: string;\n  robots: string;\n  structuredData: Record<string, unknown> | undefined;\n};\n',
		1
	],
	['const CATEGORY_DESCRIPTORS = {\n', 'const CATEGORY_DESCRIPTORS: Readonly<Record<string, string>> = {\n', 1],
	['function compactText(value, maxLength) {\n', 'function compactText(value: string, maxLength: number): string {\n', 1],
	['function brandedTitle(primary) {\n', 'function brandedTitle(primary: string): string {\n', 1],
	['function absoluteUrl(origin, path) {\n', 'function absoluteUrl(origin: string, path: string): string {\n', 1],
	[
		'function absoluteMediaUrl(origin, path, mediaOptions) {\n',
		'function absoluteMediaUrl(origin: string, path: string, mediaOptions: MediaOptions | undefined): string {\n',
		1
	],
	['function catalogItems(catalog, origin) {\n', 'function catalogItems(catalog: readonly ReadyShader[], origin: string) {\n', 1],
	['function faqPage(faqs, name, url) {\n', 'function faqPage(faqs: readonly BrowseFaq[], name: string, url: string) {\n', 1],
	[
		'export function buildRouteSeo(route, origin, catalog = [], mediaOptions) {\n',
		'export function buildRouteSeo(\n  route: SeoRoute,\n  origin: string,\n  catalog: readonly ReadyShader[] = [],\n  mediaOptions?: MediaOptions,\n): RouteSeo {\n',
		1
	],
	[
		'  const indexable = route.page !== "not-found"\n    && route.page !== "capture"\n    && route.page !== "designcode-claim"\n    && route.page !== "oauth-consent"\n    && route.page !== "purchaseSuccess"\n    && !nonIndexableBrowseTag;\n',
		'  const indexable = route.page !== "not-found"\n    && !nonIndexableBrowseTag;\n',
		1
	],
	['  let structuredData;\n', '  let structuredData: Record<string, unknown> | undefined;\n', 1],
	[
		'    title = brandedTitle("Install ThreeUI for React");\n    description = "Install @designcodeio/threeui, add the shared styles, check peer requirements, and verify your first interactive Three.js component.";\n',
		'    title = brandedTitle("Install ThreeUI for Svelte");\n    description = "Install @voiji/threeui-svelte, check peer requirements, and verify your first interactive Three.js component.";\n',
		1
	],
	['      headline: "Install ThreeUI for React",\n', '      headline: "Install ThreeUI for Svelte",\n', 1],
	[
		'      about: { "@type": "SoftwareApplication", name: "ThreeUI for React", applicationCategory: "DeveloperApplication" },\n',
		'      about: { "@type": "SoftwareApplication", name: "ThreeUI for Svelte", applicationCategory: "DeveloperApplication" },\n',
		1
	],
	// React lines 99 to 174: the branches of the removed pages, and the capture page in the shader test.
	[
		'  } else if (route.page === "mcp") {\n    title = brandedTitle("ThreeUI MCP for Pro");\n    description = "Connect the authenticated ThreeUI MCP to access every template, component, prompt, and source file with a verified Pro membership.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "TechArticle",\n      headline: "ThreeUI MCP for Pro",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n      about: { "@type": "SoftwareApplication", name: "ThreeUI MCP", applicationCategory: "DeveloperApplication" },\n    };\n  } else if (route.page === "pricing") {\n    title = brandedTitle("ThreeUI Pro Pricing");\n    description = "Compare ThreeUI Community, yearly Pro, and lifetime access for production-ready Three.js and WebGL components.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "WebPage",\n      name: "ThreeUI Pro Pricing",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n    };\n  } else if (route.page === "purchaseSuccess") {\n    title = brandedTitle("ThreeUI purchase status");\n    description = "Verify a recent ThreeUI Pro purchase and activate access for the signed-in account.";\n  } else if (route.page === "designcode-claim") {\n    title = brandedTitle("Activate DesignCode Product Pass");\n    description = "Activate a verified complimentary year of ThreeUI Pro from DesignCode Product Pass.";\n  } else if (route.page === "sponsorship") {\n    title = brandedTitle("Sponsor ThreeUI Community");\n    description = "Support open-source ThreeUI with a linked GitHub README banner, website documentation placement, or a scoped integration partnership.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "WebPage",\n      name: "Sponsor ThreeUI Community",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n    };\n  } else if (route.page === "affiliates") {\n    title = brandedTitle("Affiliate Program — Earn 50%");\n    description = "Join the ThreeUI affiliate program and earn 50% of eligible referred revenue for up to 12 months with a 60-day attribution window.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "WebPage",\n      name: "ThreeUI Affiliate Program",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n      about: {\n        "@type": "Organization",\n        name: "ThreeUI",\n        url: absoluteUrl(origin, "/"),\n      },\n    };\n  } else if (route.page === "privacy") {\n    title = brandedTitle("Privacy Policy");\n    description = "Learn how ThreeUI handles account, checkout, analytics, and component usage data.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "WebPage",\n      name: "ThreeUI Privacy Policy",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n    };\n  } else if (route.page === "terms") {\n    title = brandedTitle("Terms of Use");\n    description = "Review the ThreeUI terms for Community and Pro access, purchases, commercial use, and source distribution.";\n    structuredData = {\n      "@context": "https://schema.org",\n      "@type": "WebPage",\n      name: "ThreeUI Terms of Use",\n      description,\n      url: absoluteUrl(origin, canonicalPath),\n    };\n  } else if (route.page === "oauth-consent") {\n    title = brandedTitle("Authorize MCP access");\n    description = "Review and approve an MCP client\'s request to access your ThreeUI Pro catalog.";\n  } else if ((route.page === "shader" || route.page === "capture") && route.shader) {\n',
		'  } else if (route.page === "shader") {\n',
		1
	],
	['    structuredData = route.page === "capture" ? undefined : {\n', '    structuredData = {\n', 1],
	[
		'        ? catalog.filter((shader) => shader.tags?.includes(route.browseTag))\n',
		'        ? catalog.filter((shader) => shader.tags?.includes(route.browseTag ?? ""))\n',
		1
	],
	['      codeRepository: "https://github.com/MengTo/threeui",\n', '      codeRepository: "https://github.com/voiji/threeui-svelte",\n', 1],
	[
		'        { "@type": "TechArticle", name: "MCP", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.mcp) },\n        { "@type": "WebPage", name: "Pricing", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.pricing) },\n        { "@type": "WebPage", name: "Sponsorship", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.sponsorship) },\n',
		'',
		1
	],
	// React lines 252 to 298: upsertMeta and applyRouteSeo. Plan 4b writes the tags with <svelte:head>.
	[
		'\nfunction upsertMeta(selector, attributes) {\n  let element = document.head.querySelector(selector);\n  if (!element) {\n    element = document.createElement("meta");\n    document.head.append(element);\n  }\n  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));\n}\n\nexport function applyRouteSeo(route, catalog = []) {\n  const seo = buildRouteSeo(route, window.location.origin, catalog);\n  document.title = seo.title;\n  upsertMeta(\'meta[name="description"]\', { name: "description", content: seo.description });\n  upsertMeta(\'meta[name="robots"]\', { name: "robots", content: seo.robots });\n  upsertMeta(\'meta[property="og:type"]\', { property: "og:type", content: "website" });\n  upsertMeta(\'meta[property="og:site_name"]\', { property: "og:site_name", content: "ThreeUI" });\n  upsertMeta(\'meta[property="og:title"]\', { property: "og:title", content: seo.title });\n  upsertMeta(\'meta[property="og:description"]\', { property: "og:description", content: seo.description });\n  upsertMeta(\'meta[property="og:url"]\', { property: "og:url", content: seo.canonical });\n  upsertMeta(\'meta[property="og:image"]\', { property: "og:image", content: seo.image });\n  upsertMeta(\'meta[name="twitter:card"]\', { name: "twitter:card", content: "summary_large_image" });\n  upsertMeta(\'meta[name="twitter:title"]\', { name: "twitter:title", content: seo.title });\n  upsertMeta(\'meta[name="twitter:description"]\', { name: "twitter:description", content: seo.description });\n  upsertMeta(\'meta[name="twitter:image"]\', { name: "twitter:image", content: seo.image });\n\n  let canonical = document.head.querySelector(\'link[rel="canonical"]\');\n  if (!canonical) {\n    canonical = document.createElement("link");\n    canonical.setAttribute("rel", "canonical");\n    document.head.append(canonical);\n  }\n  canonical.setAttribute("href", seo.canonical);\n\n  let structuredData = document.head.querySelector("#threeui-structured-data");\n  if (seo.structuredData) {\n    if (!structuredData) {\n      structuredData = document.createElement("script");\n      structuredData.id = "threeui-structured-data";\n      structuredData.setAttribute("type", "application/ld+json");\n      document.head.append(structuredData);\n    }\n    structuredData.textContent = JSON.stringify(seo.structuredData);\n  } else {\n    structuredData?.remove();\n  }\n}\n',
		'',
		1
	]
]);

apply('src/site/mediaUrls.ts', [
	[
		'// @ts-nocheck\nconst PUBLIC_MEDIA_PATH = /^\\/(?:previews|thumbnails)\\//;\n',
		'const PUBLIC_MEDIA_PATH = /^\\/(?:previews|thumbnails)\\//;\n\n/** The host of the upstream thumbnails and previews. VITE_MEDIA_BASE_URL replaces it. */\nexport const DEFAULT_MEDIA_BASE_URL = "https://threeui.com";\n\nexport type MediaOptions = { baseUrl?: string; cacheNonce?: string | null };\n\ntype TimerHandle = ReturnType<typeof globalThis.setTimeout> | number;\n\nexport type ResilientPlaybackOptions = {\n  document?: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;\n  setTimeout?: (callback: () => void, ms: number) => TimerHandle;\n  clearTimeout?: (timer: TimerHandle) => void;\n  startupWatchdogMs?: number;\n  playbackRetryMs?: number;\n  maxPlaybackRetries?: number;\n  maxLocalReloadAttempts?: number;\n};\n\ntype FallbackMediaElement = HTMLElement & {\n  src: string;\n  autoplay?: boolean;\n  load?: () => void;\n  play?: () => Promise<void>;\n};\n',
		1
	],
	['function runtimeEnv(name) {\n', 'function runtimeEnv(name: string): string {\n', 1],
	['function normalizedBaseUrl(value) {\n', 'function normalizedBaseUrl(value: unknown): string {\n', 1],
	[
		'function mediaOptions(options = {}) {\n  return {\n    baseUrl: normalizedBaseUrl(\n      Object.hasOwn(options, "baseUrl") ? options.baseUrl : runtimeEnv("VITE_MEDIA_BASE_URL"),\n    ),\n',
		'function mediaOptions(options: MediaOptions = {}) {\n  return {\n    baseUrl: normalizedBaseUrl(\n      Object.hasOwn(options, "baseUrl") ? options.baseUrl : runtimeEnv("VITE_MEDIA_BASE_URL") || DEFAULT_MEDIA_BASE_URL,\n    ),\n',
		1
	],
	['export function isPublicMediaPath(value) {\n', 'export function isPublicMediaPath(value: unknown): boolean {\n', 1],
	[
		'export function resolvePublicMediaUrl(localPath, options) {\n',
		'export function resolvePublicMediaUrl(localPath: string, options?: MediaOptions): string {\n',
		1
	],
	[
		'export function localPublicMediaPath(value, options) {\n',
		'export function localPublicMediaPath(value: string, options?: MediaOptions): string {\n',
		1
	],
	[
		'export function fallbackToLocalMedia(element, localPath) {\n',
		'export function fallbackToLocalMedia(element: FallbackMediaElement | null | undefined, localPath: string): boolean {\n',
		1
	],
	[
		'export function startResilientVideoPlayback(element, localPath, options = {}) {\n',
		'export function startResilientVideoPlayback(\n  element: HTMLVideoElement | null | undefined,\n  localPath: string,\n  options: ResilientPlaybackOptions = {},\n): () => void {\n',
		1
	],
	['  let playbackRetryTimer;\n  let startupTimer;\n', '  let playbackRetryTimer: TimerHandle | undefined;\n  let startupTimer: TimerHandle | undefined;\n', 1],
	['  const mediaErrorTimers = new Set();\n', '  const mediaErrorTimers = new Set<TimerHandle>();\n', 1]
]);

apply('src/site/shaderMetrics.ts', [['// @ts-nocheck\nimport type { ReadyShader } from "./data/shaders";\n', 'import type { ReadyShader } from "./catalog/data.js";\n', 1]]);
EOF
```

Expected: no output and exit code 0.

- [ ] **Step 6: Run the tests and see them pass**

Run:

```bash
npx vitest run src/site/seo.test.ts src/site/mediaUrls.test.ts src/site/shaderMetrics.test.ts src/site/theme.test.ts src/site/siteModules.ssr.test.ts
```

Expected:

```
 Test Files  5 passed (5)
      Tests  49 passed (49)
```

The 49 tests are 10 in `seo.test.ts`, 11 in `mediaUrls.test.ts`, 4 in `shaderMetrics.test.ts`, 7 in `theme.test.ts` and 17 in `siteModules.ssr.test.ts`. The Node test has 2 fixed tests and one test for each of the 15 site modules. Task 2 adds 2 of them, `contract.ts` and `contract.generated.ts`, so it adds 2 tests here. The dry run without Task 2 gave 47 tests.

- [ ] **Step 7: Prove that the Node test catches a module that reads `window`**

Run:

```bash
printf 'export const planted = window.location.href;\n' > src/site/planted.ts
npx vitest run --project ssr src/site 2>&1 | grep -E "FAIL|ReferenceError|Tests "
rm src/site/planted.ts
npx vitest run --project ssr src/site 2>&1 | grep -E "Test Files|Tests "
```

Expected: the first run prints `FAIL  |ssr| src/site/siteModules.ssr.test.ts > site modules in Node > imports ./planted.ts without reading a browser global`, then the line `Caused by: ReferenceError: window is not defined` and `Tests  1 failed | 17 passed (18)`. After the `rm`, the second run prints `Test Files  1 passed (1)` and `Tests  17 passed (17)`. The dry run without Task 2 gave `1 failed | 15 passed (16)` and `15 passed (15)`.

- [ ] **Step 8: Check the types**

Run:

```bash
npm run check 2>&1 | tail -1
npm test 2>&1 | grep -E 'Test Files|Tests '
```

Expected for `npm test`: `Test Files  104 passed (104)` and `Tests  1507 passed (1507)`.

Expected for the check: `0 ERRORS 0 WARNINGS`. The 5 test files make it `COMPLETED 1296 FILES`. The dry run without Task 2 printed `COMPLETED 1292 FILES`.

- [ ] **Step 9: Show the changes of the edit commit**

Run:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached -M --stat
```

Expected:

```
 src/site/mediaUrls.test.ts       | 127 ++++++++++++++++++++++++++
 src/site/mediaUrls.ts            |  53 ++++++++---
 src/site/seo.test.ts             | 113 +++++++++++++++++++++++
 src/site/seo.ts                  | 188 ++++++++-------------------------------
 src/site/shaderMetrics.test.ts   |  36 ++++++++
 src/site/shaderMetrics.ts        |   3 +-
 src/site/siteModules.ssr.test.ts |  33 +++++++
 src/site/theme.test.ts           |  88 ++++++++++++++++++
 8 files changed, 476 insertions(+), 165 deletions(-)
```

The three moved files show as changes, not as an add and a delete, because Step 2 committed the move. `seo.ts` has 38 added and 150 removed lines. `mediaUrls.ts` has 40 added and 13 removed lines.

- [ ] **Step 10: Commit**

```bash
git status --short
git commit -m "Port the SEO, media URL, metrics and theme modules to TypeScript in src/site

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git log --follow --oneline src/site/seo.ts | wc -l
```

Expected: `git status --short` lists `M` for `src/site/seo.ts`, `src/site/mediaUrls.ts` and `src/site/shaderMetrics.ts`, `A` for the 5 test files, and the untracked local folders. The `git log` count is `8`.


### Task 5: Full checks, spec correction and results

This task changes no code. It runs the full checks of plan 4a and shows that the package does not ship `src/site`. It corrects the tag row of the spec "Routes" table and writes the results document.

**Files:**
- Create: `docs/superpowers/specs/2026-12-21-stage-4a-results.md`
- Modify: `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md`, one table row
- Move, Delete: nothing
- Test: none new. The steps run the tests of Tasks 2 to 4 with all the older tests.

**Interfaces:**
- Consumes: the commits and the reports of Tasks 1 to 4, and the decisions of this plan.
  - From Task 1: `src/site/catalog/data.ts`, `loaders.ts`, `publicShaders.ts`, `catalogResults.ts` and `communityOrder.ts`.
  - From Task 2: `src/site/catalog/contract.ts`, `src/site/catalog/contract.generated.ts`, `UNUSED_CONTROL_KEYS` and `npm run catalog:contract`.
  - From Task 3: `prerenderRoutes()` and its counts.
  - From Task 4: `buildRouteSeo`, `DEFAULT_MEDIA_BASE_URL` and the Node import test.
- Produces: the results document, which plan 4b reads. The spec row that plan 4b follows for robots on tag pages.

- [ ] **Step 1: Run the full test set**

Run: `npm test 2>&1 | grep -E 'Test Files|Tests '`

Expected: all tests pass in both projects. The two lines read:

```
 Test Files  104 passed (104)
      Tests  1507 passed (1507)
```

The counts add up like this:
- Before plan 4a, at commit `23db992`: 93 test files and 1385 tests.
- After Tasks 1 and 2: 96 test files and 1404 tests (controller ruling R2).
- Task 3 adds 3 test files and 54 tests.
- Task 4 adds 5 test files and 49 tests. 17 of them are in `siteModules.ssr.test.ts`, which loads the 2 contract modules of Task 2 too.

Write the two lines `Test Files` and `Tests` of this run into the results.

- [ ] **Step 2: Check the types**

Run: `npm run check 2>&1 | tail -1`

Expected: `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. The line reads `COMPLETED 1296 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. Before plan 4a the check read 1270 files. After Tasks 1 and 2 it read 1281. Task 3 adds 6 files and Task 4 adds 9. Write the line `COMPLETED` into the results.

This check also runs the catalog contract of Task 2, because `contract.generated.ts` is in `src`.

- [ ] **Step 3: Build the site and the package, and run `publint`**

The script `build` runs `vite build && npm run package`. The script `package` runs `svelte-kit sync && svelte-package && publint`.

```bash
npm run build 2>&1 | tail -3
npx publint
```

Expected: the build ends with `All good!` from `publint`, and `npx publint` prints `All good!` too. Vite prints its usual advice about chunks larger than 500 kB. The dry run build took 15 to 25 seconds.

- [ ] **Step 4: Show that the package does not ship `src/site`**

`svelte-package` builds only `src/lib`, and the `files` field of `package.json` does not list `src`. This step checks both.

```bash
ls dist
find dist -path '*site*' | wc -l
grep -rlE "READY_SHADERS|resolveAppRoute|buildRouteSeo|prerenderRoutes|COMPONENT_LOADERS" dist | wc -l
npm pack --dry-run --json --ignore-scripts | node -e "const files = JSON.parse(require('fs').readFileSync(0, 'utf8'))[0].files.map((file) => file.path); console.log(files.length, files.filter((path) => path.startsWith('src/')).length)"
```

Expected:
- `ls dist` prints the 18 folders and files of `src/lib`, from `attachments` to `three.test.js`. It shows no `site` and no `catalog` folder. The dry run printed:

```
attachments
components
dom
frames
iframes
index.d.ts
index.js
index.test.d.ts
index.test.js
neuform
renderers
scenes
styles
test-utils
three.d.ts
three.js
three.test.d.ts
three.test.js
```

- Both counts are `0`.
- The `npm pack` line prints the number of packed files, then `0`. The dry run printed `620 0`. The `--ignore-scripts` flag stops `prepack` from running the package build again.

- [ ] **Step 5: Count the indexable tags with a page**

This step checks the numbers of the spec correction from the files themselves. It reads the array body of `data.ts` with `JSON.parse`, as the split script of Task 1 does.

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync } from 'node:fs';

// Count the tags of INDEXABLE_BROWSE_TAGS that have a prerendered tag page.
const source = readFileSync('src/site/browseTaxonomy.ts', 'utf8');
const list = source.slice(source.indexOf('INDEXABLE_BROWSE_TAGS = Object.freeze(['), source.indexOf(']);', source.indexOf('INDEXABLE_BROWSE_TAGS')));
const indexable = [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const data = readFileSync('src/site/catalog/data.ts', 'utf8');
const entries = JSON.parse('[' + data.slice(data.indexOf('= [\n') + 4, data.lastIndexOf('\n];')) + ']');
const visibleTags = new Set(entries.filter((entry) => !entry.variantOf).flatMap((entry) => entry.tags));
const onVisible = indexable.filter((tag) => visibleTags.has(tag));
console.log(`indexable ${indexable.length}, on a visible entry ${onVisible.length}`);
console.log(`without a page: ${indexable.filter((tag) => !visibleTags.has(tag)).join(', ')}`);
EOF
```

Expected:

```
indexable 27, on a visible entry 20
without a page: gsap, isometric, physics, point cloud, postprocessing, scrolltrigger, tailwind
```

`isometric` and `physics` are only on hidden entries. The other 5 are on no entry (measurement M5).

- [ ] **Step 6: Correct the tag row of the spec**

The spec says that the 22 tags of `INDEXABLE_BROWSE_TAGS` get `index`. 22 of the 27 tags are in the catalog, but only 20 are on visible entries. A tag page exists only for a tag of a visible entry, so only 20 prerendered tag pages get `index`. The row also gives the measured 475 in place of "about 475".

Before:

```
| Tag | 583 in React | Prerendered only for a tag that lists at least one visible component, about 475 pages. Only the 22 tags in `INDEXABLE_BROWSE_TAGS` get `index` in robots, as in React. Any other tag URL gives 404. The owner chose this on 2026-12-21. |
```

After:

```
| Tag | 583 in React | Prerendered only for a tag that lists at least one visible component: 475 pages. 20 of these tags are in `INDEXABLE_BROWSE_TAGS`, and only those 20 pages get `index` in robots, as in React. The other 7 tags of that list are on no visible entry, so they get no page. Any other tag URL gives 404. The owner chose this on 2026-12-21. Plan 4a measured the 475 and the 20. |
```

Run:

```bash
node --input-type=module <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md';
const before = "| Tag | 583 in React | Prerendered only for a tag that lists at least one visible component, about 475 pages. Only the 22 tags in `INDEXABLE_BROWSE_TAGS` get `index` in robots, as in React. Any other tag URL gives 404. The owner chose this on 2026-12-21. |\n";
const after = "| Tag | 583 in React | Prerendered only for a tag that lists at least one visible component: 475 pages. 20 of these tags are in `INDEXABLE_BROWSE_TAGS`, and only those 20 pages get `index` in robots, as in React. The other 7 tags of that list are on no visible entry, so they get no page. Any other tag URL gives 404. The owner chose this on 2026-12-21. Plan 4a measured the 475 and the 20. |\n";
const text = readFileSync(file, 'utf8');
const found = text.split(before).length - 1;
if (found !== 1) throw new Error(`expected 1 tag row, found ${found}`);
writeFileSync(file, text.replace(before, after));
EOF
git diff --stat docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md
```

Expected: the script prints nothing. `git diff --stat` prints `1 file changed, 1 insertion(+), 1 deletion(-)`.

- [ ] **Step 7: Write the results**

Create `docs/superpowers/specs/2026-12-21-stage-4a-results.md`, in the form of `docs/superpowers/specs/2026-12-18-stage-3f-results.md`. Fill it with measured values. Do not write a claim without a number or a file that shows it. Name the commit behind each number. Write in plain English, with short sentences and no semicolons. These are the sections:

- A first paragraph: the branch `port/stage-4a`, and the commit of each task. Task 4 has two commits: the move, then the edits. Say that plan 4a adds no route file and no UI. If the controller rewrites the commit trailers, say that the hashes will change.
- What moved. One line for each moved file, with its old path, its new path and its similarity:
  - From the `git diff -M` step of Task 1: `shaders.tsx` to `catalog/data.ts`, and `publicShaders.ts`, `catalogResults.ts` and `communityOrder.ts` to `src/site/catalog/`.
  - From the `git diff -M` step of Task 1: `catalogPresentation.ts` 68% (`R068`).
  - From Task 3 Step 9: `routes.ts` 73% and `browseTaxonomy.ts` 85%.
  - From Task 4 Step 1: the four moves at 99% and 100%. Say why Task 4 committed the move first: the edit leaves `seo.ts` at 42% similarity.
  - Give the `git log --follow --oneline` count of `src/site/seo.ts` (8) and `src/site/routes.ts` (6).
  - Name the files that stay in `legacy/`: `mainCatalogSummary.ts`, `detailPreviews.ts` and the React importers.
- The catalog split, from Task 1. The counts that the split script asserted: 102 renderer constants, 104 openers, 104 tails and 429 media URLs. The 104 entries and 43 visible entries. The 43 loaders. The line and byte counts of `data.ts`.
- The counts of the route lists, from Task 3. A table of the seven kinds with 2, 1, 9, 43, 163, 475 and 119 paths, 812 in all. Say that the 4 legacy candidates `/sections/editorial-intro`, `/sections/newsletter-footer`, `/text-animation/neon-sign` and `/text-animation/neon-sign/article-headings` resolve to no page, so they are not in the list. Say that `/sections` lists 0 visible items, as in React.
- The removed routes. The nine paths give `not-found` in `resolveAppRoute`. `?page=mcp`, `?page=pricing` and `?page=sponsorship` give the browse page with `legacy: true`.
- The contract result, from Task 2. The 176 page states. The number of objects that need the `Exclude` form: 33, one more than the 32 of the measurement (see Task 2 Step 4). Also the output of the planted-key step. The result of `npm run check` with the contract file.
- The 14 kept keys. A table of the 3 entries and their keys from `UNUSED_CONTROL_KEYS`: `sylva-hero` (`variant`), `meng-to-sketchbook-landing-page` (8 typography keys) and `spark-badge` (`speed`, `particleAmount`, `rainAmount`, `turbulence`, `spread`). Say that React ignores them too. Give the condition to remove each entry: the component gains the prop. Give the owner's choice between keeping them and deleting the 14 controls from `data.ts`.
- Media. The data holds paths that start with `/thumbnails/` or `/previews/`. `VITE_MEDIA_BASE_URL` is the one setting, with the default `https://threeui.com`. React had no default and returned the local path. Say that the dry run did not fetch `https://threeui.com/thumbnails/threeui-intro.jpg`, the default SEO image.
- Other checks: the two `npm test` lines of Step 1 and the `COMPLETED` line of Step 2. The `publint` result of Step 3, the outputs of Step 4, and the output of Step 5. Give the test counts before plan 4a (93 files, 1385 tests) and after.
- What plan 4b consumes. List each export with its file:
  - `src/site/catalog/data.ts`: `READY_SHADERS` (raw), `READY_SHADER_CATEGORIES` and the types `ReadyShader`, `ShaderVariant` and `ShaderControl` with the control kinds.
  - `src/site/catalog/publicShaders.ts`: `READY_SHADERS`, `VISIBLE_READY_SHADERS`, `READY_SHADER_COLLECTION_COUNT` and `getReadyShader`. Say that `getReadyShader` falls back to the first entry for an unknown id, so a `+page.ts` must call `error(404)` itself (spec Section 3).
  - `src/site/catalog/loaders.ts`: `COMPONENT_LOADERS`, for the `{#await}` block of plan 4c.
  - `src/site/catalog/catalogResults.ts` and `communityOrder.ts`: the browse results, the search match and the "Recent" order.
  - `src/site/routes.ts`: `AppRoute`, `resolveAppRoute`, the path builders, and the legacy tables.
  - `src/site/routeEntries.ts`: `prerenderRoutes()`, one list for each route file `entries` function and for the legacy redirect pages.
  - `src/site/seo.ts`: `SeoRoute`, `RouteSeo`, `buildRouteSeo`, `SITE_TITLE` and `SITE_DESCRIPTION`, for `<svelte:head>`. The caller adds the variant object to a shader route.
  - `src/site/browseTaxonomy.ts`: the browse headings, FAQs, tag labels and `isIndexableBrowseTag`.
  - `src/site/mediaUrls.ts`: `resolvePublicMediaUrl` for every catalog thumbnail and preview, because the data holds paths now.
  - `src/site/shaderMetrics.ts` and `src/site/theme.ts`: unchanged from React, with the same storage keys.
- Differences from React. Each difference that the decisions of this plan accept, with the test that covers it:
  - The removed routes and the `?page=` values of removed pages (`routes.test.ts`).
  - The React text that names React, `@designcodeio/threeui`, `MengTo/threeui` or Pro access (`browseTaxonomy.test.ts`, `seo.test.ts`).
  - No `applyRouteSeo`, no capture page, no `navigationUrl`.
  - The default media base URL (`mediaUrls.test.ts`).
  - The two eager React imports that are lazy loaders now (Task 1).
- Open items, each with the condition that brings it back:
  - The 14 kept keys. Condition: the component gains the prop, or the owner chooses to delete the controls.
  - The local media fallback of `mediaUrls.ts` points at `/previews/` and `/thumbnails/`, which have no local files. Condition: this project hosts its own media.
  - The new FAQ, installation and SEO texts wait for the owner's approval. Condition: the owner asks for other words.
  - `legacy/src/data/mainCatalogSummary.ts`, `legacy/src/detailPreviews.ts` and the React importers of the moved modules stay. Condition: the port deletes `legacy/`.
  - The spec "Other checks" row says "a key in that component's defaults". Measurement M1 reads it as "a key of the component's props type". Condition: the owner wants the spec row changed.

Then run the plain-English lint on the file:

```bash
echo '{"hook_event_name":"PostToolUse","tool_name":"Write","tool_input":{"file_path":"'"$PWD"'/docs/superpowers/specs/2026-12-21-stage-4a-results.md"}}' | python3 /Users/wporoslo/.claude/plugins/cache/simple-english/simple-english/2.1.2/src/hooks/lint_hook.py; echo "exit $?"
```

Expected: `exit 0` and no other line. If the lint lists hits, fix each one in the file and run the lint again.

- [ ] **Step 8: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "Record the stage 4a results and correct the tag row of the spec

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Expected: `git status --short` lists these, and the untracked local folders:
- `M  docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md`
- `A  docs/superpowers/specs/2026-12-21-stage-4a-results.md`

The build writes `build/`, `dist/` and `.svelte-kit/`, which `.gitignore` lists, so they do not show.

Stop here. Report the results file to the owner.
