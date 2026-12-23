# Stage 4c: Detail Page, Code Tab and Installation Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the site: the detail page with its live preview, props, source code and copy actions, and the installation page.

**Architecture:** `ShaderDetail.svelte` holds the state of one entry and gives it to small parts: the preview, the variant picker, the props panel and the code card. A script walks the imports of each component and writes a source list, which the Code tab and the copy actions read. The prerendered HTML holds everything except the live preview, which the browser loads for one entry at a time.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5.3 with `adapter-static` 4, Vite 8, TypeScript 6.
- Vitest 5 with the `jsdom` and `ssr` projects and the post-build run `test:build`. Playwright Chromium for the browser checks.
- No new package.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 4). Read the Svelte rules at the end of Section 2, all of Section 3, and Section 4 "Order of work" item 4. The facts behind this plan are in `docs/superpowers/specs/2026-12-21-stage-4-inventory.md` and `docs/superpowers/specs/2026-12-22-stage-4b-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-4c`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- Svelte 5 runes only. Prefer attachments and event handlers over `$effect`. Give each `{#each}` block a unique key that is not the index. Run the Svelte autofixer on every changed `.svelte` and `.svelte.ts` file.
- SvelteKit 3: use `resolve` from `$app/paths`, `browser` from `$app/env` and `page` from `$app/state`. Look up each new API before you use it.
- Site code lives in `src/site/`. It imports package code only through `#lib/...`. Inside `src/site`, use relative imports with the `.js` extension. A module that plain Node loads from a script uses `.ts`, as its task says.
- Use `siteHref` for each link and static file of the site. The site must work under a base path.
- No file under `src/lib` changes. The package does not ship `src/site`.
- The server never loads a component of the catalog.
- Text on the page is plain and true. Do not write "exact", "verified" or "protected" about a thing that no check shows.
- The repository has no Prettier setup file. If you format a `.ts` file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format moved files, `HighlightedCode.svelte` or `site.css`.
- `npm run check` prints a stack trace about `legacy/vite.config.js` before its result. It is known noise. Ignore it.
- Do not start a server on port 5173, because another project holds it. Do not stop that server. Use ports 6173 to 6190.
- Each commit message ends with the line `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

Please approve the points below before execution starts. Each line names the cost of a wrong decision.

1. Large pages in the Code tab. The spec says to build the pages of `static/` into the JavaScript a second time. That adds about 26 MB of copies. In this plan, the browser downloads such a page only after a visitor selects it. If wrong, one function changes.
2. Files over 1 MB. The Code tab shows their size and, for a page of `static/`, a link. It does not show their text. "Copy Code" names them but leaves out their content. The largest has about 17 MB. If wrong, one number changes.
3. Source lists. A script writes the list of files for each component, with sizes and hashes. After a change in `src/lib`, someone must run `npm run catalog:sources`. If they forget, a test fails and names the command. If wrong, the lists become hand-written.
4. "Copy Prompt". The text tells an AI tool to install the npm package and use the props that the visitor set. React told it to rebuild the component from source. The package is not on npm yet, so the prompt and the install commands work only after you publish it. If wrong, one function changes.
5. Controls that do nothing. 14 controls on 3 pages have no effect, in React and here: Sylva, the Sketchbook landing page and Spark Badge. They stay visible, as in React. The usage code leaves them out, because the component ignores them. The other choice is to hide them, which is a small change.
6. Extra files. 10 components load files from the `static/` folder of an app. Their pages get a third install step with the copy commands. React did not say this. If wrong, one step goes away.
7. Installation page. It loses the stylesheet step and the Pro parts, and gains "Usage example", "Three.js components" and "Static files". If wrong, a later edit changes the text.
8. Three.js version. The catalog names old versions, such as "Three.js r128". 9 entries now use the installed version, so their text becomes "Three.js". If wrong, one small script runs the other way.
9. Links. The variant tiles and "Previous" and "Next" are real links, as the sidebar is since plan 4b. A modified click opens a new tab. If wrong, two parts change.
10. Loading. The still image stays until the live preview is ready. React showed "Loading renderer…". If a component fails, the page shows a message and keeps working. If wrong, one part changes.
11. "Source integrity". React said "Exact source is included". The new text says only what a test shows: each file has a hash, and a test compares it. If wrong, two sentences change.
12. Small differences from React:
    - The copy count rises only after a successful copy. A refused copy says "Copy failed".
    - A slider gives clean steps, without results such as 0.30000000000000004.
    - The tabs and the export menu have arrow keys.
    - A variant video loads only on hover or focus.
    - At the end of a page, "On this page" marks the last section.

## Size and known limits

The dry run of Tasks 1 to 9 gave these figures. The site JavaScript grows from 6.7 MB to about 10 MB, because the source text of the Code tab is part of it. A browser loads no source file until a visitor opens the Code tab or uses "Copy Code".

No test ran in Safari or Firefox. Safari can refuse "Copy Code", because the page loads files between the click and the copy. The page then says "Copy failed".

## The tasks

1. Page state, static pages, package entry and usage text.
2. Source lists, source loader and copy bundles.
3. The live preview and the FPS meter.
4. The variant picker.
5. The controls and the panel.
6. The syntax highlighter.
7. Toast, table of contents, installation steps and the installation page.
8. The code card and the export control.
9. The assembled detail page and the post-build tests.
10. Full checks, screenshots, spec notes and results.

The tasks run in this order, one at a time. Tasks 2 and 6 each move an old file in a commit of its own, so git keeps its history. Between that commit and the end of the task, `npm run check` fails. This is expected.

### Task 1: Page state, static pages, package entry and usage text

This task moves the rules of a page state into one pure module. It adds the list of entries that load files from `static/`, the npm entry of each component and the text of the Usage tab. No page uses them yet. Tasks 3, 5, 7, 8 and 9 do.

**Files:**
- Create:
  - `src/site/catalog/pageState.ts`
  - `src/site/catalog/packageEntry.ts`
  - `src/site/catalog/staticPages.ts`
  - `src/site/detail/usage.ts`
- Modify:
  - `src/site/catalog/contract.ts` (takes the rules from `pageState.ts`)
  - `src/site/catalog/contract.test.ts` (one import)
  - `src/site/siteModules.ssr.test.ts` (four lines)
- Test:
  - `src/site/catalog/pageState.test.ts`
  - `src/site/catalog/packageEntry.test.ts`
  - `src/site/catalog/staticPages.test.ts`
  - `src/site/detail/usage.test.ts`

**Interfaces:**
- Consumes: `READY_SHADERS`, `type ReadyShader`, `type ShaderControl` and `type ShaderVariant` from `src/site/catalog/data.ts`. `VISIBLE_READY_SHADERS` and `getReadyShader` from `publicShaders.ts`, in tests only.
- Produces, in `src/site/catalog/pageState.ts`:
  - `type PropValue = boolean | number | string`, `type SettingValue = number | string`, `type PreviewSettings = Readonly<Record<string, SettingValue>>`
  - `UNUSED_CONTROL_KEYS`
  - `controlsOf(shader: ReadyShader, variant: ShaderVariant | undefined, shaders?: readonly ReadyShader[]): readonly ShaderControl[]`
  - `defaultSettings(controls: readonly ShaderControl[]): PreviewSettings`
  - `settingsKey(shader: ReadyShader, variant: ShaderVariant | undefined): string`
  - `withoutUnusedKeys(id: string, props: Readonly<Record<string, PropValue>>): Record<string, PropValue>`
  - `previewProps(shader: ReadyShader, variant: ShaderVariant | undefined, settings: PreviewSettings): Record<string, PropValue>`
- Produces, in `src/site/catalog/packageEntry.ts`:
  - `PACKAGE_NAME`, `THREE_COMPONENTS: readonly string[]`, `type PackageManager = 'npm' | 'pnpm' | 'bun' | 'yarn'`
  - `needsThree(importName: string): boolean`, `packageEntry(importName: string): string`
  - `installCommand(manager: PackageManager, importName?: string): string`
- Produces, in `src/site/catalog/staticPages.ts`:
  - `type StaticPage = { prop: 'sourceUrl' | 'assetBaseUrl'; path: string; copies: readonly string[] }`
  - `STATIC_PAGES: Readonly<Record<string, StaticPage>>`
  - `staticProps(id: string, href: (path: string) => string): Record<string, string>`
  - `staticCopyCommands(page: StaticPage): string[]`
- Produces, in `src/site/detail/usage.ts`: `usageText(shader: ReadyShader, variant: ShaderVariant | undefined, settings: PreviewSettings): string`

Run every command from the repository root.

- [ ] **Step 1: Write the test of the page state**

Create `src/site/catalog/pageState.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { pageStates } from './contract.js';
import { READY_SHADERS, type ReadyShader, type ShaderControl } from './data.js';
import { controlsOf, defaultSettings, previewProps, settingsKey, UNUSED_CONTROL_KEYS } from './pageState.js';
import { getReadyShader, VISIBLE_READY_SHADERS } from './publicShaders.js';

const control = (key: string): ShaderControl => ({ kind: 'text', key, label: key, default: `${key}-default` });
const entry = (id: string, controls?: readonly ShaderControl[]) =>
	({ ...READY_SHADERS[0], id, controls }) as ReadyShader;
const variantOf = (id: string, controls?: readonly ShaderControl[]) => ({
	id,
	label: id,
	description: '',
	thumbnail: '',
	preview: '',
	props: { variant: id },
	controls
});

describe('controlsOf', () => {
	const parent = entry('parent', [control('parent')]);
	const all = [parent, entry('hidden', [control('hidden')]), entry('bare')];

	it("takes the variant's own controls first", () => {
		expect(controlsOf(parent, variantOf('hidden', [control('own')]), all).map(({ key }) => key)).toEqual(['own']);
	});

	it('takes the controls of the entry with the variant id next', () => {
		expect(controlsOf(parent, variantOf('hidden'), all).map(({ key }) => key)).toEqual(['hidden']);
	});

	it("falls back to the parent's controls", () => {
		expect(controlsOf(parent, variantOf('unknown'), all).map(({ key }) => key)).toEqual(['parent']);
		expect(controlsOf(parent, variantOf('bare'), all).map(({ key }) => key)).toEqual(['parent']);
		expect(controlsOf(parent, undefined, all).map(({ key }) => key)).toEqual(['parent']);
	});

	it('gives an empty list for an entry without controls', () => {
		expect(controlsOf(entry('bare'), undefined, all)).toEqual([]);
	});

	it('reads the hidden entries of the catalog by default', () => {
		const fromHidden = VISIBLE_READY_SHADERS.flatMap((shader) =>
			(shader.variants ?? []).filter((variant) => {
				const source = READY_SHADERS.find(({ id, variantOf }) => id === variant.id && variantOf);
				return !variant.controls && source?.controls && controlsOf(shader, variant) === source.controls;
			})
		);
		expect(fromHidden).toHaveLength(40);
	});
});

describe('page settings', () => {
	it('gives the default of each control', () => {
		expect(defaultSettings([control('a'), control('b')])).toEqual({ a: 'a-default', b: 'b-default' });
		expect(defaultSettings([])).toEqual({});
	});

	it('keeps one key for each variant, and "default" for an entry without variants', () => {
		const arc = getReadyShader('predictive-arc');
		expect(settingsKey(arc, arc.variants![1])).toBe(`predictive-arc:${arc.variants![1].id}`);
		expect(settingsKey(getReadyShader('sketchbook'), undefined)).toBe('sketchbook:default');
	});
});

describe('previewProps', () => {
	it('lets a setting replace the prop of the variant', () => {
		expect(previewProps(entry('parent'), variantOf('x'), { speed: 2 })).toEqual({ variant: 'x', speed: 2 });
		expect(previewProps(entry('parent'), variantOf('x'), { variant: 'y' })).toEqual({ variant: 'y' });
	});

	it('leaves out the unused keys, and keeps every other key of all 176 page states', () => {
		const states = pageStates(READY_SHADERS);
		let compared = 0;
		for (const shader of VISIBLE_READY_SHADERS) {
			for (const variant of shader.variants?.length ? shader.variants : [undefined]) {
				const state = states.find(({ id, variant: name }) => id === shader.id && name === (variant?.id ?? null))!;
				const unused = UNUSED_CONTROL_KEYS[shader.id]?.keys ?? [];
				const props = previewProps(shader, variant, defaultSettings(controlsOf(shader, variant)));
				expect(props).toEqual(Object.fromEntries(Object.entries(state.props).filter(([key]) => !unused.includes(key))));
				compared += 1;
			}
		}
		expect(compared).toBe(176);
	});
});
```

`UNUSED_CONTROL_KEYS` moves too, so change the import of the contract test. It replaces 1 text:

```bash
python3 - <<'PY'
path = 'src/site/catalog/contract.test.ts'
text = open(path).read()


def replace(old, new):
    global text
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)


replace(
    """import { pageStates, renderCatalogContract, UNUSED_CONTROL_KEYS } from './contract.js';
import { READY_SHADERS } from './data.js';
""",
    """import { pageStates, renderCatalogContract } from './contract.js';
import { READY_SHADERS } from './data.js';
import { UNUSED_CONTROL_KEYS } from './pageState.js';
""",
)
open(path, 'w').write(text)
PY
```

```bash
npx vitest run src/site/catalog/pageState src/site/catalog/contract
```

Expected: `Failed to resolve import "./pageState.js"` in both files, and `Test Files  2 failed (2)`.

- [ ] **Step 2: Write `pageState.ts`**

Create `src/site/catalog/pageState.ts`:

```ts
// scripts/generate-catalog-contract.mjs loads this module in plain Node, which does not map .js to .ts.
// So the value imports here and in contract.ts name the .ts file.
import { READY_SHADERS, type ReadyShader, type ShaderControl, type ShaderVariant } from './data.ts';

export type PropValue = boolean | number | string;

/** The value of one control. A range gives a number, and every other control gives a string. */
export type SettingValue = number | string;

/** The control values of one page state, by control key. */
export type PreviewSettings = Readonly<Record<string, SettingValue>>;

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

/**
 * The controls of a page state: the variant's own, else those of the entry with the variant id, else
 * the parent's (React `ShaderDocumentation.tsx:197-199`). 40 variants take their controls from a
 * hidden entry, so `shaders` must hold all entries.
 */
export function controlsOf(
	shader: ReadyShader,
	variant: ShaderVariant | undefined,
	shaders: readonly ReadyShader[] = READY_SHADERS
): readonly ShaderControl[] {
	const variantEntry = variant && shaders.find((entry) => entry.id === variant.id);
	return variant?.controls ?? variantEntry?.controls ?? shader.controls ?? [];
}

export function defaultSettings(controls: readonly ShaderControl[]): PreviewSettings {
	return Object.fromEntries(controls.map((control) => [control.key, control.default]));
}

/** The key under which the page keeps the settings of one variant. */
export function settingsKey(shader: ReadyShader, variant: ShaderVariant | undefined): string {
	return `${shader.id}:${variant?.id ?? 'default'}`;
}

/** The props of an entry without the keys that its component does not have. */
export function withoutUnusedKeys(id: string, props: Readonly<Record<string, PropValue>>): Record<string, PropValue> {
	const unused = UNUSED_CONTROL_KEYS[id]?.keys ?? [];
	return Object.fromEntries(Object.entries(props).filter(([key]) => !unused.includes(key)));
}

/** The props that the preview and the usage text give to the component. */
export function previewProps(
	shader: ReadyShader,
	variant: ShaderVariant | undefined,
	settings: PreviewSettings
): Record<string, PropValue> {
	return withoutUnusedKeys(shader.id, { ...variant?.props, ...settings });
}
```

- [ ] **Step 3: Let `contract.ts` use the rules of `pageState.ts`**

The script removes 2 blocks and replaces 6 texts. Each text must occur once.

```bash
python3 - <<'PY'
path = 'src/site/catalog/contract.ts'
text = open(path).read()


def replace(old, new):
    global text
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)


def cut(start, end):
    # Removes the text from the one place of start up to the one place of end.
    assert text.count(start) == 1 and text.count(end) == 1, (start, end)
    replace(text[text.index(start) : text.index(end)], '')


# UNUSED_CONTROL_KEYS and controlDefaults, then withoutUnusedKeys. pageState.ts holds them now.
cut('/**\n * Catalog keys that', '/**\n * Every state that')
cut('function withoutUnusedKeys', '/**\n * The text of')
replace(
    """import type { ReadyShader, ShaderControl } from './data.js';

type PropValue = boolean | number | string;
""",
    """import type { ReadyShader } from './data.js';
import { controlsOf, defaultSettings, UNUSED_CONTROL_KEYS, withoutUnusedKeys, type PropValue } from './pageState.ts';
""",
)
replace(
    """`{...variant.props, ...controlValues}` (React `ShaderDocumentation.tsx:224`). The controls are
 * the variant's own, else those of the entry with the variant id, else the parent's (:197-199).
 * Pass all entries: 40 variants take their controls from a hidden entry.
""",
    """`{...variant.props, ...controlValues}` (React `ShaderDocumentation.tsx:224`).
 * Pass all entries, because `controlsOf` reads the hidden ones.
""",
)
replace(
    """	const byId = new Map(shaders.map((shader) => [shader.id, shader]));
""",
    '',
)
replace(
    """						props: {
							...variant.props,
							...controlDefaults(variant.controls ?? byId.get(variant.id)?.controls ?? shader.controls)
						}
""",
    """						props: { ...variant.props, ...defaultSettings(controlsOf(shader, variant, shaders)) }
""",
)
replace(
    """				: [{ id: shader.id, variant: null, component: shader.importName, props: controlDefaults(shader.controls) }]
""",
    """				: [
						{
							id: shader.id,
							variant: null,
							component: shader.importName,
							props: defaultSettings(controlsOf(shader, undefined, shaders))
						}
					]
""",
)
replace(
    """withoutUnusedKeys(state);""",
    """withoutUnusedKeys(state.id, state.props);""",
)
open(path, 'w').write(text)
PY
```

```bash
npx vitest run src/site/catalog/pageState src/site/catalog/contract
```

Expected: `Test Files  2 passed (2)`. `pageState.test.ts` holds 9 tests.

- [ ] **Step 4: Check that the generated contract file stays the same**

```bash
npm run catalog:contract | tail -1 && git diff --exit-code src/site/catalog/contract.generated.ts && echo same
```

Expected: `wrote src/site/catalog/contract.generated.ts: 176 page states`, and then `same`.

- [ ] **Step 5: Write the tests of the package entry and of the static pages**

Create `src/site/catalog/packageEntry.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { installCommand, needsThree, PACKAGE_NAME, packageEntry, THREE_COMPONENTS } from './packageEntry.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const componentsOf = (path: string) =>
	[...read(path).matchAll(/^export \{ default as (\w+) \} from '\.\/components\//gm)].map((match) => match[1]);
const manifest = JSON.parse(read('package.json')) as {
	name: string;
	exports: Record<string, unknown>;
	peerDependencies: Record<string, string>;
};

describe('the package entry', () => {
	it('has the name of package.json and its two entries', () => {
		expect(PACKAGE_NAME).toBe(manifest.name);
		expect(Object.keys(manifest.exports)).toEqual(expect.arrayContaining(['.', './three']));
	});

	it('lists the components that src/lib/three.ts exports', () => {
		expect([...THREE_COMPONENTS].sort()).toEqual(componentsOf('src/lib/three.ts').sort());
	});

	it('names the entry that exports the component, for each of the 43 visible entries', () => {
		const exported: Record<string, string[]> = {
			[PACKAGE_NAME]: componentsOf('src/lib/index.ts'),
			[`${PACKAGE_NAME}/three`]: componentsOf('src/lib/three.ts')
		};
		expect(VISIBLE_READY_SHADERS).toHaveLength(43);
		for (const { importName } of VISIBLE_READY_SHADERS) {
			expect(exported[packageEntry(importName)], importName).toContain(importName);
		}
		expect(VISIBLE_READY_SHADERS.filter(({ importName }) => needsThree(importName))).toHaveLength(7);
	});
});

describe('installCommand', () => {
	it('gives the command of each package manager', () => {
		expect(installCommand('npm')).toBe('npm install @voiji/threeui-svelte');
		expect(installCommand('pnpm')).toBe('pnpm add @voiji/threeui-svelte');
		expect(installCommand('bun')).toBe('bun add @voiji/threeui-svelte');
		expect(installCommand('yarn')).toBe('yarn add @voiji/threeui-svelte');
	});

	it('adds the peer packages only for a component that needs Three.js', () => {
		expect(installCommand('npm', 'CrtBackground')).toBe('npm install @voiji/threeui-svelte');
		expect(installCommand('pnpm', 'Gallery')).toBe('pnpm add @voiji/threeui-svelte three @threlte/core');
		expect(Object.keys(manifest.peerDependencies)).toEqual(expect.arrayContaining(['three', '@threlte/core']));
	});
});
```

Create `src/site/catalog/staticPages.test.ts`:

```ts
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { KOI_STUDIES_SOURCE_URL } from '#lib/iframes/koi-studies/koi.js';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import { STATIC_PAGES, staticCopyCommands, staticProps } from './staticPages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
// KoiStudies.svelte takes its default from this constant. The other nine components hold a string.
const CONSTANTS: Record<string, string> = { KOI_STUDIES_SOURCE_URL };

/** The URL prop of a component and its default, from the `$props()` line of its source. */
function urlDefault(importName: string): { prop: string; path: string } | undefined {
	const source = read(`src/lib/components/${importName}.svelte`);
	const match = source.match(/\b(sourceUrl|assetBaseUrl) = (?:'([^']+)'|(\w+))/);
	return match ? { prop: match[1], path: match[2] ?? CONSTANTS[match[3]] } : undefined;
}

describe('STATIC_PAGES', () => {
	it('lists each visible entry whose component has a URL prop, with the default of the component', () => {
		const defaults = VISIBLE_READY_SHADERS.flatMap((shader) => {
			const found = urlDefault(shader.importName);
			return found ? [[shader.id, found]] : [];
		});
		const listed = Object.entries(STATIC_PAGES).map(([id, { prop, path }]) => [id, { prop, path }]);
		expect(listed).toHaveLength(10);
		expect(Object.fromEntries(listed)).toEqual(Object.fromEntries(defaults));
	});

	it.each(Object.entries(STATIC_PAGES))('lists existing files for %s, and the page is one of them', (_id, page) => {
		for (const path of page.copies) expect(existsSync(join(root, 'static', path)), path).toBe(true);
		expect(page.copies).toContain(page.path.replace(/^\/|\/$/g, ''));
	});

	it('covers each local file that a page names', () => {
		let references = 0;
		for (const { copies } of Object.values(STATIC_PAGES)) {
			for (const html of copies.filter((path) => path.endsWith('.html'))) {
				const names = read(`static/${html}`).matchAll(
					/["'(]((?:[\w-]+\/)+[\w.-]+\.(?:png|jpe?g|webp|woff2|css|js))["')]/g
				);
				for (const [, name] of names) {
					// The import map of complete-shelf-v2.html sends these to a CDN.
					if (name.startsWith('three/addons/')) continue;
					const path = posix.join(posix.dirname(html), name);
					expect(existsSync(join(root, 'static', path)), path).toBe(true);
					expect(
						copies.some((copy) => path === copy || path.startsWith(`${copy}/`)),
						path
					).toBe(true);
					references += 1;
				}
			}
		}
		expect(references).toBeGreaterThan(20);
	});
});

describe('staticProps', () => {
	const href = (path: string) => `/base${path}`;

	it('gives the URL prop with the base path', () => {
		expect(staticProps('kage-landing-page', href)).toEqual({ sourceUrl: '/base/landing-pages/kage.html' });
		expect(staticProps('sketchbook', href)).toEqual({ assetBaseUrl: '/base/sketchbook/' });
	});

	it('gives no prop for an entry without static files', () => {
		expect(staticProps('crt', href)).toEqual({});
	});
});

describe('staticCopyCommands', () => {
	it('copies each file and folder into its parent folder', () => {
		expect(staticCopyCommands(STATIC_PAGES['kage-landing-page'])).toEqual([
			'mkdir -p static/landing-pages/',
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/',
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/secret-pathways-assets static/landing-pages/'
		]);
		expect(staticCopyCommands(STATIC_PAGES.sketchbook)).toEqual([
			'mkdir -p static/',
			'cp -R node_modules/@voiji/threeui-svelte/static/sketchbook static/'
		]);
	});
});
```

```bash
npx vitest run src/site/catalog/packageEntry src/site/catalog/staticPages
```

Expected: `Failed to resolve import "./packageEntry.js"` and `Failed to resolve import "./staticPages.js"`. `Test Files  2 failed (2)`.

- [ ] **Step 6: Write `packageEntry.ts` and `staticPages.ts`**

Create `src/site/catalog/packageEntry.ts`:

```ts
/** The npm package, as in package.json. */
export const PACKAGE_NAME = '@voiji/threeui-svelte';

/** The components that src/lib/three.ts exports. The root entry leaves them out, because they need Three.js. */
export const THREE_COMPONENTS: readonly string[] = [
	'OrbitalSphereBackground',
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
	'WarpFieldBackground',
	'Gallery',
	'AnimatedTopDock',
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
	'BookshelfScene',
	'TempleNightScene'
];

export type PackageManager = 'npm' | 'pnpm' | 'bun' | 'yarn';

const ADD_COMMANDS: Readonly<Record<PackageManager, string>> = {
	npm: 'npm install',
	pnpm: 'pnpm add',
	bun: 'bun add',
	yarn: 'yarn add'
};

export function needsThree(importName: string): boolean {
	return THREE_COMPONENTS.includes(importName);
}

/** The module that exports a component. */
export function packageEntry(importName: string): string {
	return needsThree(importName) ? `${PACKAGE_NAME}/three` : PACKAGE_NAME;
}

/** The install command. With the name of a component that needs Three.js, it adds the two optional peer packages. */
export function installCommand(manager: PackageManager, importName?: string): string {
	const peers = importName && needsThree(importName) ? ' three @threlte/core' : '';
	return `${ADD_COMMANDS[manager]} ${PACKAGE_NAME}${peers}`;
}
```

Create `src/site/catalog/staticPages.ts`:

```ts
// scripts/catalog-sources.mjs (plan 4c Task 2) loads this module in plain Node, so the value import names the .ts file.
import { PACKAGE_NAME } from './packageEntry.ts';

/** An entry whose component loads files from the public folder of the app. */
export type StaticPage = {
	/** The prop that holds the URL. */
	prop: 'sourceUrl' | 'assetBaseUrl';
	/** The default value of the prop, for an app at the root of its host. */
	path: string;
	/** The files and folders under `static/` that an app must copy. */
	copies: readonly string[];
};

export const STATIC_PAGES: Readonly<Record<string, StaticPage>> = {
	'kage-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/kage.html',
		copies: ['landing-pages/kage.html', 'landing-pages/secret-pathways-assets']
	},
	'complete-shelf-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/complete-shelf-v2.html',
		copies: ['landing-pages/complete-shelf-v2.html']
	},
	'bestsellers-book-showcase': {
		prop: 'sourceUrl',
		path: '/landing-pages/bestsellers-book-showcase.html',
		copies: ['landing-pages/bestsellers-book-showcase.html']
	},
	'sylva-hero': {
		prop: 'sourceUrl',
		path: '/landing-pages/inner-green-3d.html',
		copies: ['landing-pages/inner-green-3d.html', 'landing-pages/inner-green-assets']
	},
	'meng-to-sketchbook-landing-page': {
		prop: 'sourceUrl',
		path: '/landing-pages/meng-to-sketchbook.html',
		copies: ['landing-pages/meng-to-sketchbook.html', 'landing-pages/meng-to-sketchbook']
	},
	'spark-badge': { prop: 'sourceUrl', path: '/spark-badge.html', copies: ['spark-badge.html'] },
	landscape: { prop: 'sourceUrl', path: '/landscape.html', copies: ['landscape.html'] },
	'japanese-tower': { prop: 'sourceUrl', path: '/japanese-tower.html', copies: ['japanese-tower.html'] },
	'koi-studies': { prop: 'sourceUrl', path: '/synthralos-halftone.html', copies: ['synthralos-halftone.html'] },
	sketchbook: { prop: 'assetBaseUrl', path: '/sketchbook/', copies: ['sketchbook'] }
};

/** The URL prop with the base path of the site. Without it, the frame of the entry gives a 404 under a base path. */
export function staticProps(id: string, href: (path: string) => string): Record<string, string> {
	const page = STATIC_PAGES[id];
	return page ? { [page.prop]: href(page.path) } : {};
}

/** The shell commands that copy the files of a page from the installed package into `static/` of the app. */
export function staticCopyCommands(page: StaticPage): string[] {
	const folders = page.copies.map((path) => `static/${path.slice(0, path.lastIndexOf('/') + 1)}`);
	return [
		...new Set(folders.map((folder) => `mkdir -p ${folder}`)),
		// The target is the parent folder. If the target folder exists, "cp -R a/b c/b" makes c/b/b.
		...page.copies.map((path, index) => `cp -R node_modules/${PACKAGE_NAME}/static/${path} ${folders[index]}`)
	];
}
```

```bash
npx vitest run src/site/catalog/packageEntry src/site/catalog/staticPages
```

Expected: `Test Files  2 passed (2)`. `packageEntry.test.ts` holds 5 tests, and `staticPages.test.ts` holds 15 tests.

- [ ] **Step 7: Write the test of the usage text**

One test compiles the text of all 176 page states with the Svelte compiler.

Create `src/site/detail/usage.test.ts`:

```ts
import { compile, parse } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { controlsOf, defaultSettings, previewProps } from '../catalog/pageState.js';
import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { STATIC_PAGES } from '../catalog/staticPages.js';
import { usageText } from './usage.js';

const pages = VISIBLE_READY_SHADERS.flatMap((shader) =>
	(shader.variants?.length ? shader.variants : [undefined]).map((variant) => ({ shader, variant }))
);
const defaultsOf = (shader: ReadyShader, variant?: ShaderVariant) => defaultSettings(controlsOf(shader, variant));

/** The attribute names of the component in the text, from the Svelte parser. */
function attributesOf(text: string): string[] {
	const div = parse(text, { modern: true }).fragment.nodes.find((node) => node.type === 'RegularElement')!;
	const component = div.fragment.nodes.find((node) => node.type === 'Component')!;
	return component.attributes.map((attribute) => (attribute.type === 'Attribute' ? attribute.name : attribute.type));
}

describe('usageText', () => {
	it('gives a complete Svelte file', () => {
		const wireframe = getReadyShader('wireframe-forms');
		const variant = wireframe.variants![0];
		const text = usageText(wireframe, variant, defaultsOf(wireframe, variant));
		expect(text.split('\n').slice(0, 7)).toEqual([
			'<script lang="ts">',
			"\timport { WireframeForms } from '@voiji/threeui-svelte';",
			'</script>',
			'',
			'<div style="height: 480px">',
			'\t<WireframeForms',
			`\t\tvariant="${variant.props.variant}"`
		]);
		expect(text.endsWith('\t/>\n</div>\n')).toBe(true);
	});

	it('imports a Three.js component from the three entry', () => {
		const gallery = getReadyShader('gallery');
		expect(usageText(gallery, undefined, defaultsOf(gallery))).toContain(
			"import { Gallery } from '@voiji/threeui-svelte/three';"
		);
	});

	it('compiles for all 176 page states, with each prop of the page once and no unused key', () => {
		expect(pages).toHaveLength(176);
		for (const { shader, variant } of pages) {
			const settings = defaultsOf(shader, variant);
			const text = usageText(shader, variant, settings);
			const label = `${shader.id} / ${variant?.id}`;
			expect(compile(text, { runes: true }).warnings, label).toEqual([]);
			const page = STATIC_PAGES[shader.id];
			expect(attributesOf(text), label).toEqual([
				...(page ? [page.prop] : []),
				...Object.keys(previewProps(shader, variant, settings))
			]);
		}
	});

	it('prints the default URL of a static entry, without a base path', () => {
		const sketchbook = getReadyShader('sketchbook');
		expect(usageText(sketchbook, undefined, {})).toContain('\t<Sketchbook assetBaseUrl="/sketchbook/" />\n');
		const badge = getReadyShader('spark-badge');
		expect(usageText(badge, badge.variants?.[0], {})).toContain('sourceUrl="/spark-badge.html"');
	});

	const entry = (props: ShaderVariant['props'], controls: ReadyShader['controls']) => {
		const variant = { id: 'none', label: '', description: '', thumbnail: '', preview: '', props } as ShaderVariant;
		return { shader: { ...getReadyShader('crt'), controls } as ReadyShader, variant };
	};

	it('prints a range with its digits, and takes the default of a missing setting', () => {
		const range = { label: '', min: 0, max: 4, step: 0.01 };
		const { shader, variant } = entry({}, [
			{ ...range, key: 'speed', digits: 2, default: 1 },
			{ ...range, key: 'count', digits: 0, default: 3 }
		]);
		const text = usageText(shader, variant, { speed: 1.5 });
		expect(text).toContain('\t\tspeed={1.50}\n');
		expect(text).toContain('\t\tcount={3}\n');
	});

	it.each([
		['plain text — #ff0000', 'label="plain text — #ff0000"'],
		['say "hi"', 'label={"say \\"hi\\""}'],
		['{value}', 'label={"{value}"}'],
		['A &amp; B', 'label={"A &amp; B"}'],
		['two\nlines', 'label={"two\\nlines"}']
	])('prints the text %j so that Svelte reads the same value', (value, printed) => {
		const { shader, variant } = entry({ loop: true, size: 2 }, [
			{ kind: 'text', key: 'label', label: '', default: '' }
		]);
		const text = usageText(shader, variant, { label: value });
		expect(text).toContain(`\t\tloop={true}\n\t\tsize={2}\n\t\t${printed}\n`);
		expect(() => compile(text, { runes: true })).not.toThrow();
	});
});
```

```bash
npx vitest run src/site/detail/usage
```

Expected: `Failed to resolve import "./usage.js"`, and `Test Files  1 failed (1)`.

- [ ] **Step 8: Write `usage.ts`**

Create `src/site/detail/usage.ts`:

```ts
import type { ReadyShader, ShaderControl, ShaderVariant } from '../catalog/data.js';
import { packageEntry } from '../catalog/packageEntry.js';
import {
	controlsOf,
	defaultSettings,
	previewProps,
	type PreviewSettings,
	type PropValue
} from '../catalog/pageState.js';
import { staticProps } from '../catalog/staticPages.js';

/** A quoted Svelte attribute reads "{" as an expression and "&" as an entity. */
const UNSAFE_IN_ATTRIBUTE = /["{}&<>\r\n]/;

function formatProp(key: string, value: PropValue, control: ShaderControl | undefined): string {
	if (control && (control.kind === undefined || control.kind === 'range')) {
		return `${key}={${Number(value).toFixed(control.digits)}}`;
	}
	if (typeof value !== 'string') return `${key}={${value}}`;
	return UNSAFE_IN_ATTRIBUTE.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`;
}

/** The text of the Usage tab: a complete Svelte file that shows the component with the current settings. */
export function usageText(shader: ReadyShader, variant: ShaderVariant | undefined, settings: PreviewSettings): string {
	const controls = controlsOf(shader, variant);
	const byKey = new Map(controls.map((control) => [control.key, control]));
	const props = {
		...staticProps(shader.id, (path) => path),
		...previewProps(shader, variant, { ...defaultSettings(controls), ...settings })
	};
	const attributes = Object.entries(props).map(([key, value]) => formatProp(key, value, byKey.get(key)));
	const name = shader.importName;
	const element =
		attributes.length > 1
			? [`\t<${name}`, ...attributes.map((attribute) => `\t\t${attribute}`), '\t/>']
			: [`\t<${[name, ...attributes].join(' ')} />`];
	return [
		'<script lang="ts">',
		`\timport { ${name} } from '${packageEntry(name)}';`,
		'</script>',
		'',
		'<div style="height: 480px">',
		...element,
		'</div>',
		''
	].join('\n');
}
```

```bash
npx vitest run src/site/detail/usage
```

Expected: `Test Files  1 passed (1)`, with 10 tests.

- [ ] **Step 9: Add the four modules to the Node test**

It replaces 1 text:

```bash
python3 - <<'PY'
path = 'src/site/siteModules.ssr.test.ts'
text = open(path).read()


def replace(old, new):
    global text
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)


replace(
    """				'./catalog/publicShaders.ts',
""",
    """				'./catalog/publicShaders.ts',
				'./catalog/pageState.ts',
				'./catalog/packageEntry.ts',
				'./catalog/staticPages.ts',
				'./detail/usage.ts',
""",
)
open(path, 'w').write(text)
PY
```

```bash
npx vitest run src/site/siteModules
```

Expected: `Test Files  1 passed (1)`.

- [ ] **Step 10: Check the types and run all tests**

```bash
npm run check 2>&1 | tail -1
```

Expected: a line that ends with `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

```bash
npm test 2>&1 | grep -E "Test Files|Tests "
```

Expected: every test file passes, and no test fails.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the page state, static page, package entry and usage text modules" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 2: Source lists, source loader and copy bundles

This task adds the data of the Code tab. A script walks the imports of each visible component and writes a list of its files with size, line count and hash. When the page asks for a file, the browser loads its text. The copy bundles of React move to `src/site/detail/copyBundles.ts` and describe the npm package.

**Files:**
- Create:
  - `src/site/code/language.ts`
  - `src/site/catalog/sources.ts`
  - `scripts/catalog-sources.mjs`
  - `scripts/generate-catalog-sources.mjs`
  - `src/site/catalog/sources.generated.ts` (written by the script)
  - `src/site/detail/loadSource.ts`
- Move: `legacy/src/components/buildCopyBundles.js` to `src/site/detail/copyBundles.ts`, in its own commit. Then rewrite it.
- Modify:
  - `package.json` (one script line)
  - `src/site/siteModules.ssr.test.ts` (five lines)
- Test:
  - `src/site/catalog/sources.test.ts`
  - `src/site/detail/loadSource.test.ts`
  - `src/site/detail/copyBundles.test.ts`

**Interfaces:**
- Consumes, from Task 1: `STATIC_PAGES` and `staticCopyCommands` from `staticPages.ts`. `PACKAGE_NAME`, `packageEntry`, `needsThree` and `installCommand` from `packageEntry.ts`. `usageText` in a test.
- Consumes, from plan 4b: `siteHref` from `src/site/shell/siteUrl.ts`.
- Produces, in `src/site/code/language.ts`: `type SyntaxLanguage = 'svelte' | 'typescript' | 'javascript' | 'html' | 'css' | 'glsl' | 'shader-javascript' | 'text'`
- Produces, in `src/site/catalog/sources.ts`:
  - `type SourceRole = 'component' | 'renderer' | 'page' | 'style' | 'support'`
  - `type SourceFile = { path: string; language: SyntaxLanguage; role: SourceRole; bytes: number; lines: number; sha256: string; url?: string }`
  - `type SourceAsset = { path: string; mimeType: string; bytes: number; sha256: string }`
  - `entrySources(id: string): { files: readonly SourceFile[]; assets: readonly SourceAsset[] }`. It throws for an id without a list.
- Produces, in `src/site/detail/loadSource.ts`: `MAX_SHOWN_SOURCE_BYTES = 1_000_000`, `isShown(file: Pick<SourceFile, 'bytes'>): boolean` and `loadSource(file: SourceFile): Promise<string>`
- Produces, in `src/site/detail/copyBundles.ts`:
  - `type LoadedSource = SourceFile & { code?: string }`
  - `buildCodeBundle({ shader, variant, usage, files, assets }): string`, with `files: readonly LoadedSource[]`. If a shown file has no code, it throws.
  - `buildCopyPrompt({ shader, variant, usage, files, assets, siteRoot, pageUrl }): string`
- Produces: the command `npm run catalog:sources`.

Run every command from the repository root.

- [ ] **Step 1: Move the copy bundles in their own commit**

```bash
git mv legacy/src/components/buildCopyBundles.js src/site/detail/copyBundles.ts
```

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Move the copy bundles from legacy" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

The moved file has no types yet, so `npm run check` fails until Step 9.

- [ ] **Step 2: Write the type modules**

Create `src/site/code/language.ts`:

```ts
/**
 * The languages of the shipped source files. `shader-javascript` is a TypeScript or JavaScript file
 * that holds GLSL in template strings.
 */
export type SyntaxLanguage =
	'svelte' | 'typescript' | 'javascript' | 'html' | 'css' | 'glsl' | 'shader-javascript' | 'text';
```

Create `src/site/catalog/sources.ts`:

```ts
import type { SyntaxLanguage } from '../code/language.js';
import { ENTRY_SOURCES, SOURCE_ASSETS, SOURCE_FILES } from './sources.generated.js';

export type SourceRole = 'component' | 'renderer' | 'page' | 'style' | 'support';

/** A text file that a component needs. */
export type SourceFile = {
	/** The repository path, such as src/lib/components/CrtBackground.svelte. */
	path: string;
	language: SyntaxLanguage;
	role: SourceRole;
	bytes: number;
	lines: number;
	sha256: string;
	/** The site path of a file in `static/`, such as /spark-badge.html. */
	url?: string;
};

/** A binary file that a component needs. */
export type SourceAsset = { path: string; mimeType: string; bytes: number; sha256: string };

const STATIC_FOLDER = 'static/';
const FILES: readonly SourceFile[] = SOURCE_FILES.map((file) =>
	file.path.startsWith(STATIC_FOLDER) ? { ...file, url: file.path.slice(STATIC_FOLDER.length - 1) } : file
);

/** The files and the assets of a visible entry. The component file is first. */
export function entrySources(id: string): { files: readonly SourceFile[]; assets: readonly SourceAsset[] } {
	const entry = ENTRY_SOURCES[id];
	if (!entry) throw new Error(`No source list for the entry ${id}`);
	return {
		files: entry.files.map((index) => FILES[index]),
		assets: entry.assets.map((index) => SOURCE_ASSETS[index])
	};
}
```

- [ ] **Step 3: Write the test of the source lists**

`COUNTS` pins the number of files and of binary files for each entry. The tests of the parts show that the walk throws for a path or a name that it cannot resolve.

Create `src/site/catalog/sources.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
	catalogSources,
	languageOf,
	PAGE_HOSTS,
	pageIndex,
	parseModule,
	renderCatalogSources,
	resolveImport,
	roleOf,
	styleImports
} from '../../../scripts/catalog-sources.mjs';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import { entrySources } from './sources.js';
import { STATIC_PAGES } from './staticPages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const pathsOf = (id: string) => entrySources(id).files.map((file) => file.path);
const neuformPages = (id: string) =>
	pathsOf(id)
		.filter((path) => path.startsWith('src/lib/neuform/sources/'))
		.map((path) => path.slice('src/lib/neuform/sources/'.length));

/** The number of files and of assets. If a change of a component is right, update its line. */
const COUNTS: Record<string, [files: number, assets: number]> = {
	'kage-landing-page': [11, 14],
	'complete-shelf-landing-page': [9, 0],
	'bestsellers-book-showcase': [9, 0],
	'sylva-hero': [10, 3],
	'meng-to-sketchbook-landing-page': [7, 17],
	'predictive-arc': [33, 0],
	'liquid-form': [7, 0],
	crt: [8, 0],
	'energy-orb': [9, 0],
	'spark-badge': [4, 0],
	elements: [15, 0],
	'typography-vortex': [6, 1],
	'semantic-bloom': [6, 0],
	'globe-study': [7, 0],
	'gallery-heading': [7, 0],
	'star-portal': [19, 0],
	'rectangle-buttons': [33, 0],
	'circle-buttons': [3, 0],
	'liquid-metal-button': [5, 0],
	'character-carousel': [7, 0],
	gallery: [10, 5],
	'sylva-living-world': [6, 0],
	'temple-night': [7, 0],
	landscape: [5, 0],
	'japanese-tower': [5, 0],
	bookshelf: [5, 0],
	'structure-flow': [53, 0],
	'warp-field': [13, 0],
	'engraved-certificate': [7, 0],
	'woven-cloth': [13, 0],
	'performance-gauges': [7, 0],
	'uplink-loader': [4, 0],
	'koi-studies': [5, 0],
	'article-headings': [22, 1],
	'animated-top-dock': [14, 1],
	sketchbook: [5, 17],
	'constellation-field': [24, 0],
	'portal-field': [25, 0],
	'diagnostics-panel': [8, 0],
	'skeuomorphic-toggle': [27, 0],
	'matrix-field': [16, 0],
	'wireframe-forms': [8, 0],
	'brand-orbs': [7, 0]
};

describe('the source lists', () => {
	it('match the source files. If it fails, run npm run catalog:sources', () => {
		const committed = read('src/site/catalog/sources.generated.ts');
		expect(committed === renderCatalogSources(catalogSources()), 'run npm run catalog:sources').toBe(true);
	});

	it('hold the pinned number of files for each of the 43 visible entries', () => {
		expect(Object.keys(COUNTS)).toHaveLength(43);
		const counts = VISIBLE_READY_SHADERS.map(({ id }) => {
			const { files, assets } = entrySources(id);
			return [id, [files.length, assets.length]];
		});
		expect(Object.fromEntries(counts)).toEqual(COUNTS);
	});

	it('start with the component file, and name no file twice', () => {
		for (const { id, importName } of VISIBLE_READY_SHADERS) {
			const { files, assets } = entrySources(id);
			expect(files[0].path).toBe(`src/lib/components/${importName}.svelte`);
			expect(files[0].role).toBe('component');
			const paths = [...files, ...assets].map((file) => file.path);
			expect(new Set(paths).size, id).toBe(paths.length);
			expect(paths.filter((path) => /\.test\.|test-utils/.test(path))).toEqual([]);
		}
	});

	it('list only the pages that a component uses from a host module', () => {
		expect(neuformPages('wireframe-forms')).toEqual(['wireframe-forms.html']);
		expect(neuformPages('performance-gauges')).toEqual(['performance-gauges.html']);
		expect(neuformPages('gallery-heading')).toEqual(['gallery-heading.html']);
		expect(neuformPages('star-portal')).toHaveLength(6);
		expect(neuformPages('structure-flow')).toHaveLength(9);
		// CrtBackground.svelte imports no host module.
		expect(neuformPages('crt')).toEqual([]);
	});

	it('give the site path of a static file, and no url for a library file', () => {
		const files = entrySources('spark-badge').files;
		expect(files.find((file) => file.path === 'static/spark-badge.html')?.url).toBe('/spark-badge.html');
		expect(files[0]).not.toHaveProperty('url');
	});

	it('hold the files and the binary files of each static entry', () => {
		for (const [id, { copies }] of Object.entries(STATIC_PAGES)) {
			const { files, assets } = entrySources(id);
			const paths = [...files, ...assets].map((file) => file.path);
			for (const copy of copies) {
				expect(
					paths.some((path) => path === `static/${copy}` || path.startsWith(`static/${copy}/`)),
					copy
				).toBe(true);
			}
		}
		expect(entrySources('sketchbook').assets.map((asset) => asset.mimeType)).toContain('font/woff2');
	});

	it('throw for an entry without a list', () => {
		expect(() => entrySources('orbital-sphere')).toThrow('No source list for the entry orbital-sphere');
	});
});

describe('parseModule', () => {
	const imports = (path: string, text: string) => parseModule(path, text).imports;

	it('finds the imports of a Svelte file, and marks the type names', () => {
		const text = [
			'<script lang="ts" module>',
			"	import type { A } from './a.js';",
			'</script>',
			'<script lang="ts">',
			"	import { b as c, type D } from './b.js';",
			"	import page from './page.html?raw';",
			'</script>',
			'<style>.x { background: url("./x.png"); }</style>'
		].join('\n');
		expect(imports('src/lib/X.svelte', text)).toEqual([
			{ specifier: './x.png', names: null },
			{ specifier: './a.js', names: [] },
			{ specifier: './b.js', names: [{ imported: 'b', local: 'c' }] },
			{ specifier: './page.html?raw', names: [{ imported: 'default', local: 'page' }] }
		]);
	});

	it('finds import(), new URL(), an export from a module and an import type', () => {
		const text = [
			"const load = () => import('./lazy.js');",
			"const url = new URL('./image.webp', import.meta.url);",
			"export { x } from './x.js';",
			"export type T = import('./types.js').T;",
			"const html = '</script>';"
		].join('\n');
		expect(imports('src/lib/x.ts', text).map((item) => item.specifier)).toEqual([
			'./lazy.js',
			'./image.webp',
			'./x.js',
			'./types.js'
		]);
	});

	it('throws for an import() without a fixed path', () => {
		expect(() => imports('src/lib/x.ts', 'const load = (name: string) => import(name);')).toThrow(
			'src/lib/x.ts: an import() without a fixed path'
		);
	});

	it('finds the local files of a stylesheet', () => {
		const css = [
			"@import './base.css';",
			'/* url(./comment.png) */',
			".a { src: url(fonts/a.woff2) format('woff2'); background: url( './b.png' ) }",
			'.b { background: url("data:image/svg+xml,%3Csvg xmlns=\'x\'%3E"), url(#cut), url(https://x.test/c.png) }'
		].join('\n');
		expect(styleImports(css).map((item) => item.specifier)).toEqual(['./base.css', './fonts/a.woff2', './b.png']);
	});
});

describe('resolveImport', () => {
	const exists = (path: string) => ['src/lib/a/x.ts', 'src/lib/b.svelte.ts', 'src/lib/c.html'].includes(path);

	it('resolves .js to .ts, #lib and a query', () => {
		expect(resolveImport('src/lib/a/y.ts', './x.js', exists)).toBe('src/lib/a/x.ts');
		expect(resolveImport('src/lib/a/y.ts', '../b.svelte.js', exists)).toBe('src/lib/b.svelte.ts');
		expect(resolveImport('src/lib/a/y.ts', '#lib/c.html?raw', exists)).toBe('src/lib/c.html');
	});

	it('gives null for a package, and throws for a missing file', () => {
		expect(resolveImport('src/lib/a/y.ts', 'three', exists)).toBeNull();
		expect(() => resolveImport('src/lib/a/y.ts', './gone.js', exists)).toThrow('src/lib/a/y.ts: cannot find ./gone.js');
	});
});

describe('pageIndex', () => {
	const host = PAGE_HOSTS[1];
	const pages = pageIndex(host, read(host));

	it('follows an export to its effects and to their pages', () => {
		const gauges = ['src/lib/neuform/sources/performance-gauges.html'];
		expect([...pages('PERFORMANCE_GAUGE_VARIANTS')]).toEqual(gauges);
		expect([...pages('EFFECTS.performanceGaugesBoost')]).toEqual(gauges);
		expect([...pages('buildFocusedDocument')]).toEqual([]);
	});

	it('throws for an unknown effect, an unknown export and a use of all effects', () => {
		expect(() => pages('EFFECTS.gone')).toThrow(`${host}: no declaration of EFFECTS.gone`);
		expect(() => pages('GONE')).toThrow(`${host}: no declaration of GONE`);
		const text = 'export const EFFECTS = {} as const;\nexport const ALL = Object.keys(EFFECTS);';
		expect(() => pageIndex(host, text)('ALL')).toThrow(`${host}: ALL uses all of EFFECTS`);
	});
});

describe('roles and languages', () => {
	it.each([
		['src/lib/components/CrtBackground.svelte', 'component'],
		['src/lib/renderers/crt/crtRenderer.ts', 'renderer'],
		['src/lib/neuform/sources/flow-field.html', 'page'],
		['static/landing-pages/secret-pathways-assets/fonts.css', 'style'],
		['static/landing-pages/secret-pathways-assets/three.min.js', 'support'],
		['src/lib/attachments/splitProps.ts', 'support']
	])('gives %s the role %s', (path, role) => {
		expect(roleOf(path)).toBe(role);
	});

	it('marks a library script with GLSL, and no other file', () => {
		const glsl = 'const shader = `void main() { gl_FragColor = vec4(1.0); }`;';
		expect(languageOf('src/lib/renderers/a.ts', glsl)).toBe('shader-javascript');
		expect(languageOf('src/lib/renderers/a.ts', 'const a = 1;')).toBe('typescript');
		expect(languageOf('src/lib/components/A.svelte', glsl)).toBe('svelte');
		expect(languageOf('static/three.min.js', glsl)).toBe('javascript');
	});
});
```

```bash
npx vitest run src/site/catalog/sources
```

Expected: `Failed to resolve import "../../../scripts/catalog-sources.mjs"`, and `Test Files  1 failed (1)`.

- [ ] **Step 4: Write the scripts**

The Svelte parser reads both the `.svelte` files and the TypeScript modules. For the three Neuform host modules, the walk follows the names that each file imports. It keeps only the pages that those names use.

Create `scripts/catalog-sources.mjs`:

```js
// The source files of each visible catalog entry, for the Code tab and the copy bundles.
// scripts/generate-catalog-sources.mjs writes the result, and src/site/catalog/sources.test.ts compares it.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import { READY_SHADERS } from '#site/catalog/data.ts';
import { STATIC_PAGES } from '#site/catalog/staticPages.ts';

/** @typedef {import('#site/catalog/sources.ts').SourceFile} SourceFile */
/** @typedef {import('#site/catalog/sources.ts').SourceAsset} SourceAsset */
/** @typedef {{ type: string, [key: string]: any }} AstNode */
/** @typedef {{ imported: string, local: string }} ImportedName */
/**
 * One import. `names` holds the value names, without the type names. It is null for an import that
 * takes the whole module or an unknown part of it.
 * @typedef {{ specifier: string, names: ImportedName[] | null }} ModuleImport
 */
/** @typedef {{ imports: ModuleImport[], ast: AstNode | null }} ParsedModule */
/** @typedef {{ files: Omit<SourceFile, 'url'>[], assets: SourceAsset[], entries: Record<string, { files: number[], assets: number[] }> }} CatalogSources */

// Vite rewrites new URL('..', import.meta.url) in a test, so this takes the folder of the file.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The modules that import every HTML page of their group. An entry lists only the pages that it uses. */
export const PAGE_HOSTS = ['src/lib/neuform/batch.ts', 'src/lib/neuform/isolated.ts', 'src/lib/neuform/craft.ts'];

/** @type {Record<string, SourceFile['language']>} */
const LANGUAGES = {
	'.svelte': 'svelte',
	'.ts': 'typescript',
	'.js': 'javascript',
	'.html': 'html',
	'.svg': 'html',
	'.css': 'css'
};

/** @type {Record<string, string>} */
const MIME_TYPES = {
	'.jpg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2'
};

const GLSL = /\bgl_(?:FragColor|FragCoord|Position)\b|\bvoid\s+main\s*\(/;

/** @param {string} path */
const read = (path) => readFileSync(join(ROOT, path));
/** @param {string} path */
const readText = (path) => read(path).toString('utf8');
/** @param {string} path */
const isFile = (path) => existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile();

/**
 * Calls `visit` for each node below `value`. A visitor that returns false skips the children.
 * @param {unknown} value
 * @param {(node: AstNode) => boolean | void} visit
 */
function walk(value, visit) {
	if (Array.isArray(value)) {
		for (const item of value) walk(item, visit);
	} else if (value && typeof value === 'object') {
		const node = /** @type {AstNode} */ (value);
		if (typeof node.type === 'string' && visit(node) === false) return;
		for (const child of Object.values(node)) walk(child, visit);
	}
}

/**
 * The files that a stylesheet names with `@import` and `url()`.
 * @param {string} css
 * @returns {ModuleImport[]}
 */
export function styleImports(css) {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const found = text.matchAll(/@import\s+(["'])(.*?)\1|\burl\(\s*(?:(["'])(.*?)\3|([^"')\s]+))\s*\)/g);
	return [...found]
		.map((match) => match[2] ?? match[4] ?? match[5])
		.filter((path) => !/^(?:[a-z]+:|\/|#|%23)/i.test(path))
		.map((path) => ({ specifier: path.startsWith('.') ? path : `./${path}`, names: null }));
}

/**
 * The imports of a file. A page in src/lib is one self-contained HTML text, so it has none.
 * @param {string} path
 * @param {string} text
 * @returns {ParsedModule}
 */
export function parseModule(path, text) {
	const extension = extname(path);
	if (extension === '.css') return { imports: styleImports(text), ast: null };
	if (!['.svelte', '.ts', '.js'].includes(extension)) return { imports: [], ast: null };

	if (path.endsWith('.d.ts')) {
		// The parser does not read a declaration file. The ones in src/lib import nothing.
		if (/^\s*(?:import|export)\b.*\bfrom\b|\bimport\(/m.test(text))
			throw new Error(`${path}: imports are not followed here`);
		return { imports: [], ast: null };
	}

	// The Svelte parser reads a TypeScript module as the script of a component, so one parser serves all files.
	const component =
		extension === '.svelte' ? text : `<script lang="ts">\n${text.replaceAll('</script', '<\\/script')}\n</script>`;
	const ast = /** @type {AstNode} */ (/** @type {unknown} */ (parse(component, { modern: true, filename: path })));
	/** @type {ModuleImport[]} */
	const imports = ast.css ? styleImports(ast.css.content.styles) : [];

	walk([ast.module, ast.instance, ast.fragment], (node) => {
		if (node.type === 'ImportDeclaration') {
			const values = node.specifiers.filter(
				(/** @type {AstNode} */ item) => node.importKind !== 'type' && item.importKind !== 'type'
			);
			const whole = values.some((/** @type {AstNode} */ item) => item.type === 'ImportNamespaceSpecifier');
			imports.push({
				specifier: node.source.value,
				names: whole
					? null
					: values.map((/** @type {AstNode} */ item) => ({
							imported: item.imported?.name ?? 'default',
							local: item.local.name
						}))
			});
		} else if ((node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') && node.source) {
			imports.push({ specifier: node.source.value, names: node.exportKind === 'type' ? [] : null });
		} else if (node.type === 'ImportExpression') {
			if (typeof node.source.value !== 'string') throw new Error(`${path}: an import() without a fixed path`);
			imports.push({ specifier: node.source.value, names: null });
		} else if (node.type === 'TSImportType') {
			imports.push({ specifier: node.argument.value ?? node.argument.literal?.value, names: [] });
		} else if (
			node.type === 'NewExpression' &&
			node.callee.name === 'URL' &&
			node.arguments[1]?.object?.type === 'MetaProperty'
		) {
			if (typeof node.arguments[0].value !== 'string') throw new Error(`${path}: a new URL() without a fixed path`);
			imports.push({ specifier: node.arguments[0].value, names: null });
		}
	});
	return { imports, ast };
}

/**
 * The repository path of an import, or null for an import from an npm package.
 * @param {string} from
 * @param {string} specifier
 * @param {(path: string) => boolean} [exists]
 * @returns {string | null}
 */
export function resolveImport(from, specifier, exists = isFile) {
	const [path] = specifier.split('?');
	let target;
	if (path.startsWith('#lib/')) target = `src/lib/${path.slice('#lib/'.length)}`;
	else if (path.startsWith('.')) target = posix.join(posix.dirname(from), path);
	else return null;
	const found = [target, target.replace(/\.js$/, '.ts')].find(exists);
	if (!found) throw new Error(`${from}: cannot find ${specifier}`);
	return found;
}

/**
 * The names that a file takes from the EFFECTS object, such as `wireframeForms` of `EFFECTS.wireframeForms`.
 * @param {string} path
 * @param {AstNode} ast
 * @param {string} local
 * @returns {string[]}
 */
function effectNames(path, ast, local) {
	/** @type {string[]} */
	const names = [];
	walk(ast, (node) => {
		if (node.type === 'ImportDeclaration') return false;
		if (node.type === 'MemberExpression' && node.object.name === local && !node.computed) {
			names.push(node.property.name);
			return false;
		}
		if (node.type === 'Identifier' && node.name === local) {
			throw new Error(`${path}: ${local} is used without a fixed effect name`);
		}
	});
	return names;
}

/**
 * Finds the pages of a host module by the names that its importers use.
 * @param {string} host
 * @param {string} text
 * @returns {(name: string) => Set<string>} Gives the pages of an export, or of an effect as `EFFECTS.name`.
 */
export function pageIndex(host, text) {
	const { ast } = parseModule(host, text);
	/** @type {Map<string, string>} The page of each imported identifier. */
	const pages = new Map();
	/** @type {Map<string, AstNode>} */
	const declarations = new Map();
	for (const node of ast?.instance.content.body ?? []) {
		if (node.type === 'ImportDeclaration' && /\.html\?raw$/.test(node.source.value)) {
			const page = resolveImport(host, node.source.value);
			if (page) pages.set(node.specifiers[0].local.name, page);
		}
		const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
		if (declaration?.type === 'VariableDeclaration') {
			for (const item of declaration.declarations) declarations.set(item.id.name, item.init);
		} else if (declaration?.id?.name) declarations.set(declaration.id.name, declaration);
	}
	let effects = declarations.get('EFFECTS');
	while (effects && effects.type !== 'ObjectExpression') effects = effects.expression;
	for (const property of effects?.properties ?? []) {
		if (property.type !== 'Property') throw new Error(`${host}: EFFECTS holds a part without a fixed name`);
		declarations.set(`EFFECTS.${property.key.name}`, property.value);
	}

	return (name) => {
		/** @type {Set<string>} */
		const found = new Set();
		const seen = new Set();
		/** @param {string} current */
		const follow = (current) => {
			if (seen.has(current)) return;
			seen.add(current);
			const declaration = declarations.get(current);
			if (!declaration) throw new Error(`${host}: no declaration of ${current}`);
			walk(declaration, (node) => {
				if (node.type === 'MemberExpression' && node.object.name === 'EFFECTS' && !node.computed) {
					follow(`EFFECTS.${node.property.name}`);
					return false;
				}
				if (node.type !== 'Identifier') return;
				if (node.name === 'EFFECTS') throw new Error(`${host}: ${current} uses all of EFFECTS`);
				const page = pages.get(node.name);
				if (page) found.add(page);
				else if (declarations.has(node.name)) follow(node.name);
			});
		};
		follow(name);
		return found;
	};
}

/** @type {Map<string, ParsedModule>} */
const parsedModules = new Map();
/** @param {string} path */
function parsedModule(path) {
	let parsed = parsedModules.get(path);
	if (!parsed) parsedModules.set(path, (parsed = parseModule(path, LANGUAGES[extname(path)] ? readText(path) : '')));
	return parsed;
}

/** @type {Map<string, (name: string) => Set<string>>} */
const pageIndexes = new Map();
/** @param {string} host */
function pagesOf(host) {
	let index = pageIndexes.get(host);
	if (!index) pageIndexes.set(host, (index = pageIndex(host, readText(host))));
	return index;
}

/**
 * The files that a component needs, by its imports. The component is first.
 * @param {string} component
 * @returns {string[]}
 */
export function sourcePaths(component) {
	const found = new Set([component]);
	// A Set gives the paths that the loop adds, so this is a breadth-first walk.
	for (const path of found) {
		const { imports, ast } = parsedModule(path);
		for (const { specifier, names } of imports) {
			const target = resolveImport(path, specifier);
			if (!target) continue;
			if (PAGE_HOSTS.includes(path) && target.endsWith('.html')) continue;
			found.add(target);
			const types = target.replace(/\.js$/, '.d.ts');
			if (types !== target && isFile(types)) found.add(types);
			if (!PAGE_HOSTS.includes(target)) continue;
			if (!names || !ast) throw new Error(`${path}: imports ${target} without a list of names`);
			for (const { imported, local } of names) {
				const keys =
					imported === 'EFFECTS' ? effectNames(path, ast, local).map((name) => `EFFECTS.${name}`) : [imported];
				for (const key of keys) for (const page of pagesOf(target)(key)) found.add(page);
			}
		}
	}
	return [...found];
}

/**
 * The files below a path of `static/`, as repository paths.
 * @param {string} path
 * @returns {string[]}
 */
function staticFiles(path) {
	if (isFile(path)) return [path];
	return readdirSync(join(ROOT, path))
		.filter((name) => name !== '.DS_Store')
		.sort()
		.flatMap((name) => staticFiles(`${path}/${name}`));
}

/**
 * @param {string} path
 * @returns {SourceFile['role']}
 */
export function roleOf(path) {
	if (path.endsWith('.html')) return 'page';
	if (path.endsWith('.css')) return 'style';
	if (path.startsWith('src/lib/components/')) return 'component';
	return /^src\/lib\/(?:dom|iframes|neuform|renderers|scenes)\//.test(path) ? 'renderer' : 'support';
}

/**
 * @param {string} path
 * @param {string} text
 * @returns {SourceFile['language']}
 */
export function languageOf(path, text) {
	const language = LANGUAGES[extname(path)] ?? 'text';
	const script = path.startsWith('src/lib/') && (language === 'typescript' || language === 'javascript');
	return script && GLSL.test(text) ? 'shader-javascript' : language;
}

/** @param {Buffer} content */
const facts = (content) => ({
	bytes: content.length,
	sha256: createHash('sha256').update(content).digest('hex')
});

/**
 * @param {string} path
 * @returns {Omit<SourceFile, 'url'>}
 */
function sourceFile(path) {
	const content = read(path);
	const text = content.toString('utf8');
	const { bytes, sha256 } = facts(content);
	const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
	return { path, language: languageOf(path, text), role: roleOf(path), bytes, lines, sha256 };
}

/**
 * @param {string} path
 * @returns {SourceAsset}
 */
function sourceAsset(path) {
	const mimeType = MIME_TYPES[extname(path)];
	if (!mimeType) throw new Error(`${path}: no language and no MIME type for this extension`);
	return { path, mimeType, ...facts(read(path)) };
}

/**
 * The files and the assets of all visible entries. Entries share files, so an entry holds indexes.
 * @returns {CatalogSources}
 */
export function catalogSources() {
	/** @type {Map<string, number>} */
	const fileIndexes = new Map();
	/** @type {Map<string, number>} */
	const assetIndexes = new Map();
	/** @type {CatalogSources['entries']} */
	const entries = {};
	for (const shader of READY_SHADERS.filter((item) => !item.variantOf)) {
		const copies = STATIC_PAGES[shader.id]?.copies ?? [];
		const paths = [
			...sourcePaths(`src/lib/components/${shader.importName}.svelte`),
			...copies.flatMap((path) => staticFiles(`static/${path}`))
		];
		/** @type {{ files: number[], assets: number[] }} */
		const entry = { files: [], assets: [] };
		for (const path of paths) {
			const isText = extname(path) in LANGUAGES;
			const indexes = isText ? fileIndexes : assetIndexes;
			if (!indexes.has(path)) indexes.set(path, indexes.size);
			(isText ? entry.files : entry.assets).push(/** @type {number} */ (indexes.get(path)));
		}
		entries[shader.id] = entry;
	}
	return { files: [...fileIndexes.keys()].map(sourceFile), assets: [...assetIndexes.keys()].map(sourceAsset), entries };
}

/**
 * The text of src/site/catalog/sources.generated.ts.
 * @param {CatalogSources} sources
 * @returns {string}
 */
export function renderCatalogSources({ files, assets, entries }) {
	/** @param {unknown[]} items */
	const list = (items) => items.map((item) => `\t${JSON.stringify(item)}`).join(',\n');
	return [
		'// Generated by `npm run catalog:sources` from the imports of each component. Do not edit by hand.',
		"import type { SourceAsset, SourceFile } from './sources.js';",
		'',
		"export const SOURCE_FILES: readonly Omit<SourceFile, 'url'>[] = [",
		list(files),
		'];',
		'',
		'export const SOURCE_ASSETS: readonly SourceAsset[] = [',
		list(assets),
		'];',
		'',
		'/** The indexes of the files and the assets of each visible entry. The component file is first. */',
		'export const ENTRY_SOURCES: Readonly<Record<string, { files: readonly number[]; assets: readonly number[] }>> = {',
		Object.entries(entries)
			.map(([id, entry]) => `\t${JSON.stringify(id)}: ${JSON.stringify(entry)}`)
			.join(',\n'),
		'};',
		''
	].join('\n');
}
```

Create `scripts/generate-catalog-sources.mjs`:

```js
// Writes src/site/catalog/sources.generated.ts. Run it with `npm run catalog:sources`.
import { writeFileSync } from 'node:fs';
import { catalogSources, renderCatalogSources } from './catalog-sources.mjs';

const sources = catalogSources();
writeFileSync(new URL('../src/site/catalog/sources.generated.ts', import.meta.url), renderCatalogSources(sources));
console.log(
	`wrote src/site/catalog/sources.generated.ts: ${Object.keys(sources.entries).length} entries, ` +
		`${sources.files.length} files, ${sources.assets.length} assets`
);
```

Add the command to `package.json`. It replaces 1 text:

```bash
python3 - <<'PY'
path = 'package.json'
text = open(path).read()


def replace(old, new):
    global text
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)


replace(
    """    "catalog:contract": "node scripts/generate-catalog-contract.mjs",
""",
    """    "catalog:contract": "node scripts/generate-catalog-contract.mjs",
    "catalog:sources": "node scripts/generate-catalog-sources.mjs",
""",
)
open(path, 'w').write(text)
PY
```

- [ ] **Step 5: Write the generated file**

```bash
npm run catalog:sources | tail -1
```

Expected: `wrote src/site/catalog/sources.generated.ts: 43 entries, 310 files, 57 assets`.

```bash
npx vitest run src/site/catalog/sources
```

Expected: `Test Files  1 passed (1)`, with 22 tests.

- [ ] **Step 6: Write the test of the source loader**

One test loads every library file of the 43 entries and compares its size with the list.

Create `src/site/detail/loadSource.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { entrySources, type SourceFile } from '../catalog/sources.js';
import { siteHref } from '../shell/siteUrl.js';
import { isShown, loadSource, MAX_SHOWN_SOURCE_BYTES } from './loadSource.js';

const badge = entrySources('spark-badge').files.find((file) => file.url)!;
// The module keeps each loaded text, so every test takes a file with its own path.
const staticFile = (name: string): SourceFile => ({ ...badge, path: `static/${name}`, url: `/${name}` });

function stubFetch(...responses: Response[]) {
	const fetch = vi.fn(async (_url: string) => responses.shift()!);
	vi.stubGlobal('fetch', fetch);
	return fetch;
}

const files = new Map(
	VISIBLE_READY_SHADERS.flatMap(({ id }) => entrySources(id).files).map((file) => [file.path, file])
);

describe('isShown', () => {
	it('shows a file up to the limit', () => {
		expect(isShown({ bytes: MAX_SHOWN_SOURCE_BYTES })).toBe(true);
		expect(isShown({ bytes: MAX_SHOWN_SOURCE_BYTES + 1 })).toBe(false);
	});

	it('hides four pages of static/, and no file of the library', () => {
		expect(
			[...files.values()]
				.filter((file) => !isShown(file))
				.map((file) => file.path)
				.sort()
		).toEqual([
			'static/japanese-tower.html',
			'static/landing-pages/bestsellers-book-showcase.html',
			'static/landscape.html',
			'static/synthralos-halftone.html'
		]);
	});
});

describe('loadSource', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('loads each library file of the 43 entries, with the size of its list entry', async () => {
		// Vitest gives an empty text for a stylesheet (its option test.css), so this test leaves out the two.
		const library = [...files.values()].filter((file) => !file.url && file.language !== 'css');
		expect(library.length).toBeGreaterThan(250);
		for (const file of library) {
			const text = await loadSource(file);
			expect(new TextEncoder().encode(text).length, file.path).toBe(file.bytes);
		}
	});

	it('fetches a static file once, from its site path', async () => {
		const fetch = stubFetch(new Response('<p>page</p>'));
		const file = staticFile('once.html');
		expect(await Promise.all([loadSource(file), loadSource(file)])).toEqual(['<p>page</p>', '<p>page</p>']);
		expect(await loadSource(file)).toBe('<p>page</p>');
		expect(fetch.mock.calls).toEqual([[siteHref('/once.html')]]);
	});

	it('throws for a response that is not ok, and requests the file again on the next call', async () => {
		const fetch = stubFetch(new Response('gone', { status: 404 }), new Response('back'));
		const file = staticFile('retry.html');
		await expect(loadSource(file)).rejects.toThrow('static/retry.html: the request failed with status 404');
		expect(await loadSource(file)).toBe('back');
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it('throws for a library file that the site does not hold', async () => {
		const file = { ...entrySources('crt').files[0], path: 'src/lib/components/Gone.svelte' };
		await expect(loadSource(file)).rejects.toThrow('src/lib/components/Gone.svelte: no such source file in the site');
	});
});
```

```bash
npx vitest run src/site/detail/loadSource
```

Expected: `Failed to resolve import "./loadSource.js"`, and `Test Files  1 failed (1)`.

- [ ] **Step 7: Write `loadSource.ts`**

Create `src/site/detail/loadSource.ts`:

```ts
import type { SourceFile } from '../catalog/sources.js';
import { siteHref } from '../shell/siteUrl.js';

/** The page does not show a file over this size. Four pages in `static/` have 2.3 to 16.5 MB. */
export const MAX_SHOWN_SOURCE_BYTES = 1_000_000;

// Each file is a lazy chunk. The files in static/ are not here, because the build already serves them.
const LIBRARY_SOURCES = import.meta.glob<string>(
	['#lib/**/*.{svelte,ts,js,html,css,svg}', '!#lib/**/*.test.*', '!#lib/test-utils/**'],
	{ query: '?raw', import: 'default' }
);

const loads = new Map<string, Promise<string>>();

export function isShown(file: Pick<SourceFile, 'bytes'>): boolean {
	return file.bytes <= MAX_SHOWN_SOURCE_BYTES;
}

async function readSource(file: SourceFile): Promise<string> {
	if (file.url) {
		const response = await fetch(siteHref(file.url));
		if (!response.ok) throw new Error(`${file.path}: the request failed with status ${response.status}`);
		return response.text();
	}
	const load = LIBRARY_SOURCES[`/${file.path}`];
	if (!load) throw new Error(`${file.path}: no such source file in the site`);
	return load();
}

/** The text of a source file. A second call gives the same text without a request. A failed load can run again. */
export function loadSource(file: SourceFile): Promise<string> {
	const running = loads.get(file.path);
	if (running) return running;
	const load = readSource(file);
	loads.set(file.path, load);
	load.catch(() => loads.delete(file.path));
	return load;
}
```

```bash
npx vitest run src/site/detail/loadSource
```

Expected: `Test Files  1 passed (1)`, with 6 tests.

- [ ] **Step 8: Write the test of the copy bundles**

Create `src/site/detail/copyBundles.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { entrySources, type SourceFile } from '../catalog/sources.js';
import { buildCodeBundle, buildCopyPrompt, type LoadedSource } from './copyBundles.js';
import { isShown } from './loadSource.js';
import { usageText } from './usage.js';

const FENCE = '`'.repeat(3);

const withCode = (files: readonly SourceFile[], code = (file: SourceFile) => `code of ${file.path}`): LoadedSource[] =>
	files.map((file) => (isShown(file) ? { ...file, code: code(file) } : file));

function optionsOf(id: string, variantIndex = 0) {
	const shader = getReadyShader(id);
	const variant = shader.variants?.[variantIndex];
	return { shader, variant, usage: usageText(shader, variant, {}), ...entrySources(id) };
}

const site = { siteRoot: 'https://example.test/threeui-svelte', pageUrl: 'https://example.test/threeui-svelte/page' };
const promptOf = (id: string, variantIndex = 0) => buildCopyPrompt({ ...optionsOf(id, variantIndex), ...site });

describe('buildCodeBundle', () => {
	it('holds the usage and the code of every file', () => {
		const options = optionsOf('crt');
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(text.startsWith(`# ${options.shader.label} — ${options.variant!.label}: source code\n`)).toBe(true);
		expect(text).toContain(`${FENCE}svelte\n${options.usage}${FENCE}\n`);
		for (const file of options.files) expect(text).toContain(`\ncode of ${file.path}\n${FENCE}\n`);
		expect(text).toContain(`Number of files: ${options.files.length}.`);
		expect(text).not.toContain('## Files without code in this text');
		expect(text).not.toContain('## Binary files');
	});

	it('uses a longer fence for code that holds backticks', () => {
		const options = optionsOf('crt');
		const text = buildCodeBundle({
			...options,
			files: withCode(options.files.slice(0, 1), () => `a\n${FENCE}\`\nb\n`)
		});
		expect(text).toContain(`${FENCE}\`\`svelte\na\n${FENCE}\`\nb\n${FENCE}\`\`\n`);
	});

	it('lists a file over the limit with its size and its path in the package', () => {
		const options = optionsOf('koi-studies');
		const large = options.files.find((file) => !isShown(file))!;
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(text).toContain(
			`- \`static/synthralos-halftone.html\` · ${large.bytes.toLocaleString('en-US')} bytes · in the package at ` +
				'`node_modules/@voiji/threeui-svelte/static/synthralos-halftone.html`'
		);
		expect(text).not.toContain('### `static/synthralos-halftone.html`');
		expect(text).toContain(`Number of files: ${options.files.length - 1}.`);
	});

	it('lists each binary file with its path in the package', () => {
		const options = optionsOf('gallery');
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(options.assets).toHaveLength(5);
		for (const asset of options.assets) {
			const shipped = asset.path.replace('src/lib/', 'node_modules/@voiji/threeui-svelte/dist/');
			expect(text).toContain(
				`| \`${asset.path}\` | \`${shipped}\` | image/webp | ${asset.bytes} | \`${asset.sha256}\` |`
			);
		}
	});

	it('names the unused imports of a host module only where the list holds one', () => {
		const note = 'remove the other imports and their effects';
		const wireframe = optionsOf('wireframe-forms');
		expect(buildCodeBundle({ ...wireframe, files: withCode(wireframe.files) })).toContain(note);
		const crt = optionsOf('crt');
		expect(buildCodeBundle({ ...crt, files: withCode(crt.files) })).not.toContain(note);
	});

	it('throws if the code of a shown file is missing', () => {
		expect(() => buildCodeBundle(optionsOf('crt'))).toThrow(
			'src/lib/components/CrtBackground.svelte: the code is not loaded'
		);
	});
});

describe('buildCopyPrompt', () => {
	it('gives the install command, the entry, the usage, the page and the manifest', () => {
		const options = optionsOf('crt');
		const text = promptOf('crt');
		expect(text).toContain(`${FENCE}sh\nnpm install @voiji/threeui-svelte\n${FENCE}`);
		expect(text).toContain('Import the component from `@voiji/threeui-svelte`.');
		expect(text).toContain(`${FENCE}svelte\n${options.usage}${FENCE}\n`);
		expect(text).toContain(`Page: ${site.pageUrl}\n`);
		for (const file of options.files) {
			expect(text).toContain(`- \`${file.path}\` — ${file.role} · `);
			expect(text).toContain(`SHA-256 \`${file.sha256}\``);
		}
		expect(text).not.toContain('## Files for the public folder');
		expect(text).not.toContain('Three.js, so the command');
	});

	it('adds the peer packages and the entry of a Three.js component', () => {
		const text = promptOf('gallery');
		expect(text).toContain('npm install @voiji/threeui-svelte three @threlte/core\n');
		expect(text).toContain('Import the component from `@voiji/threeui-svelte/three`.');
		expect(text).toContain('This component needs Three.js');
	});

	it('gives the copy commands, the prop and the links of a static entry', () => {
		const text = promptOf('kage-landing-page');
		expect(text).toContain(
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/\n'
		);
		expect(text).toContain('set `sourceUrl` to the URL');
		expect(text).toContain(' · https://example.test/threeui-svelte/landing-pages/kage.html\n');
		expect(promptOf('sketchbook')).toContain('set `assetBaseUrl` to the URL');
	});

	it('names no React, no login and no protected source, on all 176 pages', () => {
		let count = 0;
		for (const shader of VISIBLE_READY_SHADERS) {
			(shader.variants?.length ? shader.variants : [undefined]).forEach((variant, index) => {
				count += 1;
				const options = optionsOf(shader.id, index);
				const texts = [promptOf(shader.id, index), buildCodeBundle({ ...options, files: withCode(options.files) })].map(
					(text) =>
						// Brand orbs has a variant that shows the React logo.
						variant?.label === 'React' ? text.replaceAll(/react(?: nucleus|\b)/gi, '') : text
				);
				for (const text of texts) {
					expect(text, shader.id).not.toMatch(/\breact\b|authenticated|protected|designcodeio|undefined/i);
				}
			});
		}
		expect(count).toBe(176);
	});
});
```

```bash
npx vitest run src/site/detail/copyBundles
```

Expected: `Test Files  1 failed (1)`. The moved file still gives the text of React.

- [ ] **Step 9: Rewrite `copyBundles.ts`**

Replace the whole content of the moved file. `sourceBundleCandidateIds` and `buildPromptSourceFallback` go away, because nothing uses them.

Create `src/site/detail/copyBundles.ts`:

```ts
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { installCommand, needsThree, PACKAGE_NAME, packageEntry } from '../catalog/packageEntry.js';
import type { SourceAsset, SourceFile } from '../catalog/sources.js';
import { STATIC_PAGES, staticCopyCommands } from '../catalog/staticPages.js';
import { isShown, MAX_SHOWN_SOURCE_BYTES } from './loadSource.js';

export type LoadedSource = SourceFile & { code?: string };

type BundleOptions = {
	shader: ReadyShader;
	variant: ShaderVariant | undefined;
	/** The text of the Usage tab. */
	usage: string;
	assets: readonly SourceAsset[];
};

export type CodeBundleOptions = BundleOptions & { files: readonly LoadedSource[] };
export type CopyPromptOptions = BundleOptions & {
	files: readonly SourceFile[];
	/** The absolute site root with the base path and no "/" at the end. */
	siteRoot: string;
	/** The absolute URL of the detail page. */
	pageUrl: string;
};

/** Each of these modules imports every page of its group. scripts/catalog-sources.mjs lists only the used ones. */
const PAGE_HOST = /^src\/lib\/neuform\/(?:batch|isolated|craft)\.ts$/;

const FENCE_LANGUAGES: Readonly<Partial<Record<SourceFile['language'], string>>> = {
	'shader-javascript': 'typescript'
};

/** A fence that is longer than each run of backticks in the code. */
function fenced(code: string, language: string): string[] {
	const longestRun = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
	const fence = '`'.repeat(Math.max(3, longestRun + 1));
	return [`${fence}${language}`, code.endsWith('\n') ? `${code}${fence}` : `${code}\n${fence}`, ''];
}

/** The path of a repository file in the installed package. The package ships TypeScript as JavaScript. */
function packagePath(path: string): string {
	const shipped = path.replace(/^src\/lib\//, 'dist/').replace(/(?<!\.d)\.ts$/, '.js');
	return `node_modules/${PACKAGE_NAME}/${shipped}`;
}

function sizeText(file: { bytes: number }): string {
	return `${file.bytes.toLocaleString('en-US')} bytes`;
}

function headLines({ shader, variant }: BundleOptions): string[] {
	return [
		`Component: \`${shader.importName}\``,
		...(variant ? [`Variant: **${variant.label}** (\`${variant.id}\`)`] : []),
		`Runtime: ${shader.runtime}`
	];
}

function titleOf({ shader, variant }: BundleOptions): string {
	return variant ? `${shader.label} — ${variant.label}` : shader.label;
}

function assetTable(assets: readonly SourceAsset[]): string[] {
	return [
		'| Repository path | Path in the package | Type | Bytes | SHA-256 |',
		'| --- | --- | --- | ---: | --- |',
		...assets.map(
			({ path, mimeType, bytes, sha256 }) =>
				`| \`${path}\` | \`${packagePath(path)}\` | ${mimeType} | ${bytes} | \`${sha256}\` |`
		),
		''
	];
}

/** The text of "Copy Code": the usage and the code of every file that the page can show. */
export function buildCodeBundle(options: CodeBundleOptions): string {
	const { usage, files, assets } = options;
	const shown = files.filter(isShown);
	const large = files.filter((file) => !isShown(file));
	const sections = shown.flatMap((file) => {
		if (file.code === undefined) throw new Error(`${file.path}: the code is not loaded`);
		return [
			`### \`${file.path}\``,
			'',
			`Role: ${file.role} · ${file.lines} lines · ${sizeText(file)} · SHA-256 \`${file.sha256}\``,
			'',
			...fenced(file.code, FENCE_LANGUAGES[file.language] ?? file.language)
		];
	});
	return [
		`# ${titleOf(options)}: source code`,
		'',
		...headLines(options),
		`Package: \`${PACKAGE_NAME}\``,
		'',
		'## Usage',
		'',
		...fenced(usage, 'svelte'),
		...(large.length > 0
			? [
					'## Files without code in this text',
					'',
					`These files have more than ${MAX_SHOWN_SOURCE_BYTES.toLocaleString('en-US')} bytes. Copy them from the installed package:`,
					'',
					...large.map(
						(file) => `- \`${file.path}\` · ${sizeText(file)} · in the package at \`${packagePath(file.path)}\``
					),
					''
				]
			: []),
		...(assets.length > 0
			? ['## Binary files', '', 'Copy these files from the installed package:', '', ...assetTable(assets)]
			: []),
		'## Source files',
		'',
		`Number of files: ${shown.length}. The paths are those of the repository.`,
		...(files.some((file) => PAGE_HOST.test(file.path))
			? [
					'',
					'The modules `batch.ts`, `isolated.ts` and `craft.ts` in `src/lib/neuform/` import the pages of other components too. This list holds only the pages that this component uses. If you copy the source, remove the other imports and their effects.'
				]
			: []),
		'',
		...sections
	].join('\n');
}

/** The text of "Copy Prompt": how to install the package and use the component with the current settings. */
export function buildCopyPrompt(options: CopyPromptOptions): string {
	const { shader, variant, usage, files, assets, siteRoot, pageUrl } = options;
	const name = shader.importName;
	const page = STATIC_PAGES[shader.id];
	return [
		`# Add <${name} /> from ThreeUI Svelte to this app`,
		'',
		`You work in an existing Svelte 5 app. Install the npm package and import the component from it. Do not write the component again from its description.`,
		'',
		...headLines(options),
		`Page: ${pageUrl}`,
		'',
		variant?.description || shader.description,
		'',
		'## Install',
		'',
		...fenced(installCommand('npm', name), 'sh'),
		`If the app uses pnpm, bun or yarn, use its command. Import the component from \`${packageEntry(name)}\`.`,
		...(needsThree(name)
			? ['This component needs Three.js, so the command also adds `three` and `@threlte/core`.']
			: []),
		'The package needs Vite, because it imports text files with `?raw`.',
		'',
		'## Usage',
		'',
		'This file shows the component with the variant and the props that are set on the page:',
		'',
		...fenced(usage, 'svelte'),
		...(page
			? [
					'## Files for the public folder',
					'',
					'The component loads these files by URL. Copy them into the public folder of the app, which is `static/` in SvelteKit:',
					'',
					...fenced(staticCopyCommands(page).join('\n'), 'sh'),
					`If the app has a base path or serves the files from another place, set \`${page.prop}\` to the URL.`,
					''
				]
			: []),
		'## Source files',
		'',
		'The package holds the code of these files. The paths and the hashes are those of the repository. The package ships TypeScript as JavaScript, so a hash can differ there.',
		'',
		...files.map(
			(file) =>
				`- \`${file.path}\` — ${file.role} · ${sizeText(file)} · SHA-256 \`${file.sha256}\`` +
				(file.url ? ` · ${siteRoot}${file.url}` : '')
		),
		'',
		...(assets.length > 0 ? ['Binary files:', '', ...assetTable(assets)] : []),
		'## Rules',
		'',
		`- Use \`<${name} />\` with the props of the usage above.`,
		'- Give the parent element a height, because the component fills its parent.',
		'- If the install fails, stop and report the error.',
		'- After the change, open the page in a browser. Check that the component renders and that the console shows no error.',
		''
	].join('\n');
}
```

```bash
npx vitest run src/site/detail/copyBundles
```

Expected: `Test Files  1 passed (1)`, with 10 tests.

- [ ] **Step 10: Add the five modules to the Node test**

It replaces 1 text:

```bash
python3 - <<'PY'
path = 'src/site/siteModules.ssr.test.ts'
text = open(path).read()


def replace(old, new):
    global text
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)


replace(
    """				'./detail/usage.ts',
""",
    """				'./detail/usage.ts',
				'./catalog/sources.generated.ts',
				'./catalog/sources.ts',
				'./code/language.ts',
				'./detail/copyBundles.ts',
				'./detail/loadSource.ts',
""",
)
open(path, 'w').write(text)
PY
```

```bash
npx vitest run src/site/siteModules
```

Expected: `Test Files  1 passed (1)`.

- [ ] **Step 11: Check the types, the tests and the build**

```bash
npm run check 2>&1 | tail -1
```

Expected: a line that ends with `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

```bash
npm test 2>&1 | grep -E "Test Files|Tests "
```

Expected: every test file passes, and no test fails.

```bash
npx vite build 2>&1 | tail -2
```

Expected: `Wrote site to "build"` and `✔ done`.

- [ ] **Step 12: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the source lists, the source loader and the copy bundles" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 3: The live preview and the FPS meter

This task builds the preview box of the detail page. The server renders the thumbnail, and the browser then loads the component of the entry. Task 9 puts the box into `ShaderDetail.svelte`.

**Files:**
- Create:
  - `src/site/detail/ShaderPreview.svelte`
  - `src/site/detail/PreviewFpsMeter.svelte`
  - `src/site/test-utils/FakeEffect.svelte` (a stand-in component for the tests)
- Test:
  - `src/site/detail/ShaderPreview.svelte.test.ts`
  - `src/site/detail/PreviewFpsMeter.svelte.test.ts`
  - `src/site/detail/preview.ssr.test.ts`

**Interfaces:**
- Consumes, from Task 1: `staticProps(id: string, href: (path: string) => string): Record<string, string>` from `src/site/catalog/staticPages.ts`.
- Consumes, from plans 4a and 4b: `COMPONENT_LOADERS` from `catalog/loaders.ts`. `catalogResultLabel` and `catalogResultMedia` from `catalog/catalogResults.ts`. `siteHref` from `shell/siteUrl.ts`. `Icon.svelte` with the name `restart`.
- Produces:
  - `src/site/detail/ShaderPreview.svelte`: props `{ shader: ReadyShader; variant?: ShaderVariant; props: Record<string, unknown> }`. It renders `div.preview.shader-preview`.
  - `src/site/detail/PreviewFpsMeter.svelte`: props `{ sampleKey: string }`. It renders `output.preview-fps-meter`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the FPS meter**

Create `src/site/detail/PreviewFpsMeter.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PreviewFpsMeter from './PreviewFpsMeter.svelte';

let frames: Map<number, FrameRequestCallback>;
let now: number;
let intersect: (isIntersecting: boolean) => void;
let disconnected: number;
let hidden: boolean;

/** Runs `count` frames, each `ms` after the one before. */
function run(count: number, ms: number) {
	for (let index = 0; index < count; index += 1) {
		now += ms;
		const due = [...frames.values()];
		frames.clear();
		for (const callback of due) callback(now);
	}
	flushSync();
}

function render(sampleKey = 'a') {
	const props = $state({ sampleKey });
	const app = mount(PreviewFpsMeter, { target: document.body, props });
	flushSync();
	return { app, props };
}

const meter = () => document.querySelector<HTMLOutputElement>('output.preview-fps-meter')!;

describe('PreviewFpsMeter', () => {
	beforeEach(() => {
		frames = new Map();
		now = 0;
		disconnected = 0;
		hidden = false;
		let id = 0;
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			frames.set(++id, callback);
			return id;
		});
		vi.stubGlobal('cancelAnimationFrame', (handle: number) => frames.delete(handle));
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
					intersect = (isIntersecting) => callback([{ isIntersecting }]);
				}
				observe() {}
				disconnect() {
					disconnected += 1;
				}
			}
		);
		vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows no number before the first sample', () => {
		const { app } = render();
		expect(meter().textContent).toBe('-- FPS');
		expect(meter().dataset.rating).toBe('pending');
		expect(meter().hasAttribute('title')).toBe(false);
		unmount(app);
	});

	it.each([
		[10, 101, '100 FPS', 'good', 0],
		[20, 51, '50 FPS', 'watch', 0],
		[40, 26, '25 FPS', 'slow', 25]
	])('rates frames of %i ms', (ms, count, text, rating, slowFrames) => {
		const { app } = render();
		run(count, ms);
		expect(meter().textContent).toBe(text);
		expect(meter().dataset.rating).toBe(rating);
		expect(meter().title).toContain(`${slowFrames} frames over 25 ms`);
		unmount(app);
	});

	it('pauses off screen and in a hidden tab, and drops the open sample', () => {
		const { app } = render();
		run(50, 10);
		intersect(false);
		expect(frames.size).toBe(0);
		now += 5000;
		intersect(true);
		hidden = true;
		document.dispatchEvent(new Event('visibilitychange'));
		expect(frames.size).toBe(0);
		hidden = false;
		document.dispatchEvent(new Event('visibilitychange'));
		expect(frames.size).toBe(1);
		run(101, 10);
		expect(meter().textContent).toBe('100 FPS');
		expect(meter().title).toContain('; 0 frames');
		unmount(app);
	});

	it('starts again for a new sample key', () => {
		const { app, props } = render();
		run(101, 10);
		props.sampleKey = 'b';
		flushSync();
		expect(meter().textContent).toBe('-- FPS');
		expect(frames.size).toBe(1);
		expect(disconnected).toBe(1);
		unmount(app);
	});

	it('stops after an unmount', () => {
		const { app } = render();
		unmount(app);
		expect(frames.size).toBe(0);
		expect(disconnected).toBe(1);
	});
});
```

```bash
npx vitest run src/site/detail/PreviewFpsMeter 2>&1 | grep -E "Failed to resolve import|Test Files"
```

Expected: a line "Failed to resolve import" for each new module that a test imports, and `Test Files  1 failed (1)`.

- [ ] **Step 2: Write the FPS meter**

Create `src/site/detail/PreviewFpsMeter.svelte`:

```svelte
<!--
	The frame rate of the page while a live preview runs (React PreviewFpsMeter.tsx). A new
	sampleKey starts a new measurement. It pauses off screen and in a hidden tab.
-->
<script lang="ts">
	const SAMPLE_MS = 1000;
	const SLOW_FRAME_MS = 25;

	let { sampleKey }: { sampleKey: string } = $props();

	let sample = $state.raw<{ fps: number; slowFrames: number }>();
	const rating = $derived(!sample ? 'pending' : sample.fps >= 55 ? 'good' : sample.fps >= 45 ? 'watch' : 'slow');

	function measure(meter: HTMLElement) {
		let frame = 0;
		let visible = true;
		let startedAt: number | undefined;
		let previousAt = 0;
		let frames = 0;
		let slowFrames = 0;

		function update(now: number) {
			if (startedAt === undefined) {
				startedAt = now;
				frames = 0;
				slowFrames = 0;
			} else {
				frames += 1;
				if (now - previousAt > SLOW_FRAME_MS) slowFrames += 1;
				const elapsed = now - startedAt;
				if (elapsed >= SAMPLE_MS) {
					sample = { fps: (frames * 1000) / elapsed, slowFrames };
					startedAt = undefined;
				}
			}
			previousAt = now;
			frame = requestAnimationFrame(update);
		}

		// A pause drops the open sample, so the time off screen does not count as slow frames.
		function sync() {
			const run = visible && !document.hidden;
			if (run && !frame) {
				startedAt = undefined;
				frame = requestAnimationFrame(update);
			} else if (!run && frame) {
				cancelAnimationFrame(frame);
				frame = 0;
			}
		}

		const observer = new IntersectionObserver((entries) => {
			visible = entries.at(-1)?.isIntersecting ?? true;
			sync();
		});

		sample = undefined;
		observer.observe(meter);
		document.addEventListener('visibilitychange', sync);
		sync();

		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
			cancelAnimationFrame(frame);
		};
	}
</script>

<!-- An <output> is a live region. aria-live="off" keeps a screen reader from reading it each second. -->
{#key sampleKey}
	<output
		class="preview-fps-meter"
		aria-label="Live preview frame rate"
		aria-live="off"
		data-rating={rating}
		title={sample
			? `Live preview frame rate: ${Math.round(sample.fps)} FPS; ${sample.slowFrames} frames over ${SLOW_FRAME_MS} ms in the last sample.`
			: undefined}
		{@attach measure}>{sample ? Math.round(sample.fps) : '--'} FPS</output
	>
{/key}
```

```bash
npx vitest run src/site/detail/PreviewFpsMeter 2>&1 | grep "Tests  "
```

Expected: `Tests  7 passed (7)`.

- [ ] **Step 3: Write the tests of the preview**

The stand-in component shows its props and logs each mount. So a test can tell a new mount from a change of props.

Create `src/site/test-utils/FakeEffect.svelte`:

```svelte
<!-- A stand-in for a catalog component. It shows its props, logs its mounts and can throw. -->
<script lang="ts" module>
	export const lifecycle: string[] = [];
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	let { fail = false, ...props }: { fail?: boolean; [key: string]: unknown } = $props();

	function text() {
		if (fail) throw new Error('render failed');
		return JSON.stringify(props);
	}

	onMount(() => {
		lifecycle.push('mount');
		return () => lifecycle.push('unmount');
	});
</script>

<div class="fake-effect">{text()}</div>
```

Create `src/site/detail/ShaderPreview.svelte.test.ts`:

```ts
import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { getReadyShader } from '../catalog/publicShaders.js';
import FakeEffect, { lifecycle } from '../test-utils/FakeEffect.svelte';
import ShaderPreview from './ShaderPreview.svelte';

// The jsdom build of $app/env/public needs the dev server. The base path shows in the static pages.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('../shell/siteUrl.js', () => ({ siteHref: (path: string) => `/base${path}` }));

const loaders = vi.hoisted(() => ({}) as Record<string, ReturnType<typeof vi.fn>>);
vi.mock('../catalog/loaders.js', () => ({ COMPONENT_LOADERS: loaders }));

const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');
const sparkBadge = getReadyShader('spark-badge');

type Props = { shader: ReadyShader; variant?: ShaderVariant; props: Record<string, unknown> };

function render(initial: Props) {
	const props = $state(initial);
	const app = mount(ShaderPreview, { target: document.body, props });
	flushSync();
	return { app, props };
}

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	await tick();
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const shownProps = () => JSON.parse(one('.fake-effect').textContent!);

describe('ShaderPreview', () => {
	beforeEach(() => {
		lifecycle.length = 0;
		for (const id of ['sylva-hero', 'predictive-arc', 'spark-badge']) {
			loaders[id] = vi.fn(async () => ({ default: FakeEffect }));
		}
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				observe() {}
				disconnect() {}
			}
		);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows the thumbnail of the variant, and then the component', async () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variant, props: { speed: 2 } });
		const preview = one('.preview.shader-preview.predictive-arc');
		expect(preview.dataset.variant).toBe(variant.id);
		expect(preview.classList.contains('tall-page-preview')).toBe(false);
		const image = preview.querySelector('img.preview-thumbnail')!;
		expect(image.getAttribute('src')).toBe(`https://threeui.com${variant.thumbnail}`);
		expect(image.getAttribute('alt')).toBe(`${predictive.label} — ${variant.label} preview`);
		expect(one('.tools')).toBeNull();

		await settle();
		expect(one('img.preview-thumbnail')).toBeNull();
		expect(shownProps()).toEqual({ speed: 2 });
		expect(one('.preview-fps-meter')).not.toBeNull();
		expect(loaders['predictive-arc']).toHaveBeenCalledTimes(1);
		expect(loaders['sylva-hero']).not.toHaveBeenCalled();
		unmount(app);
	});

	it('gives a Hero or a Landing Pages entry the tall preview', () => {
		const { app } = render({ shader: sylva, props: {} });
		expect(one('.preview').classList.contains('tall-page-preview')).toBe(true);
		unmount(app);
	});

	it('gives a static entry the address of its page with the base path', async () => {
		const { app } = render({ shader: sparkBadge, props: {} });
		await settle();
		expect(shownProps()).toEqual({ sourceUrl: '/base/spark-badge.html' });
		unmount(app);
	});

	it('keeps the component for a new setting, and mounts it again for a variant or a restart', async () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0], props: { speed: 1 } });
		await settle();
		props.props = { speed: 3 };
		flushSync();
		expect(shownProps()).toEqual({ speed: 3 });
		expect(lifecycle).toEqual(['mount']);

		one<HTMLButtonElement>('button[aria-label="Restart animation"]').click();
		flushSync();
		expect(lifecycle).toEqual(['mount', 'unmount', 'mount']);

		props.variant = predictive.variants![1];
		flushSync();
		expect(lifecycle).toEqual(['mount', 'unmount', 'mount', 'unmount', 'mount']);
		expect(one('.preview').dataset.variant).toBe(predictive.variants![1].id);
		expect(loaders['predictive-arc']).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('shows the thumbnail of the next entry until its component is there', async () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0], props: {} });
		await settle();
		props.shader = sylva;
		props.variant = undefined;
		flushSync();
		expect(one('.fake-effect')).toBeNull();
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`https://threeui.com${sylva.thumbnail}`);
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});

	it('ignores a component that arrives after a move to another entry', async () => {
		let finish!: (module: { default: typeof FakeEffect }) => void;
		loaders['predictive-arc'] = vi.fn(() => new Promise((resolve) => (finish = resolve)));
		const { app, props } = render({ shader: predictive, props: {} });
		props.shader = sylva;
		flushSync();
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		finish({ default: FakeEffect });
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		expect(lifecycle).toEqual(['mount']);
		unmount(app);
	});

	it('shows a message when the component does not load', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		loaders['predictive-arc'] = vi.fn(async () => {
			throw new Error('offline');
		});
		const { app, props } = render({ shader: predictive, props: {} });
		await settle();
		expect(one('.preview [role="status"]').textContent).toBe(
			'The preview could not load. Reload the page to try again.'
		);
		expect(one('.tools')).toBeNull();
		expect(log).toHaveBeenCalledWith(expect.objectContaining({ message: 'offline' }));

		props.shader = sylva;
		flushSync();
		await settle();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});

	it('shows a message when the component throws, and a restart mounts it again', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const { app, props } = render({ shader: predictive, props: { fail: true } });
		await settle();
		expect(one('.preview [role="status"]').textContent).toBe('The preview stopped because of an error.');
		expect(log).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('render failed') }));

		props.props = { fail: false };
		flushSync();
		one<HTMLButtonElement>('button[aria-label="Restart animation"]').click();
		flushSync();
		expect(one('.preview [role="status"]')).toBeNull();
		expect(one('.fake-effect')).not.toBeNull();
		unmount(app);
	});
});
```

The next test renders with `svelte/server`, as prerender does.

Create `src/site/detail/preview.ssr.test.ts`:

```ts
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import ShaderPreview from './ShaderPreview.svelte';

const loader = vi.hoisted(() => vi.fn());
vi.mock('../catalog/loaders.js', () => ({ COMPONENT_LOADERS: { 'predictive-arc': loader } }));

describe('the prerendered preview', () => {
	it('is the thumbnail, and the server loads no component', () => {
		const shader = getReadyShader('predictive-arc');
		const { body } = render(ShaderPreview, { props: { shader, variant: shader.variants![0], props: {} } });
		expect(body).toContain('class="preview-thumbnail"');
		expect(body).toContain(shader.variants![0].thumbnail);
		expect(body).not.toContain('preview-fps-meter');
		expect(loader).not.toHaveBeenCalled();
	});
});
```

```bash
npx vitest run src/site/detail/ShaderPreview src/site/detail/preview.ssr 2>&1 | grep -E "Failed to resolve import|Test Files"
```

Expected: a line "Failed to resolve import" for each new module that a test imports, and `Test Files  2 failed (2)`.

- [ ] **Step 4: Write the preview**

Create `src/site/detail/ShaderPreview.svelte`:

```svelte
<!--
	The preview box of a detail page (React ShaderDocumentation.tsx:593-611). The server and the first
	client render show the thumbnail. After mount, the page loads the component of this entry only.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import { catalogResultLabel, catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import { COMPONENT_LOADERS } from '../catalog/loaders.js';
	import { staticProps } from '../catalog/staticPages.js';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import PreviewFpsMeter from './PreviewFpsMeter.svelte';

	let { shader, variant, props }: { shader: ReadyShader; variant?: ShaderVariant; props: Record<string, unknown> } =
		$props();

	const tall = $derived(shader.category === 'Landing Pages' || shader.category === 'Hero');

	// The derived id keeps a change of variant or of a setting from loading again.
	const shaderId = $derived(shader.id);
	// Preview is undefined after a failed load. The id tells which entry the result belongs to.
	let loaded = $state.raw<{ id: string; Preview?: Component<any> }>();
	let restarts = $state(0);
	const instance = $derived(`${shader.id}:${variant?.id ?? 'default'}:${restarts}`);

	// An attachment never runs on the server, so the server never calls a loader.
	function load(id: string) {
		return () => {
			let current = true;
			COMPONENT_LOADERS[id]().then(
				(module) => {
					if (current) loaded = { id, Preview: module.default };
				},
				(error: unknown) => {
					console.error(error);
					if (current) loaded = { id };
				}
			);
			return () => {
				current = false;
			};
		};
	}
</script>

<div
	class={['preview', 'shader-preview', shader.id, tall && 'tall-page-preview']}
	data-variant={variant?.id}
	{@attach load(shaderId)}
>
	{#if loaded?.id !== shader.id}
		<img
			class="preview-thumbnail"
			src={catalogResultMedia({ shader, variant }).thumbnail}
			alt="{catalogResultLabel({ shader, variant })} preview"
			width="1280"
			height="720"
		/>
	{:else if loaded.Preview}
		{@const Preview = loaded.Preview}
		<!-- A new key mounts the component again. A change of a setting only updates its props. -->
		{#key instance}
			<svelte:boundary onerror={(error) => console.error(error)}>
				<Preview {...props} {...staticProps(shader.id, siteHref)} />
				{#snippet failed()}
					<div class="preview-loading" role="status">The preview stopped because of an error.</div>
				{/snippet}
			</svelte:boundary>
		{/key}
		<PreviewFpsMeter sampleKey={instance} />
		<div class="tools">
			<button
				type="button"
				class="icon-btn inset-shadow"
				aria-label="Restart animation"
				onclick={() => (restarts += 1)}
			>
				<Icon name="restart" />
			</button>
		</div>
	{:else}
		<div class="preview-loading" role="status">The preview could not load. Reload the page to try again.</div>
	{/if}
</div>
```

```bash
npx vitest run src/site/detail/ShaderPreview src/site/detail/preview.ssr 2>&1 | grep "Tests  "
```

Expected: `Tests  9 passed (9)`.

- [ ] **Step 5: Run the checks**

Run the Svelte autofixer on `ShaderPreview.svelte`, `PreviewFpsMeter.svelte` and `FakeEffect.svelte`. Expected: no issues.

```bash
npm run check 2>&1 | grep COMPLETED
```

Expected: `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

- [ ] **Step 6: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the live preview and the FPS meter

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `6`.

### Task 4: The variant picker

This task builds the rail of variant tiles below the preview. Each tile is a link to the page of its variant. Task 9 renders the picker for an entry with 2 or more variants.

**Files:**
- Create: `src/site/detail/VariantPicker.svelte`
- Modify: `src/site/styles/site.css` (one selector)
- Test: `src/site/detail/VariantPicker.svelte.test.ts`

**Interfaces:**
- Consumes, from plans 4a and 4b: `shaderRoutePath` from `routes.ts`. `siteHref` from `shell/siteUrl.ts`. `HoverPreview.svelte` with `previewAllowed`. `catalogResultMedia` from `catalog/catalogResults.ts`.
- Produces: `src/site/detail/VariantPicker.svelte`, props `{ shader: ReadyShader; variant: ShaderVariant }`. It renders `nav.variant-picker`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test**

Create `src/site/detail/VariantPicker.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { getReadyShader } from '../catalog/publicShaders.js';
import VariantPicker from './VariantPicker.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const predictive = getReadyShader('predictive-arc');
const button = getReadyShader('liquid-metal-button');

let reducedMotion: boolean;
let resize: () => void;
let disconnected: number;
const scrollIntoView = vi.fn();

function render(initial: { shader: ReadyShader; variant: ShaderVariant }) {
	const props = $state(initial);
	const app = mount(VariantPicker, { target: document.body, props });
	flushSync();
	return { app, props };
}

const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const tiles = () => [...document.querySelectorAll<HTMLAnchorElement>('a.variant-option')];
const fire = (element: Element, event: Event) => {
	element.dispatchEvent(event);
	flushSync();
};

const click = (init: MouseEventInit = {}) => new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
// jsdom cannot follow a link.
const stay = (event: Event) => event.preventDefault();

/** Gives the rail a layout, which jsdom does not have. */
function layout({ scrollLeft, scrollWidth, clientWidth }: Record<string, number>) {
	const rail = one('.variant-options');
	for (const [key, value] of Object.entries({ scrollLeft, scrollWidth, clientWidth })) {
		Object.defineProperty(rail, key, { configurable: true, value });
	}
	return rail;
}

describe('VariantPicker', () => {
	beforeEach(() => {
		reducedMotion = false;
		window.addEventListener('click', stay);
		disconnected = 0;
		scrollIntoView.mockClear();
		Element.prototype.scrollIntoView = scrollIntoView;
		vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
		vi.stubGlobal(
			'ResizeObserver',
			class {
				constructor(callback: () => void) {
					resize = callback;
				}
				observe() {}
				disconnect() {
					disconnected += 1;
				}
			}
		);
		// jsdom has no media playback.
		vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
	});
	afterEach(() => {
		window.removeEventListener('click', stay);
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
		document.body.innerHTML = '';
	});

	it('links each variant to its page and marks the active one', () => {
		const active = predictive.variants![1];
		const { app, props } = render({ shader: predictive, variant: active });
		expect(one('nav.variant-picker').getAttribute('aria-label')).toBe(`${predictive.label} variants`);
		expect(one('.variant-picker-head').textContent).toBe(`${predictive.variants!.length} variants`);
		expect(tiles().map((tile) => tile.getAttribute('href'))).toEqual(
			predictive.variants!.map((variant) => `/backgrounds/predictive-arc/${variant.id}`)
		);
		expect(tiles()[1].getAttribute('aria-label')).toBe(`${active.label}. ${active.description}`);
		const current = () =>
			tiles().flatMap((tile, index) => (tile.getAttribute('aria-current') === 'page' ? [index] : []));
		expect(current()).toEqual([1]);
		expect(tiles()[1].classList.contains('active')).toBe(true);
		props.variant = predictive.variants![2];
		flushSync();
		expect(current()).toEqual([2]);
		unmount(app);
	});

	it('loads a video only for a hovered or a focused tile', () => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[1], new Event('pointerenter'));
		const video = one('video.variant-option-preview-video');
		expect(tiles()[1].contains(video)).toBe(true);
		expect(video.getAttribute('src')).toBe(`https://threeui.com${predictive.variants![1].preview}`);
		fire(tiles()[1], new Event('pointerleave'));
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[2], new Event('focus'));
		expect(tiles()[2].querySelector('video')).not.toBeNull();
		fire(tiles()[2], new Event('blur'));
		expect(document.querySelector('video')).toBeNull();
		unmount(app);
	});

	it('gives a variant without a preview the video of its entry', () => {
		const variant = button.variants!.find((item) => !item.preview)!;
		const { app } = render({ shader: button, variant });
		fire(tiles()[button.variants!.indexOf(variant)], new Event('pointerenter'));
		expect(one('video').getAttribute('src')).toBe('https://threeui.com/previews/liquid-metal-button.webm');
		unmount(app);
	});

	it('shows no video and does not scroll smoothly with reduced motion', () => {
		reducedMotion = true;
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		fire(tiles()[1], new Event('pointerenter'));
		expect(document.querySelector('video')).toBeNull();
		fire(tiles()[1], click());
		expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
		unmount(app);
	});

	it('centers a clicked tile, but not for a click that opens a new tab', () => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		fire(tiles()[2], click({ metaKey: true }));
		expect(scrollIntoView).not.toHaveBeenCalled();
		fire(tiles()[2], click());
		expect(scrollIntoView.mock.contexts).toEqual([tiles()[2]]);
		expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest', inline: 'center' });
		unmount(app);
	});

	it.each([
		['none', 0, 300],
		['right', 0, 900],
		['both', 200, 900],
		['left', 600, 900]
	])('sets the edge mask %s', (mask, scrollLeft, scrollWidth) => {
		const { app } = render({ shader: predictive, variant: predictive.variants![0] });
		const rail = layout({ scrollLeft, scrollWidth, clientWidth: 300 });
		fire(rail, new Event('scroll'));
		expect(rail.dataset.edgeMask).toBe(mask);
		unmount(app);
	});

	it('updates the mask on a new width, and starts a new rail for another entry', () => {
		const { app, props } = render({ shader: predictive, variant: predictive.variants![0] });
		const rail = layout({ scrollLeft: 0, scrollWidth: 900, clientWidth: 300 });
		resize();
		flushSync();
		expect(rail.dataset.edgeMask).toBe('right');
		props.shader = button;
		props.variant = button.variants![0];
		flushSync();
		expect(one('.variant-options')).not.toBe(rail);
		expect(disconnected).toBe(1);
		expect(tiles()).toHaveLength(button.variants!.length);
		unmount(app);
		expect(disconnected).toBe(2);
	});
});
```

```bash
npx vitest run src/site/detail/VariantPicker 2>&1 | grep -E "Failed to resolve import|Test Files"
```

Expected: a line "Failed to resolve import" for each new module that a test imports, and `Test Files  1 failed (1)`.

- [ ] **Step 2: Write the picker**

Create `src/site/detail/VariantPicker.svelte`:

```svelte
<!-- The variants of one entry as links to their pages (React ShaderDocumentation.tsx:613-680). -->
<script lang="ts">
	import { catalogResultMedia } from '../catalog/catalogResults.js';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import { shaderRoutePath } from '../routes.js';
	import HoverPreview, { previewAllowed } from '../shell/HoverPreview.svelte';
	import { siteHref } from '../shell/siteUrl.js';

	let { shader, variant: active }: { shader: ReadyShader; variant: ShaderVariant } = $props();

	const variants = $derived(shader.variants ?? []);
	let previewId = $state<string>();
	let edgeMask = $state<'none' | 'left' | 'right' | 'both'>('none');

	function updateEdgeMask(rail: HTMLElement) {
		const left = rail.scrollLeft > 1;
		const right = rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 1;
		edgeMask = left ? (right ? 'both' : 'left') : right ? 'right' : 'none';
	}

	// The observer also reports once at the start, which sets the first mask.
	function watchWidth(rail: HTMLElement) {
		const observer = new ResizeObserver(() => updateEdgeMask(rail));
		observer.observe(rail);
		return () => observer.disconnect();
	}

	function beginPreview(id: string) {
		if (previewAllowed()) previewId = id;
	}

	function endPreview(id: string) {
		if (previewId === id) previewId = undefined;
	}

	function onclick(event: MouseEvent & { currentTarget: HTMLElement }) {
		// A modified click opens another tab, and this page stays as it is.
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.currentTarget.scrollIntoView({
			behavior: previewAllowed() ? 'smooth' : 'auto',
			block: 'nearest',
			inline: 'center'
		});
	}
</script>

<!-- SvelteKit resets the focus after a navigation. reset="false" leaves it on the tile, which stays in the page. -->
<nav class="variant-picker card" aria-label="{shader.label} variants" data-sveltekit-reset="false">
	<div class="variant-picker-head">{variants.length} variants</div>
	<!-- Another entry gets a new rail, so its scroll position and its mask start again. -->
	{#key shader.id}
		<div
			class="variant-options"
			data-edge-mask={edgeMask}
			onscroll={(event) => updateEdgeMask(event.currentTarget)}
			{@attach watchWidth}
		>
			{#each variants as variant (variant.id)}
				{@const selected = variant.id === active.id}
				{@const media = catalogResultMedia({ shader, variant })}
				<a
					class={['variant-option', 'inset-shadow', selected && 'active']}
					href={siteHref(shaderRoutePath(shader, variant.id))}
					aria-current={selected ? 'page' : undefined}
					aria-label="{variant.label}. {variant.description}"
					{onclick}
					onpointerenter={() => beginPreview(variant.id)}
					onpointerleave={() => endPreview(variant.id)}
					onfocus={() => beginPreview(variant.id)}
					onblur={() => endPreview(variant.id)}
				>
					<span class="variant-option-thumbnail" aria-hidden="true">
						<img src={media.thumbnail} alt="" width="640" height="360" loading="lazy" decoding="async" />
						{#if previewId === variant.id}
							<HoverPreview class="variant-option-preview-video" src={media.preview} poster={media.thumbnail} />
						{/if}
					</span>
					<span class="variant-option-label">
						<span>{variant.label}</span>
					</span>
				</a>
			{/each}
		</div>
	{/key}
</nav>
```

```bash
npx vitest run src/site/detail/VariantPicker 2>&1 | grep "Tests  "
```

Expected: `Tests  10 passed (10)`.

- [ ] **Step 3: Let the stylesheet show the video**

React kept each video in the page and marked the active one with `data-active`. Now a video is in the page only while its tile is active, so the selector needs `data-ready` only.

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/styles/site.css')
text = path.read_text()
for old, new in [
    (
        '''.variant-option-preview-video[data-active="true"][data-ready="true"] {''',
        '''.variant-option-preview-video[data-ready="true"] {''',
    ),
]:
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)
path.write_text(text)
print('ok')
EOF
```

Expected: `ok`.

- [ ] **Step 4: Run the checks**

Run the Svelte autofixer on `VariantPicker.svelte`. Expected: no issues.

```bash
npx vitest run src/site/styles 2>&1 | grep "Tests  "
```

Expected: `Tests  3 passed (3)`.

```bash
npm run check 2>&1 | grep COMPLETED
```

Expected: `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

- [ ] **Step 5: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the variant picker

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `3`.

### Task 5: The controls and the panel

This task builds the "Props" panel. One `Control.svelte` shows each of the 5 control kinds. The range and the checkpoint controls share one slider.

**Files:**
- Create:
  - `src/site/detail/formatBytes.ts`
  - `src/site/detail/Slider.svelte`
  - `src/site/detail/CheckpointControl.svelte`
  - `src/site/detail/Control.svelte`
  - `src/site/detail/ControlsPanel.svelte`
- Modify:
  - `src/site/styles/site.css` (three rules of the slider)
  - `src/site/siteModules.ssr.test.ts` (one line)
- Test:
  - `src/site/detail/formatBytes.test.ts`
  - `src/site/detail/Control.svelte.test.ts`
  - `src/site/detail/ControlsPanel.svelte.test.ts`

**Interfaces:**
- Consumes, from Task 1: `type SettingValue` and `type PreviewSettings` from `src/site/catalog/pageState.ts`.
- Consumes, from plans 4a and 4b: `type ShaderControl`, `type CheckpointControl` and `type ReadyShader` from `catalog/data.ts`. `Icon.svelte` with the name `restart`.
- Produces:
  - `src/site/detail/Control.svelte`: props `{ control: ShaderControl; id: string; value: SettingValue; onchange: (value: SettingValue) => void }`.
  - `src/site/detail/ControlsPanel.svelte`: props `{ shader: ReadyShader; controls: readonly ShaderControl[]; idPrefix: string; settings: PreviewSettings; bundleSize: { codeBytes: number; assetBytes: number }; onchange: (key: string, value: SettingValue) => void; onreset: () => void }`. It renders `div.panel`.
  - `src/site/detail/formatBytes.ts`: `formatBytes(bytes: number): string`.
  - Internal: `CheckpointControl.svelte` and `Slider.svelte`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the size text**

Create `src/site/detail/formatBytes.test.ts`:

```ts
import { expect, it } from 'vitest';
import { formatBytes } from './formatBytes.js';

it.each([
	[0, '0 B'],
	[1023, '1023 B'],
	[1024, '1 KB'],
	[150_000, '146 KB'],
	[1024 * 1024 - 1, '1.0 MB'],
	[1.5 * 1024 * 1024, '1.5 MB'],
	[9.97 * 1024 * 1024, '10 MB'],
	[26 * 1024 * 1024, '26 MB']
])('formats %i bytes as %s', (bytes, text) => {
	expect(formatBytes(bytes)).toBe(text);
});
```

Add the new module to the list of modules that must load in Node:

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/siteModules.ssr.test.ts')
text = path.read_text()
for old, new in [
    (
        '''				'./catalog/contract.generated.ts',
''',
        '''				'./detail/formatBytes.ts',
				'./catalog/contract.generated.ts',
''',
    ),
]:
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)
path.write_text(text)
print('ok')
EOF
```

Expected: `ok`.

```bash
npx vitest run src/site/detail/formatBytes src/site/siteModules 2>&1 | grep -E "FAIL|Failed to resolve import|Test Files"
```

Expected: both files fail, and the last line is `Test Files  2 failed (2)`.

- [ ] **Step 2: Write the size text**

Create `src/site/detail/formatBytes.ts`:

```ts
/** A size for people: whole bytes and kilobytes, and one decimal for less than 10 megabytes. */
export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	const kilobytes = Math.round(bytes / 1024);
	if (kilobytes < 1024) return `${kilobytes} KB`;
	const megabytes = bytes / 1024 / 1024;
	return `${megabytes < 9.95 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
}
```

```bash
npx vitest run src/site/detail/formatBytes 2>&1 | grep "Tests  "
npx vitest run src/site/siteModules 2>&1 | grep -E "failed|Test Files"
```

Expected: `Tests  8 passed (8)`, and then `Test Files  1 passed (1)`.

- [ ] **Step 3: Write the test of the controls**

Create `src/site/detail/Control.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShaderControl } from '../catalog/data.js';
import type { SettingValue } from '../catalog/pageState.js';
import Control from './Control.svelte';

const range: ShaderControl = { key: 'speed', label: 'Speed', min: 0.5, max: 2.5, step: 0.1, digits: 2, default: 1 };
const options = [
	{ value: 'a', label: 'First' },
	{ value: 'b', label: 'Second' },
	{ value: 'c', label: 'Third' }
];
const choice: ShaderControl = { kind: 'choice', key: 'mode', label: 'Mode', options, default: 'a' };
const checkpoint: ShaderControl = { kind: 'checkpoint', key: 'font', label: 'Font', options, default: 'a' };
const color: ShaderControl = { kind: 'color', key: 'tint', label: 'Tint', default: '#112233' };
const text: ShaderControl = {
	kind: 'text',
	key: 'word',
	label: 'Word',
	default: 'Hi',
	maxLength: 8,
	placeholder: 'A word'
};

/** Renders a control whose owner keeps each new value, as the detail page does. */
function render(control: ShaderControl, value: SettingValue = control.default) {
	const changes: SettingValue[] = [];
	const props = $state({
		control,
		id: `x-${control.key}`,
		value,
		onchange: (next: SettingValue) => {
			changes.push(next);
			props.value = next;
		}
	});
	const app = mount(Control, { target: document.body, props });
	flushSync();
	return { app, changes, props };
}

const one = <T extends HTMLElement = HTMLInputElement>(selector: string) => document.querySelector<T>(selector)!;

function input(element: HTMLInputElement, value: string) {
	element.value = value;
	element.dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

/** The control is 212px wide, so 200px of it is the track. jsdom has no layout and no pointer capture. */
function pointer(type: string, clientX: number, init: PointerEventInit = {}) {
	const track = one<HTMLDivElement>('.slider-control');
	track.getBoundingClientRect = () => ({ left: 100, width: 212 }) as DOMRect;
	track.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, pointerId: 1, ...init }));
	flushSync();
}

describe('Control', () => {
	let captured: Set<number>;

	beforeEach(() => {
		captured = new Set();
		Element.prototype.setPointerCapture = (id) => void captured.add(id);
		Element.prototype.hasPointerCapture = (id) => captured.has(id);
	});
	afterEach(() => {
		Reflect.deleteProperty(Element.prototype, 'setPointerCapture');
		Reflect.deleteProperty(Element.prototype, 'hasPointerCapture');
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('shows a control without a kind as a slider', () => {
		const { app, changes, props } = render(range);
		const slider = one('input[type="range"]');
		expect([slider.id, slider.min, slider.max, slider.step, slider.value]).toEqual([
			'x-speed',
			'0.5',
			'2.5',
			'0.1',
			'1'
		]);
		expect(one<HTMLLabelElement>('label').control).toBe(slider);
		expect(slider.getAttribute('aria-valuetext')).toBe('1.00');
		expect(one('.slider-value').textContent).toBe('1.00');
		expect(one('.slider-control').style.getPropertyValue('--slider-progress')).toBe('0.25');
		input(slider, '1.5');
		expect(changes).toEqual([1.5]);
		expect(one('.slider-value').textContent).toBe('1.50');
		props.value = 1;
		flushSync();
		expect(slider.value).toBe('1');
		unmount(app);
	});

	it('sets a slider from the pointer, in steps from its minimum and inside its range', () => {
		const { app, changes } = render(range);
		pointer('pointermove', 206);
		expect(changes).toEqual([]);
		pointer('pointerdown', 186);
		pointer('pointermove', 187);
		pointer('pointermove', 900);
		pointer('pointermove', 0);
		expect(changes).toEqual([1.3, 2.5, 0.5]);
		unmount(app);
	});

	it('stops a pointer at the last step below a maximum that no step reaches', () => {
		const { app, changes } = render({ ...range, min: 0, max: 1, step: 0.3, default: 0 } as ShaderControl);
		pointer('pointerdown', 900);
		expect(changes).toEqual([0.9]);
		unmount(app);
	});

	it('gives the focus to the range input on a mouse press, for the arrow keys', () => {
		const { app } = render(range);
		const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
		one('.slider-control').dispatchEvent(press);
		expect(press.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(one('input[type="range"]'));
		unmount(app);
	});

	it('ignores the secondary mouse button', () => {
		const { app, changes } = render(range);
		pointer('pointerdown', 306, { button: 2 });
		expect(changes).toEqual([]);
		unmount(app);
	});

	it('shows a checkpoint as a slider over its options', () => {
		const { app, changes } = render(checkpoint, 'b');
		const slider = one('.checkpoint-control input[type="range"]');
		expect([slider.min, slider.max, slider.step, slider.value]).toEqual(['0', '2', '1', '1']);
		expect(slider.getAttribute('aria-valuetext')).toBe('Second');
		expect(one('.slider-value').textContent).toBe('Second');
		input(slider, '2');
		pointer('pointerdown', 106);
		expect(changes).toEqual(['c', 'a']);
		unmount(app);
	});

	it('shows the first checkpoint option for an unknown value, also when it is the only one', () => {
		const { app } = render({ ...checkpoint, options: options.slice(0, 1) } as ShaderControl, 'gone');
		expect(one('.slider-value').textContent).toBe('First');
		expect(one('.slider-control').style.getPropertyValue('--slider-progress')).toBe('0');
		unmount(app);
	});

	it('shows a choice as a group of buttons', () => {
		const { app, changes } = render(choice);
		expect(one('[role="group"]').getAttribute('aria-label')).toBe('Mode');
		const buttons = [...document.querySelectorAll<HTMLButtonElement>('button.choice-option')];
		const pressed = () => buttons.map((button) => button.getAttribute('aria-pressed'));
		expect(buttons.map((button) => button.textContent)).toEqual(['First', 'Second', 'Third']);
		expect(pressed()).toEqual(['true', 'false', 'false']);
		buttons[2].click();
		flushSync();
		expect(changes).toEqual(['c']);
		expect(pressed()).toEqual(['false', 'false', 'true']);
		expect(buttons[2].classList.contains('active')).toBe(true);
		unmount(app);
	});

	it('shows a color as a swatch and a hex field that follow each other', () => {
		const { app, changes } = render(color);
		const swatch = one('input[type="color"]');
		const hex = one('input.color-hex-input');
		expect(one<HTMLLabelElement>('label').control).toBe(swatch);
		expect(hex.getAttribute('aria-label')).toBe('Tint hex value');
		input(swatch, '#abcdef');
		expect(hex.value).toBe('#abcdef');
		input(hex, '#ab');
		expect(hex.value).toBe('#ab');
		expect(swatch.value).toBe('#112233');
		input(hex, '#ABC123');
		expect(swatch.value).toBe('#abc123');
		expect(changes).toEqual(['#abcdef', '#ab', '#ABC123']);
		unmount(app);
	});

	it('shows a text field with its limit', () => {
		const { app, changes } = render(text);
		const field = one('.text-control input');
		expect([field.id, field.value, field.maxLength, field.placeholder]).toEqual(['x-word', 'Hi', 8, 'A word']);
		input(field, '');
		expect(changes).toEqual(['']);
		unmount(app);
	});
});
```

```bash
npx vitest run src/site/detail/Control.svelte 2>&1 | grep -E "Failed to resolve import|Test Files"
```

Expected: a line "Failed to resolve import" for each new module that a test imports, and `Test Files  1 failed (1)`.

- [ ] **Step 4: Write the slider and the controls**

Create `src/site/detail/Slider.svelte`:

```svelte
<!--
	The slider of a range or a checkpoint control. The range input is invisible and takes no pointer
	(site.css). It gives the keyboard and the screen reader support. The control sets the value from
	the pointer position. If both took the pointer, each move would report two different values.
-->
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	// Half of the space that .slider-fill leaves free: 6px on each side.
	const TRACK_INSET = 6;

	type Props = {
		id: string;
		label: string;
		min: number;
		max: number;
		step: number;
		value: number;
		/** The value as text, which the control shows and a screen reader reads. */
		text: string;
		class?: ClassValue;
		onchange: (value: number) => void;
	};
	let { id, label, min, max, step, value, text, class: className, onchange }: Props = $props();

	let input: HTMLInputElement;
	const progress = $derived(max > min ? (value - min) / (max - min) : 0);

	function setFromPointer(event: PointerEvent & { currentTarget: HTMLElement }) {
		const bounds = event.currentTarget.getBoundingClientRect();
		const width = Math.max(1, bounds.width - 2 * TRACK_INSET);
		const position = Math.min(1, Math.max(0, (event.clientX - bounds.left - TRACK_INSET) / width));
		// The steps count from min, as in the range input. The rounding removes float noise such as 0.30000000000000004.
		const steps = Math.min(Math.round((position * (max - min)) / step), Math.floor((max - min) / step + 1e-6));
		const next = Number((min + steps * step).toFixed(6));
		if (next !== value) onchange(next);
	}
</script>

<div
	class={['control', 'slider-control', 'inset-shadow', className]}
	style:--slider-progress={progress}
	role="presentation"
	onpointerdown={(event) => {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		setFromPointer(event);
	}}
	onmousedown={(event) => {
		// The default action would take the focus from the input again, and select text.
		event.preventDefault();
		input.focus();
	}}
	onpointermove={(event) => {
		if (event.currentTarget.hasPointerCapture(event.pointerId)) setFromPointer(event);
	}}
>
	<span class="slider-fill card" aria-hidden="true"><span class="slider-knob"></span></span>
	<label for={id}>{label}</label>
	<span class="slider-value" aria-hidden="true">{text}</span>
	<input
		bind:this={input}
		{id}
		type="range"
		{min}
		{max}
		{step}
		{value}
		aria-valuetext={text}
		oninput={(event) => onchange(Number(event.currentTarget.value))}
	/>
</div>
```

Create `src/site/detail/CheckpointControl.svelte`:

```svelte
<!-- A slider that stops at named options (React CheckpointSliderControl.tsx). -->
<script lang="ts">
	import type { CheckpointControl } from '../catalog/data.js';
	import Slider from './Slider.svelte';

	let {
		control,
		id,
		value,
		onchange
	}: { control: CheckpointControl; id: string; value: string; onchange: (value: string) => void } = $props();

	// An unknown value shows the first option, as in React.
	const index = $derived(
		Math.max(
			0,
			control.options.findIndex((option) => option.value === value)
		)
	);
</script>

<Slider
	{id}
	class="checkpoint-control"
	label={control.label}
	min={0}
	max={control.options.length - 1}
	step={1}
	value={index}
	text={control.options[index].label}
	onchange={(next) => onchange(control.options[next].value)}
/>
```

Create `src/site/detail/Control.svelte`:

```svelte
<!-- One prop of the live preview (React ShaderDocumentation.tsx:698-842). A control without a kind is a slider. -->
<script lang="ts">
	import type { ShaderControl } from '../catalog/data.js';
	import type { SettingValue } from '../catalog/pageState.js';
	import CheckpointControl from './CheckpointControl.svelte';
	import Slider from './Slider.svelte';

	let {
		control,
		id,
		value,
		onchange
	}: { control: ShaderControl; id: string; value: SettingValue; onchange: (value: SettingValue) => void } = $props();

	const text = $derived(String(value));
	const number = $derived(Number(value));

	const setText = (event: Event & { currentTarget: HTMLInputElement }) => onchange(event.currentTarget.value);
</script>

{#if control.kind === 'checkpoint'}
	<CheckpointControl {control} {id} value={text} {onchange} />
{:else if control.kind === 'color'}
	<div class="control color-control inset-shadow">
		<label for={id}>{control.label}</label>
		<div class="color-control-value">
			<!-- A color input takes only a full hex value. While the user types one, it shows the default. -->
			<input
				{id}
				class="color-swatch-input"
				type="color"
				value={/^#[\da-f]{6}$/i.test(text) ? text : control.default}
				oninput={setText}
			/>
			<input
				class="color-hex-input"
				type="text"
				value={text}
				maxlength={7}
				aria-label="{control.label} hex value"
				autocomplete="off"
				spellcheck={false}
				oninput={setText}
			/>
		</div>
	</div>
{:else if control.kind === 'choice'}
	<div class="control choice-control inset-shadow">
		<span class="choice-label">{control.label}</span>
		<div class="choice-options" role="group" aria-label={control.label}>
			{#each control.options as option (option.value)}
				{@const selected = option.value === text}
				<button
					type="button"
					class={['choice-option', selected && 'active']}
					aria-pressed={selected}
					onclick={() => onchange(option.value)}>{option.label}</button
				>
			{/each}
		</div>
	</div>
{:else if control.kind === 'text'}
	<div class="control text-control inset-shadow">
		<label for={id}>{control.label}</label>
		<input
			{id}
			type="text"
			value={text}
			maxlength={control.maxLength}
			placeholder={control.placeholder}
			autocomplete="off"
			spellcheck={false}
			oninput={setText}
		/>
	</div>
{:else}
	<Slider
		{id}
		label={control.label}
		min={control.min}
		max={control.max}
		step={control.step}
		value={number}
		text={number.toFixed(control.digits)}
		{onchange}
	/>
{/if}
```

```bash
npx vitest run src/site/detail/Control.svelte 2>&1 | grep "Tests  "
```

Expected: `Tests  10 passed (10)`.

- [ ] **Step 5: Give the pointer to the control in the stylesheet**

In React, the range input and the control both took the pointer. In Chromium each move then reported two values, such as 0.5 and 0.49. Now the input takes no pointer, and the control alone sets the value.

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/styles/site.css')
text = path.read_text()
for old, new in [
    (
        '''  opacity: 0;
  cursor: ew-resize;
  touch-action: none;
}''',
        '''  opacity: 0;
  pointer-events: none;
}''',
    ),
    (
        '''.slider-control:has(input[type="range"]:active) .slider-knob {''',
        '''.slider-control:active .slider-knob {''',
    ),
    (
        '''.slider-control {
  cursor: ew-resize;
}''',
        '''.slider-control {
  cursor: ew-resize;
  touch-action: none;
}''',
    ),
]:
    assert text.count(old) == 1, (text.count(old), old)
    text = text.replace(old, new)
path.write_text(text)
print('ok')
EOF
```

Expected: `ok`.

- [ ] **Step 6: Write the test of the panel**

Create `src/site/detail/ControlsPanel.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReadyShader, ShaderControl } from '../catalog/data.js';
import type { PreviewSettings } from '../catalog/pageState.js';
import { READY_SHADERS, getReadyShader } from '../catalog/publicShaders.js';
import ControlsPanel from './ControlsPanel.svelte';

const shader = getReadyShader('kage-landing-page');

function render(
	initial: Partial<{
		shader: ReadyShader;
		controls: readonly ShaderControl[];
		settings: PreviewSettings;
		idPrefix: string;
	}>
) {
	const onchange = vi.fn();
	const onreset = vi.fn();
	const props = $state({
		shader,
		controls: shader.controls!,
		idPrefix: 'kage-default',
		settings: {} as PreviewSettings,
		bundleSize: { codeBytes: 2048, assetBytes: 0 },
		onchange,
		onreset,
		...initial
	});
	const app = mount(ControlsPanel, { target: document.body, props });
	flushSync();
	return { app, props, onchange, onreset };
}

const one = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const facts = () => [...document.querySelectorAll('.renderer-facts .control')].map((row) => row.textContent?.trim());

describe('ControlsPanel', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows a control for each prop, and reports the key and the value of a change', () => {
		const { app, onchange } = render({});
		expect(one('.panel-head h2').textContent).toBe('Props');
		expect(document.querySelectorAll('.shader-controls > .control')).toHaveLength(shader.controls!.length);
		const ids = [...document.querySelectorAll('.shader-controls input[id]')].map((element) => element.id);
		expect(new Set(ids).size).toBe(shader.controls!.length);
		const slider = one<HTMLInputElement>('#kage-default-headingFont');
		slider.value = '1';
		slider.dispatchEvent(new Event('input', { bubbles: true }));
		expect(onchange).toHaveBeenCalledWith('headingFont', 'instrument-serif');
		unmount(app);
	});

	it('shows the setting, or the default of a control without one', () => {
		const { app, props } = render({ settings: { headingFont: 'geist' } });
		const slider = () => one<HTMLInputElement>('#kage-default-headingFont');
		expect(slider().getAttribute('aria-valuetext')).toBe('Geist');
		props.settings = {};
		flushSync();
		expect(slider().getAttribute('aria-valuetext')).toBe('Onest');
		unmount(app);
	});

	it('resets from the button', () => {
		const { app, onreset } = render({});
		one<HTMLButtonElement>(`button[aria-label="Reset ${shader.label} props"]`).click();
		expect(onreset).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('gives another variant new inputs', () => {
		const { app, props } = render({});
		const before = one('#kage-default-headingFont');
		props.idPrefix = 'kage-other';
		flushSync();
		expect(before.isConnected).toBe(false);
		expect(one('#kage-other-headingFont')).not.toBeNull();
		unmount(app);
	});

	it('shows only the facts for an entry without controls', () => {
		const { app } = render({ controls: [] });
		expect(one('.panel-head h2').textContent).toBe('Renderer');
		expect(one('.panel-ready').textContent).toBe('READY');
		expect(one('.shader-controls')).toBeNull();
		expect(document.querySelector('.panel button')).toBeNull();
		unmount(app);
	});

	it('shows the passes, the runtime and the sizes', () => {
		const { app, props } = render({ shader: { ...shader, passes: '2 passes — with a note', assetCount: 14 } });
		expect(facts()).toEqual(['Passes2 passes', `Runtime${shader.runtime}`, 'Assets14 images · code (2 KB)']);
		props.shader = { ...shader, assetCount: 1 };
		props.bundleSize = { codeBytes: 100, assetBytes: 3 * 1024 * 1024 };
		flushSync();
		expect(facts()[2]).toBe('Assets1 image (3.0 MB) · code (100 B)');
		unmount(app);
	});

	it('gives each control of every entry its own key', () => {
		for (const owner of READY_SHADERS.flatMap((entry) => [entry, ...(entry.variants ?? [])])) {
			const keys = (owner.controls ?? []).map((control) => control.key);
			expect(new Set(keys).size, owner.id).toBe(keys.length);
		}
	});
});
```

```bash
npx vitest run src/site/detail/ControlsPanel 2>&1 | grep -E "Failed to resolve import|Test Files"
```

Expected: a line "Failed to resolve import" for each new module that a test imports, and `Test Files  1 failed (1)`.

- [ ] **Step 7: Write the panel**

Create `src/site/detail/ControlsPanel.svelte`:

```svelte
<!-- The props of the live preview and the renderer facts (React ShaderDocumentation.tsx:682-855). -->
<script lang="ts">
	import type { ReadyShader, ShaderControl } from '../catalog/data.js';
	import type { PreviewSettings, SettingValue } from '../catalog/pageState.js';
	import Icon from '../shell/Icon.svelte';
	import Control from './Control.svelte';
	import { formatBytes } from './formatBytes.js';

	type Props = {
		shader: ReadyShader;
		controls: readonly ShaderControl[];
		/** Makes the ids of the inputs unique in the page, and new for each variant. */
		idPrefix: string;
		settings: PreviewSettings;
		bundleSize: { codeBytes: number; assetBytes: number };
		onchange: (key: string, value: SettingValue) => void;
		onreset: () => void;
	};
	let { shader, controls, idPrefix, settings, bundleSize, onchange, onreset }: Props = $props();

	const facts = $derived([
		// The text after the dash is a note about the passes.
		{ label: 'Passes', value: shader.passes.split(' — ')[0] },
		{ label: 'Runtime', value: shader.runtime },
		{ label: 'Assets', value: assetsFact(shader.assetCount, bundleSize) }
	]);

	function assetsFact(count: number, { codeBytes, assetBytes }: Props['bundleSize']): string {
		const assetSize = assetBytes ? ` (${formatBytes(assetBytes)})` : '';
		return `${count} ${count === 1 ? 'image' : 'images'}${assetSize} · code (${formatBytes(codeBytes)})`;
	}
</script>

<div class="panel card">
	<div class="panel-head">
		<h2>{controls.length ? 'Props' : 'Renderer'}</h2>
		{#if controls.length}
			<button type="button" class="icon-btn inset-shadow" aria-label="Reset {shader.label} props" onclick={onreset}>
				<Icon name="restart" />
			</button>
		{:else}
			<span class="panel-ready"><span class="status-dot"></span>READY</span>
		{/if}
	</div>
	{#if controls.length}
		<div class="controls shader-controls">
			<!-- The prefix in the key gives each variant new inputs, because its ranges can differ. -->
			{#each controls as control (`${idPrefix}-${control.key}`)}
				<Control
					{control}
					id="{idPrefix}-{control.key}"
					value={settings[control.key] ?? control.default}
					onchange={(value) => onchange(control.key, value)}
				/>
			{/each}
		</div>
	{/if}
	<div class="controls renderer-facts" role="group" aria-label="Renderer facts">
		{#each facts as fact (fact.label)}
			<div class="control inset-shadow">
				<span>{fact.label}</span><strong title={fact.value}>{fact.value}</strong>
			</div>
		{/each}
	</div>
</div>
```

```bash
npx vitest run src/site/detail/ControlsPanel 2>&1 | grep "Tests  "
```

Expected: `Tests  7 passed (7)`.

- [ ] **Step 8: Run the checks**

Run the Svelte autofixer on `Slider.svelte`, `CheckpointControl.svelte`, `Control.svelte` and `ControlsPanel.svelte`. Expected: no issues. For `Slider.svelte`, it suggests an attachment in place of `bind:this`. Keep `bind:this`, because the mouse handler needs the element.

```bash
npx vitest run src/site/styles 2>&1 | grep "Tests  "
```

Expected: `Tests  3 passed (3)`.

```bash
npm run check 2>&1 | grep COMPLETED
```

Expected: `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | wc -l
git commit -m "Add the controls and the props panel

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

Expected: the count is `10`.

### Task 6: The syntax highlighter

This task moves the hand-written tokenizer of the React site and adds the languages `svelte` and `html`. The Usage tab, the Code tab and the installation page show their code with it.

**Files:**

- Move: `legacy/src/components/SyntaxHighlightedCode.tsx` to `src/site/code/syntax.ts`
- Create: `src/site/code/HighlightedCode.svelte`
- Modify: `src/site/code/syntax.ts`, `src/site/siteModules.ssr.test.ts`
- Test: `src/site/code/syntax.test.ts`, `src/site/code/HighlightedCode.svelte.test.ts`

**Interfaces:**

- Consumes: `SyntaxLanguage` from `src/site/code/language.ts` (Task 2).
- Produces, in `src/site/code/syntax.ts`:
  - `type TokenKind`, `type SyntaxToken = { kind?: TokenKind; text: string }`
  - `MAX_HIGHLIGHTED_SOURCE_LENGTH = 100_000`
  - `tokenizeSyntax(code: string, language: SyntaxLanguage): SyntaxToken[]`
  - `highlightTokens(code: string, language: SyntaxLanguage): SyntaxToken[]`
- Produces `src/site/code/HighlightedCode.svelte`, props `{ code: string; language: SyntaxLanguage }`. It renders `<code class="syntax-highlighted">`. The caller puts it into a `<pre>`, with no space between the two tags.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Move the highlighter in its own commit**

The file keeps its git history. Until Step 4, the moved file holds JSX in a `.ts` file, so no check runs on this commit.

Run:

```bash
mkdir -p src/site/code
git mv legacy/src/components/SyntaxHighlightedCode.tsx src/site/code/syntax.ts
git commit -q -m "Move the syntax highlighter to src/site/code

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format=%s HEAD | grep -E "Move|=>"
```

Expected:

```
Move the syntax highlighter to src/site/code
 .../src/components/SyntaxHighlightedCode.tsx => src/site/code/syntax.ts   | 0
```

- [ ] **Step 2: Write the tests of the tokens**

The test reads every source file that the package ships. The joined tokens must equal the file.

Create `src/site/code/syntax.test.ts`:

```ts
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SyntaxLanguage } from './language.js';
import { highlightTokens, MAX_HIGHLIGHTED_SOURCE_LENGTH, tokenizeSyntax } from './syntax.js';

const joined = (code: string, language: SyntaxLanguage) =>
	tokenizeSyntax(code, language)
		.map((token) => token.text)
		.join('');

/** The texts of one kind, in order. */
const texts = (code: string, language: SyntaxLanguage, kind: string | undefined) =>
	tokenizeSyntax(code, language)
		.filter((token) => token.kind === kind)
		.map((token) => token.text);

const LANGUAGES: Record<string, SyntaxLanguage> = {
	'.svelte': 'svelte',
	'.ts': 'typescript',
	'.js': 'javascript',
	'.html': 'html',
	'.svg': 'html',
	'.css': 'css'
};

// The package ships src/lib without its tests, and static/.
const sources = ['src/lib', 'static'].flatMap((root) =>
	readdirSync(root, { recursive: true, encoding: 'utf8' })
		.map((name) => join(root, name))
		.filter((path) => extname(path) in LANGUAGES && !path.includes('.test.') && !path.includes('test-utils'))
);

describe('tokenizeSyntax', () => {
	it('finds the shipped sources of each language', () => {
		const extensions = new Set(sources.map((path) => extname(path)));
		expect([...extensions].sort()).toEqual(['.css', '.html', '.js', '.svelte', '.svg', '.ts']);
		expect(sources.length).toBeGreaterThan(300);
	});

	it('keeps every character of every shipped source', { timeout: 60_000 }, () => {
		for (const path of sources) {
			const code = readFileSync(path, 'utf8');
			// Not toBe(code), because a failure would print the whole file.
			expect(joined(code, LANGUAGES[extname(path)]) === code, path).toBe(true);
		}
	});

	it('keeps every character of a source that stops in the middle', () => {
		const code =
			'<script lang="ts">\n\tlet a = `x${b + "c"}`;\n</script>\n<!-- c -->\n<p class="a {b}" {...c}>{#if a}\\{/if}</p>';
		for (let length = 0; length <= code.length; length += 1) {
			for (const language of ['svelte', 'html', 'typescript', 'shader-javascript', 'css', 'glsl', 'text'] as const) {
				expect(joined(code.slice(0, length), language), `${language} ${length}`).toBe(code.slice(0, length));
			}
		}
	});

	it('gives no token for an empty source', () => {
		for (const language of ['svelte', 'html', 'typescript', 'text'] as const) {
			expect(tokenizeSyntax('', language)).toEqual([]);
		}
	});

	it('leaves plain text plain', () => {
		expect(tokenizeSyntax('npm install "a" // b', 'text')).toEqual([{ text: 'npm install "a" // b' }]);
	});

	it('reads TypeScript', () => {
		const code = "import { Mesh } from 'three'; // scene\nconst size = count-1;\nrun(size, true);";
		expect(texts(code, 'typescript', 'keyword')).toEqual(['import', 'from', 'const']);
		expect(texts(code, 'typescript', 'type')).toEqual(['Mesh']);
		expect(texts(code, 'typescript', 'string')).toEqual(["'three'"]);
		expect(texts(code, 'typescript', 'comment')).toEqual(['// scene']);
		// The hyphen is an operator, not a part of the name.
		expect(texts(code, 'typescript', 'number')).toEqual(['1']);
		expect(texts(code, 'typescript', 'function')).toEqual(['run']);
		expect(texts(code, 'typescript', 'builtin')).toEqual(['true']);
	});

	it('reads a template string with a nested template string as one string', () => {
		const code = 'const a = `x ${b ? `y ${c}` : "}"} z`;';
		expect(texts(code, 'typescript', 'string')).toEqual(['`x ${b ? `y ${c}` : "}"} z`']);
	});

	it('ends a quoted string at the line break, so one quote does not color the rest', () => {
		expect(texts('const a = /[\'"]/;\nconst b = 1;', 'typescript', 'keyword')).toEqual(['const', 'const']);
	});

	it('reads the GLSL inside the template strings of a shader module', () => {
		const code = 'const f = `#version 300 es\nuniform float t;`;';
		expect(texts(code, 'shader-javascript', 'preprocessor')).toEqual(['#version 300 es']);
		expect(texts(code, 'shader-javascript', 'keyword')).toEqual(['const', 'uniform', 'float']);
	});

	it('reads CSS', () => {
		const code = '.card { background-color: #ff0; margin: -4px; } /* end */';
		expect(texts(code, 'css', 'property')).toEqual(['background-color', 'margin']);
		expect(texts(code, 'css', 'number')).toEqual(['#ff0', '4']);
		expect(texts(code, 'css', 'comment')).toEqual(['/* end */']);
	});

	describe('markup', () => {
		it('reads the tags, attributes, comments and doctype of an HTML page', () => {
			const code = `<!doctype html>\n<!-- a > b -->\n<div class="a {b}" hidden data-n=4>don't</div>`;
			expect(texts(code, 'html', 'preprocessor')).toEqual(['<!doctype html>']);
			expect(texts(code, 'html', 'comment')).toEqual(['<!-- a > b -->']);
			expect(texts(code, 'html', 'type')).toEqual(['div', 'div']);
			expect(texts(code, 'html', 'property')).toEqual(['class', 'hidden', 'data-n']);
			expect(texts(code, 'html', 'string')).toEqual(['"a {b}"', '4']);
			expect(texts(code, 'html', undefined)).toContain("don't");
		});

		it('reads a script as JavaScript, a style as CSS and a shader script as GLSL', () => {
			const code =
				'<style>a { top: 0; }</style><script>const a = "</p>";</script>' +
				'<script type="x-shader/x-fragment">uniform vec2 u;</script><p>const</p>';
			expect(texts(code, 'html', 'keyword')).toEqual(['const', 'uniform', 'vec2']);
			expect(texts(code, 'html', 'property')).toEqual(['top', 'type']);
			expect(texts(code, 'html', 'string')).toEqual(['"</p>"', '"x-shader/x-fragment"']);
		});

		it('leaves the text of a script of another type plain', () => {
			expect(texts('<script type="text/template">const a</script>', 'html', 'keyword')).toEqual([]);
		});

		it('reads the script, the blocks and the expressions of a Svelte file', () => {
			const code = [
				'<script lang="ts">',
				'\tlet { size = 4 }: Props = $props();',
				'</script>',
				'{#each items as item (item.id)}',
				'\t<Card title="No {item.id}" onclick={() => open({ id: "}" })} {...rest} />',
				'{:else}{@render empty()}{/each}'
			].join('\n');
			expect(texts(code, 'svelte', 'keyword')).toEqual(['let', '#each', 'as', ':else', '@render', '/each']);
			expect(texts(code, 'svelte', 'type')).toEqual(['script', 'Props', 'script', 'Card']);
			expect(texts(code, 'svelte', 'property')).toEqual(['lang', 'title', 'onclick']);
			expect(texts(code, 'svelte', 'string')).toEqual(['"ts"', '"No ', '"', '"}"']);
			// The rule takes each name before a parenthesis, so the key of the each block counts too.
			expect(texts(code, 'svelte', 'function')).toEqual(['$props', 'item', 'open', 'empty']);
		});

		it('leaves a brace and a comparison sign in the text of an HTML page plain', () => {
			expect(tokenizeSyntax('a < b {c}', 'html')).toEqual([{ text: 'a < b {c}' }]);
		});
	});
});

describe('highlightTokens', () => {
	it('gives one plain token for a source over the limit', () => {
		const long = 'let a;'.padEnd(MAX_HIGHLIGHTED_SOURCE_LENGTH + 1);
		expect(highlightTokens(long, 'typescript')).toEqual([{ text: long }]);
		expect(highlightTokens(long.slice(0, -1), 'typescript')[0]).toEqual({ text: 'let', kind: 'keyword' });
	});
});
```

- [ ] **Step 3: Write the test of the component and see both files fail**

Create `src/site/code/HighlightedCode.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import HighlightedCode from './HighlightedCode.svelte';
import type { SyntaxLanguage } from './language.js';
import { MAX_HIGHLIGHTED_SOURCE_LENGTH } from './syntax.js';

function render(initial: { code: string; language: SyntaxLanguage }) {
	const props = $state(initial);
	const app = mount(HighlightedCode, { target: document.body, props });
	flushSync();
	return { app, props };
}

const code = () => document.querySelector('code.syntax-highlighted')!;

describe('HighlightedCode', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the text unchanged, with a class for each kind', () => {
		const text = '\n  const size = 4;\n\n  run(size);\n';
		const { app } = render({ code: text, language: 'typescript' });
		expect(code().textContent).toBe(text);
		expect(code().getAttribute('data-language')).toBe('typescript');
		expect(code().querySelector('.syntax-keyword')?.textContent).toBe('const');
		expect(code().querySelector('.syntax-number')?.textContent).toBe('4');
		expect(code().querySelector('.syntax-function')?.textContent).toBe('run');
		unmount(app);
	});

	it('shows markup as text, not as elements', () => {
		const text = '<img src="x" onerror="alert(1)">';
		const { app } = render({ code: text, language: 'html' });
		expect(code().textContent).toBe(text);
		expect(code().querySelector('img')).toBeNull();
		unmount(app);
	});

	it('follows a change of the code and of the language', () => {
		const { app, props } = render({ code: 'let a = 1;', language: 'typescript' });
		props.code = '.a { color: red; }';
		props.language = 'css';
		flushSync();
		expect(code().textContent).toBe('.a { color: red; }');
		expect(code().getAttribute('data-language')).toBe('css');
		expect(code().querySelector('.syntax-property')?.textContent).toBe('color');
		unmount(app);
	});

	it('makes no element for the tokens of a source over the limit', () => {
		const text = 'let a;'.padEnd(MAX_HIGHLIGHTED_SOURCE_LENGTH + 1, '\n');
		const { app } = render({ code: text, language: 'typescript' });
		expect(code().childElementCount).toBe(0);
		expect(code().textContent).toBe(text);
		unmount(app);
	});
});
```

Run:

```bash
npx vitest run src/site/code 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  2 failed (2)
      Tests  no tests
```

- [ ] **Step 4: Edit the moved file**

`syntax.ts` is a moved file. Change it only with this script, and do not format it. If the script stops, read the error and fix the script. The script does these edits:

- It removes React, markdown and JSX.
- It adds `html` and `svelte`. Their script and style parts use the JavaScript, GLSL and CSS rules.
- It leaves `text` as one plain token.
- It ends a quoted string at a line break, and it reads a nested template string.
- It keeps a hyphen inside a word in CSS only.

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/code/syntax.ts')
text = path.read_text()


def replace(old, new):
	global text
	if text.count(old) != 1:
		raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
	text = text.replace(old, new)


def cut(start, end, new=''):
	"""Replaces the text from start up to end. The end stays."""
	global text
	if text.count(start) != 1 or text.count(end) != 1:
		raise SystemExit(f'expected 1 of {start!r} and {end!r}, found {text.count(start)} and {text.count(end)}')
	first, last = text.index(start), text.index(end)
	if last < first:
		raise SystemExit(f'{end!r} is before {start!r}')
	text = text[:first] + new + text[last:]


# 1. The head: no React, and the language type comes from language.ts.
cut('import { useMemo } from "react";', 'type TokenKind =', 'import type { SyntaxLanguage } from "./language.js";\n\n')
replace('type TokenKind =', 'export type TokenKind =')
replace('type SyntaxToken = {', 'export type SyntaxToken = {')
replace(
	'const MAX_HIGHLIGHTED_SOURCE_LENGTH = 100_000;',
	'/** A longer source is one plain token, because the page makes an element for each token with a kind. */\n'
	'export const MAX_HIGHLIGHTED_SOURCE_LENGTH = 100_000;',
)

# 2. Markdown and JSX have no source any more.
cut('function tokenizeMarkdown(code: string) {', 'function nextNonSpace(')
replace('  let inJsxTag = false;\n  let expectsJsxTagName = false;\n', '')
cut('    if (supportsJsx && character === "<") {', '    if (/[A-Za-z_$]/.test(character)) {')
cut('      if (inJsxTag && expectsJsxTagName) {', '(isJavaScript && JAVASCRIPT_KEYWORDS.has(word))', '      if (')
cut('    if (inJsxTag && character === ">") {', '    const operator = MULTI_OPERATORS')

# 3. The languages. Text stays plain, and the markup languages have their own function.
cut(
	'function normalizedLanguage(',
	'  let cursor = 0;\n',
	'''/** The index after the string that opens at `start`. A quoted string also ends at a line break. */
function stringEnd(code: string, start: number): number {
  const quote = code[start];
  let cursor = start + 1;
  while (cursor < code.length) {
    if (code[cursor] === "\\\\") cursor += 2;
    else if (code[cursor] === quote) return cursor + 1;
    else if (quote === "`" && code.startsWith("${", cursor)) cursor = expressionEnd(code, cursor + 1);
    else if (quote !== "`" && code[cursor] === "\\n") return cursor;
    else cursor += 1;
  }
  return code.length;
}

/** The index after the brace that closes the expression. `start` is the index of its opening brace. */
function expressionEnd(code: string, start: number): number {
  let depth = 0;
  let cursor = start;
  while (cursor < code.length) {
    const character = code[cursor];
    if (character === "\\"" || character === "'" || character === "`") {
      cursor = stringEnd(code, cursor);
      continue;
    }
    if (code.startsWith("/*", cursor)) {
      const end = code.indexOf("*/", cursor + 2);
      cursor = end === -1 ? code.length : end + 2;
      continue;
    }
    if (code.startsWith("//", cursor)) {
      const end = code.indexOf("\\n", cursor);
      cursor = end === -1 ? code.length : end;
      continue;
    }
    cursor += 1;
    if (character === "{") depth += 1;
    else if (character === "}") {
      depth -= 1;
      if (depth === 0) return cursor;
    }
  }
  return code.length;
}

/** Splits the code into tokens. The texts of the tokens, joined, are the code. */
export function tokenizeSyntax(code: string, language: SyntaxLanguage): SyntaxToken[] {
  if (language === "text") return code ? [{ text: code }] : [];
  if (language === "html" || language === "svelte") return tokenizeMarkup(code, language);
  const tokens: SyntaxToken[] = [];
  const isJavaScript = language !== "css" && language !== "glsl";
''',
)

# 4. Strings use stringEnd. A hyphen belongs to a word in CSS only, so `count-1` is three tokens.
replace(
	'''      const quote = character;
      const start = cursor;
      cursor += 1;
      while (cursor < code.length) {
        if (code[cursor] === "\\\\") cursor += 2;
        else if (code[cursor] === quote) {
          cursor += 1;
          break;
        } else cursor += 1;
      }
''',
	'''      const start = cursor;
      cursor = stringEnd(code, cursor);
''',
)
replace(
	'      while (cursor < code.length && /[\\w$-]/.test(code[cursor])) cursor += 1;\n',
	'      const wordCharacter = language === "css" ? /[\\w$-]/ : /[\\w$]/;\n'
	'      while (cursor < code.length && wordCharacter.test(code[cursor])) cursor += 1;\n',
)

# 5. The React component becomes HighlightedCode.svelte. The markup rules take its place.
start = 'export function SyntaxHighlightedCode('
if text.count(start) != 1:
	raise SystemExit(f'expected 1 of {start!r}, found {text.count(start)}')
text = text[: text.index(start)] + '''type MarkupLanguage = "html" | "svelte";

function append(tokens: SyntaxToken[], added: readonly SyntaxToken[]) {
  for (const token of added) pushToken(tokens, token.text, token.kind);
}

/** The text that the sticky pattern matches at `index`, or "". */
function matchAt(code: string, index: number, pattern: RegExp): string {
  pattern.lastIndex = index;
  return pattern.exec(code)?.[0] ?? "";
}

/** Adds the Svelte expression or block tag that opens at `start`, and gives the index after it. */
function pushExpression(tokens: SyntaxToken[], code: string, start: number): number {
  const end = expressionEnd(code, start);
  const closed = end > start + 1 && code[end - 1] === "}";
  const inner = code.slice(start + 1, closed ? end - 1 : end);
  const sigil = /^[#:@/][a-z]+/.exec(inner)?.[0] ?? "";
  pushToken(tokens, "{", "operator");
  pushToken(tokens, sigil, "keyword");
  append(tokens, tokenizeSyntax(inner.slice(sigil.length), "typescript"));
  if (closed) pushToken(tokens, "}", "operator");
  return end;
}

/** Adds the quoted attribute value that opens at `start`, and gives the index after it. */
function pushAttributeValue(tokens: SyntaxToken[], code: string, start: number, language: MarkupLanguage): number {
  const quote = code[start];
  let textStart = start;
  let cursor = start + 1;
  while (cursor < code.length && code[cursor] !== quote) {
    if (language === "svelte" && code[cursor] === "{") {
      pushToken(tokens, code.slice(textStart, cursor), "string");
      cursor = pushExpression(tokens, code, cursor);
      textStart = cursor;
    } else cursor += 1;
  }
  const end = Math.min(cursor + 1, code.length);
  pushToken(tokens, code.slice(textStart, end), "string");
  return end;
}

/** Adds the tag that opens at `start`, and gives the index after it. */
function pushTag(tokens: SyntaxToken[], code: string, start: number, language: MarkupLanguage): number {
  const opening = code[start + 1] === "/" ? "</" : "<";
  const name = matchAt(code, start + opening.length, /[A-Za-z][\\w.:-]*/y);
  pushToken(tokens, opening, "operator");
  pushToken(tokens, name, "type");
  let cursor = start + opening.length + name.length;
  let isValue = false;

  while (cursor < code.length) {
    const character = code[cursor];
    if (character === ">" || code.startsWith("/>", cursor)) {
      const closing = character === ">" ? ">" : "/>";
      pushToken(tokens, closing, "operator");
      return cursor + closing.length;
    }
    if (/\\s/.test(character)) {
      const space = matchAt(code, cursor, /\\s+/y);
      pushToken(tokens, space);
      cursor += space.length;
    } else if (character === "=") {
      pushToken(tokens, character, "operator");
      cursor += 1;
      isValue = true;
    } else {
      if (language === "svelte" && character === "{") cursor = pushExpression(tokens, code, cursor);
      else if (character === "\\"" || character === "'") cursor = pushAttributeValue(tokens, code, cursor, language);
      else {
        const word = matchAt(code, cursor, isValue ? /[^\\s>"'{]+/y : /[^\\s=>"'{/]+/y) || character;
        pushToken(tokens, word, isValue ? "string" : "property");
        cursor += word.length;
      }
      isValue = false;
    }
  }
  return cursor;
}

/** The language of the text inside a <script> or <style> element. */
function embeddedLanguage(tag: string, language: MarkupLanguage): SyntaxLanguage {
  if (/^<style/i.test(tag)) return "css";
  if (language === "svelte") return "typescript";
  const type = /\\stype\\s*=\\s*["']?([^"'\\s>]*)/i.exec(tag)?.[1] ?? "";
  if (!type || /javascript|module|json|importmap/i.test(type)) return "javascript";
  return /shader|glsl/i.test(type) ? "glsl" : "text";
}

function tokenizeMarkup(code: string, language: MarkupLanguage): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let cursor = 0;

  while (cursor < code.length) {
    if (code.startsWith("<!--", cursor)) {
      const close = code.indexOf("-->", cursor + 4);
      const end = close === -1 ? code.length : close + 3;
      pushToken(tokens, code.slice(cursor, end), "comment");
      cursor = end;
    } else if (matchAt(code, cursor, /<![A-Za-z]/y)) {
      const close = code.indexOf(">", cursor);
      const end = close === -1 ? code.length : close + 1;
      pushToken(tokens, code.slice(cursor, end), "preprocessor");
      cursor = end;
    } else if (matchAt(code, cursor, /<\\/?[A-Za-z]/y)) {
      const end = pushTag(tokens, code, cursor, language);
      const tag = code.slice(cursor, end);
      const element = /^<(script|style)(?![\\w.:-])/i.exec(tag)?.[1];
      cursor = end;
      if (!element || tag.endsWith("/>")) continue;
      const closing = new RegExp(`</${element}`, "gi");
      closing.lastIndex = end;
      const contentEnd = closing.exec(code)?.index ?? code.length;
      append(tokens, tokenizeSyntax(code.slice(end, contentEnd), embeddedLanguage(tag, language)));
      cursor = contentEnd;
    } else if (language === "svelte" && code[cursor] === "{") {
      cursor = pushExpression(tokens, code, cursor);
    } else {
      const text = matchAt(code, cursor + 1, language === "svelte" ? /[^<{]+/y : /[^<]+/y);
      pushToken(tokens, code[cursor] + text);
      cursor += 1 + text.length;
    }
  }

  return tokens;
}

/** The tokens that the page shows. */
export function highlightTokens(code: string, language: SyntaxLanguage): SyntaxToken[] {
  return code.length > MAX_HIGHLIGHTED_SOURCE_LENGTH ? [{ text: code }] : tokenizeSyntax(code, language);
}
'''

path.write_text(text)
print('syntax.ts: edited')
EOF
```

Expected:

```
syntax.ts: edited
```

Run:

```bash
npx vitest run src/site/code/syntax.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  16 passed (16)
```

- [ ] **Step 5: Write the component**

Create `src/site/code/HighlightedCode.svelte`:

```svelte
<!-- The colored source text (React SyntaxHighlightedCode.tsx). The caller puts it into a <pre>. -->
<script lang="ts">
	import type { SyntaxLanguage } from './language.js';
	import { highlightTokens } from './syntax.js';

	let { code, language }: { code: string; language: SyntaxLanguage } = $props();

	const tokens = $derived.by(() => {
		let start = 0;
		return highlightTokens(code, language).map((token) => {
			const placed = { ...token, start };
			start += token.text.length;
			return placed;
		});
	});
</script>

<!-- One line, because a <pre> shows each space between the tags. -->
<code class="syntax-highlighted" data-language={language}
	>{#each tokens as token (token.start)}{#if token.kind}<span class="syntax-{token.kind}">{token.text}</span
			>{:else}{token.text}{/if}{/each}</code
>
```

Run `mcp__plugin_svelte_svelte__svelte-autofixer` with `desired_svelte_version` 5 on the file. Expected: no issues and no suggestions.

Run:

```bash
npx vitest run src/site/code 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  2 passed (2)
      Tests  20 passed (20)
```

- [ ] **Step 6: Add the module to the Node import test**

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/siteModules.ssr.test.ts')
text = path.read_text()
old = "				'./routes.ts',\n"
new = "				'./code/syntax.ts',\n" + old
if text.count(old) != 1:
	raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
path.write_text(text.replace(old, new))
print('siteModules.ssr.test.ts: 1 edit')
EOF
```

Expected:

```
siteModules.ssr.test.ts: 1 edit
```

Run:

```bash
npx vitest run src/site/siteModules.ssr.test.ts 2>&1 | grep -E "×|syntax|Test Files"
```

Expected:

```
 Test Files  1 passed (1)
```

- [ ] **Step 7: Check the types**

Run:

```bash
npm run check 2>&1 | grep -oE "[0-9]+ ERRORS .*"
```

Expected:

```
0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

- [ ] **Step 8: Commit**

Run:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | sort
git commit -q -m "Highlight Svelte and HTML sources

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git log -1 --format=%s
```

Expected:

```
src/site/code/HighlightedCode.svelte
src/site/code/HighlightedCode.svelte.test.ts
src/site/code/syntax.test.ts
src/site/code/syntax.ts
src/site/siteModules.ssr.test.ts
Highlight Svelte and HTML sources
```

### Task 7: Toast, table of contents, installation steps and the installation page

This task finishes `/installation`. It also builds the toast, the tab list and the table of contents, which the detail page uses in Tasks 8 and 9.

**Files:**

- Create: `src/site/shell/toast.svelte.ts`, `src/site/shell/ToastMessage.svelte`, `src/site/shell/arrowKeys.ts`, `src/site/shell/TabList.svelte`
- Create: `src/site/detail/Toc.svelte`
- Create: `src/site/installation/requirements.ts`, `src/site/installation/InstallationSteps.svelte`, `src/site/installation/InstallationPage.svelte`
- Modify: `src/routes/(site)/installation/+page.svelte`, `src/site/styles/site.css`, `src/site/siteModules.ssr.test.ts`
- Test: `src/site/shell/toast.svelte.test.ts`, `src/site/shell/arrowKeys.test.ts`, `src/site/shell/TabList.svelte.test.ts`, `src/site/detail/Toc.svelte.test.ts`
- Test: `src/site/installation/requirements.test.ts`, `src/site/installation/InstallationSteps.svelte.test.ts`, `src/site/installation/InstallationPage.svelte.test.ts`

**Interfaces:**

- Consumes from Task 1:
  - `PACKAGE_NAME`, `installCommand`, `needsThree`, `packageEntry` and `type PackageManager` from `src/site/catalog/packageEntry.ts`
  - `STATIC_PAGES`, `type StaticPage` and `staticCopyCommands(page: StaticPage): string[]` from `src/site/catalog/staticPages.ts`
  - `controlsOf` and `defaultSettings` from `src/site/catalog/pageState.ts`, and `usageText` from `src/site/detail/usage.ts`
- Consumes from Task 6: `HighlightedCode.svelte`, and `type SyntaxLanguage` of Task 2.
- Produces:
  - `class Toast { message: string; notify(message: string): void; copy(text: string, message: string): Promise<boolean> }` and `TOAST_MILLISECONDS = 1600`
  - `ToastMessage.svelte`, props `{ toast: Toast }`
  - `arrowKeyTarget(key: string, index: number, count: number, axis: 'horizontal' | 'vertical'): number | undefined`
  - `TabList.svelte`, props `{ tabs: readonly { id: Id; label: string }[]; selected: Id; label: string; baseId: string; onselect: (id: Id) => void }`. The caller gives its panel the id `{baseId}-panel`.
  - `Toc.svelte`, props `{ items: readonly { id: string; label: string }[] }`
  - `InstallationSteps.svelte`, props `{ importName: string; staticPage?: StaticPage; toast: Toast }`
  - `InstallationPage.svelte`, no props

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the tests of the toast and of the arrow keys**

Create `src/site/shell/toast.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast, TOAST_MILLISECONDS } from './toast.svelte.js';
import ToastMessage from './ToastMessage.svelte';

function setClipboard(clipboard: Partial<Clipboard> | undefined) {
	Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
}

describe('Toast', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('shows a message for 1600 ms', () => {
		const toast = new Toast();
		toast.notify('Copied');
		vi.advanceTimersByTime(1599);
		expect(toast.message).toBe('Copied');
		vi.advanceTimersByTime(1);
		expect(toast.message).toBe('');
	});

	it('restarts the time for a new message', () => {
		const toast = new Toast();
		toast.notify('First');
		vi.advanceTimersByTime(1000);
		toast.notify('Second');
		vi.advanceTimersByTime(1000);
		expect(toast.message).toBe('Second');
		vi.advanceTimersByTime(TOAST_MILLISECONDS - 1000);
		expect(toast.message).toBe('');
	});

	it('copies a text and shows the message', async () => {
		const writeText = vi.fn(() => Promise.resolve());
		setClipboard({ writeText });
		const toast = new Toast();
		await expect(toast.copy('npm install', 'Copied')).resolves.toBe(true);
		expect(writeText).toHaveBeenCalledExactlyOnceWith('npm install');
		expect(toast.message).toBe('Copied');
	});

	it('says that the copy failed if the browser refuses it', async () => {
		setClipboard({ writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) });
		const toast = new Toast();
		await expect(toast.copy('text', 'Copied')).resolves.toBe(false);
		expect(toast.message).toBe('Copy failed');
	});

	it('says that the copy failed if the page has no clipboard', async () => {
		setClipboard(undefined);
		const toast = new Toast();
		await expect(toast.copy('text', 'Copied')).resolves.toBe(false);
		expect(toast.message).toBe('Copy failed');
	});

	it('announces the message in a status element that stays on the page', () => {
		const toast = new Toast();
		const app = mount(ToastMessage, { target: document.body, props: { toast } });
		flushSync();
		const status = document.querySelector('.toast')!;
		expect(status.getAttribute('role')).toBe('status');
		expect(status.classList.contains('show')).toBe(false);
		toast.notify('Copied');
		flushSync();
		expect(document.querySelector('.toast.show')).toBe(status);
		expect(status.textContent).toBe('Copied');
		vi.advanceTimersByTime(TOAST_MILLISECONDS);
		flushSync();
		expect(status.classList.contains('show')).toBe(false);
		expect(status.textContent).toBe('');
		unmount(app);
	});
});
```

Create `src/site/shell/arrowKeys.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { arrowKeyTarget } from './arrowKeys.js';

describe('arrowKeyTarget', () => {
	it('moves along the axis and goes around at each end', () => {
		expect(arrowKeyTarget('ArrowRight', 0, 3, 'horizontal')).toBe(1);
		expect(arrowKeyTarget('ArrowRight', 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget('ArrowLeft', 0, 3, 'horizontal')).toBe(2);
		expect(arrowKeyTarget('ArrowDown', 1, 2, 'vertical')).toBe(0);
		expect(arrowKeyTarget('ArrowUp', 1, 2, 'vertical')).toBe(0);
	});

	it('moves to the first and the last item', () => {
		expect(arrowKeyTarget('Home', 2, 3, 'horizontal')).toBe(0);
		expect(arrowKeyTarget('End', 0, 3, 'vertical')).toBe(2);
	});

	it('leaves the other axis and the other keys to the browser', () => {
		expect(arrowKeyTarget('ArrowDown', 0, 3, 'horizontal')).toBeUndefined();
		expect(arrowKeyTarget('ArrowRight', 0, 3, 'vertical')).toBeUndefined();
		expect(arrowKeyTarget('Tab', 0, 3, 'horizontal')).toBeUndefined();
	});
});
```

Run:

```bash
npx vitest run src/site/shell/toast.svelte.test.ts src/site/shell/arrowKeys.test.ts 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  2 failed (2)
      Tests  no tests
```

- [ ] **Step 2: Write the toast and the arrow keys**

Create `src/site/shell/toast.svelte.ts`:

```ts
/** The time that a message stays on the page. */
export const TOAST_MILLISECONDS = 1600;

/** The short message at the bottom of a page. A page makes one, and its parts share it. */
export class Toast {
	message = $state('');
	#timer: ReturnType<typeof setTimeout> | undefined;

	/** Shows the message. A new message restarts the time. */
	notify(message: string): void {
		clearTimeout(this.#timer);
		this.message = message;
		this.#timer = setTimeout(() => (this.message = ''), TOAST_MILLISECONDS);
	}

	/** Copies the text and shows the message. If the browser refuses the clipboard, it gives false. */
	async copy(text: string, message: string): Promise<boolean> {
		try {
			// A page without HTTPS has no navigator.clipboard, so this line can throw at once.
			await navigator.clipboard.writeText(text);
		} catch {
			this.notify('Copy failed');
			return false;
		}
		this.notify(message);
		return true;
	}
}
```

Create `src/site/shell/ToastMessage.svelte`:

```svelte
<script lang="ts">
	import type { Toast } from './toast.svelte.js';

	let { toast }: { toast: Toast } = $props();
</script>

<!-- The element stays on the page, because a screen reader announces only a change of its text. -->
<div class={['toast', toast.message && 'show']} role="status" aria-live="polite">{toast.message}</div>
```

Create `src/site/shell/arrowKeys.ts`:

```ts
/**
 * The index that a key moves to in a tab list or a menu. An arrow at the end goes to the other end.
 * Another key gives undefined.
 */
export function arrowKeyTarget(
	key: string,
	index: number,
	count: number,
	axis: 'horizontal' | 'vertical'
): number | undefined {
	const [previous, next] = axis === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
	if (key === previous) return (index - 1 + count) % count;
	if (key === next) return (index + 1) % count;
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;
	return undefined;
}
```

Run:

```bash
npx vitest run src/site/shell/toast.svelte.test.ts src/site/shell/arrowKeys.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  2 passed (2)
      Tests  9 passed (9)
```

- [ ] **Step 3: Write the test of the tab list**

The install commands and the code card of Task 8 use the same tabs. So the keys of the ARIA tabs pattern exist once.

Create `src/site/shell/TabList.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TabList from './TabList.svelte';

const TABS = [
	{ id: 'npm', label: 'npm' },
	{ id: 'pnpm', label: 'pnpm' },
	{ id: 'bun', label: 'bun' }
];

function render() {
	const onselect = vi.fn((id: string) => {
		props.selected = id;
	});
	const props = $state({ tabs: TABS, selected: 'npm', label: 'Package manager', baseId: 'x', onselect });
	const app = mount(TabList, { target: document.body, props });
	flushSync();
	return { app, onselect };
}

const tabs = () => [...document.querySelectorAll<HTMLElement>('[role="tablist"] > [role="tab"]')];
const selected = () => tabs().filter((tab) => tab.getAttribute('aria-selected') === 'true');

function press(key: string) {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
	document.activeElement!.dispatchEvent(event);
	flushSync();
	return event;
}

describe('TabList', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('names the list and connects each tab with the panel', () => {
		const { app } = render();
		expect(document.querySelector('.tabs')?.getAttribute('aria-label')).toBe('Package manager');
		expect(tabs().map((tab) => tab.id)).toEqual(['x-npm', 'x-pnpm', 'x-bun']);
		expect(tabs().every((tab) => tab.getAttribute('aria-controls') === 'x-panel')).toBe(true);
		unmount(app);
	});

	it('puts only the selected tab into the tab order', () => {
		const { app } = render();
		expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
		tabs()[2].click();
		flushSync();
		expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
		expect(selected()).toEqual([tabs()[2]]);
		unmount(app);
	});

	it('selects and focuses a tab with the arrow keys, Home and End', () => {
		const { app, onselect } = render();
		tabs()[0].focus();
		for (const [key, index] of [
			['ArrowRight', 1],
			['End', 2],
			['ArrowRight', 0],
			['ArrowLeft', 2],
			['Home', 0]
		] as const) {
			expect(press(key).defaultPrevented).toBe(true);
			expect(document.activeElement, key).toBe(tabs()[index]);
			expect(selected(), key).toEqual([tabs()[index]]);
		}
		expect(onselect).toHaveBeenCalledTimes(5);
		expect(press('ArrowDown').defaultPrevented).toBe(false);
		expect(onselect).toHaveBeenCalledTimes(5);
		unmount(app);
	});
});
```

Run:

```bash
npx vitest run src/site/shell/TabList.svelte.test.ts 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 4: Write the tab list**

Create `src/site/shell/TabList.svelte`:

```svelte
<!--
	The tabs of a code card, with the keys of the ARIA tabs pattern. The arrow keys select the next tab.
	The caller gives its panel role="tabpanel", id="{baseId}-panel" and aria-labelledby="{baseId}-{selected}".
-->
<script lang="ts" generics="Id extends string">
	import { arrowKeyTarget } from './arrowKeys.js';

	type Props = {
		tabs: readonly { id: Id; label: string }[];
		selected: Id;
		label: string;
		baseId: string;
		onselect: (id: Id) => void;
	};

	let { tabs, selected, label, baseId, onselect }: Props = $props();

	function onkeydown(event: KeyboardEvent & { currentTarget: HTMLElement }, index: number) {
		const target = arrowKeyTarget(event.key, index, tabs.length, 'horizontal');
		if (target === undefined) return;
		event.preventDefault();
		onselect(tabs[target].id);
		const tab = event.currentTarget.parentElement?.children[target];
		if (tab instanceof HTMLElement) tab.focus();
	}
</script>

<div class="tabs" role="tablist" aria-label={label}>
	{#each tabs as tab, index (tab.id)}
		<button
			class="tab"
			type="button"
			role="tab"
			id="{baseId}-{tab.id}"
			aria-selected={tab.id === selected}
			aria-controls="{baseId}-panel"
			tabindex={tab.id === selected ? 0 : -1}
			onclick={() => onselect(tab.id)}
			onkeydown={(event) => onkeydown(event, index)}>{tab.label}</button
		>
	{/each}
</div>
```

Run:

```bash
npx vitest run src/site/shell/TabList.svelte.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

- [ ] **Step 5: Write the test of the table of contents**

Create `src/site/detail/Toc.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toc from './Toc.svelte';

const ITEMS = [
	{ id: 'usage', label: 'Usage' },
	{ id: 'contract', label: 'Renderer contract' },
	{ id: 'installation', label: 'Installation' }
];
const PANE_TOP = 10;

let frames: (() => void)[] = [];
let tops: Record<string, number> = {};

function render(items = ITEMS, paneClass = 'pane-scroll') {
	document.body.innerHTML = `<div class="${paneClass}">${ITEMS.map((item) => `<h2 id="${item.id}"></h2>`).join('')}<aside></aside></div>`;
	const pane = document.body.firstElementChild as HTMLElement;
	pane.getBoundingClientRect = () => ({ top: PANE_TOP }) as DOMRect;
	Object.defineProperties(pane, { clientHeight: { value: 600 }, scrollHeight: { value: 2000 } });
	for (const { id } of ITEMS) {
		document.getElementById(id)!.getBoundingClientRect = () => ({ top: tops[id] }) as DOMRect;
	}
	const props = $state({ items });
	const app = mount(Toc, { target: pane.querySelector('aside')!, props });
	flushSync();
	return { app, pane, props };
}

function runFrames() {
	for (const run of frames.splice(0)) run();
	flushSync();
}

function scrollTo(pane: HTMLElement, scrollTop: number, next: Record<string, number>) {
	tops = next;
	pane.scrollTop = scrollTop;
	pane.dispatchEvent(new Event('scroll'));
	runFrames();
}

const active = () => [...document.querySelectorAll('.toc-item.on a')].map((link) => link.textContent);
const activeIndex = () => document.querySelector<HTMLElement>('nav.toc')!.style.getPropertyValue('--toc-active-index');

describe('Toc', () => {
	beforeEach(() => {
		frames = [];
		tops = { usage: 100, contract: 500, installation: 900 };
		vi.stubGlobal('requestAnimationFrame', (run: () => void) => frames.push(run));
		vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.splice(id - 1, 1));
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		history.replaceState(null, '', location.pathname);
		document.body.innerHTML = '';
	});

	it('links to each section and starts at the first one', () => {
		const { app } = render();
		const links = [...document.querySelectorAll('nav[aria-label="On this page"] a')];
		expect(links.map((link) => link.getAttribute('href'))).toEqual(['#usage', '#contract', '#installation']);
		expect(document.querySelector('.toc-head')?.textContent).toBe('On this page');
		expect(active()).toEqual(['Usage']);
		expect(links[0].getAttribute('aria-current')).toBe('location');
		expect(activeIndex()).toBe('0');
		unmount(app);
	});

	it('follows the scroll of the pane', () => {
		const { app, pane } = render();
		// The line is 40px below the top of the pane.
		scrollTo(pane, 450, { usage: -350, contract: 51, installation: 451 });
		expect(active()).toEqual(['Usage']);
		scrollTo(pane, 451, { usage: -351, contract: 50, installation: 450 });
		expect(active()).toEqual(['Renderer contract']);
		expect(activeIndex()).toBe('1');
		scrollTo(pane, 900, { usage: -800, contract: -400, installation: 0 });
		expect(active()).toEqual(['Installation']);
		scrollTo(pane, 0, { usage: 0, contract: 20, installation: 30 });
		expect(active()).toEqual(['Usage']);
		unmount(app);
	});

	it('marks the last section at the end of the page, or the linked one that cannot reach the line', () => {
		const { app, pane } = render();
		const end = { usage: -1300, contract: 300, installation: 500 };
		scrollTo(pane, 1398, end);
		expect(active()).toEqual(['Usage']);
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Installation']);
		history.replaceState(null, '', '#contract');
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Renderer contract']);
		history.replaceState(null, '', '#usage');
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('reads the positions once for many scroll events of one frame', () => {
		const { app, pane } = render();
		runFrames();
		for (let count = 0; count < 5; count += 1) pane.dispatchEvent(new Event('scroll'));
		expect(frames).toHaveLength(1);
		unmount(app);
	});

	it('marks a clicked section at once', () => {
		const { app } = render();
		document.querySelectorAll<HTMLElement>('.toc-item a')[2].click();
		flushSync();
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('uses the new list after a change of the items', () => {
		const { app, pane, props } = render();
		props.items = ITEMS.slice(1);
		flushSync();
		expect(active()).toEqual(['Renderer contract']);
		scrollTo(pane, 900, { usage: -800, contract: -400, installation: 0 });
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('stops after it leaves the page', () => {
		const { app, pane } = render();
		runFrames();
		pane.dispatchEvent(new Event('scroll'));
		unmount(app);
		expect(frames).toHaveLength(0);
		pane.dispatchEvent(new Event('scroll'));
		window.dispatchEvent(new Event('hashchange'));
		expect(frames).toHaveLength(0);
	});

	it('shows the list without a scroll pane', () => {
		const { app } = render(ITEMS, 'other');
		expect(active()).toEqual(['Usage']);
		expect(frames).toHaveLength(0);
		unmount(app);
	});
});
```

Run:

```bash
npx vitest run src/site/detail/Toc.svelte.test.ts 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 6: Write the table of contents**

Create `src/site/detail/Toc.svelte`:

```svelte
<!-- The "On this page" list of the right rail (React ShaderDocumentation.tsx:963-983), with its scroll spy. -->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Icon from '../shell/Icon.svelte';

	// A section is active when its heading is above this line, measured from the top of the pane.
	const ACTIVATION_OFFSET = 40;

	let { items }: { items: readonly { id: string; label: string }[] } = $props();

	let activeId = $state('');
	// The first item is active until the page scrolls.
	const activeIndex = $derived(
		Math.max(
			0,
			items.findIndex((item) => item.id === activeId)
		)
	);

	// The page scrolls inside .pane-scroll, not in the window. The spy starts again for other items.
	const scrollSpy: Attachment<HTMLElement> = (nav) => {
		const scroller = nav.closest<HTMLElement>('.pane-scroll');
		if (!scroller) return;
		const ids = items.map((item) => item.id);
		let frame = 0;

		function update() {
			frame = 0;
			if (scroller!.scrollTop <= 1) {
				activeId = ids[0] ?? '';
				return;
			}
			const line = scroller!.getBoundingClientRect().top + ACTIVATION_OFFSET;
			let index = ids.findLastIndex(
				(id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line
			);
			// At the end of the page, the last headings cannot reach the line. A linked one of them wins.
			if (scroller!.scrollTop + scroller!.clientHeight >= scroller!.scrollHeight - 1) {
				const linked = ids.indexOf(location.hash.slice(1));
				index = linked > index ? linked : ids.length - 1;
			}
			activeId = ids[index] ?? '';
		}

		function schedule() {
			frame ||= requestAnimationFrame(update);
		}

		scroller.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('hashchange', schedule);
		schedule();
		return () => {
			scroller.removeEventListener('scroll', schedule);
			window.removeEventListener('hashchange', schedule);
			cancelAnimationFrame(frame);
		};
	};
</script>

<div class="toc-head"><Icon name="toc" />On this page</div>
<nav class="toc is-animated" aria-label="On this page" style:--toc-active-index={activeIndex} {@attach scrollSpy}>
	<span class="toc-active-line" aria-hidden="true"></span>
	<span class="toc-active-dot" aria-hidden="true"></span>
	{#each items as item, index (item.id)}
		<div class={['toc-item', index === activeIndex && 'on']}>
			<span class="rl"></span><span class="dot"></span>
			<a
				href="#{item.id}"
				aria-current={index === activeIndex ? 'location' : undefined}
				onclick={() => (activeId = item.id)}>{item.label}</a
			>
		</div>
	{/each}
</nav>
```

Run:

```bash
npx vitest run src/site/detail/Toc.svelte.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  8 passed (8)
```

- [ ] **Step 7: Write the tests of the installation parts**

Create `src/site/installation/requirements.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REQUIREMENTS } from './requirements.js';

type PackageJson = {
	peerDependencies: Record<string, string>;
	peerDependenciesMeta: Record<string, { optional?: boolean }>;
};

const { peerDependencies, peerDependenciesMeta } = JSON.parse(readFileSync('package.json', 'utf8')) as PackageJson;

describe('REQUIREMENTS', () => {
	it('list each peer dependency of the package with its range', () => {
		const expected = Object.entries(peerDependencies).map(([name, value]) => ({
			name,
			type: peerDependenciesMeta[name]?.optional ? 'optional peer' : 'peer',
			value
		}));
		const packages = REQUIREMENTS.filter((row) => row.type !== 'browser');
		expect(packages).toHaveLength(expected.length);
		expect(packages).toEqual(expect.arrayContaining(expected));
	});
});
```

Create `src/site/installation/InstallationSteps.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STATIC_PAGES, type StaticPage } from '../catalog/staticPages.js';
import { Toast } from '../shell/toast.svelte.js';
import InstallationSteps from './InstallationSteps.svelte';

const writeText = vi.fn((_text: string) => Promise.resolve());

function render(props: { importName: string; staticPage?: StaticPage }) {
	const toast = new Toast();
	const app = mount(InstallationSteps, { target: document.body, props: { ...props, toast } });
	flushSync();
	return { app, toast };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const headings = () => [...document.querySelectorAll('.step h3')].map((heading) => heading.textContent);
const codes = () => [...document.querySelectorAll('.step pre.code')].map((code) => code.textContent);

describe('InstallationSteps', () => {
	beforeEach(() => {
		writeText.mockClear();
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('shows the install command and the import, with no stylesheet step', () => {
		const { app } = render({ importName: 'CrtBackground' });
		expect(headings()).toEqual(['Install the package', 'Import the component']);
		expect(codes()).toEqual([
			'npm install @voiji/threeui-svelte',
			"import { CrtBackground } from '@voiji/threeui-svelte';"
		]);
		expect(document.body.textContent).not.toContain('style.css');
		unmount(app);
	});

	it('adds the Three.js packages for a component that needs them', () => {
		const { app } = render({ importName: 'Gallery' });
		expect(codes()).toEqual([
			'npm install @voiji/threeui-svelte three @threlte/core',
			"import { Gallery } from '@voiji/threeui-svelte/three';"
		]);
		unmount(app);
	});

	it('shows and copies the command of the selected package manager', async () => {
		const { app, toast } = render({ importName: 'CrtBackground' });
		const tabs = [...document.querySelectorAll<HTMLElement>('[role="tab"]')];
		expect(tabs.map((tab) => tab.textContent)).toEqual(['npm', 'pnpm', 'bun', 'yarn']);
		tabs[1].click();
		flushSync();
		const panel = one('[role="tabpanel"]');
		expect(panel.textContent).toBe('pnpm add @voiji/threeui-svelte');
		expect(panel.getAttribute('aria-labelledby')).toBe(tabs[1].id);
		expect(tabs[1].getAttribute('aria-controls')).toBe(panel.id);
		one('[aria-label="Copy install command"]').click();
		await vi.waitFor(() => expect(toast.message).toBe('Copied'));
		expect(writeText).toHaveBeenCalledExactlyOnceWith('pnpm add @voiji/threeui-svelte');
		unmount(app);
	});

	it('shows the copy commands of a component that loads static files', async () => {
		const { app } = render({ importName: 'KageLandingPage', staticPage: STATIC_PAGES['kage-landing-page'] });
		expect(headings()[2]).toBe('Copy the static files');
		const text = one('.step:last-child').textContent!;
		expect(text).toContain('/landing-pages/kage.html');
		expect(text).toContain('sourceUrl');
		expect(codes()[2]).toContain(
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/'
		);
		one('[aria-label="Copy file commands"]').click();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(codes()[2]);
		unmount(app);
	});
});
```

Create `src/site/installation/InstallationPage.svelte.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader, READY_SHADERS } from '../catalog/publicShaders.js';
import { STATIC_PAGES } from '../catalog/staticPages.js';
import { routeKind } from '../routePage.js';
import { resolveAppRoute, shaderRoutePath } from '../routes.js';
import InstallationPage from './InstallationPage.svelte';
import { REQUIREMENTS } from './requirements.js';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const writeText = vi.fn((_text: string) => Promise.resolve());
const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
/** The tag links between a heading and the next one. */
const linksAfter = (id: string) => all(`#${id} + p + .tagrow a`);

describe('InstallationPage', () => {
	let app: ReturnType<typeof mount>;

	beforeEach(() => {
		writeText.mockClear();
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		app = mount(InstallationPage, { target: document.body });
		flushSync();
	});

	afterEach(() => {
		unmount(app);
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('has a section for each item of the list on the right', () => {
		expect(one('main.doc#doc h1').textContent).toBe('Installation');
		const targets = all('.rail .toc a').map((link) => link.getAttribute('href'));
		expect(targets).toEqual(all('main h2').map((heading) => `#${heading.id}`));
	});

	it('shows a complete Svelte example', () => {
		const code = one('#example ~ .code-card pre.code').textContent!;
		expect(code).toContain('<script lang="ts">');
		expect(code).toContain("import { PredictiveArcCanvas } from '@voiji/threeui-svelte';");
		expect(code).toContain('<PredictiveArcCanvas');
	});

	it('shows the requirements', () => {
		const rows = all('tbody tr').map((row) => [...row.children].map((cell) => cell.textContent));
		expect(rows).toEqual(REQUIREMENTS.map((row) => [row.name, row.type, row.value]));
	});

	it('links to each component that needs Three.js, and to each one that loads static files', () => {
		const threeEntry = readFileSync('src/lib/three.ts', 'utf8');
		const exported = [...threeEntry.matchAll(/export \{ default as (\w+) \}/g)].map((match) => match[1]);
		expect(exported.length).toBeGreaterThan(0);
		expect(
			linksAfter('three')
				.map((link) => link.textContent)
				.sort()
		).toEqual(exported.sort());
		expect(linksAfter('static-files')).toHaveLength(Object.keys(STATIC_PAGES).length);
		// Each link goes to a page of its own route, not to an address that redirects.
		for (const link of [...linksAfter('three'), ...linksAfter('static-files')]) {
			const pathname = link.getAttribute('href')!;
			const route = resolveAppRoute({ pathname }, READY_SHADERS);
			expect(routeKind(route), pathname).toBe('detail');
			expect(route.canonicalPath).toBe(pathname);
		}
	});

	it('names no removed part', () => {
		expect(document.body.textContent).not.toMatch(/\bPro\b|OAuth|React|designcodeio|style\.css/);
	});

	it('copies the install command from the right rail and says so', async () => {
		all('.actions button')[0].click();
		await vi.waitFor(() => {
			flushSync();
			expect(one('.toast.show').textContent).toBe('Copied');
		});
		expect(writeText).toHaveBeenCalledExactlyOnceWith('npm install @voiji/threeui-svelte');
	});

	it('links to the next page and to the browse page', () => {
		expect(one('.pager a.next').textContent).toContain('Predictive Arc');
		expect(one('.pager a.next').getAttribute('href')).toBe(shaderRoutePath(getReadyShader('predictive-arc')));
		expect(one('.actions a').getAttribute('href')).toBe('/browse');
	});
});
```

Run:

```bash
npx vitest run src/site/installation 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  3 failed (3)
      Tests  no tests
```

- [ ] **Step 8: Write the installation parts**

Create `src/site/installation/requirements.ts`:

```ts
/** The rows of the requirements table. A test compares them with the peer dependencies of package.json. */
export const REQUIREMENTS = [
	{ name: 'svelte', type: 'peer', value: '^5.61.0' },
	{ name: 'three', type: 'optional peer', value: '>=0.172' },
	{ name: '@threlte/core', type: 'optional peer', value: '^8.7.0' },
	{ name: 'WebGL', type: 'browser', value: 'WebGL or WebGL 2' }
] as const;
```

Create `src/site/installation/InstallationSteps.svelte`:

```svelte
<!--
	The steps that install one component (React InstallationSteps.tsx). React had a stylesheet step.
	The npm package has no global stylesheet, so that step is gone.
-->
<script lang="ts">
	import { installCommand, needsThree, packageEntry, type PackageManager } from '../catalog/packageEntry.js';
	import { staticCopyCommands, type StaticPage } from '../catalog/staticPages.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import type { SyntaxLanguage } from '../code/language.js';
	import Icon from '../shell/Icon.svelte';
	import TabList from '../shell/TabList.svelte';
	import type { Toast } from '../shell/toast.svelte.js';

	const MANAGERS = (['npm', 'pnpm', 'bun', 'yarn'] as const).map((id) => ({ id, label: id }));

	let { importName, staticPage, toast }: { importName: string; staticPage?: StaticPage; toast: Toast } = $props();

	const uid = $props.id();
	let manager = $state<PackageManager>('npm');
	const command = $derived(installCommand(manager, importName));
	const three = $derived(needsThree(importName));
</script>

{#snippet codeBlock(code: string, language: SyntaxLanguage, copyLabel: string)}
	<div class="code-card padded card code-inline">
		<button
			class="icon-btn inset-shadow copy-corner"
			type="button"
			aria-label={copyLabel}
			onclick={() => toast.copy(code, 'Copied')}
		>
			<Icon name="copy" />
		</button>
		<pre class="code"><HighlightedCode {code} {language} /></pre>
	</div>
{/snippet}

<div class="steps">
	<div class="step">
		<div class="num card">1</div>
		<div class="h3row"><h3>Install the package</h3></div>
		<p>
			{three
				? 'This component needs Three.js and Threlte, so the command also installs them:'
				: 'Add the package to your Svelte project:'}
		</p>
		<div class="code-card card">
			<div class="tabbar">
				<TabList
					tabs={MANAGERS}
					selected={manager}
					label="Package manager"
					baseId={uid}
					onselect={(id) => (manager = id)}
				/>
				<button
					class="icon-btn inset-shadow"
					type="button"
					aria-label="Copy install command"
					onclick={() => toast.copy(command, 'Copied')}
				>
					<Icon name="copy" />
				</button>
			</div>
			<div role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-{manager}" tabindex="0">
				<pre class="code"><HighlightedCode code={command} language="text" /></pre>
			</div>
		</div>
	</div>

	<div class="step">
		<div class="num card">2</div>
		<div class="h3row"><h3>Import the component</h3></div>
		<p class="gap32">
			{three
				? 'The components that need Three.js have their own entry in the package:'
				: 'Import it from the root of the package:'}
		</p>
		{@render codeBlock(`import { ${importName} } from '${packageEntry(importName)}';`, 'typescript', 'Copy import')}
	</div>

	{#if staticPage}
		<div class="step">
			<div class="num card">3</div>
			<div class="h3row"><h3>Copy the static files</h3></div>
			<p class="gap32">
				The component loads files from the <span class="mono-chip">static</span> folder of your app. Copy them from the
				installed package. If your app does not serve them at <span class="mono-chip">{staticPage.path}</span>, set the
				prop <span class="mono-chip">{staticPage.prop}</span>.
			</p>
			{@render codeBlock(staticCopyCommands(staticPage).join('\n'), 'text', 'Copy file commands')}
		</div>
	{/if}
</div>
```

Create `src/site/installation/InstallationPage.svelte`:

```svelte
<!-- The installation page (React InstallationDocumentation.tsx), without the parts about Pro. -->
<script lang="ts">
	import type { ReadyShader } from '../catalog/data.js';
	import { installCommand, needsThree, PACKAGE_NAME } from '../catalog/packageEntry.js';
	import { controlsOf, defaultSettings } from '../catalog/pageState.js';
	import { getReadyShader, READY_SHADERS } from '../catalog/publicShaders.js';
	import { STATIC_PAGES } from '../catalog/staticPages.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import Toc from '../detail/Toc.svelte';
	import { usageText } from '../detail/usage.js';
	import { resolveAppRoute, shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import { Toast } from '../shell/toast.svelte.js';
	import ToastMessage from '../shell/ToastMessage.svelte';
	import InstallationSteps from './InstallationSteps.svelte';
	import { REQUIREMENTS } from './requirements.js';

	const TOC_ITEMS = [
		{ id: 'package', label: 'Install package' },
		{ id: 'example', label: 'Usage example' },
		{ id: 'requirements', label: 'Requirements' },
		{ id: 'three', label: 'Three.js components' },
		{ id: 'static-files', label: 'Static files' }
	];

	// React used the same entry for the import step and for the link to the next page.
	const example = getReadyShader('predictive-arc');
	const exampleHref = siteHref(shaderRoutePath(example));
	const exampleVariant = example.variants?.[0];
	const exampleCode = usageText(example, exampleVariant, defaultSettings(controlsOf(example, exampleVariant)));

	// All entries, because three components of the Three.js entry show only as a variant of another page.
	const threeShaders = READY_SHADERS.filter((shader) => needsThree(shader.importName));
	const staticShaders = READY_SHADERS.filter((shader) => shader.id in STATIC_PAGES);

	/** The page of an entry. A hidden entry gives the page of its variant. */
	function pageHref(shader: ReadyShader): string {
		return siteHref(resolveAppRoute({ pathname: shaderRoutePath(shader) }, READY_SHADERS).canonicalPath);
	}

	const toast = new Toast();
</script>

{#snippet links(shaders: readonly ReadyShader[])}
	<div class="tagrow">
		{#each shaders as shader (shader.id)}
			<a class="tag tag-link" href={pageHref(shader)}>{shader.importName}</a>
		{/each}
	</div>
{/snippet}

<div class="pane-inner">
	<main class="doc" id="doc">
		<div class="crumb">Getting started</div>
		<h1>Installation</h1>
		<p class="lede">Install the components from npm and import them in your Svelte app.</p>
		<div class="tagrow"><span class="tag">{PACKAGE_NAME}</span></div>

		<h2 id="package">Install the package</h2>
		<InstallationSteps importName={example.importName} {toast} />

		<h2 id="example">Usage example</h2>
		<p class="lede">
			Most components fill their parent element, so give the parent a height. The page of each component shows this code with
			the props that you set there.
		</p>
		<div class="code-card padded card code-inline">
			<button
				class="icon-btn inset-shadow copy-corner"
				type="button"
				aria-label="Copy usage example"
				onclick={() => toast.copy(exampleCode, 'Copied')}
			>
				<Icon name="copy" />
			</button>
			<pre class="code"><HighlightedCode code={exampleCode} language="svelte" /></pre>
		</div>

		<h2 id="requirements">Requirements</h2>
		<p class="lede">
			Your app needs Vite, as every SvelteKit app has. Some components import their HTML pages with the
			<span class="mono-chip">?raw</span> suffix of Vite.
		</p>
		<div class="table-wrap card">
			<table>
				<thead><tr><th>Dependency</th><th>Type</th><th class="col-default">Version</th></tr></thead>
				<tbody>
					{#each REQUIREMENTS as row (row.name)}
						<tr>
							<td><span class="mono-chip">{row.name}</span></td>
							<td><span class="mono-chip">{row.type}</span></td>
							<td class="col-default">{row.value}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<h2 id="three">Three.js components</h2>
		<p class="lede">
			These components need <span class="mono-chip">three</span> and <span class="mono-chip">@threlte/core</span>. Import
			them from <span class="mono-chip">{PACKAGE_NAME}/three</span>. The other components work without both packages.
		</p>
		{@render links(threeShaders)}

		<h2 id="static-files">Static files</h2>
		<p class="lede">
			These components load files from the <span class="mono-chip">static</span> folder of your app. The page of each one
			shows the commands that copy the files.
		</p>
		{@render links(staticShaders)}

		<nav class="pager" aria-label="Installation pagination">
			<span></span>
			<a class="card next" href={exampleHref}>
				<span class="k">Next</span><span class="v">{example.label}</span>
			</a>
		</nav>
	</main>

	<aside class="rail">
		<Toc items={TOC_ITEMS} />
		<div class="actions">
			<button type="button" onclick={() => toast.copy(installCommand('npm'), 'Copied')}>
				<Icon name="copy" />Copy install command
			</button>
			<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>
				<span class="action-check" aria-hidden="true">→</span>Browse components
			</a>
		</div>
	</aside>
</div>
<ToastMessage {toast} />
```

Run:

```bash
npx vitest run src/site/installation 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  3 passed (3)
      Tests  12 passed (12)
```

- [ ] **Step 9: Edit the route, the pager styles and the Node import test**

The pager holds links now, so four rules of `site.css` get the link selector. `site.css` is a moved file. Do not format it.

```bash
python3 - <<'EOF'
from pathlib import Path


def edit(name, edits):
	path = Path(name)
	text = path.read_text()
	for old, new in edits:
		if text.count(old) != 1:
			raise SystemExit(f'{name}: expected 1 of {old!r}, found {text.count(old)}')
		text = text.replace(old, new)
	path.write_text(text)
	print(f'{name}: {len(edits)} edits')


edit(
	'src/site/styles/site.css',
	[
		('.pager button {\n  display: flex;', '.pager button,\n.pager a {\n  display: flex;'),
		('.pager button:hover {', '.pager button:hover,\n.pager a:hover {'),
		('.dialog,\n.pager button {\n  border:', '.dialog,\n.pager button,\n.pager a {\n  border:'),
		('.dialog,\n.pager button {\n  background:', '.dialog,\n.pager button,\n.pager a {\n  background:'),
	],
)
edit(
	'src/site/siteModules.ssr.test.ts',
	[
		(
			"				'./shell/siteUrl.ts',\n",
			"				'./shell/siteUrl.ts',\n				'./shell/arrowKeys.ts',\n				'./shell/toast.svelte.ts',\n				'./installation/requirements.ts',\n",
		)
	],
)
edit(
	'src/routes/(site)/installation/+page.svelte',
	[
		(
			"	import Seo from '#site/shell/Seo.svelte';\n",
			"	import InstallationPage from '#site/installation/InstallationPage.svelte';\n	import Seo from '#site/shell/Seo.svelte';\n",
		),
		('<h1 data-route-kind={data.kind}>{data.kind}</h1>\n', '<InstallationPage />\n'),
	],
)
EOF
```

Expected:

```
src/site/styles/site.css: 4 edits
src/site/siteModules.ssr.test.ts: 1 edits
src/routes/(site)/installation/+page.svelte: 2 edits
```

Run:

```bash
npx vitest run src/site/siteModules.ssr.test.ts src/site/styles 2>&1 | grep -E "×|arrowKeys|toast|requirements|Test Files"
```

Expected:

```
 Test Files  2 passed (2)
```

- [ ] **Step 10: Run the autofixer and check the types**

Run `mcp__plugin_svelte_svelte__svelte-autofixer` with `desired_svelte_version` 5 on the 5 new `.svelte` files and on `toast.svelte.ts`. Expected: no issues and no suggestions.

Run:

```bash
npm run check 2>&1 | grep -oE "[0-9]+ ERRORS .*"
```

Expected:

```
0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

- [ ] **Step 11: Build the site**

The build renders the page on the server, with a base path.

Run:

```bash
export BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test
npx vite build > /dev/null 2>&1; echo "build: $?"
npm run test:build 2>&1 | grep -E "×|Test Files|Tests  "
unset BASE_PATH SITE_ORIGIN
grep -o "<h1>Installation</h1>" build/installation.html
grep -o 'href="[^"]*spark-badge"' build/installation.html | sort -u
```

Expected:

```
build: 0
 Test Files  1 passed (1)
      Tests  8 passed (8)
<h1>Installation</h1>
href="./backgrounds/spark-badge"
```

- [ ] **Step 12: Commit**

Run:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | sort
git commit -q -m "Add the installation page, the toast and the table of contents

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git log -1 --format=%s
```

Expected:

```
src/routes/(site)/installation/+page.svelte
src/site/detail/Toc.svelte
src/site/detail/Toc.svelte.test.ts
src/site/installation/InstallationPage.svelte
src/site/installation/InstallationPage.svelte.test.ts
src/site/installation/InstallationSteps.svelte
src/site/installation/InstallationSteps.svelte.test.ts
src/site/installation/requirements.test.ts
src/site/installation/requirements.ts
src/site/shell/TabList.svelte
src/site/shell/TabList.svelte.test.ts
src/site/shell/ToastMessage.svelte
src/site/shell/arrowKeys.test.ts
src/site/shell/arrowKeys.ts
src/site/shell/toast.svelte.test.ts
src/site/shell/toast.svelte.ts
src/site/siteModules.ssr.test.ts
src/site/styles/site.css
Add the installation page, the toast and the table of contents
```

### Task 8: The code card and the export control

This task builds the card with the tabs Usage and Code, and the "Copy Prompt" control with its menu. Task 9 puts both into the detail page.

**Files:**

- Create: `src/site/detail/CodeCard.svelte`, `src/site/detail/ExportControl.svelte`
- Modify: `src/site/styles/site.css`
- Test: `src/site/detail/CodeCard.svelte.test.ts`, `src/site/detail/ExportControl.svelte.test.ts`

**Interfaces:**

- Consumes from Task 2:
  - `type SourceFile`, `type SourceAsset` and `type SourceRole` from `src/site/catalog/sources.ts`
  - `isShown` and `loadSource` from `src/site/detail/loadSource.ts`
  - `buildCodeBundle`, `buildCopyPrompt` and `type LoadedSource` from `src/site/detail/copyBundles.ts`
- Consumes from Task 5: `formatBytes` from `src/site/detail/formatBytes.ts`.
- Consumes from Tasks 6 and 7: `HighlightedCode.svelte`, `Toast`, `TabList.svelte`, `arrowKeyTarget`.
- Produces `CodeCard.svelte`, props `{ usage: string; sources: { files: readonly SourceFile[]; assets: readonly SourceAsset[] }; toast: Toast; onusagecopy: () => void }`.
- Produces `ExportControl.svelte`, props `{ shader: ReadyShader; variant?: ShaderVariant; usage: string; sources: { files; assets }; toast: Toast; onpromptcopy: () => void }`. It goes into the `actions` snippet of `DetailHeader.svelte`.

Paths in this task are relative to the repository root. Run every command from there.

- [ ] **Step 1: Write the test of the code card**

Create `src/site/detail/CodeCard.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SourceFile } from '../catalog/sources.js';
import { Toast } from '../shell/toast.svelte.js';
import CodeCard from './CodeCard.svelte';
import { loadSource } from './loadSource.js';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));
vi.mock('./loadSource.js', () => ({
	isShown: (file: SourceFile) => file.bytes <= 1_000_000,
	loadSource: vi.fn()
}));

const source = (path: string, more: Partial<SourceFile> = {}): SourceFile => ({
	path,
	language: 'typescript',
	role: 'renderer',
	bytes: 20,
	lines: 1200,
	sha256: '0123456789abcdef',
	...more
});
const component = source('src/lib/components/A.svelte', { language: 'svelte', role: 'component' });
const renderer = source('src/lib/renderers/a.ts');
const page = source('static/big.html', { language: 'html', role: 'page', bytes: 2_427_104, url: '/big.html' });
const USAGE = '<A size={4} />\n';

const writeText = vi.fn((_text: string) => Promise.resolve());

function render(files: readonly SourceFile[] = [component, renderer, page]) {
	const toast = new Toast();
	const onusagecopy = vi.fn();
	const props = $state({ usage: USAGE, sources: { files, assets: [] }, toast, onusagecopy });
	const app = mount(CodeCard, { target: document.body, props });
	flushSync();
	return { app, props, toast, onusagecopy };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const panel = () => one('[role="tabpanel"]');
const copyButton = () => one<HTMLButtonElement>('.tabbar .icon-btn');

function openTab(label: string) {
	[...document.querySelectorAll<HTMLElement>('[role="tab"]')].find((tab) => tab.textContent === label)!.click();
	flushSync();
}

function selectFile(path: string) {
	const select = one<HTMLSelectElement>('select');
	select.value = path;
	select.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}

/** Waits for the promises of the load, then for the page. */
async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	flushSync();
}

describe('CodeCard', () => {
	beforeEach(() => {
		writeText.mockReset().mockResolvedValue();
		vi.mocked(loadSource)
			.mockReset()
			.mockImplementation((file) => Promise.resolve(`// ${file.path}\n`));
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('starts with the usage text and loads no file', () => {
		const { app } = render();
		expect(panel().textContent).toBe(USAGE);
		expect(panel().querySelector('code')?.dataset.language).toBe('svelte');
		expect(panel().getAttribute('aria-labelledby')).toBe(one('[role="tab"][aria-selected="true"]').id);
		expect(document.querySelector('select')).toBeNull();
		expect(loadSource).not.toHaveBeenCalled();
		unmount(app);
	});

	it('shows the first file with its facts in the Code tab', async () => {
		const { app } = render();
		openTab('Code');
		expect(panel().querySelector('[role="status"]')?.textContent).toContain('Loading');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe('// src/lib/components/A.svelte\n');
		const options = [...document.querySelectorAll('option')].map((option) => option.value);
		expect(options).toEqual([component.path, renderer.path, page.path]);
		expect(one('.source-file-meta strong').textContent).toBe('Component');
		expect(one('.source-file-meta span').textContent).toBe(`svelte · ${(1200).toLocaleString()} lines · 0123456789`);
		expect(loadSource).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('loads the selected file', async () => {
		const { app } = render();
		openTab('Code');
		selectFile(renderer.path);
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${renderer.path}\n`);
		expect(panel().querySelector('code')?.dataset.language).toBe('typescript');
		unmount(app);
	});

	it('never shows a late response of an earlier file', async () => {
		const answers = new Map<string, (text: string) => void>();
		vi.mocked(loadSource).mockImplementation((file) => new Promise((resolve) => answers.set(file.path, resolve)));
		const { app } = render();
		openTab('Code');
		selectFile(renderer.path);
		answers.get(renderer.path)!('second');
		await settle();
		answers.get(component.path)!('first');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe('second');
		unmount(app);
	});

	it('shows the size and a link in place of a file over the limit', () => {
		const { app } = render([page]);
		openTab('Code');
		expect(panel().textContent).toContain('2.3 MB');
		expect(panel().querySelector('a')?.getAttribute('href')).toBe('/big.html');
		expect(loadSource).not.toHaveBeenCalled();
		expect(copyButton()).toBeNull();
		unmount(app);
	});

	it('shows the error of a failed load, and loads again after a return to the tab', async () => {
		vi.mocked(loadSource).mockRejectedValueOnce(new Error('/a.html gave 404'));
		const { app, toast } = render();
		openTab('Code');
		await settle();
		expect(panel().querySelector('[role="alert"]')?.textContent).toContain('/a.html gave 404');
		copyButton().click();
		await settle();
		expect(toast.message).toBe('Code unavailable');
		expect(writeText).not.toHaveBeenCalled();
		openTab('Usage');
		openTab('Code');
		await settle();
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${component.path}\n`);
		unmount(app);
	});

	it('copies the usage text and reports it', async () => {
		const { app, toast, onusagecopy } = render();
		copyButton().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(USAGE);
		expect(toast.message).toBe('Copied');
		expect(onusagecopy).toHaveBeenCalledTimes(1);
		unmount(app);
	});

	it('reports no usage copy if the browser refuses it', async () => {
		writeText.mockRejectedValue(new Error('denied'));
		const { app, toast, onusagecopy } = render();
		copyButton().click();
		await settle();
		expect(toast.message).toBe('Copy failed');
		expect(onusagecopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('copies the shown file, which is no usage copy', async () => {
		const { app, onusagecopy } = render();
		openTab('Code');
		await settle();
		copyButton().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(`// ${component.path}\n`);
		expect(onusagecopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('keeps the file for a new list of the same entry, and starts again for another entry', async () => {
		const { app, props } = render();
		openTab('Code');
		selectFile(renderer.path);
		props.sources = { files: [component, renderer], assets: [] };
		flushSync();
		expect(one<HTMLSelectElement>('select').value).toBe(renderer.path);
		const other = source('src/lib/components/B.svelte');
		props.sources = { files: [other, renderer], assets: [] };
		await settle();
		expect(one<HTMLSelectElement>('select').value).toBe(other.path);
		expect(panel().querySelector('pre')?.textContent).toBe(`// ${other.path}\n`);
		unmount(app);
	});
});
```

Run:

```bash
npx vitest run src/site/detail/CodeCard.svelte.test.ts 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 2: Write the code card**

The panel shows a promise with `{#await}`. Svelte drops the result of an earlier promise, so a late response cannot replace a later file.

Create `src/site/detail/CodeCard.svelte`:

```svelte
<!--
	The Usage and Code tabs of a detail page (React ShaderDocumentation.tsx:857-916). React also had a
	Skill.md tab, which the port removes.
-->
<script lang="ts">
	import type { SourceAsset, SourceFile, SourceRole } from '../catalog/sources.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import TabList from '../shell/TabList.svelte';
	import type { Toast } from '../shell/toast.svelte.js';
	import { formatBytes } from './formatBytes.js';
	import { isShown, loadSource } from './loadSource.js';

	type Props = {
		usage: string;
		sources: { files: readonly SourceFile[]; assets: readonly SourceAsset[] };
		toast: Toast;
		onusagecopy: () => void;
	};

	const TABS = [
		{ id: 'usage', label: 'Usage' },
		{ id: 'code', label: 'Code' }
	] as const;
	const ROLE_LABELS: Record<SourceRole, string> = {
		component: 'Component',
		renderer: 'Renderer',
		page: 'HTML page',
		style: 'Styles',
		support: 'Support file'
	};

	let { usage, sources, toast, onusagecopy }: Props = $props();

	const uid = $props.id();
	let tab = $state<(typeof TABS)[number]['id']>('usage');
	// Another entry starts with its own first file. A new list of the same entry keeps the selection.
	const firstPath = $derived(sources.files[0]?.path ?? '');
	let selectedPath = $derived(firstPath);
	const file = $derived(sources.files.find((item) => item.path === selectedPath) ?? sources.files[0]);
	// Only an open Code tab loads a file. {#await} drops the result of an earlier promise.
	const code = $derived(tab === 'code' && file && isShown(file) ? loadSource(file) : undefined);

	async function copySource() {
		if (tab === 'usage') {
			if (await toast.copy(usage, 'Copied')) onusagecopy();
			return;
		}
		let text: string | undefined;
		try {
			text = await code;
		} catch {
			// The panel shows the error of the load.
		}
		if (text === undefined) toast.notify('Code unavailable');
		else await toast.copy(text, 'Copied');
	}
</script>

<div class="code-card card source-card">
	<div class="tabbar">
		<TabList tabs={TABS} selected={tab} label="Source details" baseId={uid} onselect={(id) => (tab = id)} />
		<!-- A file over the limit has no text to copy. -->
		{#if tab === 'usage' || code}
			<button
				class="icon-btn inset-shadow"
				type="button"
				aria-label={tab === 'usage' ? 'Copy usage' : 'Copy file'}
				onclick={copySource}
			>
				<Icon name="copy" />
			</button>
		{/if}
	</div>
	<div role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-{tab}" tabindex="0">
		{#if tab === 'usage'}
			<pre class="code source-code"><HighlightedCode code={usage} language="svelte" /></pre>
		{:else if file}
			<div class="source-filebar">
				<select
					class="source-file-select"
					aria-label="Source file"
					bind:value={() => file.path, (path) => (selectedPath = path)}
				>
					{#each sources.files as item (item.path)}
						<option value={item.path}>{item.path}</option>
					{/each}
				</select>
				<span class="source-file-meta">
					<strong>{ROLE_LABELS[file.role]}</strong>
					<span>{file.language} · {file.lines.toLocaleString()} lines · {file.sha256.slice(0, 10)}</span>
				</span>
			</div>
			{#if code}
				{#await code}
					<p class="code source-code stored-source" role="status">Loading the file…</p>
				{:then text}
					<pre class="code source-code stored-source"><HighlightedCode code={text} language={file.language} /></pre>
				{:catch error}
					<p class="code source-code stored-source" role="alert">
						The file did not load. {error instanceof Error ? error.message : String(error)}
					</p>
				{/await}
			{:else}
				<p class="code source-code stored-source">
					This file is too large to show here: {formatBytes(file.bytes)}.
					{#if file.url}<a href={siteHref(file.url)} target="_blank" rel="noreferrer">Open the raw file</a>{/if}
				</p>
			{/if}
		{/if}
	</div>
</div>
```

Run:

```bash
npx vitest run src/site/detail/CodeCard.svelte.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  10 passed (10)
```

- [ ] **Step 3: Underline the link to a raw file**

```bash
python3 - <<'EOF'
from pathlib import Path

path = Path('src/site/styles/site.css')
text = path.read_text()
old = '.source-code.stored-source {\n  height: 420px;\n  white-space: pre;\n}\n'
new = old + '\n.source-code a {\n  text-decoration: underline;\n}\n'
if text.count(old) != 1:
	raise SystemExit(f'expected 1 of {old!r}, found {text.count(old)}')
path.write_text(text.replace(old, new))
print('site.css: 1 edit')
EOF
```

Expected:

```
site.css: 1 edit
```

Run:

```bash
npx vitest run src/site/styles 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

- [ ] **Step 4: Write the test of the export control**

Create `src/site/detail/ExportControl.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import type { SourceFile } from '../catalog/sources.js';
import { Toast } from '../shell/toast.svelte.js';
import { buildCodeBundle, buildCopyPrompt } from './copyBundles.js';
import ExportControl from './ExportControl.svelte';
import { loadSource } from './loadSource.js';

// The jsdom build of $app/env/public needs the dev server.
vi.mock('$app/env/public', () => ({ BASE_PATH: '/base', SITE_ORIGIN: 'https://example.test' }));
vi.mock('./loadSource.js', () => ({
	isShown: (file: SourceFile) => file.bytes <= 1_000_000,
	loadSource: vi.fn()
}));
vi.mock('./copyBundles.js', () => ({
	buildCodeBundle: vi.fn(() => 'the code'),
	buildCopyPrompt: vi.fn(() => 'the prompt')
}));

const shader = getReadyShader('predictive-arc');
const variant = shader.variants![1];
const file = (path: string, bytes = 20): SourceFile => ({
	path,
	language: 'typescript',
	role: 'renderer',
	bytes,
	lines: 1,
	sha256: '00'
});
const sources = { files: [file('a.ts'), file('big.html', 2_000_000)], assets: [] };
const writeText = vi.fn((_text: string) => Promise.resolve());

function render() {
	const toast = new Toast();
	const onpromptcopy = vi.fn();
	const app = mount(ExportControl, {
		target: document.body,
		props: { shader, variant, usage: '<A />', sources, toast, onpromptcopy }
	});
	flushSync();
	return { app, toast, onpromptcopy };
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const primary = () => one<HTMLButtonElement>('.export-primary');
const trigger = () => one<HTMLButtonElement>('.export-trigger');
const items = () => [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')];

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	flushSync();
}

async function openMenu() {
	trigger().click();
	await settle();
}

function press(key: string) {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
	document.activeElement!.dispatchEvent(event);
	flushSync();
	return event;
}

describe('ExportControl', () => {
	beforeEach(() => {
		writeText.mockReset().mockResolvedValue();
		vi.mocked(buildCodeBundle).mockClear();
		vi.mocked(buildCopyPrompt).mockClear();
		vi.mocked(loadSource)
			.mockReset()
			.mockImplementation((source) => Promise.resolve(`// ${source.path}`));
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
	});

	afterEach(() => {
		vi.restoreAllMocks();
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('copies the prompt with the address of the page and loads no file', async () => {
		const { app, toast, onpromptcopy } = render();
		primary().click();
		await settle();
		expect(writeText).toHaveBeenCalledExactlyOnceWith('the prompt');
		expect(buildCopyPrompt).toHaveBeenCalledExactlyOnceWith({
			shader,
			variant,
			usage: '<A />',
			files: sources.files,
			assets: [],
			siteRoot: 'https://example.test/base',
			pageUrl: `https://example.test/base/backgrounds/${shader.id}/${variant.id}`
		});
		expect(loadSource).not.toHaveBeenCalled();
		expect(onpromptcopy).toHaveBeenCalledTimes(1);
		expect(primary().textContent?.trim()).toBe('Copied');
		toast.message = '';
		flushSync();
		expect(primary().textContent?.trim()).toBe('Copy Prompt');
		unmount(app);
	});

	it('reports no copy if the browser refuses it', async () => {
		writeText.mockRejectedValue(new Error('denied'));
		const { app, toast, onpromptcopy } = render();
		primary().click();
		await settle();
		expect(toast.message).toBe('Copy failed');
		expect(onpromptcopy).not.toHaveBeenCalled();
		expect(primary().textContent?.trim()).toBe('Copy Prompt');
		unmount(app);
	});

	it('opens a menu with the prompt and the code, and no SKILL.md', async () => {
		const { app } = render();
		expect(trigger().getAttribute('aria-expanded')).toBe('false');
		await openMenu();
		expect(trigger().getAttribute('aria-expanded')).toBe('true');
		expect(trigger().getAttribute('aria-controls')).toBe(one('[role="menu"]').id);
		expect(items().map((item) => item.textContent)).toEqual(['Copy Prompt', 'Copy Code']);
		expect(document.activeElement).toBe(items()[0]);
		unmount(app);
	});

	it('moves through the menu with the arrow keys', async () => {
		const { app } = render();
		await openMenu();
		expect(press('ArrowDown').defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(items()[1]);
		press('ArrowDown');
		expect(document.activeElement).toBe(items()[0]);
		press('End');
		expect(document.activeElement).toBe(items()[1]);
		unmount(app);
	});

	it('closes on Escape, with the focus back on its button', async () => {
		const { app } = render();
		await openMenu();
		press('Escape');
		expect(items()).toEqual([]);
		expect(document.activeElement).toBe(trigger());
		unmount(app);
	});

	it('takes no focus on Escape while the menu is closed', () => {
		const { app } = render();
		press('Escape');
		expect(document.activeElement).toBe(document.body);
		unmount(app);
	});

	it('closes on Tab and lets the browser move the focus', async () => {
		const { app } = render();
		await openMenu();
		expect(press('Tab').defaultPrevented).toBe(false);
		expect(items()).toEqual([]);
		unmount(app);
	});

	it('closes on a pointer press outside, and not on one inside', async () => {
		const { app } = render();
		await openMenu();
		items()[1].dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(items()).toHaveLength(2);
		document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(items()).toEqual([]);
		expect(document.activeElement).not.toBe(trigger());
		unmount(app);
	});

	it('copies the code of every shown file, which is no prompt copy', async () => {
		const { app, toast, onpromptcopy } = render();
		await openMenu();
		items()[1].click();
		flushSync();
		expect(items()).toEqual([]);
		expect(primary().disabled).toBe(true);
		await settle();
		expect(primary().disabled).toBe(false);
		expect(loadSource).toHaveBeenCalledTimes(1);
		expect(vi.mocked(buildCodeBundle).mock.calls[0][0].files).toEqual([
			{ ...sources.files[0], code: '// a.ts' },
			sources.files[1]
		]);
		expect(writeText).toHaveBeenCalledExactlyOnceWith('the code');
		expect(toast.message).toBe('Code copied');
		expect(onpromptcopy).not.toHaveBeenCalled();
		unmount(app);
	});

	it('copies nothing if a file does not load', async () => {
		vi.mocked(loadSource).mockRejectedValue(new Error('404'));
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const { app, toast } = render();
		await openMenu();
		items()[1].click();
		await settle();
		expect(toast.message).toBe('Code unavailable');
		expect(writeText).not.toHaveBeenCalled();
		expect(log).toHaveBeenCalledTimes(1);
		expect(primary().disabled).toBe(false);
		unmount(app);
	});
});
```

Run:

```bash
npx vitest run src/site/detail/ExportControl.svelte.test.ts 2>&1 | grep -E "Test Files|Tests  "
```

Expected:

```
 Test Files  1 failed (1)
      Tests  no tests
```

- [ ] **Step 5: Write the export control**

Create `src/site/detail/ExportControl.svelte`:

```svelte
<!--
	The "Copy Prompt" button and its menu (React ShaderDocumentation.tsx:549-571). React also had
	"Copy SKILL.md", which the port removes.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import type { SourceAsset, SourceFile } from '../catalog/sources.js';
	import { shaderRoutePath } from '../routes.js';
	import { arrowKeyTarget } from '../shell/arrowKeys.js';
	import Icon from '../shell/Icon.svelte';
	import { SITE_ROOT } from '../shell/siteUrl.js';
	import type { Toast } from '../shell/toast.svelte.js';
	import { buildCodeBundle, buildCopyPrompt, type LoadedSource } from './copyBundles.js';
	import { isShown, loadSource } from './loadSource.js';

	type Props = {
		shader: ReadyShader;
		variant?: ShaderVariant;
		usage: string;
		sources: { files: readonly SourceFile[]; assets: readonly SourceAsset[] };
		toast: Toast;
		onpromptcopy: () => void;
	};

	const PROMPT_COPIED = 'Prompt copied';

	let { shader, variant, usage, sources, toast, onpromptcopy }: Props = $props();

	const uid = $props.id();
	let open = $state(false);
	let busy = $state(false);
	let control: HTMLElement | undefined;
	let trigger: HTMLButtonElement | undefined;
	// The button says "Copied" for as long as the message shows.
	const promptCopied = $derived(toast.message === PROMPT_COPIED);

	const menuItems = () => [...(control?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

	async function toggleMenu() {
		open = !open;
		if (!open) return;
		await tick();
		menuItems()[0]?.focus();
	}

	function closeMenu() {
		if (!open) return;
		open = false;
		trigger?.focus();
	}

	async function copyPrompt() {
		closeMenu();
		const prompt = buildCopyPrompt({
			shader,
			variant,
			usage,
			files: sources.files,
			assets: sources.assets,
			siteRoot: SITE_ROOT,
			pageUrl: `${SITE_ROOT}${shaderRoutePath(shader, variant?.id)}`
		});
		if (await toast.copy(prompt, PROMPT_COPIED)) onpromptcopy();
	}

	async function copyCode() {
		closeMenu();
		// The page can move to another entry during the load, so the bundle keeps the values of the click.
		const bundle = { shader, variant, usage, assets: sources.assets };
		busy = true;
		try {
			const files = await Promise.all(
				sources.files.map(
					async (file): Promise<LoadedSource> => (isShown(file) ? { ...file, code: await loadSource(file) } : file)
				)
			);
			await toast.copy(buildCodeBundle({ ...bundle, files }), 'Code copied');
		} catch (error) {
			console.error(error);
			toast.notify('Code unavailable');
		} finally {
			busy = false;
		}
	}

	function onpointerdown(event: PointerEvent) {
		if (open && !control?.contains(event.target as Node)) open = false;
	}

	function onkeydown(event: KeyboardEvent) {
		if (!open) return;
		if (event.key === 'Escape') closeMenu();
		// The focus moves on from the menu, as in every menu.
		if (event.key === 'Tab') open = false;
	}

	function onmenukeydown(event: KeyboardEvent) {
		const items = menuItems();
		const target = arrowKeyTarget(event.key, items.indexOf(event.target as HTMLElement), items.length, 'vertical');
		if (target === undefined) return;
		event.preventDefault();
		items[target].focus();
	}
</script>

<svelte:document {onpointerdown} {onkeydown} />

<div class="export-control" bind:this={control}>
	<button class="export-primary" type="button" disabled={busy} onclick={copyPrompt}>
		<Icon name={promptCopied ? 'check' : 'copy'} />{promptCopied ? 'Copied' : 'Copy Prompt'}
	</button>
	<button
		class="export-trigger"
		type="button"
		bind:this={trigger}
		aria-label="More export options"
		aria-haspopup="menu"
		aria-expanded={open}
		aria-controls={open ? `${uid}-menu` : undefined}
		onclick={toggleMenu}
	>
		<Icon name="chevron" />
	</button>
	{#if open}
		<div class="export-menu card" id="{uid}-menu" role="menu" tabindex="-1" aria-label="Export" onkeydown={onmenukeydown}>
			<button type="button" role="menuitem" tabindex="-1" disabled={busy} onclick={copyPrompt}>Copy Prompt</button>
			<button type="button" role="menuitem" tabindex="-1" disabled={busy} onclick={copyCode}>Copy Code</button>
		</div>
	{/if}
</div>
```

Run:

```bash
npx vitest run src/site/detail/ExportControl.svelte.test.ts 2>&1 | grep -E "×|Test Files|Tests  "
```

Expected:

```
 Test Files  1 passed (1)
      Tests  10 passed (10)
```

- [ ] **Step 6: Run the autofixer and check the types**

Run `mcp__plugin_svelte_svelte__svelte-autofixer` with `desired_svelte_version` 5 on both files. Expected: no issues. For `ExportControl.svelte` it suggests an attachment in place of `bind:this`, two times. Keep `bind:this`, because the handlers need the elements for the focus and for the outside press.

Run:

```bash
npm run check 2>&1 | grep -oE "[0-9]+ ERRORS .*"
```

Expected:

```
0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

- [ ] **Step 7: Commit**

Run:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git diff --cached --name-only | sort
git commit -q -m "Add the code card and the export control

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git log -1 --format=%s
```

Expected:

```
src/site/detail/CodeCard.svelte
src/site/detail/CodeCard.svelte.test.ts
src/site/detail/ExportControl.svelte
src/site/detail/ExportControl.svelte.test.ts
src/site/styles/site.css
Add the code card and the export control
```

### Task 9: The assembled detail page and the post-build tests

This task joins the parts of Tasks 1 to 8 on the detail page. It also corrects the Three.js text of the catalog and adds three post-build tests.

**Files:**
- Modify: `src/site/detail/ShaderDetail.svelte`, the whole file
- Modify: `src/site/detail/DetailHeader.svelte`, 3 places
- Modify: `src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte`, 1 place
- Modify: `src/site/catalog/data.ts`, 17 texts of 9 entries
- Test: `src/site/detail/ShaderDetail.svelte.test.ts`, the whole file
- Test: `src/site/catalog/packageEntry.test.ts`, 1 new test
- Test: `tests/build/prerender.test.ts`, 3 new tests

**Interfaces:**
- Consumes from Task 1: `controlsOf`, `defaultSettings`, `previewProps`, `settingsKey`, `STATIC_PAGES`, `needsThree` and `usageText`.
- Consumes from Task 2: `entrySources(id)`.
- Consumes from Tasks 3 to 5: `ShaderPreview`, `VariantPicker` and `ControlsPanel`.
- Consumes from Tasks 7 and 8: `Toast`, `ToastMessage`, `Toc`, `InstallationSteps`, `CodeCard` and `ExportControl`.
- Consumes from plan 4b: `recordShaderView`, `recordShaderCopy`, `shaderRoutePath` and `siteHref`.
- Produces: `ShaderDetail.svelte` with the same props as before, `{ shader: ReadyShader; variantId?: string }`.

- [ ] **Step 1: Write the failing tests**

Replace the whole of `src/site/detail/ShaderDetail.svelte.test.ts`:

```ts
import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { shaderRoutePath } from '../routes.js';
import { readShaderMetrics } from '../shaderMetrics.js';
import { Shell } from '../shell/shell.svelte.js';
import FakeEffect, { lifecycle } from '../test-utils/FakeEffect.svelte';
import WithShell from '../test-utils/WithShell.svelte';
import ShaderDetail from './ShaderDetail.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

// A real component needs WebGL or a frame. The fake one prints its props.
vi.mock('../catalog/loaders.js', () => ({
	COMPONENT_LOADERS: new Proxy({}, { get: () => async () => ({ default: FakeEffect }) })
}));

const kage = getReadyShader('kage-landing-page');
const sylva = getReadyShader('sylva-hero');
const predictive = getReadyShader('predictive-arc');

class FakeObserver {
	observe() {}
	disconnect() {}
}

const writeText = vi.fn<(text: string) => Promise<void>>();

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

async function settle() {
	await new Promise((resolve) => setTimeout(resolve));
	await tick();
}

const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const views = () => all('.metric-tag')[0].textContent?.trim();
const copies = () => all('.metric-tag')[1].textContent?.trim();
const shownProps = () => JSON.parse(one('.fake-effect').textContent!);
const usage = () => one('.source-code').textContent!;

function setHeadingFont(index: number) {
	const slider = one<HTMLInputElement>('input[id$="-headingFont"]');
	slider.value = String(index);
	slider.dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

describe('ShaderDetail', () => {
	beforeEach(() => {
		lifecycle.length = 0;
		writeText.mockReset().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		vi.stubGlobal('IntersectionObserver', FakeObserver);
		vi.stubGlobal('ResizeObserver', FakeObserver);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		Reflect.deleteProperty(navigator, 'clipboard');
		localStorage.clear();
		document.body.innerHTML = '';
	});

	it('shows the first variant for a route without a variant', () => {
		const { app } = render({ shader: predictive });
		const preview = one('main.doc#doc section.demo#usage > .preview.shader-preview.predictive-arc');
		expect(preview.getAttribute('data-variant')).toBe(predictive.variants![0].id);
		expect(one('.variant-option[aria-current="page"] .variant-option-label').textContent?.trim()).toBe(
			predictive.variants![0].label
		);
		unmount(app);
	});

	it('shows the routed variant', () => {
		const variant = predictive.variants![1];
		const { app } = render({ shader: predictive, variantId: variant.id });
		expect(one('.preview').getAttribute('data-variant')).toBe(variant.id);
		expect(one('img.preview-thumbnail').getAttribute('src')).toBe(`https://threeui.com${variant.thumbnail}`);
		unmount(app);
	});

	it('shows no variant picker for an entry with fewer than two variants', () => {
		const { app } = render({ shader: kage });
		expect(one('.variant-picker')).toBeNull();
		unmount(app);
	});

	it('gives a new setting to the preview and to the usage text, and resets it', async () => {
		const { app } = render({ shader: kage });
		await settle();
		expect(shownProps()).toMatchObject({ headingFont: 'onest', sourceUrl: '/landing-pages/kage.html' });
		expect(usage()).toContain('headingFont="onest"');

		setHeadingFont(1);
		expect(shownProps().headingFont).toBe('instrument-serif');
		expect(usage()).toContain('headingFont="instrument-serif"');
		expect(lifecycle).toEqual(['mount']);

		one<HTMLButtonElement>(`button[aria-label="Reset ${kage.label} props"]`).click();
		flushSync();
		expect(shownProps().headingFont).toBe('onest');
		expect(usage()).toContain('headingFont="onest"');
		unmount(app);
	});

	it('keeps the settings of each variant apart', () => {
		const range = (id: string) => one<HTMLInputElement>(`.shader-controls input[type="range"][id^="${id}"]`);
		const shader = getReadyShader('structure-flow');
		const [first, second] = shader.variants!;
		const { app, props } = render({ shader, variantId: first.id });
		const input = range(`${shader.id}-${first.id}-`);
		const initial = input.value;
		input.value = input.max;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(input.max).not.toBe(initial);

		props.variantId = second.id;
		flushSync();
		expect(range(`${shader.id}-${first.id}-`)).toBeNull();
		expect(range(`${shader.id}-${second.id}-`)).not.toBeNull();

		props.variantId = first.id;
		flushSync();
		expect(range(`${shader.id}-${first.id}-`).value).toBe(input.max);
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

	it('counts a copy of the prompt and of the usage text, and not a refused copy', async () => {
		const { app } = render({ shader: predictive });
		expect(copies()).toBe('0');
		one<HTMLButtonElement>('.export-primary').click();
		await settle();
		expect(copies()).toBe('1');
		expect(one('.toast').textContent).toBe('Prompt copied');

		one<HTMLButtonElement>('button[aria-label="Copy usage"]').click();
		await settle();
		expect(copies()).toBe('2');
		expect(writeText).toHaveBeenLastCalledWith(usage());

		writeText.mockRejectedValue(new Error('refused'));
		one<HTMLButtonElement>('.export-primary').click();
		await settle();
		expect(copies()).toBe('2');
		expect(readShaderMetrics('predictive-arc')).toEqual({ views: 1, copies: 2 });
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

	it('shows the contract, the third install step of a static entry, and a target for each link of the list', () => {
		const { app } = render({ shader: kage });
		expect(all('#contract + .table-wrap tbody tr')).toHaveLength(kage.contract.length);
		expect(all('.steps .step')).toHaveLength(3);
		const targets = all('.toc a').map((link) => link.getAttribute('href')!);
		expect(targets).toEqual(['#usage', '#contract', '#installation', '#integrity']);
		for (const target of targets) expect(one(target), target).not.toBeNull();
		unmount(app);
	});

	it('links the previous and the next entry', () => {
		const links = () => all('.pager a').map((link) => link.getAttribute('href'));
		const last = VISIBLE_READY_SHADERS.length - 1;
		const { app, props } = render({ shader: VISIBLE_READY_SHADERS[0] });
		expect(links()).toEqual([shaderRoutePath(VISIBLE_READY_SHADERS[1])]);
		props.shader = VISIBLE_READY_SHADERS[1];
		flushSync();
		expect(links()).toEqual([0, 2].map((index) => shaderRoutePath(VISIBLE_READY_SHADERS[index])));
		props.shader = VISIBLE_READY_SHADERS[last];
		flushSync();
		expect(links()).toEqual([shaderRoutePath(VISIBLE_READY_SHADERS[last - 1])]);
		unmount(app);
	});

	it('renders every page state without a duplicate id', () => {
		const { app, props } = render({ shader: VISIBLE_READY_SHADERS[0] });
		for (const shader of VISIBLE_READY_SHADERS) {
			for (const variantId of shader.variants?.map((variant) => variant.id) ?? [undefined]) {
				props.shader = shader;
				props.variantId = variantId;
				flushSync();
				const ids = all('[id]').map((element) => element.id);
				expect(ids.length, `${shader.id} ${variantId}`).toBe(new Set(ids).size);
			}
		}
		unmount(app);
	});
});
```

Add a test for the catalog text:

```bash
python3 - <<'PY'
def edit(path, *pairs):
    text = open(path).read()
    for old, new, count in pairs:
        assert text.count(old) == count, (path, old, text.count(old))
        text = text.replace(old, new)
    open(path, 'w').write(text)

edit('src/site/catalog/packageEntry.test.ts',
    ("import { VISIBLE_READY_SHADERS } from './publicShaders.js';", "import { READY_SHADERS, VISIBLE_READY_SHADERS } from './publicShaders.js';", 1),
    ("""toHaveLength(7);
	});
""", """toHaveLength(7);
	});

	it('leaves the old Three.js version out of the catalog text, because the ports use the installed package', () => {
		const texts = READY_SHADERS.filter(({ importName }) => needsThree(importName)).flatMap((shader) => [
			shader.runtime,
			...shader.contract.map((row) => row.value)
		]);
		expect(texts.filter((text) => /Three\\.js r\\d/.test(text))).toEqual([]);
	});
""", 1))
PY
```

- [ ] **Step 2: Run the tests to see them fail**

```bash
npx vitest run src/site/detail/ShaderDetail.svelte.test.ts src/site/catalog/packageEntry.test.ts 2>&1 | grep -E 'Test Files|Tests |×'
```

Expected: `Tests  7 failed | 10 passed (17)`. The page has none of the new parts yet, and the catalog still names old versions.

- [ ] **Step 3: Write the page**

Replace the whole of `src/site/detail/ShaderDetail.svelte`:

```svelte
<!-- The detail page of one entry (React ShaderDocumentation.tsx), without the parts about Pro and Skill.md. -->
<script lang="ts">
	import type { ReadyShader } from '../catalog/data.js';
	import {
		controlsOf,
		defaultSettings,
		previewProps,
		settingsKey,
		type PreviewSettings,
		type SettingValue
	} from '../catalog/pageState.js';
	import { VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
	import { entrySources } from '../catalog/sources.js';
	import { STATIC_PAGES } from '../catalog/staticPages.js';
	import InstallationSteps from '../installation/InstallationSteps.svelte';
	import { shaderRoutePath } from '../routes.js';
	import { recordShaderCopy, recordShaderView, type ShaderMetrics } from '../shaderMetrics.js';
	import { siteHref } from '../shell/siteUrl.js';
	import { Toast } from '../shell/toast.svelte.js';
	import ToastMessage from '../shell/ToastMessage.svelte';
	import CodeCard from './CodeCard.svelte';
	import ControlsPanel from './ControlsPanel.svelte';
	import DetailHeader from './DetailHeader.svelte';
	import ExportControl from './ExportControl.svelte';
	import ShaderPreview from './ShaderPreview.svelte';
	import Toc from './Toc.svelte';
	import { usageText } from './usage.js';
	import VariantPicker from './VariantPicker.svelte';

	const TOC_ITEMS = [
		{ id: 'usage', label: 'Usage' },
		{ id: 'contract', label: 'Renderer contract' },
		{ id: 'installation', label: 'Installation' },
		{ id: 'integrity', label: 'Source integrity' }
	];

	let { shader, variantId }: { shader: ReadyShader; variantId?: string } = $props();

	const toast = new Toast();

	// A route without a variant shows the first variant, as React did.
	const variant = $derived(shader.variants?.find((item) => item.id === variantId) ?? shader.variants?.[0]);
	const controls = $derived(controlsOf(shader, variant));
	const pageKey = $derived(settingsKey(shader, variant));

	// The changed settings of each variant, so a visitor who comes back to a variant finds them again.
	let changed = $state<Record<string, PreviewSettings>>({});
	const settings = $derived(changed[pageKey] ?? defaultSettings(controls));
	const usage = $derived(usageText(shader, variant, settings));

	const sources = $derived(entrySources(shader.id));
	const bundleSize = $derived({ codeBytes: totalBytes(sources.files), assetBytes: totalBytes(sources.assets) });

	const index = $derived(VISIBLE_READY_SHADERS.findIndex((item) => item.id === shader.id));
	const previous = $derived(VISIBLE_READY_SHADERS[index - 1]);
	const next = $derived(VISIBLE_READY_SHADERS[index + 1]);

	// The server renders 0, and the browser then reads localStorage.
	let metrics = $state<ShaderMetrics>({ views: 0, copies: 0 });
	// The derived id keeps a change of variant from recording a second view.
	const shaderId = $derived(shader.id);
	$effect(() => {
		metrics = recordShaderView(shaderId);
	});

	function totalBytes(files: readonly { bytes: number }[]): number {
		return files.reduce((total, file) => total + file.bytes, 0);
	}

	function changeSetting(key: string, value: SettingValue) {
		changed[pageKey] = { ...settings, [key]: value };
	}

	function recordCopy() {
		metrics = recordShaderCopy(shader.id);
	}
</script>

<div class="pane-inner">
	<main class="doc" id="doc">
		<DetailHeader {shader} {metrics}>
			{#snippet actions()}
				<ExportControl {shader} {variant} {usage} {sources} {toast} onpromptcopy={recordCopy} />
			{/snippet}
		</DetailHeader>

		<section class="demo inset-shadow" id="usage" aria-label="Usage">
			<ShaderPreview {shader} {variant} props={previewProps(shader, variant, settings)} />
			{#if variant && shader.variants && shader.variants.length > 1}
				<VariantPicker {shader} {variant} />
			{/if}
			<ControlsPanel
				{shader}
				{controls}
				idPrefix={pageKey.replace(':', '-')}
				{settings}
				{bundleSize}
				onchange={changeSetting}
				onreset={() => delete changed[pageKey]}
			/>
			<CodeCard {usage} {sources} {toast} onusagecopy={recordCopy} />
		</section>

		<h2 id="contract">Renderer contract</h2>
		<div class="table-wrap card">
			<table>
				<thead><tr><th>Field</th><th>Type</th><th class="col-default">Value</th></tr></thead>
				<tbody>
					{#each shader.contract as row (row.name)}
						<tr>
							<td><span class="mono-chip">{row.name}</span></td>
							<td><span class="mono-chip">{row.type}</span></td>
							<td class="col-default">{row.value}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<h2 id="installation">Installation</h2>
		<InstallationSteps importName={shader.importName} staticPage={STATIC_PAGES[shader.id]} {toast} />

		<h2 id="integrity">Source integrity</h2>
		<div class="integrity card">
			<span class="integrity-icon"><span class="status-dot"></span></span>
			<div>
				<strong>Each source file has a SHA-256 hash</strong>
				<p>
					The Code tab lists the text files that this component uses, with the start of each hash. A test of the project
					fails if a file changes and its hash in the list does not.
				</p>
			</div>
		</div>

		<nav class="pager" aria-label="Component pagination">
			{#if previous}
				<a class="card" href={siteHref(shaderRoutePath(previous))}>
					<span class="k">Previous</span><span class="v">{previous.label}</span>
				</a>
			{:else}
				<span></span>
			{/if}
			{#if next}
				<a class="card next" href={siteHref(shaderRoutePath(next))}>
					<span class="k">Next</span><span class="v">{next.label}</span>
				</a>
			{/if}
		</nav>
	</main>

	<aside class="rail"><Toc items={TOC_ITEMS} /></aside>
</div>
<ToastMessage {toast} />
```

The Svelte autofixer names the `$effect` that sets `metrics`. Plan 4b accepted this exception, because `recordShaderView` writes `localStorage`.

- [ ] **Step 4: Wire the route and the header**

React made a new page for each entry with `key={shader.id}`. The `{#key}` block does the same. The header gets `role="img"`, because a screen reader can ignore `aria-label` on a plain `span`.

```bash
python3 - <<'PY'
def edit(path, *pairs):
    text = open(path).read()
    for old, new, count in pairs:
        assert text.count(old) == count, (path, old, text.count(old))
        text = text.replace(old, new)
    open(path, 'w').write(text)

edit('src/routes/(site)/[category]/[slug]/[[variant]]/+page.svelte', (
"""	<ShaderDetail shader={data.route.shader} variantId={data.route.variantId} />
""",
"""	<!-- Another entry starts with its own settings, tab and menu. A change of variant keeps them. -->
	{#key data.route.shader.id}
		<ShaderDetail shader={data.route.shader} variantId={data.route.variantId} />
	{/key}
""", 1))
edit('src/site/detail/DetailHeader.svelte',
    ('Plan 4c puts the export\n	control into `actions`.', 'The page puts the export\n	control into `actions`.', 1),
    # A screen reader ignores aria-label on a plain span.
    ('<span class="metric-tag" title=', '<span class="metric-tag" role="img" title=', 2))
PY
```

- [ ] **Step 5: Correct the Three.js version in the catalog**

The catalog names the Three.js version of the old React sources. The ports in `src/lib/three.ts` use the installed `three` package. An entry with an HTML page of its own keeps its text, because that page holds its own version.

```bash
python3 - <<'PY'
import re

data = open('src/site/catalog/data.ts').read()
names = re.findall(r"^\t'(\w+)',?$", open('src/site/catalog/packageEntry.ts').read(), re.M)
assert len(names) == 10, names
blocks = re.split(r'(?m)^(?=  \{$)', data)
changed = {}
for i, block in enumerate(blocks):
    name = re.search(r'^    "importName": "(\w+)"', block, re.M)
    if name and name[1] in names:
        blocks[i], count = re.subn(r'Three\.js r\d+(?:–r\d+)?', 'Three.js', block)
        if count:
            changed[re.search(r'"id": "([^"]+)"', block)[1]] = count
open('src/site/catalog/data.ts', 'w').write(''.join(blocks))
print(sum(changed.values()), changed)
PY
```

Expected: the output starts with `17` and names 9 entries.

- [ ] **Step 6: Run the tests to see them pass**

```bash
npx vitest run src/site/detail/ShaderDetail.svelte.test.ts src/site/catalog/packageEntry.test.ts 2>&1 | grep -E 'Test Files|Tests |×'
```

Expected: `Test Files  2 passed (2)` and `Tests  17 passed (17)`.

- [ ] **Step 7: Add the post-build tests**

```bash
python3 - <<'PY'
path = 'tests/build/prerender.test.ts'
text = open(path).read()
def edit(old, new):
    global text
    assert text.count(old) == 1, old
    text = text.replace(old, new)
edit("""import { READY_SHADERS } from '#site/catalog/publicShaders.js';
""", """import { READY_SHADERS, VISIBLE_READY_SHADERS } from '#site/catalog/publicShaders.js';
import { entrySources } from '#site/catalog/sources.js';
import { STATIC_PAGES } from '#site/catalog/staticPages.js';
""")
edit("""	it('moves a legacy page with""", """	it('writes the whole detail page of each entry and variant, with the thumbnail and without the component', () => {
		for (const path of [...routes.detail, ...routes.variant]) {
			const page = html(path);
			const route = resolveAppRoute({ pathname: path }, READY_SHADERS);
			if (route.page !== 'shader') throw new Error(`${path} is not a detail page`);
			for (const id of ['usage', 'contract', 'installation', 'integrity']) {
				expect(page.split(` id="${id}"`), `${path}#${id}`).toHaveLength(2);
			}
			expect(page, path).toContain('class="preview-thumbnail"');
			expect(page, path).not.toContain('preview-fps-meter');
			const contract = page.slice(page.indexOf(' id="contract"'), page.indexOf(' id="installation"'));
			expect(contract.match(/<tr>/g), path).toHaveLength(route.shader.contract.length + 1);
		}
	});

	it('writes the sections of the installation page', () => {
		const page = html('/installation');
		for (const id of ['package', 'example', 'requirements', 'three', 'static-files']) {
			expect(page, id).toContain(` id="${id}"`);
		}
	});

	it('serves each static file that a preview, a copy command or the Code tab names', () => {
		const urls = VISIBLE_READY_SHADERS.flatMap((shader) =>
			entrySources(shader.id).files.flatMap((file) => (file.url ? [file.url] : []))
		);
		const pages = Object.values(STATIC_PAGES).flatMap((page) => [page.path, ...page.copies.map((copy) => `/${copy}`)]);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of [...urls, ...pages]) expect(existsSync(join(BUILD, url)), url).toBe(true);
	});

	it('moves a legacy page with""")
open(path, 'w').write(text)
PY
```

- [ ] **Step 8: Run all checks**

```bash
npm test 2>&1 | grep -E 'Test Files|Tests |×'
npm run check 2>&1 | tail -1
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run build 2>&1 | tail -1
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run test:build 2>&1 | grep -E 'Test Files|Tests |×'
```

Expected: `160 passed` test files and `1882 passed` tests. The check gives `0 ERRORS 0 WARNINGS`. The build ends with `All good!`. The post-build run passes 11 of 11 tests.

- [ ] **Step 9: Check the page in a browser**

The unit tests use a fake component and give an empty text for a stylesheet. So this step is the first run of all parts together. Write this script to `<scratchpad>/check.mjs`:

```js
import { chromium } from '@playwright/test';

const [origin, out] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	permissions: ['clipboard-read', 'clipboard-write']
});
const page = await context.newPage();
const errors = [];
page.on('console', (message) => message.type() === 'error' && errors.push(`${page.url()} ${message.text()}`));
page.on('pageerror', (error) => errors.push(`${page.url()} ${error}`));
page.on('response', (response) => response.status() >= 400 && errors.push(`${response.status()} ${response.url()}`));
const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
const report = (name, value) => console.log(`${name}: ${value}`);

// A static preview under the base path.
await page.goto(`${origin}/backgrounds/spark-badge`);
await page.waitForSelector('.preview iframe');
report('static preview', await page.locator('.preview iframe').getAttribute('src'));

// A stylesheet in the Code tab.
await page.goto(`${origin}/backgrounds/crt`);
await page.waitForSelector('.preview .tools');
await page.getByRole('tab', { name: 'Code' }).click();
const options = await page.locator('.source-file-select option').allTextContents();
const stylesheet = options.find((path) => path.endsWith('.css'));
await page.selectOption('.source-file-select', stylesheet);
await page.waitForSelector('pre.stored-source');
report('stylesheet', `${stylesheet} ${(await page.locator('pre.stored-source').textContent()).length} characters`);

// The two copies, with a changed setting.
await page.goto(`${origin}/landing-pages/kage-landing-page`);
await page.waitForSelector('.preview .tools');
await page.locator('input[id$="-headingFont"]').focus();
await page.keyboard.press('ArrowRight');
await page.locator('.export-primary').click();
await page.waitForSelector('.toast.show');
const prompt = await clipboard();
report('prompt', `${prompt.length} characters, new font ${prompt.includes('headingFont="instrument-serif"')}`);
await page.getByRole('button', { name: 'More export options' }).click();
await page.getByRole('menuitem', { name: 'Copy Code' }).click();
await page.waitForFunction(() => document.querySelector('.toast').textContent === 'Code copied');
report('code', `${(await clipboard()).length} characters`);
report('copies', await page.locator('.metric-tag').nth(1).textContent());

// A change of variant keeps the page, and "Next" opens another entry with fresh parts.
await page.goto(`${origin}/backgrounds/predictive-arc`);
await page.locator('.variant-option').nth(1).click();
await page.waitForSelector('.variant-option:nth-child(2)[aria-current="page"]');
report('variant', new URL(page.url()).pathname);
await page.locator('.pager .next').click();
await page.waitForFunction(() => !document.querySelector('.shader-preview.predictive-arc'));
report('next', new URL(page.url()).pathname);

if (out) {
	for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
		await page.setViewportSize(viewport);
		await page.goto(`${origin}/backgrounds/predictive-arc`);
		await page.waitForSelector('.preview .tools');
		await page.screenshot({ path: `${out}/${name}-top.png` });
		await page.locator('#contract').scrollIntoViewIfNeeded();
		await page.locator('#installation').evaluate((element) => element.scrollIntoView());
		await page.screenshot({ path: `${out}/${name}-installation.png` });
	}
}
console.log(errors.length ? `errors:\n${errors.join('\n')}` : 'no error');
await browser.close();
```

Serve the build of Step 8 and run the script from the repository folder:

```sh
mkdir -p <scratchpad>/detail
node scripts/static-host.mjs build 6180 /threeui-svelte &
cp <scratchpad>/check.mjs ./zz-check.mjs && node zz-check.mjs http://localhost:6180/threeui-svelte <scratchpad>/detail; rm zz-check.mjs
kill %1
```

Expected:

```text
static preview: /threeui-svelte/spark-badge.html
stylesheet: src/lib/styles/background.css 340 characters
prompt: 8264 characters, new font true
code: 992750 characters
copies: 1
variant: /threeui-svelte/backgrounds/predictive-arc/data-pixel
next: /threeui-svelte/backgrounds/liquid-form
no error
```

The two sizes of the prompt and the code can differ by a few characters. Read the four screenshots. The preview, the variant tiles, the props, the steps and the pager must show.

- [ ] **Step 10: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Assemble the detail page from its parts

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 10: Full checks, screenshots, spec notes and results

This task changes no site code. It runs all checks, compares the new pages with React by eye, and writes the results.

**Files:**
- Create: `docs/superpowers/specs/2026-12-23-stage-4c-results.md`
- Modify: `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md`, 3 places
- Test: none new

**Interfaces:**
- Consumes: the commits and the reports of Tasks 1 to 9, and the decisions of this plan.
- Produces: the results document, which the plan for stage 5 reads.

- [ ] **Step 1: Run the tests and the type check**

```bash
npm test 2>&1 | grep -E 'Test Files|Tests '
npm run check 2>&1 | tail -1
```

Expected: `160 passed` test files, `1882 passed` tests, and `0 ERRORS 0 WARNINGS`. Before plan 4c there were 135 test files and 1660 tests. If a review added tests, the numbers are higher.

- [ ] **Step 2: Build with and without a base path**

```bash
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run build 2>&1 | tail -1
BASE_PATH=/threeui-svelte SITE_ORIGIN=https://example.test npm run test:build 2>&1 | grep -E 'Test Files|Tests '
npm run build 2>&1 | tail -1
npm run test:build 2>&1 | grep -E 'Test Files|Tests '
du -sh build/_app
```

Expected: both builds end with `All good!` from `publint`. Both `test:build` runs pass 11 of 11 tests. The folder `build/_app` has about 10 MB. The last build has no base path, so Step 4 can use it.

- [ ] **Step 3: Show that the package did not change**

```bash
find dist -path '*site*' | wc -l
grep -rlE "READY_SHADERS|entrySources|usageText|buildCopyPrompt" dist | wc -l
git diff --stat main -- src/lib | wc -l
```

Expected: `0`, `0` and `0`.

- [ ] **Step 4: Take screenshots of both apps**

Start both servers in the background. If a port is in use, the script fails.

```sh
PARITY_PORT=6173 PARITY_REFERENCE_PORT=6174 node tests/parity/serve.mjs
```

The React server serves the last build in `../threeui-svelte-react-reference/dist`. Write this script to `<scratchpad>/shots.mjs`:

```js
import { chromium } from '@playwright/test';

const out = process.argv[2];
const pages = [
	'/installation',
	'/backgrounds/predictive-arc',
	'/backgrounds/predictive-arc/data-pixel',
	'/landing-pages/kage-landing-page',
	'/backgrounds/crt',
	'/buttons/liquid-metal-button'
];
const sizes = { desktop: { width: 1600, height: 900 }, mobile: { width: 390, height: 844 } };
const browser = await chromium.launch();
for (const [app, origin] of [['react', 'http://localhost:6174'], ['svelte', 'http://localhost:6173']]) {
	for (const [size, viewport] of Object.entries(sizes)) {
		for (const theme of ['dark', 'light']) {
			const context = await browser.newContext({ viewport });
			await context.addInitScript((value) => localStorage.setItem('threeui-theme', value), theme);
			const page = await context.newPage();
			for (const path of pages) {
				await page.goto(origin + path, { waitUntil: 'load' });
				await page.waitForTimeout(3000);
				const name = `${path.slice(1).replaceAll('/', '_')}-${size}-${theme}-${app}`;
				await page.screenshot({ path: `${out}/${name}-1.png` });
				// The page scrolls inside .pane-scroll, so a full-page screenshot shows only its first part.
				for (const part of [2, 3]) {
					await page.locator('.pane-scroll').evaluate((pane) => pane.scrollBy(0, pane.clientHeight - 80));
					await page.waitForTimeout(500);
					await page.screenshot({ path: `${out}/${name}-${part}.png` });
				}
			}
			await context.close();
		}
	}
}
await browser.close();
```

Run it from the repository folder:

```sh
mkdir -p <scratchpad>/shots
cp <scratchpad>/shots.mjs ./zz-shots.mjs && node zz-shots.mjs <scratchpad>/shots; rm zz-shots.mjs
```

Expected: 144 PNG files. The run takes several minutes. The desktop width is 1600, because the list on the right is hidden on a narrower screen.

- [ ] **Step 5: Compare the screenshots**

Read each React image next to its Svelte image. A moving preview gives another frame in each image, so compare its size and place only. A difference that a decision of this plan, the spec or the stage 4b results name is accepted. For any other difference, write it into the results with both file paths. If a difference is a clear defect of one task, fix it with a test and a separate commit.

- [ ] **Step 6: Run the browser check once more**

Run `<scratchpad>/check.mjs` of Task 9 Step 9 against the server on port 6173, which has no base path:

```sh
cp <scratchpad>/check.mjs ./zz-check.mjs && node zz-check.mjs http://localhost:6173; rm zz-check.mjs
```

Expected: `static preview: /spark-badge.html`, `copies: 1` and `no error` in the output. Stop both servers.

- [ ] **Step 7: Add the plan 4c notes to the spec**

```bash
python3 - <<'PY'
path = 'docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md'
text = open(path).read()

def edit(old, new):
    global text
    assert text.count(old) == 1, old
    text = text.replace(old, new)

edit("The detail page loads the component in an `{#await}` block, so each page downloads only its own component.",
     "The detail page loads the component after mount, so each page downloads only its own component.")
edit("The pages in `static/` that URL-loaded components use are outside `#lib`, so a second glob reads them. Each catalog entry lists its source files.",
     "The pages in `static/` that URL-loaded components use are outside `#lib`. The site already serves them. If a visitor selects such a page, the Code tab downloads it. `npm run catalog:sources` writes the list of source files of each entry from the imports. A file over 1 MB shows its size and not its text.")
edit("The page shows `npm install @voiji/threeui-svelte` and Svelte usage examples.",
     "The page shows `npm install @voiji/threeui-svelte` and Svelte usage examples. It also lists the components that need Three.js and those that need files in the `static/` folder of an app.")
open(path, 'w').write(text)
PY
```

- [ ] **Step 8: Write the results**

Write `docs/superpowers/specs/2026-12-23-stage-4c-results.md`. Use the sections of `docs/superpowers/specs/2026-12-22-stage-4b-results.md`, with "What stage 5 consumes" in place of "What plan 4c consumes". Take the numbers from Steps 1 to 6. Stage 5 consumes the finished site, the parts of `legacy/` that nothing reads now, and the `/dev/` pages that it deletes.

Copy the open items of the stage 4b results that still hold. Leave out the item about `aria-label` on the metric tags, which Task 9 fixes. Then add these items:

- If a visitor must see the font of Sylva Living World, fix its address in `src/lib`. The component asks for `inner-green-assets/lexend-latin.woff2` relative to the current page.
- If the host does not send `Access-Control-Allow-Origin` for fonts, Sketchbook shows a fallback font.
- If Safari refuses "Copy Code", load the files before the click or give the clipboard a promise.
- If the site is deployed, the build must set `SITE_ORIGIN`. Without it, the link in "Copy Prompt" points at `http://localhost:4173`.
- Before the site goes public, publish the npm package. Without it, the install commands fail.
- If a component gains the props of its unused controls, remove its keys from `UNUSED_CONTROL_KEYS`.
- If a later plan touches the catalog data, remove `sourceFiles` and `sourceCommit`. They name React files, and no page shows them.
- If a later plan touches the catalog data, check the contract rows that say "React DOM + scoped CSS". One is on the visible page of Rectangle Buttons.
- If a visitor asks about the "Assets" line, compare `assetCount` with the source lists. For 8 entries the numbers differ, because the React count holds media inside an HTML page.

Run the plain-English lint hook on the results and on the spec.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Record the stage 4c results

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```
