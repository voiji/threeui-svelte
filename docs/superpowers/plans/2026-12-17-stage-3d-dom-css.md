# Stage 3d: DOM and CSS Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the 6 DOM and CSS exports. This includes the internal components that their two collections need.

**Architecture:** Each component is plain Svelte markup with a scoped `<style>` block. The JSX becomes Svelte markup, element for element. The component's CSS file and its rules from `community.css` move verbatim into the `<style>` block. Helper modules in `.ts` move with `git mv`. The two collections import their variants statically, as the plan 3c collections do. Task 1 adds a shared test route and a shared test. Tasks 2 to 6 each port one group. Task 7 checks the whole plan.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read "DOM and CSS components", "Public API rules" and "Svelte rules for all code" before you start. The inventory, section 3, lists every component of this plan: `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The stage 3c results are in `docs/superpowers/specs/2026-12-17-stage-3c-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3d`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- `browser` comes from `$app/env`. This SvelteKit version has no `$app/environment`.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../dom/rectangle-buttons/collection.js'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value. This includes values that only the markup uses, such as a CSS variable or a label.
- `$effect` only syncs with an external system. An attachment must not read reactive state during setup. Read such values with `untrack`.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too. The Svelte compiler must give no warning, `css_unused_selector` included.
- Each component takes the same props as the React version, with the same names and defaults. The exceptions: `className` becomes `class`, and decision 3 renames the event props.
- Move the CSS. Do not rewrite it. Each task shows every change to a copied rule as an exact before and after, and a `diff` step proves that nothing else changed. Decision 2 lists the allowed changes.
- Helper modules in `.ts` move with `git mv`. Keep the React formatting of moved code. Do not run Prettier on moved code.
- The React files stay in `legacy/` until the port deletes that folder. After a move, some of their imports point at files that no longer exist. Nothing builds or checks `legacy/`, so leave them.
- The repository has no Prettier configuration. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format files that you did not create.
- `npm run check` prints a stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` before its result. It is known noise. Ignore it.
- If a step adds entries at the end of an array or an object, and the last entry has no trailing comma, add one first. In `tests/parity/pairs.json`, put a comma after the object that was last before.
- Nothing in this plan imports `three`. Every component goes in the root entry.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. They hold the owner's local tool configuration. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

The owner approves these before execution starts. Each line names the cost of a wrong decision.

1. One port folder for each React folder: `src/lib/dom/<folder>/`. It holds the helper modules, the assets, the defaults, and the internal Svelte components that no export names. Public components stay in `src/lib/components/`. If wrong, files move. Nothing outside this plan imports them.
2. The CSS moves verbatim into the scoped `<style>` block of the component that renders the matching markup. These are the only changes:
   - A rule that targets markup in another component gets `:global()` on that part.
   - A rule that matches nothing in the React markup either is dead, and it is deleted. Each task lists them. One example is `.editorial-intro h2`.
   - A selector list that `community.css` shares between several components keeps only the selector of this component.
   - If two port components render the same markup, each copies the same rules. The section elements do this for the glass pill, the section button and the envelope icon. One shared child needs `:global()` rules, and they change the cascade.

   If wrong, a component looks different, and its parity pair or the `diff` step shows it.
3. A React event prop such as `onClick` becomes the DOM name `onclick`. It goes to the same element as in React. The spec names only `className` as an exception, so this is a second one. Svelte 5 uses lowercase event attributes, and an `onclick` in the rest props spreads like any other attribute. If wrong, the props rename back, and each component maps `onClick` to `onclick` by hand.
4. The section elements load their three SVG files with `?url` imports from `src/lib/dom/section-elements/assets/`. React used `new URL(..., import.meta.url)`. In the port that gives a `file:///` URL in the prerendered page, and the image breaks. The `?url` import works in the site and in any Vite app. An app without Vite cannot use the packaged section elements. The `?raw` imports of plans 3a and 3b have the same limit. If wrong, stage 5 moves the files to the `./assets/*` export and the components build the URL from a base path.
5. An unknown variant shows the default, looked up with `Object.hasOwn`, as in plans 3b and 3c. Two components change behavior:
   - React `RectangleButtons` threw for an unknown name, and for `toString` it called `Object.prototype.toString` as a component. The port shows `dark-pill`.
   - The circle buttons, the Lumen CTA and the text animation collection already fell back in React. The port keeps their React defaults.

   If wrong, the lookups go back to the React behavior.
6. Every public component and every collection variant puts the HTML attributes that it does not use on its root element, as the spec says. Some React components dropped them, for example `LumenCta` and `ArticleHeadings`. For this reason, `RectangleButtons` passes the Lumen and Neuform variants only the props that React gave them. If wrong, an attribute such as `id` lands on a root that React left without it.
7. The collections import their variants statically. React loaded them lazily and showed an empty fallback `<div>` while the code loaded. The port has no fallback. If wrong, a collection adds its variant code to the bundle of an app that uses only one variant.
8. The test route `/dev/dom/[name]` loads a copy of the React site's base CSS: `box-sizing`, the body font of 14 px on 22 px, the button reset, and the variables that these rules read. The React previews inherit these rules from the React site. The copy is in the test route only. The package does not ship it, and stage 4 ports the site CSS. If wrong, the DOM parity pairs differ because of the page, not the component.
9. The React file `lumen-cta/sources/lumen.html` stays in `legacy/`. React never imported it. If wrong, stage 4 finds no source page for the Lumen CTA in its catalog.
10. Parity pairs: 16 new pairs, listed in the table below. These get no pair:
    - `EditorialIntroSection` and `NewsletterFooterSection`, because their catalog ids are variants of `saas-dark`, which has no catalog entry. The React route shows "Page not found".
    - The internal `ArticleHeadings`, because no React route renders it. The React route of the text animation collection shows its first variant, `threeui-intro`.
    - The Neuform variants of both collections, because their plan 3a pairs already use the routes that React sends to these collections.

    The parity frame clock controls `requestAnimationFrame`, `performance.now`, `Date.now` and `Math.random`. It does not control CSS animations, CSS transitions or timers, and it does not hover, focus or press. A pair with a running CSS animation, such as the circle button aura, can fail on timing alone. All pairs use the tolerance 0.02 of the earlier plans. If wrong, a pair fails, and its task records the cause.

## The 6 components

| Task | Public export | Internal components | New parity pairs |
| --- | --- | --- | --- |
| 2 | `CircleButtons` | none | `circle-buttons`, `circle-buttons-mail`, `circle-buttons-plus` |
| 3 | `LumenCta` | none | `lumen-cta` |
| 4 | `EditorialIntroSection`, `NewsletterFooterSection` | `DarkGlassButton` | none |
| 5 | `TextAnimationCollection` | `ArticleHeadings` | `article-headings` |
| 6 | `RectangleButtons` | `SelectedPageButton` | `rectangle-buttons`, nine `rectangle-buttons-<page variant>` pairs, `rectangle-buttons-lumen-cta-ghost` |

## Order of execution

Task 1 comes first. Tasks 2 to 5 do not depend on each other. Task 6 needs `LumenCta` from Task 3 and `DarkGlassButton` from Task 4. Task 7 comes last.

Tasks 2 to 6 each add lines at the end of these shared files:

- `src/lib/index.ts`
- `src/lib/components/dom.svelte.test.ts`
- `src/routes/dev/dom/effects.ts`
- `tests/parity/pairs.json`

If tasks run in parallel, the lines conflict on merge. All of them are additions, so a merge keeps both sides.

Each task runs its parity pairs in its last steps. The parity tool uses the fixed ports 5173 and 5174. If tasks run in parallel, run the parity steps one at a time after the merges.

---

### Task 1: Shared pieces for the DOM components

**Files:**
- Create: `src/routes/dev/dom/effects.ts`, `src/routes/dev/dom/react-base.css`, `src/routes/dev/dom/[name]/+page.ts`, `src/routes/dev/dom/[name]/+page.svelte`
- Test: `src/lib/components/dom.svelte.test.ts`

This task adds no component, no parity pair and no export. Tasks 2 to 6 add them.

**Interfaces:**
- Consumes: `DevStage.svelte` from `src/routes/dev/`. `installFakeObservers`, `installFakeAnimationFrames` and `setDocumentHidden` from `src/lib/test-utils/observers.ts`. The route files copy `src/routes/dev/canvas/[name]/` of plan 3c, with other names.
- Produces, for Tasks 2 to 7:
  - `src/routes/dev/dom/effects.ts` exports `DOM_DEV_EFFECTS: Record<string, Component<any>>`. It starts empty. Each of Tasks 2 to 6 adds one entry per public component, keyed by its catalog id. It also adds one entry per internal component, keyed by a kebab-case name. A task adds its import line after the line `import type { Component } from 'svelte';`, in the form `import { CircleButtons } from '#lib';`. An internal component comes from `#lib/dom/<folder>/<Name>.svelte`.
  - The route `/dev/dom/[name]` renders `DOM_DEV_EFFECTS[name]` inside `DevStage`, with the JSON in `?props=` as its props. An unknown name gives a 404. Prerender builds one page per key.
  - The route page loads `src/routes/dev/dom/react-base.css` and the JetBrains Mono font link of the React site. So a DOM component inherits the same base CSS as in the React preview. Only `/dev/dom` pages get it. The package and the other test routes do not.
  - `src/lib/components/dom.svelte.test.ts` holds `const PUBLIC_DOM_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][]`. It starts empty. Each of Tasks 2 to 6 adds one import and one row per public component.
  - The file has three tests. The first checks that no two rows share a name. It always runs, so the file has a test while the table is empty.
  - The second test mounts each row into `document.body` with no props. It runs attachments with `flushSync()` and steps one fake animation frame. It checks that `document.body` has exactly one element that matches `rootSelector`, and that `unmount` throws nothing.
  - The third test does the same with the props `{ variant: 'toString' }`. So `rootSelector` must match the root of the default variant. A component without a `variant` prop gets `variant="toString"` as an HTML attribute on its root, and the check still applies.
  - The tests install fake `IntersectionObserver` and `ResizeObserver`, a fake `requestAnimationFrame`, and a `matchMedia` stub with `matches: false`. So a component that reads reduced motion gets the normal motion path.
  - Each row adds 2 tests. After this task, `npm test` reports 830 tests.

- [ ] **Step 1: Write the shared component test**

Create `src/lib/components/dom.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

// Every public DOM and CSS component, with a CSS selector for the root element that it renders
// with no props. Tasks 2 to 6 add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_DOM_COMPONENTS: [name: string, component: Component<any>, rootSelector: string][] = [
];

describe('public DOM components', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// A text animation runs on requestAnimationFrame. The fake runs a frame only on step().
		frames = installFakeAnimationFrames();
		// Some components read reduced motion. jsdom has no matchMedia.
		vi.stubGlobal(
			'matchMedia',
			vi.fn((query: string) => ({
				matches: false,
				media: query,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
	});

	afterEach(() => {
		// unstubAllGlobals puts back the observers, the animation frames and matchMedia.
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	// The table starts empty in Task 1. A suite without tests fails in Vitest, so this test
	// always runs. It also stops two rows from sharing a name.
	test('names each component once', () => {
		const names = PUBLIC_DOM_COMPONENTS.map(([name]) => name);
		expect(new Set(names).size).toBe(names.length);
	});

	test.each(PUBLIC_DOM_COMPONENTS)('%s mounts with no props and unmounts', (_name, Effect, rootSelector) => {
		const component = mount(Effect, { target: document.body, props: {} });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		frames.step(16);

		expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
		expect(() => unmount(component)).not.toThrow();
	});

	// An unknown variant, even an Object.prototype member, shows the default.
	// Each row's rootSelector matches the root of the default variant, so the same check applies.
	test.each(PUBLIC_DOM_COMPONENTS)(
		'%s shows its default for toString as variant',
		(_name, Effect, rootSelector) => {
			const component = mount(Effect, { target: document.body, props: { variant: 'toString' } });
			flushSync();
			frames.step(16);

			expect(document.body.querySelectorAll(rootSelector)).toHaveLength(1);
			expect(() => unmount(component)).not.toThrow();
		}
	);
});
```

The empty array is written on two lines. So each later task adds its rows between the brackets, each row with a trailing comma.

- [ ] **Step 2: Run the shared test**

Run: `npx vitest run --project jsdom src/lib/components/dom.svelte.test.ts`

Expected: `Test Files  1 passed (1)` and `Tests  1 passed (1)`. Only the name test runs. The two table tests have no rows yet.

Without the name test, the file fails with `Error: No test found in suite public DOM components`. If the table has rows, keep the name test all the same.

- [ ] **Step 3: Create the effect list of the test route**

Create `src/routes/dev/dom/effects.ts`:

```ts
import type { Component } from 'svelte';

/**
 * Every DOM and CSS component of stage 3d, by catalog id. Internal components use a
 * kebab-case name. The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DOM_DEV_EFFECTS: Record<string, Component<any>> = {
};
```

- [ ] **Step 4: Create the route loader**

Create `src/routes/dev/dom/[name]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';
import { DOM_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(DOM_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(DOM_DEV_EFFECTS, params.name)) {
		error(404, `Unknown DOM component: ${params.name}`);
	}
	return { name: params.name };
};
```

- [ ] **Step 5: Create the React base CSS of the test route**

The React previews inherit the global CSS of the React site. The DOM components rely on it, for example for `box-sizing`, the button reset, and the body font that a label inherits. The port has no site CSS until stage 4. Without these rules, a DOM parity pair fails for reasons outside the component.

The parity tool opens the reference with `colorScheme: 'dark'`, and `legacy/index.html:2` sets `data-theme="dark"`. So the variables take their dark values. `--background-inset` is `var(--page)`, and the dark `--page` is `#050608`.

Create `src/routes/dev/dom/react-base.css`:

```css
/*
 * The global CSS of the React site that a DOM component inherits in its React preview.
 * Only the /dev/dom test route loads this file, so that DOM parity pairs compare the component
 * and not the site. The package does not ship it. Stage 4 ports the site CSS, and then this
 * file goes away.
 */

/* legacy/src/styles.css:9 and :12 */
:root {
  --font-sans: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --background-inset: var(--page);
}

/* legacy/src/styles.css:57 and :61, the dark theme that legacy/index.html:2 sets */
:root {
  --page: #050608;
  --foreground: #f7f8f8;
}

/* legacy/src/styles.css:451-500, verbatim */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#root {
  height: 100%;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  overflow: hidden;
  background: var(--background-inset);
  color: var(--foreground);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

button,
input {
  font: inherit;
}

button {
  border: 0;
  padding: 0;
  color: inherit;
  background: none;
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

svg {
  display: block;
}
```

The rules keep the React formatting, with two-space indents. Do not format this file. `DevStage` keeps its own black backdrop, so the dark body color shows only outside the stage.

- [ ] **Step 6: Create the route page**

Create `src/routes/dev/dom/[name]/+page.svelte`:

```svelte
<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { DOM_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';
	import '../react-base.css';

	let { data }: PageProps = $props();

	const Effect = $derived(DOM_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<svelte:head>
	<!-- The React site loads its body font here (legacy/index.html:60-64). -->
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
```

Run: `npx @sveltejs/mcp svelte-autofixer "src/routes/dev/dom/[name]/+page.svelte" --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 7: Run the tests and the type check**

Run: `npm test`

Expected: `Test Files  53 passed (53)` and `Tests  830 passed (830)`. The count before this task was 829. This task adds 1 test, the name test.

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

If `npm run check` reports `Cannot find module './$types'` for every `[name]` route, the worktree has a symlinked `node_modules`. `svelte-kit sync` writes `node_modules/$app/tsconfig.json` with paths relative to the real folder. Run the check in a worktree with its own `node_modules/$app` folder.

Do not run `npm run build` in this task. With an empty `DOM_DEV_EFFECTS`, prerender stops with `prerender_unseen_routes` for `/dev/dom/[name]`. `adapter-static` runs with `strict: true`, so a route that is not prerendered fails the build too. The build passes as soon as a task adds the first entry. Each of Tasks 2 to 6 adds its entries before its build step.

- [ ] **Step 8: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add the DOM test route and the shared DOM component test

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 2: Circle buttons

This task ports one export, `CircleButtons`. The React folder is `legacy/src/shaders/circle-buttons/`. It holds `CircleButtons.tsx` (115 lines) and `circle-buttons.css` (416 lines). `community.css` has no rule for this component.

| Component | React source | Public | Port file | Catalog id | Root selector with no props |
| --- | --- | --- | --- | --- | --- |
| `CircleButtons` | `circle-buttons/CircleButtons.tsx:65` | yes | `src/lib/components/CircleButtons.svelte` | `circle-buttons` | `.circle-buttons` |

Read these rulings before you start.

1. `CircleButtons` is one component, not a collection. The variant picks only classes, a label and an icon. So this task has no `collection.ts` and no variant record, and plan decisions 5 and 7 do not apply.
2. The types, the defaults, `LABELS` and `clamp` move from `CircleButtons.tsx:1-38` into `src/lib/dom/circle-buttons/circleButtons.ts`. Lines 5-6 and 22-38 keep their React text. These are the only edits, and Step 2 shows each one:
   - Line 1 imports the types from `svelte/elements`, not from `react`.
   - The props type of lines 8-20 becomes `CircleButtonsOptions` and `CircleButtonsProps` (plan decisions 3 and 6).
   - `LABELS` and `clamp` get `export`, because the component file uses them.
3. The props follow plan decisions 3 and 6. `ariaLabel`, `disabled`, `type` and `onclick` go to the `<button>`, as in React. `class` and `style` go to the root. Every other HTML attribute goes to the root too. React had no rest props, so it dropped an unknown prop. The spec rule "Each component spreads its HTML attributes onto its root element" makes this difference.
4. React put the user `style` object after the three custom properties (lines 80-85). So a user value for `--circle-button-hue` won. The port builds one style string, with the custom properties first and the user `style` last. A `style:` directive wins over the `style` attribute in Svelte, so the port uses none. The `style` prop is a string, as on every Svelte element.
5. The CSS file moves verbatim into the `<style>` block, with no indentation, so that a `diff` step can prove it. Every element that a rule names is in the markup of this component. So no selector needs `:global()`. The compiler reports no `css_unused_selector` warning, so no rule is dead. The keyframes `circle-button-section-orbit` stay local, because no other component uses them.
6. React read no motion setting in code. The only reduced-motion code is the `@media (prefers-reduced-motion: reduce)` rule at the end of the CSS. The port keeps that rule and adds no code.
7. `CircleIcon` (lines 40-63) becomes an `{#if}` block inside `.circle-button__icon`. JSX puts no text between the eight `<i>` and `<b>` elements of lines 106-107. The port writes them on one line, so Svelte adds no whitespace text node there either. A test counts the child nodes.
8. The component names no web font and loads no asset. Plan decision 4 does not apply.
9. `CircleButtons.tsx` stays in `legacy/`, as plan 3c left its React wrappers. Its CSS import then points at a deleted file. Nothing builds `legacy/`, so leave it.

**Files:**
- Create: `src/lib/dom/circle-buttons/circleButtons.ts`, `src/lib/components/CircleButtons.svelte`
- Delete with `git rm`: `legacy/src/shaders/circle-buttons/circle-buttons.css`
- Modify: `src/lib/index.ts`, `src/lib/components/dom.svelte.test.ts`, `src/routes/dev/dom/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/circle-buttons.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `DOM_DEV_EFFECTS` in `src/routes/dev/dom/effects.ts`, `PUBLIC_DOM_COMPONENTS` in `src/lib/components/dom.svelte.test.ts`, and the route `/dev/dom/[name]`.
  - From stage 2: `splitProps` from `src/lib/attachments/splitProps.ts`.
- Produces:
  - `src/lib/dom/circle-buttons/circleButtons.ts`: `CIRCLE_BUTTON_DEFAULTS`, `LABELS`, `clamp(value: number, minimum: number, maximum: number): number`, and the types `CircleButtonVariant`, `CircleButtonMode`, `CircleButtonsOptions` and `CircleButtonsProps`.
  - `src/lib/components/CircleButtons.svelte`: public. Its props type is `CircleButtonsProps`. The root `<div>` has the classes `circle-buttons circle-buttons--<variant> circle-buttons--<mode>`, then the user `class`.
  - `src/lib/index.ts`: `CircleButtons`, and the types `CircleButtonMode`, `CircleButtonVariant`, `CircleButtonsOptions` and `CircleButtonsProps`.
  - Dev effect key `circle-buttons`.
  - Parity pairs `circle-buttons`, `circle-buttons-plus` and `circle-buttons-mail`.

- [ ] **Step 1: Check the React sources**

The line numbers in this task are from commit `7b5cbb7`. Check that the folder has not changed since then:

```bash
git diff --quiet 7b5cbb7 -- legacy/src/shaders/circle-buttons && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

- [ ] **Step 2: Write the types and defaults module**

Create `src/lib/dom/circle-buttons/circleButtons.ts`. It keeps the React formatting: two spaces and double quotes.

```ts
// CircleButtons.tsx:1-38. Plan 3d Task 2 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";

export type CircleButtonVariant = "play" | "plus" | "mail";
export type CircleButtonMode = "light" | "dark";

/** The props that `splitProps` reads from `CIRCLE_BUTTON_DEFAULTS`. */
export type CircleButtonsOptions = {
  variant: CircleButtonVariant;
  mode: CircleButtonMode;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, `onclick` for `onClick`, and the root attributes. */
export type CircleButtonsProps = Partial<CircleButtonsOptions> & {
  ariaLabel?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onclick?: MouseEventHandler<HTMLButtonElement>;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof CircleButtonsOptions | "onclick">;

export const CIRCLE_BUTTON_DEFAULTS = {
  variant: "play",
  mode: "dark",
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const satisfies Required<Pick<CircleButtonsProps, "variant" | "mode" | "hue" | "saturation" | "brightness">>;

export const LABELS: Record<CircleButtonVariant, string> = {
  play: "Play",
  plus: "Add",
  mail: "Send mail",
};

export function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
```

These are the edits to the React lines.

Line 1, before:

```ts
import type { CSSProperties, MouseEventHandler } from "react";
```

Lines 1-2, after:

```ts
// CircleButtons.tsx:1-38. Plan 3d Task 2 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";
```

Lines 8-20, before:

```ts
export type CircleButtonsProps = {
  variant?: CircleButtonVariant;
  mode?: CircleButtonMode;
  hue?: number;
  saturation?: number;
  brightness?: number;
  ariaLabel?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  style?: CSSProperties;
};
```

Lines 7-22, after: the two types `CircleButtonsOptions` and `CircleButtonsProps` in the module above. `className` and `style` now come from `HTMLAttributes<HTMLDivElement>` as `class` and a string `style`.

Lines 30 and 36, before (`LABELS` and `clamp`):

```ts
const LABELS: Record<CircleButtonVariant, string> = {
function clamp(value: number, minimum: number, maximum: number) {
```

After: the same lines with `export` in front.

Prove that nothing else changed:

```bash
diff <(sed -n '5,6p' legacy/src/shaders/circle-buttons/CircleButtons.tsx) <(sed -n '4,5p' src/lib/dom/circle-buttons/circleButtons.ts) && echo types verbatim
diff <(sed -n '22,38p' legacy/src/shaders/circle-buttons/CircleButtons.tsx) <(sed -n '24,40p' src/lib/dom/circle-buttons/circleButtons.ts)
```

Expected output, and nothing else:

```text
types verbatim
9c9
< const LABELS: Record<CircleButtonVariant, string> = {
---
> export const LABELS: Record<CircleButtonVariant, string> = {
15c15
< function clamp(value: number, minimum: number, maximum: number) {
---
> export function clamp(value: number, minimum: number, maximum: number) {
```

- [ ] **Step 3: Write the failing component tests**

Create `src/lib/components/circle-buttons.svelte.test.ts`. The component has no timer, no observer and no motion query, so the test installs no fakes. The class checks leave out the Svelte scope class `svelte-<hash>`.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import {
	CIRCLE_BUTTON_DEFAULTS,
	LABELS,
	clamp,
	type CircleButtonsProps
} from '../dom/circle-buttons/circleButtons.js';
import CircleButtons from './CircleButtons.svelte';

let component: ReturnType<typeof mount> | undefined;

function render(props: CircleButtonsProps = {}) {
	component = mount(CircleButtons, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
	const button = root.querySelector<HTMLButtonElement>(':scope > button')!;
	return { root, button };
}

/** The element children of `element`, as tag names. */
function tags(element: Element) {
	return [...element.children].map((child) => child.tagName.toLowerCase());
}

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	document.body.innerHTML = '';
});

describe('circleButtons module', () => {
	test('keeps the React defaults and labels', () => {
		expect(CIRCLE_BUTTON_DEFAULTS).toEqual({
			variant: 'play',
			mode: 'dark',
			hue: 0,
			saturation: 1,
			brightness: 1
		});
		expect(LABELS).toEqual({ play: 'Play', plus: 'Add', mail: 'Send mail' });
	});

	test('clamp keeps a value inside its range', () => {
		expect(clamp(5, 0, 2)).toBe(2);
		expect(clamp(-5, 0, 2)).toBe(0);
		expect(clamp(1.5, 0, 2)).toBe(1.5);
	});
});

describe('CircleButtons', () => {
	test('renders the React markup with no props', () => {
		const { root, button } = render();

		expect(root.classList.value.split(' ').filter((name) => !name.startsWith('svelte-'))).toEqual([
			'circle-buttons',
			'circle-buttons--play',
			'circle-buttons--dark'
		]);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.variant).toBe('play');
		expect(tags(root)).toEqual(['div', 'button']);
		expect(root.children[0].className).toContain('circle-buttons__atmosphere');
		expect(root.children[0].getAttribute('aria-hidden')).toBe('true');

		expect(button.className).toContain('circle-button');
		expect(button.type).toBe('button');
		expect(button.getAttribute('aria-label')).toBe('Play');
		expect(button.disabled).toBe(false);
		expect(tags(button)).toEqual(['span', 'span', 'span', 'span', 'span']);
		const parts = [...button.children].map(
			(child) => [...child.classList].find((name) => name.startsWith('circle-button__'))
		);
		expect(parts).toEqual([
			'circle-button__aura',
			'circle-button__rim',
			'circle-button__face',
			'circle-button__details',
			'circle-button__icon'
		]);
		for (const part of [...button.children].slice(0, 4)) {
			expect(part.getAttribute('aria-hidden')).toBe('true');
		}
		expect(button.children[4].hasAttribute('aria-hidden')).toBe(false);
	});

	test('the details span holds four i and four b elements and no text', () => {
		const { button } = render();
		const details = button.querySelector('.circle-button__details')!;

		expect(tags(details)).toEqual(['i', 'i', 'i', 'i', 'b', 'b', 'b', 'b']);
		expect(details.childNodes).toHaveLength(8);
	});

	test('sets the clamped custom properties on the root', () => {
		const { root } = render({ hue: 400, saturation: -1, brightness: 5 });

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('180deg');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('0');
		expect(root.style.getPropertyValue('--circle-button-brightness')).toBe('1.65');
	});

	test('the default custom properties are 0deg, 1 and 1', () => {
		const { root } = render();

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--circle-button-brightness')).toBe('1');
	});

	test('the user style comes last, so it wins over a custom property', () => {
		const { root } = render({ style: '--circle-button-hue: 12deg; color: red' });

		expect(root.style.getPropertyValue('--circle-button-hue')).toBe('12deg');
		expect(root.style.color).toBe('red');
		expect(root.style.getPropertyValue('--circle-button-saturation')).toBe('1');
	});

	test('the play icon is one filled path', () => {
		const { button } = render();
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(svg.getAttribute('viewBox')).toBe('0 0 32 32');
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(tags(svg)).toEqual(['path']);
		expect(svg.children[0].getAttribute('d')).toBe(
			'M11.75 8.7c0-1.28 1.4-2.08 2.5-1.43l12 7.3a1.66 1.66 0 0 1 0 2.86l-12 7.3a1.66 1.66 0 0 1-2.5-1.43V8.7Z'
		);
	});

	test('the plus variant has its class, label and icon', () => {
		const { root, button } = render({ variant: 'plus' });
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(root.classList.contains('circle-buttons--plus')).toBe(true);
		expect(root.dataset.variant).toBe('plus');
		expect(button.getAttribute('aria-label')).toBe('Add');
		expect(tags(svg)).toEqual(['path']);
		expect(svg.children[0].getAttribute('d')).toBe('M16 7v18M7 16h18');
	});

	test('the mail variant has its class, label and icon', () => {
		const { root, button } = render({ variant: 'mail' });
		const svg = button.querySelector('.circle-button__icon > svg')!;

		expect(root.classList.contains('circle-buttons--mail')).toBe(true);
		expect(button.getAttribute('aria-label')).toBe('Send mail');
		expect(tags(svg)).toEqual(['rect', 'path']);
		const rect = svg.children[0];
		expect(
			['x', 'y', 'width', 'height', 'rx'].map((name) => rect.getAttribute(name))
		).toEqual(['5.25', '7.5', '21.5', '17', '3.25']);
		expect(svg.children[1].getAttribute('d')).toBe(
			'm7.25 10 7.35 5.72a2.26 2.26 0 0 0 2.8 0L24.75 10'
		);
	});

	test.each(['toString', 'constructor', 'bogus'])(
		'an unknown variant %s shows play, as in React',
		(variant) => {
			const { root, button } = render({ variant: variant as CircleButtonsProps['variant'] });

			expect(root.classList.contains('circle-buttons--play')).toBe(true);
			expect(root.dataset.variant).toBe('play');
			expect(button.getAttribute('aria-label')).toBe('Play');
		}
	);

	test('light mode sets the light class and data-mode', () => {
		const { root } = render({ mode: 'light' });

		expect(root.classList.contains('circle-buttons--light')).toBe(true);
		expect(root.classList.contains('circle-buttons--dark')).toBe(false);
		expect(root.dataset.mode).toBe('light');
	});

	test('an unknown mode shows dark, as in React', () => {
		const { root } = render({ mode: 'toString' as CircleButtonsProps['mode'] });

		expect(root.classList.contains('circle-buttons--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
	});

	test('the props update the markup after mount', () => {
		const props = $state<CircleButtonsProps>({ variant: 'play' });
		component = mount(CircleButtons, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;

		props.variant = 'mail';
		flushSync();

		expect(root.dataset.variant).toBe('mail');
		expect(root.querySelector('button')!.getAttribute('aria-label')).toBe('Send mail');
		expect(root.querySelector('.circle-button__icon rect')).not.toBeNull();
	});

	test('ariaLabel, disabled and type go to the button', () => {
		const { root, button } = render({ ariaLabel: 'Play trailer', disabled: true, type: 'submit' });

		expect(button.getAttribute('aria-label')).toBe('Play trailer');
		expect(button.disabled).toBe(true);
		expect(button.type).toBe('submit');
		expect(root.hasAttribute('disabled')).toBe(false);
		expect(root.hasAttribute('type')).toBe(false);
	});

	test('onclick goes to the button, not to the root', () => {
		const targets: EventTarget[] = [];
		const onclick = vi.fn((event: MouseEvent) => {
			targets.push(event.currentTarget!);
		});
		const { root, button } = render({ onclick });

		root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(onclick).not.toHaveBeenCalled();

		button.click();
		expect(onclick).toHaveBeenCalledTimes(1);
		expect(targets).toEqual([button]);
	});

	test('a disabled button does not call onclick', () => {
		const onclick = vi.fn();
		const { button } = render({ onclick, disabled: true });

		button.click();
		expect(onclick).not.toHaveBeenCalled();
	});

	test('class goes after the React classes, and other attributes go to the root', () => {
		const { root } = render({ class: 'hero-play', id: 'play-1', 'aria-describedby': 'note' });

		const classes = root.classList.value.split(' ').filter((name) => !name.startsWith('svelte-'));
		expect(classes).toEqual([
			'circle-buttons',
			'circle-buttons--play',
			'circle-buttons--dark',
			'hero-play'
		]);
		expect(root.id).toBe('play-1');
		expect(root.getAttribute('aria-describedby')).toBe('note');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.hasAttribute('hue')).toBe(false);
	});
});

describe('package root', () => {
	test('exports CircleButtons', () => {
		expect(lib.CircleButtons).toBe(CircleButtons);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/circle-buttons.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "./CircleButtons.svelte"`, and no test runs.

- [ ] **Step 4: Write `CircleButtons.svelte`**

Create `src/lib/components/CircleButtons.svelte`. The markup comes from `CircleButtons.tsx:87-113`, and the icon from lines 40-63. The `<style>` block is `circle-buttons.css` (lines 1-416), verbatim and not indented. React typed the defaults `as const`, so each default has a literal type such as `"play"`. The local `DEFAULTS` constant widens them to `CircleButtonsOptions`, as `LaserVariants.svelte` does.

```svelte
<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import {
		CIRCLE_BUTTON_DEFAULTS,
		LABELS,
		clamp,
		type CircleButtonsOptions,
		type CircleButtonsProps
	} from '../dom/circle-buttons/circleButtons.js';

	// CircleButtons.tsx:65-77. The button props go to the <button>, as in React.
	let {
		ariaLabel,
		disabled = false,
		type = 'button',
		onclick,
		class: className,
		style,
		...rest
	}: CircleButtonsProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: CircleButtonsOptions = CIRCLE_BUTTON_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });
	// CircleButtons.tsx:78-79
	const safeVariant = $derived(
		options.variant === 'plus' || options.variant === 'mail' ? options.variant : 'play'
	);
	const safeMode = $derived(options.mode === 'light' ? 'light' : 'dark');
	// CircleButtons.tsx:98
	const buttonLabel = $derived(ariaLabel ?? LABELS[safeVariant]);
	// CircleButtons.tsx:80-85. The user style comes after the custom properties, so it wins,
	// as in React.
	const customProperties = $derived(
		`--circle-button-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--circle-button-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--circle-button-brightness: ${clamp(options.brightness, 0.35, 1.65)}`
	);
	const stageStyle = $derived(style ? `${customProperties}; ${style}` : customProperties);
</script>

<!-- CircleButtons.tsx:87-113. CircleIcon (lines 40-63) is the {#if} block. -->
<div
	{...split.attrs}
	class={['circle-buttons', `circle-buttons--${safeVariant}`, `circle-buttons--${safeMode}`, className]}
	data-mode={safeMode}
	data-variant={safeVariant}
	style={stageStyle}
>
	<div class="circle-buttons__atmosphere" aria-hidden="true"></div>
	<button
		class="circle-button"
		{type}
		aria-label={buttonLabel}
		{disabled}
		{onclick}
	>
		<span class="circle-button__aura" aria-hidden="true"></span>
		<span class="circle-button__rim" aria-hidden="true"></span>
		<span class="circle-button__face" aria-hidden="true"></span>
		<span class="circle-button__details" aria-hidden="true"
			><i></i><i></i><i></i><i></i><b></b><b></b><b></b><b></b></span
		>
		<span class="circle-button__icon">
			{#if safeVariant === 'play'}
				<svg viewBox="0 0 32 32" aria-hidden="true">
					<path
						d="M11.75 8.7c0-1.28 1.4-2.08 2.5-1.43l12 7.3a1.66 1.66 0 0 1 0 2.86l-12 7.3a1.66 1.66 0 0 1-2.5-1.43V8.7Z"
					/>
				</svg>
			{:else if safeVariant === 'plus'}
				<svg viewBox="0 0 32 32" aria-hidden="true">
					<path d="M16 7v18M7 16h18" />
				</svg>
			{:else}
				<svg viewBox="0 0 32 32" aria-hidden="true">
					<rect x="5.25" y="7.5" width="21.5" height="17" rx="3.25" />
					<path d="m7.25 10 7.35 5.72a2.26 2.26 0 0 0 2.8 0L24.75 10" />
				</svg>
			{/if}
		</span>
	</button>
</div>

<style>
.circle-buttons,
.circle-buttons *,
.circle-buttons *::before,
.circle-buttons *::after {
  box-sizing: border-box;
}

.circle-buttons {
  --circle-button-hue: 0deg;
  --circle-button-saturation: 1;
  --circle-button-brightness: 1;
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: #111318;
  color-scheme: dark;
  filter: hue-rotate(var(--circle-button-hue)) saturate(var(--circle-button-saturation)) brightness(var(--circle-button-brightness));
}

.circle-buttons--play {
  background: #0a0a0a;
}

.circle-buttons--light {
  background: #f4f7fb;
  color-scheme: light;
}

.circle-buttons__atmosphere {
  position: absolute;
  width: min(62cqw, 440px);
  height: min(50cqh, 240px);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.02);
  filter: blur(54px);
  pointer-events: none;
}

.circle-button {
  position: relative;
  display: grid;
  width: clamp(56px, 8cqw, 72px);
  aspect-ratio: 1;
  padding: 0;
  place-items: center;
  overflow: visible;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transform: translateZ(0);
  transition: transform 200ms ease-in-out, filter 200ms ease-in-out;
  -webkit-tap-highlight-color: transparent;
}

.circle-button:disabled {
  cursor: not-allowed;
  filter: grayscale(0.7);
  opacity: 0.48;
}

.circle-button:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.88);
  outline-offset: 7px;
}

.circle-buttons--light .circle-button:focus-visible {
  outline-color: rgba(17, 24, 39, 0.8);
}

.circle-button__aura,
.circle-button__rim,
.circle-button__face,
.circle-button__details,
.circle-button__icon {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}

.circle-button__face {
  z-index: 1;
}

.circle-button__rim {
  z-index: 2;
}

.circle-button__details {
  z-index: 4;
}

.circle-button__icon {
  z-index: 5;
  display: grid;
  place-items: center;
}

.circle-button__icon svg {
  width: 30%;
  height: 30%;
  overflow: visible;
}

/* Play is the Dark Glass rectangle reduced to a circular boundary. */
.circle-buttons--play .circle-button {
  overflow: hidden;
}

.circle-buttons--play .circle-button__face {
  background: rgba(23, 23, 23, 0.7);
  box-shadow: inset 2px 4px 16px rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(50px);
  backdrop-filter: blur(50px);
}

.circle-buttons--play .circle-button__rim {
  border: 1px solid rgba(255, 255, 255, 0.25);
  opacity: 0.25;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.circle-buttons--play .circle-button__aura {
  z-index: 3;
  top: 50%;
  left: 50%;
  width: 200px;
  height: 200px;
  background: conic-gradient(from 180deg, rgba(255, 255, 255, 0.012) 180deg, rgba(255, 255, 255, 0.05) 360deg);
  filter: blur(15px);
  transform: translate(-50%, -50%);
  animation: circle-button-section-orbit 3.6s linear infinite;
  transition: opacity 500ms;
}

.circle-buttons--play .circle-button__face::after {
  position: absolute;
  inset: -38%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  content: "";
  opacity: 0;
  filter: blur(5px);
  transform: scale(0.5);
  transition: opacity 500ms, transform 700ms;
  -webkit-mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
  mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
}

.circle-buttons--play .circle-button__icon svg {
  margin-left: 4%;
  fill: currentColor;
}

.circle-buttons--play .circle-button:not(:disabled):hover .circle-button__aura {
  opacity: 0;
}

.circle-buttons--play .circle-button:not(:disabled):hover .circle-button__face::after {
  opacity: 1;
  transform: scale(1);
}

.circle-buttons--play .circle-button:not(:disabled):active {
  transform: scale(0.98);
}

.circle-buttons--light.circle-buttons--play .circle-button {
  color: rgba(17, 24, 39, 0.7);
}

.circle-buttons--light.circle-buttons--play .circle-button__face {
  background: rgba(232, 234, 238, 0.78);
  box-shadow: inset 2px 4px 16px rgba(255, 255, 255, 0.72);
}

.circle-buttons--light.circle-buttons--play .circle-button__rim {
  border-color: rgba(17, 24, 39, 0.28);
}

/* Plus carries the Launch rectangle's exact amber gradient, rim, depth, and press. */
.circle-buttons--plus .circle-buttons__atmosphere {
  display: none;
}

.circle-buttons--plus .circle-button {
  color: #451a03;
}

.circle-buttons--plus .circle-button__aura {
  inset: -4px;
  border-radius: inherit;
  background: rgba(245, 158, 11, 0.4);
  opacity: 0.4;
  filter: blur(8px);
  transition: opacity 500ms;
}

.circle-buttons--plus .circle-button__face {
  background: linear-gradient(to bottom, #fde68a, #fcd34d, #f59e0b);
  box-shadow:
    0 0 0 1px rgba(251, 191, 36, 0.5),
    0 4px 0 #b45309,
    0 10px 15px -3px rgba(0, 0, 0, 0.5);
  transition: transform 150ms, box-shadow 150ms;
}

.circle-buttons--plus .circle-button__icon svg {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 1.5;
}

.circle-buttons--plus .circle-button:not(:disabled):hover .circle-button__aura {
  opacity: 0.75;
}

.circle-buttons--plus .circle-button:not(:disabled):active {
  transform: translateY(2px);
}

.circle-buttons--plus .circle-button:not(:disabled):active .circle-button__face {
  box-shadow:
    0 0 0 1px rgba(251, 191, 36, 0.5),
    0 2px 0 #b45309;
}

/* Mail keeps the Dot Border rectangle's transparent face and staged technical frame. */
.circle-buttons--mail .circle-buttons__atmosphere {
  display: none;
}

.circle-buttons--mail .circle-button {
  color: rgba(255, 255, 255, 0.27);
}

.circle-buttons--mail .circle-button__face {
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  transition: background-color 200ms ease-in-out;
}

.circle-buttons--mail .circle-button__details {
  inset: -10px;
  border-radius: 0;
}

.circle-buttons--mail .circle-button__details i {
  position: absolute;
  width: 8px;
  aspect-ratio: 1;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.67);
  opacity: 0;
  transition: opacity 300ms ease-in-out, transform 350ms ease-in-out;
}

.circle-buttons--mail .circle-button__details i:nth-of-type(1) {
  top: -4px;
  left: -4px;
  transform: translate(34px, 34px);
}

.circle-buttons--mail .circle-button__details i:nth-of-type(2) {
  top: -4px;
  right: -4px;
  transform: translate(-34px, 34px);
  transition-delay: 210ms;
}

.circle-buttons--mail .circle-button__details i:nth-of-type(3) {
  right: -4px;
  bottom: -4px;
  transform: translate(-34px, -34px);
  transition-delay: 420ms;
}

.circle-buttons--mail .circle-button__details i:nth-of-type(4) {
  bottom: -4px;
  left: -4px;
  transform: translate(34px, -34px);
  transition-delay: 630ms;
}

.circle-buttons--mail .circle-button__details b {
  position: absolute;
  display: block;
  opacity: 0;
}

.circle-buttons--mail .circle-button__details b:nth-of-type(1),
.circle-buttons--mail .circle-button__details b:nth-of-type(3) {
  right: 0;
  left: 0;
  height: 1px;
  background-image: repeating-linear-gradient(90deg, transparent 0 2px, rgba(255, 255, 255, 0.67) 2px 4px);
  transform: scaleX(0);
}

.circle-buttons--mail .circle-button__details b:nth-of-type(1) {
  top: 0;
  transform-origin: top left;
  transition: transform 350ms ease-in-out 280ms, opacity 20ms linear 280ms;
}

.circle-buttons--mail .circle-button__details b:nth-of-type(3) {
  bottom: 0;
  transform-origin: bottom right;
  transition: transform 350ms ease-in-out 700ms, opacity 20ms linear 700ms;
}

.circle-buttons--mail .circle-button__details b:nth-of-type(2),
.circle-buttons--mail .circle-button__details b:nth-of-type(4) {
  top: 0;
  bottom: 0;
  width: 1px;
  background-image: repeating-linear-gradient(0deg, transparent 0 2px, rgba(255, 255, 255, 0.67) 2px 4px);
  transform: scaleY(0);
}

.circle-buttons--mail .circle-button__details b:nth-of-type(2) {
  right: 0;
  transform-origin: top right;
  transition: transform 350ms ease-in-out 490ms, opacity 20ms linear 490ms;
}

.circle-buttons--mail .circle-button__details b:nth-of-type(4) {
  left: 0;
  transform-origin: bottom left;
  transition: transform 350ms ease-in-out 840ms, opacity 20ms linear 840ms;
}

.circle-buttons--mail .circle-button__icon svg {
  fill: rgba(255, 255, 255, 0.13);
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.45;
  transition: fill 200ms ease-in-out, stroke 200ms ease-in-out;
}

.circle-buttons--mail .circle-button:not(:disabled):hover {
  color: rgba(255, 255, 255, 0.67);
  transform: scale(1.05);
}

.circle-buttons--mail .circle-button:not(:disabled):hover .circle-button__face,
.circle-buttons--mail .circle-button:not(:disabled):active .circle-button__face {
  background: #25358b;
}

.circle-buttons--mail .circle-button:not(:disabled):hover .circle-button__details i,
.circle-buttons--mail .circle-button:not(:disabled):hover .circle-button__details b {
  opacity: 1;
  transform: none;
}

.circle-buttons--mail .circle-button:not(:disabled):active {
  transform: scale(0.98);
}

.circle-buttons--light.circle-buttons--mail .circle-button {
  color: rgba(17, 24, 39, 0.38);
}

.circle-buttons--light.circle-buttons--mail .circle-button__face {
  border-color: rgba(17, 24, 39, 0.2);
}

.circle-buttons--light.circle-buttons--mail .circle-button__details i {
  background: rgba(17, 24, 39, 0.58);
}

.circle-buttons--light.circle-buttons--mail .circle-button__details b:nth-of-type(1),
.circle-buttons--light.circle-buttons--mail .circle-button__details b:nth-of-type(3) {
  background-image: repeating-linear-gradient(90deg, transparent 0 2px, rgba(17, 24, 39, 0.58) 2px 4px);
}

.circle-buttons--light.circle-buttons--mail .circle-button__details b:nth-of-type(2),
.circle-buttons--light.circle-buttons--mail .circle-button__details b:nth-of-type(4) {
  background-image: repeating-linear-gradient(0deg, transparent 0 2px, rgba(17, 24, 39, 0.58) 2px 4px);
}

.circle-buttons--light.circle-buttons--mail .circle-button:not(:disabled):hover {
  color: rgba(255, 255, 255, 0.67);
}

@keyframes circle-button-section-orbit {
  0% { transform: translate(-50%, -50%) translateX(0) rotate(0); }
  25% { transform: translate(-50%, -50%) translateX(-30px) rotate(90deg); }
  50% { transform: translate(-50%, -50%) translateX(0) rotate(180deg); }
  75% { transform: translate(-50%, -50%) translateX(30px) rotate(270deg); }
  100% { transform: translate(-50%, -50%) translateX(0) rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .circle-buttons *,
  .circle-buttons *::before,
  .circle-buttons *::after {
    scroll-behavior: auto !important;
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
  }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/CircleButtons.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 5: Prove the CSS is verbatim and delete the CSS file**

```bash
diff <(git show 7b5cbb7:legacy/src/shaders/circle-buttons/circle-buttons.css) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/components/CircleButtons.svelte | sed '1d;$d') && echo css verbatim
git rm legacy/src/shaders/circle-buttons/circle-buttons.css
```

Expected output: `css verbatim`, then `rm 'legacy/src/shaders/circle-buttons/circle-buttons.css'`.

- [ ] **Step 6: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/circle-buttons.svelte.test.ts`

Expected: 20 tests pass. One test fails: `package root > exports CircleButtons`. It fails because `src/lib/index.ts` does not export `CircleButtons` yet. Step 8 adds the export.

- [ ] **Step 7: Add the parity pairs**

Append these three objects to the array in `tests/parity/pairs.json`. Put a comma after the object that was last before. JSON allows no comma after the last object, so the new last object has none.

The React catalog entry is `circle-buttons` in `legacy/src/data/shaders.tsx:8570-8735`, in the category `Buttons`. It lists the variants `play`, `plus` and `mail`. `shaderRoutePath` in `legacy/src/routes.js:46-52` makes `/buttons/circle-buttons`, `/buttons/circle-buttons/plus` and `/buttons/circle-buttons/mail`. `resolveAppRoute` resolves all three to the `circle-buttons` page. With no variant in the path, the page renders the first variant, `play`, whose props are `{}`.

The detail page passes `{ ...activeVariant?.props, ...previewSettings }` (`ShaderDocumentation.tsx:224`). The control defaults are `mode: "dark"`, `hue: 0`, `saturation: 1` and `brightness: 1`. Each one equals the component default, so each pair keeps only the `variant` prop of its catalog variant. The `play` pair has no props.

The selector is `.circle-buttons[data-mode]`, not `.circle-buttons`. The React preview element has the classes `preview shader-preview circle-buttons` (`ShaderDocumentation.tsx:595`), because it adds the catalog id. The tool reads `.shader-preview <selector>`, so the preview itself does not match there. But the mount counter of `run.mjs` matches the bare selector. The preview has `data-variant` but no `data-mode`, so `[data-mode]` matches only the component root.

```json
	{
		"name": "circle-buttons",
		"reference": "/buttons/circle-buttons",
		"port": "/dev/dom/circle-buttons",
		"selector": ".circle-buttons[data-mode]",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "circle-buttons-plus",
		"reference": "/buttons/circle-buttons/plus",
		"port": "/dev/dom/circle-buttons",
		"selector": ".circle-buttons[data-mode]",
		"props": {
			"variant": "plus"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "circle-buttons-mail",
		"reference": "/buttons/circle-buttons/mail",
		"port": "/dev/dom/circle-buttons",
		"selector": ".circle-buttons[data-mode]",
		"props": {
			"variant": "mail"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

The frame clock in `tests/parity/frame-clock.js` replaces `requestAnimationFrame`, `performance.now` and `Date.now`. It does not control CSS animations or CSS transitions. The `play` variant runs the infinite `circle-button-section-orbit` animation on its aura, on real time. So the two screenshots can show the aura at two different angles. The aura is a blurred conic gradient at 1.2% to 5% white, so the difference is small. No run measured whether it stays under the tolerance. `plus` and `mail` run no animation at rest. The tool does not hover, focus or press, so no pair shows those states.

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 8: Add the shared rows**

At the end of `src/lib/index.ts`, add:

```ts
export { default as CircleButtons } from './components/CircleButtons.svelte';
export type {
	CircleButtonMode,
	CircleButtonVariant,
	CircleButtonsOptions,
	CircleButtonsProps
} from './dom/circle-buttons/circleButtons.js';
```

In `src/lib/components/dom.svelte.test.ts`, add the import next to the other component imports:

```ts
import CircleButtons from './CircleButtons.svelte';
```

Then add this row at the end of `PUBLIC_DOM_COMPONENTS`:

```ts
	['CircleButtons', CircleButtons, '.circle-buttons'],
```

In `src/routes/dev/dom/effects.ts`, add `CircleButtons` to the import list from `'#lib'`. If the file has no import from `'#lib'` yet, add this line below the `Component` import:

```ts
import { CircleButtons } from '#lib';
```

Then add this entry at the end of `DOM_DEV_EFFECTS`:

```ts
	'circle-buttons': CircleButtons,
```

- [ ] **Step 9: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/components/circle-buttons.svelte.test.ts src/lib/components/dom.svelte.test.ts src/lib/index.test.ts`

Expected: all tests pass. `circle-buttons.svelte.test.ts` passes 21 tests. The shared DOM test passes its two `CircleButtons` rows.

Run: `npm run check`

Expected: 0 errors and 0 warnings. The count includes compiler warnings, so it proves that no `css_unused_selector` warning exists.

Run: `npm run build`

Expected: the build passes, `publint` prints `All good!`, and these files exist: `build/dev/dom/circle-buttons.html`, `dist/components/CircleButtons.svelte` and `dist/dom/circle-buttons/circleButtons.js`.

- [ ] **Step 10: Run the parity pairs**

If other tasks run in parallel, run this step after the merge, because the parity tool uses the fixed ports 5173 and 5174.

Run: `node tests/parity/run.mjs circle-buttons circle-buttons-plus circle-buttons-mail`

Expected: `circle-buttons-plus` and `circle-buttons-mail` match. If `circle-buttons` fails, look first at the aura in the diff image of `tests/parity/report/`. The cause can be the CSS animation that Step 7 names. Record the result and the cause in the task report, and do not change the tool.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the circle buttons as a DOM and CSS component

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 3: Lumen CTA

This task ports one export, `LumenCta`. The React folder is `legacy/src/shaders/lumen-cta/`. It holds `LumenCta.tsx` (80 lines), `lumen-cta.css` (123 lines) and `sources/lumen.html` (720 lines). `community.css` has no rule for this component. Task 6 (`RectangleButtons`) renders `LumenCta` for its `lumen-cta` and `lumen-cta-ghost` variants.

| Component | React source | Public | Port file | Catalog id | Root selector with no props |
| --- | --- | --- | --- | --- | --- |
| `LumenCta` | `lumen-cta/LumenCta.tsx:39` | yes | `src/lib/components/LumenCta.svelte` | `lumen-cta` (a `variantOf` entry of `rectangle-buttons`) | `.lumen-cta` |

Read these rulings before you start.

1. `LumenCta` is one component, not a collection. The variant picks only one button class. So this task has no `collection.ts` and no variant record, and plan decisions 5 and 7 do not apply.
2. The types, the defaults and `clamp` move from `LumenCta.tsx:1-37` into `src/lib/dom/lumen-cta/lumenCta.ts`. Lines 5-6 and 23-37 keep their React text. These are the only edits, and Step 2 shows each one:
   - Line 1 imports the types from `svelte/elements`, not from `react`.
   - The props type of lines 8-21 becomes `LumenCtaOptions` and `LumenCtaProps` (plan decisions 3 and 6).
   - `clamp` gets `export`, because the component file uses it.
3. The props follow plan decisions 3 and 6. `disabled`, `type` and `onclick` go to the `<button>`, as in React. `class` and `style` go to the root. Every other HTML attribute goes to the root too. React had no rest props, so it dropped an unknown prop. The spec rule "Each component spreads its HTML attributes onto its root element" makes this difference. React gave `className` the default `""`. With no `class`, both give the same classes.
4. React put the user `style` object after the three custom properties (lines 60-67). So a user value for `--lumen-cta-hue` won. The port builds one style string, with the custom properties first and the user `style` last. A `style:` directive wins over the `style` attribute in Svelte, so the port uses none. The `style` prop is a string, as on every Svelte element.
5. The CSS file moves verbatim into the `<style>` block, with no indentation, so that a `diff` step can prove it. Every element that a rule names is in the markup of this component. So no selector needs `:global()`. The compiler reports no `css_unused_selector` warning, so no rule is dead. The file has no keyframes. Its comment at line 29 names `lumen.html`, and the verbatim copy keeps it.
6. React read no motion setting in code. The only reduced-motion code is the `@media (prefers-reduced-motion: reduce)` rule at the end of the CSS. The port keeps that rule and adds no code.
7. JSX puts no text between `{label}` and the ring `<i>` (lines 75-76). The port writes `{options.label}{#if options.ring}...{/if}` on one line, so Svelte adds no space between them. Svelte adds an empty comment node as the anchor of the `{#if}` block. A comment node does not render, so the tests leave comment nodes out.
8. Fonts: the button rule names `"Mulish"` first. React never loaded Mulish. Only `sources/lumen.html` loads it from Google Fonts, and nothing imports that file. So both apps draw the label with the next font in the list that the system has. The port adds no font loader (plan decision 2).
9. `sources/lumen.html` is dead code. It is the authored page that the CSS measurements come from. The plan does not move it into `src/lib`, because everything in `src/lib` ships in the package. The plan does not delete it either. It stays in `legacy/`. The port deletes it with the rest of `legacy/` at the end. The `react-reference` tag keeps it after that. Step 5 proves that no file imports it.
10. Task 6 uses `LumenCta`. React `RectangleButtons` passed all its props to `LumenCta` (`RectangleButtons.tsx:658`), and `LumenCta` ignored the keys that it did not name. In the port, an unknown key becomes an attribute on the root `<div>`. So Task 6 must pass only the keys of `LumenCtaProps`.

**Files:**
- Create: `src/lib/dom/lumen-cta/lumenCta.ts`, `src/lib/components/LumenCta.svelte`
- Delete with `git rm`: `legacy/src/shaders/lumen-cta/lumen-cta.css`
- Keep in place: `legacy/src/shaders/lumen-cta/LumenCta.tsx` and `legacy/src/shaders/lumen-cta/sources/lumen.html` (ruling 9)
- Modify: `src/lib/index.ts`, `src/lib/components/dom.svelte.test.ts`, `src/routes/dev/dom/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/lumen-cta.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `DOM_DEV_EFFECTS` in `src/routes/dev/dom/effects.ts`, `PUBLIC_DOM_COMPONENTS` in `src/lib/components/dom.svelte.test.ts`, and the route `/dev/dom/[name]`.
  - From stage 2: `splitProps` from `src/lib/attachments/splitProps.ts`.
- Produces, for Task 6 and for users:
  - `src/lib/components/LumenCta.svelte`: public. Task 6 imports it with `import LumenCta from '../../components/LumenCta.svelte';` from `src/lib/dom/rectangle-buttons/`.
  - `src/lib/dom/lumen-cta/lumenCta.ts`: `LUMEN_CTA_DEFAULTS`, `clamp(value: number, minimum: number, maximum: number): number`, and these types:

    ```ts
    export type LumenCtaVariant = "primary" | "ghost";
    export type LumenCtaMode = "light" | "dark";
    export type LumenCtaOptions = {
      variant: LumenCtaVariant;
      mode: LumenCtaMode;
      label: string;
      ring: boolean;
      hue: number;
      saturation: number;
      brightness: number;
    };
    export type LumenCtaProps = Partial<LumenCtaOptions> & {
      disabled?: boolean;
      type?: "button" | "submit" | "reset";
      onclick?: MouseEventHandler<HTMLButtonElement>;
    } & Omit<HTMLAttributes<HTMLDivElement>, keyof LumenCtaOptions | "onclick">;
    ```

  - The prop names are the React names, with two changes: `className` is `class`, and `onClick` is `onclick`. `style` is a string, not an object. Every key that `LumenCtaProps` does not name goes to the root `<div>` as an attribute.
  - The root `<div>` has the classes `lumen-cta lumen-cta--<mode>`, then the user `class`, and `data-variant="<primary or ghost>"`. The `<button>` has the class `lumen-cta__button`, plus `lumen-cta__button--ghost` for the ghost variant.
  - `src/lib/index.ts`: `LumenCta`, and the types `LumenCtaMode`, `LumenCtaOptions`, `LumenCtaProps` and `LumenCtaVariant`.
  - Dev effect key `lumen-cta`.
  - Parity pair `lumen-cta`.

- [ ] **Step 1: Check the React sources**

The line numbers in this task are from commit `7b5cbb7`. Check that the folder has not changed since then:

```bash
git diff --quiet 7b5cbb7 -- legacy/src/shaders/lumen-cta && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

- [ ] **Step 2: Write the types and defaults module**

Create `src/lib/dom/lumen-cta/lumenCta.ts`. It keeps the React formatting: two spaces and double quotes.

```ts
// LumenCta.tsx:1-37. Plan 3d Task 3 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";

export type LumenCtaVariant = "primary" | "ghost";
export type LumenCtaMode = "light" | "dark";

/** The props that `splitProps` reads from `LUMEN_CTA_DEFAULTS`. */
export type LumenCtaOptions = {
  variant: LumenCtaVariant;
  mode: LumenCtaMode;
  label: string;
  ring: boolean;
  hue: number;
  saturation: number;
  brightness: number;
};

/** The React props, with `class` for `className`, `onclick` for `onClick`, and the root attributes. */
export type LumenCtaProps = Partial<LumenCtaOptions> & {
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onclick?: MouseEventHandler<HTMLButtonElement>;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof LumenCtaOptions | "onclick">;

export const LUMEN_CTA_DEFAULTS = {
  variant: "primary",
  mode: "dark",
  label: "Get your card",
  ring: true,
  hue: 0,
  saturation: 1,
  brightness: 1,
} as const satisfies Required<
  Pick<LumenCtaProps, "variant" | "mode" | "label" | "ring" | "hue" | "saturation" | "brightness">
>;

export function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
```

These are the edits to the React lines.

Line 1, before:

```ts
import type { CSSProperties, MouseEventHandler } from "react";
```

Lines 1-2, after:

```ts
// LumenCta.tsx:1-37. Plan 3d Task 3 lists each edit.
import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";
```

Lines 8-21, before:

```ts
export type LumenCtaProps = {
  variant?: LumenCtaVariant;
  mode?: LumenCtaMode;
  label?: string;
  ring?: boolean;
  hue?: number;
  saturation?: number;
  brightness?: number;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  style?: CSSProperties;
};
```

Lines 7-23, after: the two types `LumenCtaOptions` and `LumenCtaProps` in the module above. `className` and `style` now come from `HTMLAttributes<HTMLDivElement>` as `class` and a string `style`.

Line 35, before:

```ts
function clamp(value: number, minimum: number, maximum: number) {
```

After: the same line with `export` in front.

Prove that nothing else changed:

```bash
diff <(sed -n '5,6p' legacy/src/shaders/lumen-cta/LumenCta.tsx) <(sed -n '4,5p' src/lib/dom/lumen-cta/lumenCta.ts) && echo types verbatim
diff <(sed -n '23,37p' legacy/src/shaders/lumen-cta/LumenCta.tsx) <(sed -n '25,39p' src/lib/dom/lumen-cta/lumenCta.ts)
```

Expected output, and nothing else:

```text
types verbatim
13c13
< function clamp(value: number, minimum: number, maximum: number) {
---
> export function clamp(value: number, minimum: number, maximum: number) {
```

- [ ] **Step 3: Write the failing component tests**

Create `src/lib/components/lumen-cta.svelte.test.ts`. The component has no timer, no observer and no motion query, so the test installs no fakes. The class checks leave out the Svelte scope class `svelte-<hash>`.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import { LUMEN_CTA_DEFAULTS, clamp, type LumenCtaProps } from '../dom/lumen-cta/lumenCta.js';
import LumenCta from './LumenCta.svelte';

let component: ReturnType<typeof mount> | undefined;

function render(props: LumenCtaProps = {}) {
	component = mount(LumenCta, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
	const button = root.querySelector<HTMLButtonElement>(':scope > button')!;
	return { root, button };
}

/** The child nodes that render. Svelte adds a comment node as the anchor of an {#if} block. */
function renderedNodes(element: Element) {
	return [...element.childNodes].filter((node) => node.nodeType !== Node.COMMENT_NODE);
}

/** The classes of `element` without the Svelte scope class. */
function classes(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

afterEach(() => {
	if (component) unmount(component);
	component = undefined;
	document.body.innerHTML = '';
});

describe('lumenCta module', () => {
	test('keeps the React defaults', () => {
		expect(LUMEN_CTA_DEFAULTS).toEqual({
			variant: 'primary',
			mode: 'dark',
			label: 'Get your card',
			ring: true,
			hue: 0,
			saturation: 1,
			brightness: 1
		});
	});

	test('clamp keeps a value inside its range', () => {
		expect(clamp(-200, -180, 180)).toBe(-180);
		expect(clamp(0.1, 0.35, 1.65)).toBe(0.35);
		expect(clamp(40, -180, 180)).toBe(40);
	});
});

describe('LumenCta', () => {
	test('renders the React markup with no props', () => {
		const { root, button } = render();

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(root.dataset.variant).toBe('primary');
		expect(root.hasAttribute('data-mode')).toBe(false);
		expect(root.children).toHaveLength(1);

		expect(classes(button)).toEqual(['lumen-cta__button']);
		expect(button.type).toBe('button');
		expect(button.disabled).toBe(false);
		expect(button.textContent).toBe('Get your card');
		const nodes = renderedNodes(button);
		expect(nodes).toHaveLength(2);
		expect(nodes[0].nodeType).toBe(Node.TEXT_NODE);
		const ring = nodes[1] as Element;
		expect(ring.tagName).toBe('I');
		expect(classes(ring)).toEqual(['lumen-cta__ring']);
		expect(ring.getAttribute('aria-hidden')).toBe('true');
	});

	test('the default custom properties are 0deg, 1 and 1', () => {
		const { root } = render();

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('0deg');
		expect(root.style.getPropertyValue('--lumen-cta-saturation')).toBe('1');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('1');
	});

	test('sets the clamped custom properties on the root', () => {
		const { root } = render({ hue: -400, saturation: 3, brightness: 0 });

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('-180deg');
		expect(root.style.getPropertyValue('--lumen-cta-saturation')).toBe('2');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('0.35');
	});

	test('the user style comes last, so it wins over a custom property', () => {
		const { root } = render({ style: '--lumen-cta-hue: 30deg; width: 50%' });

		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('30deg');
		expect(root.style.width).toBe('50%');
		expect(root.style.getPropertyValue('--lumen-cta-brightness')).toBe('1');
	});

	test('the ghost variant adds the ghost class to the button', () => {
		const { root, button } = render({ variant: 'ghost' });

		expect(root.dataset.variant).toBe('ghost');
		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(classes(button)).toEqual(['lumen-cta__button', 'lumen-cta__button--ghost']);
	});

	test.each(['toString', 'constructor', 'bogus'])(
		'an unknown variant %s shows primary, as in React',
		(variant) => {
			const { root, button } = render({ variant: variant as LumenCtaProps['variant'] });

			expect(root.dataset.variant).toBe('primary');
			expect(classes(button)).toEqual(['lumen-cta__button']);
		}
	);

	test('light mode sets the light class', () => {
		const { root } = render({ mode: 'light' });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--light']);
	});

	test('an unknown mode shows dark, as in React', () => {
		const { root } = render({ mode: 'toString' as LumenCtaProps['mode'] });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
	});

	test('label sets the button text, and ring false removes the ring', () => {
		const { button } = render({ label: 'Open account', ring: false });

		expect(button.textContent).toBe('Open account');
		expect(renderedNodes(button)).toHaveLength(1);
		expect(button.querySelector('i')).toBeNull();
	});

	test('the props update the markup after mount', () => {
		const props = $state<LumenCtaProps>({});
		component = mount(LumenCta, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector<HTMLDivElement>(':scope > div')!;
		const button = root.querySelector('button')!;

		props.variant = 'ghost';
		props.label = 'Join';
		props.ring = false;
		flushSync();

		expect(root.dataset.variant).toBe('ghost');
		expect(classes(button)).toEqual(['lumen-cta__button', 'lumen-cta__button--ghost']);
		expect(button.textContent).toBe('Join');
		expect(button.querySelector('i')).toBeNull();
	});

	test('disabled and type go to the button', () => {
		const { root, button } = render({ disabled: true, type: 'submit' });

		expect(button.disabled).toBe(true);
		expect(button.type).toBe('submit');
		expect(root.hasAttribute('disabled')).toBe(false);
		expect(root.hasAttribute('type')).toBe(false);
	});

	test('onclick goes to the button, not to the root', () => {
		const targets: EventTarget[] = [];
		const onclick = vi.fn((event: MouseEvent) => {
			targets.push(event.currentTarget!);
		});
		const { root, button } = render({ onclick });

		root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		expect(onclick).not.toHaveBeenCalled();

		button.click();
		expect(onclick).toHaveBeenCalledTimes(1);
		expect(targets).toEqual([button]);
	});

	test('a disabled button does not call onclick', () => {
		const onclick = vi.fn();
		const { button } = render({ onclick, disabled: true });

		button.click();
		expect(onclick).not.toHaveBeenCalled();
	});

	test('class goes after the React classes, and other attributes go to the root', () => {
		const { root } = render({ class: 'pricing-cta', id: 'cta-1', title: 'Card' });

		expect(classes(root)).toEqual(['lumen-cta', 'lumen-cta--dark', 'pricing-cta']);
		expect(root.id).toBe('cta-1');
		expect(root.title).toBe('Card');
		expect(root.hasAttribute('label')).toBe(false);
		expect(root.hasAttribute('ring')).toBe(false);
	});
});

describe('package root', () => {
	test('exports LumenCta', () => {
		expect(lib.LumenCta).toBe(LumenCta);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/lumen-cta.svelte.test.ts`

Expected: the file fails with `Failed to resolve import "./LumenCta.svelte"`, and no test runs.

- [ ] **Step 4: Write `LumenCta.svelte`**

Create `src/lib/components/LumenCta.svelte`. The markup comes from `LumenCta.tsx:56-78`. The `<style>` block is `lumen-cta.css` (lines 1-123), verbatim and not indented. React typed the defaults `as const`, so each default has a literal type such as `"primary"`. The local `DEFAULTS` constant widens them to `LumenCtaOptions`, as `LaserVariants.svelte` does.

```svelte
<script lang="ts">
	import { splitProps } from '../attachments/splitProps.js';
	import {
		LUMEN_CTA_DEFAULTS,
		clamp,
		type LumenCtaOptions,
		type LumenCtaProps
	} from '../dom/lumen-cta/lumenCta.js';

	// LumenCta.tsx:39-52. The button props go to the <button>, as in React.
	let {
		disabled = false,
		type = 'button',
		onclick,
		class: className,
		style,
		...rest
	}: LumenCtaProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: LumenCtaOptions = LUMEN_CTA_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });
	// LumenCta.tsx:53-54
	const safeVariant = $derived<LumenCtaOptions['variant']>(
		options.variant === 'ghost' ? 'ghost' : 'primary'
	);
	const safeMode = $derived<LumenCtaOptions['mode']>(options.mode === 'light' ? 'light' : 'dark');
	// LumenCta.tsx:60-67. The user style comes after the custom properties, so it wins,
	// as in React.
	const customProperties = $derived(
		`--lumen-cta-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--lumen-cta-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--lumen-cta-brightness: ${clamp(options.brightness, 0.35, 1.65)}`
	);
	const rootStyle = $derived(style ? `${customProperties}; ${style}` : customProperties);
</script>

<!-- LumenCta.tsx:56-78. JSX puts no text between the label and the ring, so neither does this. -->
<div
	{...split.attrs}
	class={['lumen-cta', `lumen-cta--${safeMode}`, className]}
	data-variant={safeVariant}
	style={rootStyle}
>
	<button
		class={['lumen-cta__button', safeVariant === 'ghost' && 'lumen-cta__button--ghost']}
		{type}
		{disabled}
		{onclick}
		>{options.label}{#if options.ring}<i class="lumen-cta__ring" aria-hidden="true"></i>{/if}</button
	>
</div>

<style>
.lumen-cta,
.lumen-cta *,
.lumen-cta *::before,
.lumen-cta *::after {
  box-sizing: border-box;
}

.lumen-cta {
  --lumen-cta-hue: 0deg;
  --lumen-cta-saturation: 1;
  --lumen-cta-brightness: 1;
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  background: #0b0821;
}

.lumen-cta--light {
  background: #f3f0fb;
}

.lumen-cta__button {
  /* Measurements are the authored ones from lumen.html: .btn / .btn-primary. */
  height: 45px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 30px;
  border-radius: 999px;
  border: 0;
  outline: 1px solid rgba(255, 255, 255, 0.1);
  text-decoration: none;
  font-family: "Mulish", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 15.7px;
  font-weight: 600;
  line-height: 1;
  color: #fff;
  white-space: nowrap;
  position: relative;
  cursor: pointer;
  appearance: none;
  background: linear-gradient(
    90deg,
    #050014 0%,
    #0d0029 20%,
    #1e0066 40%,
    #2f00ab 60%,
    #5227c0 75%,
    #9470d9 100%
  );
  box-shadow:
    0 4px 22px rgba(70, 20, 190, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  filter: hue-rotate(var(--lumen-cta-hue)) saturate(var(--lumen-cta-saturation))
    brightness(var(--lumen-cta-brightness));
  transition: filter 0.25s ease;
}

.lumen-cta__button:hover:not(:disabled) {
  filter: hue-rotate(var(--lumen-cta-hue)) saturate(var(--lumen-cta-saturation))
    brightness(calc(var(--lumen-cta-brightness) * 1.12));
}

.lumen-cta__button:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.85);
  outline-offset: 3px;
}

.lumen-cta__button:disabled {
  cursor: default;
  opacity: 0.55;
}

/* The authored sibling: same pill, glass instead of gradient (.btn-ghost / .navcta). */
.lumen-cta__button--ghost {
  padding: 0 33px;
  background: rgba(255, 255, 255, 0.018);
  outline-color: rgba(255, 255, 255, 0.2);
  box-shadow: none;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: background 0.25s ease, outline-color 0.25s ease;
}

.lumen-cta__button--ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.09);
  filter: hue-rotate(var(--lumen-cta-hue)) saturate(var(--lumen-cta-saturation))
    brightness(var(--lumen-cta-brightness));
}

.lumen-cta--light .lumen-cta__button--ghost {
  color: #1a1033;
  background: rgba(12, 6, 34, 0.03);
  outline-color: rgba(12, 6, 34, 0.16);
}

.lumen-cta--light .lumen-cta__button--ghost:hover:not(:disabled) {
  background: rgba(12, 6, 34, 0.07);
}

.lumen-cta__ring {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.3px solid rgba(255, 255, 255, 0.9);
  flex: 0 0 auto;
}

.lumen-cta--light .lumen-cta__button--ghost .lumen-cta__ring {
  border-color: rgba(26, 16, 51, 0.75);
}

@media (prefers-reduced-motion: reduce) {
  .lumen-cta__button {
    transition: none;
  }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/LumenCta.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 5: Prove the CSS is verbatim, delete the CSS file, and check `lumen.html`**

```bash
diff <(git show 7b5cbb7:legacy/src/shaders/lumen-cta/lumen-cta.css) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/components/LumenCta.svelte | sed '1d;$d') && echo css verbatim
git rm legacy/src/shaders/lumen-cta/lumen-cta.css
```

Expected output: `css verbatim`, then `rm 'legacy/src/shaders/lumen-cta/lumen-cta.css'`.

Prove that no source file imports `lumen.html`:

```bash
grep -rlE "(from|import\() *['\"][^'\"]*lumen\.html" legacy/src src; echo "exit $?"
```

Expected output: `exit 1`. The file stays at `legacy/src/shaders/lumen-cta/sources/lumen.html` (ruling 9).

- [ ] **Step 6: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/lumen-cta.svelte.test.ts`

Expected: 18 tests pass. One test fails: `package root > exports LumenCta`. It fails because `src/lib/index.ts` does not export `LumenCta` yet. Step 8 adds the export.

- [ ] **Step 7: Add the parity pair**

Append this object to the array in `tests/parity/pairs.json`. Put a comma after the object that was last before. JSON allows no comma after the last object, so the new last object has none.

The React catalog entry `lumen-cta` (`legacy/src/data/shaders.tsx:8932-9052`) has `"variantOf": "rectangle-buttons"`. So it has no detail page of its own. `resolveShaderSelection` in `legacy/src/routes.js:108-127` sends `/buttons/lumen-cta` to the `rectangle-buttons` page with the variant `lumen-cta`, and marks the path as legacy. The canonical path is `/buttons/rectangle-buttons/lumen-cta`. The pair uses the canonical path, so the reference app does not replace the URL first.

That page renders `RectangleButtons` with `{ variant: "lumen-cta", mode: "dark", hue: 0, saturation: 1, brightness: 1 }` (`ShaderDocumentation.tsx:224`). The controls come from the variant alone, because the variant has its own list (`ShaderDocumentation.tsx:199` and `shaders.tsx:7972-8016`). `RectangleButtons.tsx:655-660` passes these props to `LumenCta` with `variant: "primary"`. Each value equals a `LumenCta` default, so the pair has no props. The preview element has the class `rectangle-buttons`, not `lumen-cta`, so the selector `.lumen-cta` matches only the component root.

```json
	{
		"name": "lumen-cta",
		"reference": "/buttons/rectangle-buttons/lumen-cta",
		"port": "/dev/dom/lumen-cta",
		"selector": ".lumen-cta",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

The frame clock does not control CSS transitions. This component has transitions only on hover, and the tool does not hover, focus or press. So no pair shows those states.

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 8: Add the shared rows**

At the end of `src/lib/index.ts`, add:

```ts
export { default as LumenCta } from './components/LumenCta.svelte';
export type { LumenCtaMode, LumenCtaOptions, LumenCtaProps, LumenCtaVariant } from './dom/lumen-cta/lumenCta.js';
```

In `src/lib/components/dom.svelte.test.ts`, add the import next to the other component imports:

```ts
import LumenCta from './LumenCta.svelte';
```

Then add this row at the end of `PUBLIC_DOM_COMPONENTS`:

```ts
	['LumenCta', LumenCta, '.lumen-cta'],
```

In `src/routes/dev/dom/effects.ts`, add `LumenCta` to the import list from `'#lib'`. If the file has no import from `'#lib'` yet, add this line below the `Component` import:

```ts
import { LumenCta } from '#lib';
```

Then add this entry at the end of `DOM_DEV_EFFECTS`:

```ts
	'lumen-cta': LumenCta,
```

- [ ] **Step 9: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/components/lumen-cta.svelte.test.ts src/lib/components/dom.svelte.test.ts src/lib/index.test.ts`

Expected: all tests pass. `lumen-cta.svelte.test.ts` passes 19 tests. The shared DOM test passes its two `LumenCta` rows.

Run: `npm run check`

Expected: 0 errors and 0 warnings. The count includes compiler warnings, so it proves that no `css_unused_selector` warning exists.

Run: `npm run build`

Expected: the build passes, `publint` prints `All good!`, and these files exist: `build/dev/dom/lumen-cta.html`, `dist/components/LumenCta.svelte` and `dist/dom/lumen-cta/lumenCta.js`. Run: `grep -rl "lumen.html" dist`

Expected output: `dist/components/LumenCta.svelte`. The match is the verbatim CSS comment. No other packaged file names `lumen.html`.

- [ ] **Step 10: Run the parity pair**

If other tasks run in parallel, run this step after the merge, because the parity tool uses the fixed ports 5173 and 5174.

Run: `node tests/parity/run.mjs lumen-cta`

Expected: the pair matches. If it fails on the label text alone, compare the font smoothing of the two pages before you change code. Decision 8 gives the test route the React base CSS.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the Lumen CTA as a DOM and CSS component

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 4: Section elements: EditorialIntroSection, NewsletterFooterSection, and the internal DarkGlassButton

The React file `legacy/src/shaders/section-elements/SectionElements.tsx` (105 lines) has three exported components and three private helpers. The exports are `DarkGlassButton` (:38-44), `EditorialIntroSection` (:46-63) and `NewsletterFooterSection` (:74-105). The helpers are `GlassPill` (:18-25), `SectionButton` (:27-34) and `EnvelopeIcon` (:65-72). The package index exports only `EditorialIntroSection` and `NewsletterFooterSection`. `DarkGlassButton` is internal, and Task 6 uses it for the `dark-pill` variant of `RectangleButtons`.

All three components share one global stylesheet, `section-elements.css` (592 lines). `community.css` has no rule for them. The editorial intro loads three SVG files with `new URL(..., import.meta.url)` (:5-7). The footer keeps one piece of state, `subscribed`, which a form submit sets (:75-80).

These are the decisions of this task. The owner approves them before execution.

1. **Assets (plan decision 4).** The SVG files move with `git mv` to `src/lib/dom/section-elements/assets/`. The component imports each one with the Vite `?url` suffix. React used `new URL('./x.svg', import.meta.url).href`. A scratch build showed that the server render of that expression writes a `file:///.../.svelte-kit/output/server/...` URL into the prerendered HTML. When the page hydrates, Svelte keeps the server value of `src` (`node_modules/svelte/src/internal/client/dom/elements/attributes.js:169-181`). So the image stays broken. With `?url`, the server build and the browser build both write `/_app/immutable/assets/testimonials-<name>.<hash>.svg`. `svelte-package` copies the SVG files into `dist/dom/section-elements/assets/` and keeps the import. A plain Vite app that imports the packaged component emits the files (Step 19). This is the same limit as the `?raw` imports that plans 3a and 3b ship: the consuming app must use Vite. If the cost is wrong, only the three import lines change.
2. **Helpers inline.** The markup of `GlassPill`, `SectionButton` and `EnvelopeIcon` goes inline into the component that renders it. Every element, class, attribute and text stays the same and in the same order. Separate child components need `:global()` on rules such as `.section-element--glass-button .section-button` and `.newsletter-footer__button`. Svelte adds one class of specificity to a scoped rule and none to a `:global()` rule. Then the child's `.section-button` padding and position win over the parent's `.newsletter-footer__button`, and the footer form breaks. Inline markup keeps the same specificity bump on every rule, so the React cascade order stays the same.
3. **CSS split.** Each component's `<style>` block holds the lines of `section-elements.css` that match its markup, verbatim and in file order, without indentation. Shared rules (the `.section-element` base, the `.section-button` rules, the `section-button-circle` keyframes and the reduced-motion block) appear in more than one component. Step 11 proves each block with a `diff` against the named line ranges. These are the only edits:
   - `DarkGlassButton` has no `<input>`, so lines 23-24 `.section-element button,` and `.section-element input {` become `.section-element button {`. The compiler reports `css_unused_selector` for `.section-element input` otherwise.
   - `EditorialIntroSection` has no `<button>` and no `<input>`, so it leaves out lines 23-26.
   - The `@container (max-height: 360px)` block (567-583) is split. The editorial intro keeps 567-574 and the closing brace at 583. The footer keeps 567 and 576-583.
   - Lines 262-273, `.editorial-intro h2`, are dead CSS. No element in the React markup has the class `editorial-intro`, so React never applied this rule. The port leaves it out. The compiler does not flag it, because the root class list is dynamic.

**Files:**
- Move (`git mv`): `legacy/src/shaders/section-elements/assets/testimonials-dots.svg`, `testimonials-illustration.svg` and `testimonials-keyboard.svg` to `src/lib/dom/section-elements/assets/`
- Create: `src/lib/dom/section-elements/types.ts`
- Create: `src/lib/dom/section-elements/DarkGlassButton.svelte`
- Create: `src/lib/components/EditorialIntroSection.svelte`
- Create: `src/lib/components/NewsletterFooterSection.svelte`
- Delete (`git rm`): `legacy/src/shaders/section-elements/section-elements.css`
- Modify: `src/lib/index.ts`, `src/routes/dev/dom/effects.ts`, `src/lib/components/dom.svelte.test.ts`
- Test: `src/lib/components/section-elements.svelte.test.ts`, `src/lib/components/section-elements.ssr.test.ts`
- No change: `tests/parity/pairs.json`. Step 14 gives the reason.
- `legacy/src/shaders/section-elements/SectionElements.tsx` stays in `legacy/`, as the plan 3c rule says. Its CSS import then points at a deleted file. Nothing builds `legacy/`.

**Interfaces:**
- Consumes (Task 1): `DOM_DEV_EFFECTS` from `src/routes/dev/dom/effects.ts`, and `PUBLIC_DOM_COMPONENTS` from `src/lib/components/dom.svelte.test.ts`, with the names and signatures that Task 1 gives.
- Produces:
  - The public components `EditorialIntroSection` and `NewsletterFooterSection`, and their public prop types `EditorialIntroSectionProps` and `NewsletterFooterSectionProps`.
  - The internal component `src/lib/dom/section-elements/DarkGlassButton.svelte` (default export), for Task 6.
  - The module `src/lib/dom/section-elements/types.ts` with the types below.
  - `DOM_DEV_EFFECTS` keys `editorial-intro`, `newsletter-footer` and `dark-glass-button`.

These are the exact types that Task 6 imports from `src/lib/dom/section-elements/types.ts`:

```ts
export type SectionCompositionProps = Pick<HTMLAttributes<HTMLElement>, 'class' | 'style'>;
export type DarkGlassButtonMode = 'light' | 'dark';
export type DarkGlassButtonProps = HTMLAttributes<HTMLDivElement> & {
	mode?: DarkGlassButtonMode;
};
```

`DarkGlassButton` takes these props:

| Prop | Type | Default | React (`SectionElements.tsx:38`) |
| --- | --- | --- | --- |
| `class` | `ClassValue` from `HTMLAttributes` | none | `className` |
| `style` | `string` | none | `style` (a `CSSProperties` object in React) |
| `mode` | `'light' \| 'dark'` | `'dark'` | `mode`, written to `data-mode` |
| every other attribute | `HTMLAttributes<HTMLDivElement>` | none | React had none. The port spreads them on the root `<div>`, as the spec requires. |

React `DarkGlassButton` has no `onClick` and no `children`. The button always reads "Sign up" and has `type="button"`. So the port has no `onclick` prop and no `children` prop. A click handler that a user passes as `onclick` goes to the root `<div>`, and the click bubbles to it from the button. React `RectangleButtons.tsx:652` renders `<DarkGlassRectangle className={props.className} style={props.style} mode={props.mode === "light" ? "light" : "dark"} />`. In the port, Task 6 writes `<DarkGlassButton class={...} style={...} mode={mode === 'light' ? 'light' : 'dark'} />`.

Name trap: `RectangleButtons.tsx:683-687` defines the deprecated aliases `DarkGlassButton = RectangleButtons`, `DarkGlassButtonProps = RectangleButtonsProps` and `DarkGlassButtonVariant`. The legacy package index exports none of them. In the port, `DarkGlassButton` and `DarkGlassButtonProps` mean only the section element of this task.

- [ ] **Step 1: Move the three SVG assets**

```bash
mkdir -p src/lib/dom/section-elements
git mv legacy/src/shaders/section-elements/assets src/lib/dom/section-elements/assets
git diff --cached -M --name-status
```

Expected output:

```
R100	legacy/src/shaders/section-elements/assets/testimonials-dots.svg	src/lib/dom/section-elements/assets/testimonials-dots.svg
R100	legacy/src/shaders/section-elements/assets/testimonials-illustration.svg	src/lib/dom/section-elements/assets/testimonials-illustration.svg
R100	legacy/src/shaders/section-elements/assets/testimonials-keyboard.svg	src/lib/dom/section-elements/assets/testimonials-keyboard.svg
```

- [ ] **Step 2: Write the prop types**

React has no defaults object for these components, so there is no `splitProps` and no options type. Create `src/lib/dom/section-elements/types.ts`:

```ts
// SectionElements.tsx:9-12 and :38. React took only className and style. The port takes every
// attribute of the root element, as the spec's public API rules say, so `class` and `style` are
// part of the attribute types.
import type { HTMLAttributes } from 'svelte/elements';

/** The React `SectionCompositionProps`, with `className` as `class`. */
export type SectionCompositionProps = Pick<HTMLAttributes<HTMLElement>, 'class' | 'style'>;

/** The two grounds of the dark glass button. Any other value goes to `data-mode` unchanged. */
export type DarkGlassButtonMode = 'light' | 'dark';

/** The root is a `<div>`. React had no click prop, so the port has none. */
export type DarkGlassButtonProps = HTMLAttributes<HTMLDivElement> & {
	mode?: DarkGlassButtonMode;
};

/** The root is a `<section>`. */
export type EditorialIntroSectionProps = HTMLAttributes<HTMLElement>;

/** The root is a `<footer>`. */
export type NewsletterFooterSectionProps = HTMLAttributes<HTMLElement>;
```

- [ ] **Step 3: Write the failing tests**

Create `src/lib/components/section-elements.svelte.test.ts`. The tests import the asset URLs with the same `?url` imports, so they check the real mapping and not a file name. Vite inlines a file under 4 KB as a `data:` URL, and the keyboard file is 3.4 KB. So the test checks a file name only for the two larger files. The submit tests use the browser's own form check: `requestSubmit` sends no submit event while the required email field is empty or not an email address. jsdom implements this check.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import dotsUrl from '../dom/section-elements/assets/testimonials-dots.svg?url';
import illustrationUrl from '../dom/section-elements/assets/testimonials-illustration.svg?url';
import keyboardUrl from '../dom/section-elements/assets/testimonials-keyboard.svg?url';
import DarkGlassButton from '../dom/section-elements/DarkGlassButton.svelte';
import EditorialIntroSection from './EditorialIntroSection.svelte';
import NewsletterFooterSection from './NewsletterFooterSection.svelte';

/** The classes of an element, without the class that scoped styles add. */
function ownClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/** The text of an element, with the whitespace between Svelte nodes made single spaces. */
function text(element: Element | null) {
	return element?.textContent?.replace(/\s+/g, ' ').trim();
}

afterEach(() => {
	document.body.innerHTML = '';
});

describe('DarkGlassButton', () => {
	test('renders the React markup in dark mode with no props', () => {
		const component = mount(DarkGlassButton, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--glass-button']);
		expect(root.getAttribute('data-mode')).toBe('dark');
		expect(root.hasAttribute('style')).toBe(false);

		const button = root.querySelector(':scope > button')!;
		expect(ownClasses(button)).toEqual(['section-button']);
		expect(button.getAttribute('type')).toBe('button');
		const parts = [...button.children];
		expect(parts.map((part) => [part.tagName, ownClasses(part)[0], part.getAttribute('aria-hidden')])).toEqual([
			['SPAN', 'section-button__title', null],
			['SPAN', 'section-button__circle', 'true']
		]);
		expect(parts[0].textContent).toBe('Sign up');
		expect(parts[1].childNodes).toHaveLength(0);

		unmount(component);
	});

	test('writes the mode to data-mode, the light ground and any other value', () => {
		const light = mount(DarkGlassButton, { target: document.body, props: { mode: 'light' } });
		flushSync();
		expect(document.body.querySelector('.section-element')!.getAttribute('data-mode')).toBe('light');
		unmount(light);

		const other = mount(DarkGlassButton, { target: document.body, props: { mode: 'sepia' as never } });
		flushSync();
		expect(document.body.querySelector('.section-element')!.getAttribute('data-mode')).toBe('sepia');
		unmount(other);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const component = mount(DarkGlassButton, {
			target: document.body,
			props: { class: 'extra', style: 'width: 200px;', id: 'cta', 'aria-label': 'Call to action' }
		});
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--glass-button', 'extra']);
		expect(root.getAttribute('style')).toBe('width: 200px;');
		expect(root.id).toBe('cta');
		expect(root.getAttribute('aria-label')).toBe('Call to action');
		expect(root.querySelector('button')!.hasAttribute('id')).toBe(false);

		unmount(component);
	});
});

describe('EditorialIntroSection', () => {
	test('renders the React markup with no props', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > section')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--testimonial-intro']);
		expect(root.getAttribute('aria-labelledby')).toBe('section-testimonial-title');
		expect([...root.children].map((child) => ownClasses(child)[0])).toEqual([
			'editorial-intro__graphic',
			'editorial-intro__copy'
		]);

		const graphic = root.querySelector('.editorial-intro__graphic')!;
		expect(graphic.getAttribute('aria-hidden')).toBe('true');
		const heading = root.querySelector('h2')!;
		expect(heading.id).toBe('section-testimonial-title');
		expect(heading.textContent).toBe('Ideas, in motion.');
		expect(root.querySelector('.editorial-intro__copy > p')!.textContent).toBe(
			'A focused interface keeps every action clear and every handoff moving.'
		);

		unmount(component);
	});

	test('loads the three SVG layers from the package assets, with the React sizes', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const graphic = document.body.querySelector('.editorial-intro__graphic')!;
		const images = [...graphic.querySelectorAll('img')].map((image) => ({
			class: ownClasses(image)[0] ?? null,
			parent: ownClasses(image.parentElement!)[0],
			src: image.getAttribute('src'),
			alt: image.getAttribute('alt'),
			width: image.getAttribute('width'),
			height: image.getAttribute('height')
		}));
		expect(images).toEqual([
			{ class: 'editorial-intro__dots', parent: 'editorial-intro__graphic', src: dotsUrl, alt: '', width: '368', height: '368' },
			{ class: null, parent: 'editorial-intro__device', src: illustrationUrl, alt: '', width: '368', height: '368' },
			{ class: 'editorial-intro__keyboard', parent: 'editorial-intro__device', src: keyboardUrl, alt: '', width: '148', height: '17' }
		]);
		// Vite inlines a file under 4 KB as a data URL, so only the two larger files keep a name.
		expect(dotsUrl).toMatch(/testimonials-dots/);
		expect(illustrationUrl).toMatch(/testimonials-illustration/);

		unmount(component);
	});

	test('renders the glass pill label before the heading', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const copy = document.body.querySelector('.editorial-intro__copy')!;
		expect([...copy.children].map((child) => child.tagName)).toEqual(['SPAN', 'H2', 'P']);
		const label = copy.children[0];
		expect(ownClasses(label)).toEqual(['section-label']);
		expect([...label.children].map((part) => [ownClasses(part)[0], part.getAttribute('aria-hidden')])).toEqual([
			['section-label__title', null],
			['section-label__circle', 'true']
		]);
		expect(label.children[0].textContent).toBe('Made for momentum');

		unmount(component);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const component = mount(EditorialIntroSection, {
			target: document.body,
			props: { class: 'extra', style: 'height: 400px;', id: 'intro' }
		});
		flushSync();

		const root = document.body.querySelector(':scope > section')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--testimonial-intro', 'extra']);
		expect(root.getAttribute('style')).toBe('height: 400px;');
		expect(root.id).toBe('intro');

		unmount(component);
	});
});

describe('NewsletterFooterSection', () => {
	function mountFooter(props: Record<string, unknown> = {}) {
		const component = mount(NewsletterFooterSection, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector(':scope > footer')!;
		return {
			component,
			root,
			form: root.querySelector('form')!,
			input: root.querySelector('input')!,
			button: root.querySelector('button')!
		};
	}

	test('renders the React markup with no props', () => {
		const { component, root, form, input, button } = mountFooter();

		expect(ownClasses(root)).toEqual(['section-element', 'section-element--newsletter-footer']);
		expect([...root.children].map((child) => ownClasses(child)[0])).toEqual([
			'newsletter-footer__row',
			'newsletter-footer__wordmark',
			'newsletter-footer__legal'
		]);

		const mark = root.querySelector('.newsletter-footer__mark')!;
		expect(mark.getAttribute('aria-label')).toBe('Section marker');
		expect([...mark.children].map((child) => [child.tagName, child.textContent])).toEqual([['SPAN', '01']]);
		const intro = root.querySelector('.newsletter-footer__brand > p')!;
		expect(intro.querySelectorAll('br')).toHaveLength(1);
		expect(text(intro)).toBe('A monthly edit of thoughtful interfaces,practical patterns, and new experiments.');

		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);
		expect(form.getAttribute('aria-label')).toBe('Join the monthly design notes');
		expect([...form.children].map((child) => child.tagName.toLowerCase())).toEqual(['svg', 'input', 'button', 'span']);
		const icon = form.querySelector('svg')!;
		expect([icon.getAttribute('viewBox'), icon.getAttribute('aria-hidden')]).toEqual(['0 0 24 24', 'true']);
		expect([...icon.querySelectorAll('path')].map((path) => path.getAttribute('fill'))).toEqual([null, 'none']);

		expect(input.getAttribute('aria-label')).toBe('Email address');
		expect(input.type).toBe('email');
		expect(input.placeholder).toBe('Email for monthly notes');
		expect(input.required).toBe(true);

		expect(ownClasses(button)).toEqual(['section-button', 'newsletter-footer__button']);
		expect(button.getAttribute('type')).toBe('submit');
		expect(button.querySelector('.section-button__title')!.textContent).toBe('Join the list');
		expect(button.querySelector('.section-button__circle')!.getAttribute('aria-hidden')).toBe('true');
		expect(form.querySelector('.newsletter-footer__ring')!.getAttribute('aria-hidden')).toBe('true');

		const wordmark = root.querySelector('.newsletter-footer__wordmark')!;
		expect(wordmark.getAttribute('aria-label')).toBe('Stay curious');
		expect(wordmark.textContent).toBe('STAY CURIOUS');

		const legal = root.querySelector('.newsletter-footer__legal')!;
		expect(legal.querySelector('span')!.textContent).toBe('© 2026. Built for thoughtful work.');
		expect([...legal.querySelectorAll('a')].map((link) => [link.getAttribute('href'), link.textContent])).toEqual([
			['#privacy', 'Privacy'],
			['#terms', 'Terms'],
			['#contact', 'Contact']
		]);

		unmount(component);
	});

	test('a submit event is cancelled and shows the success state', () => {
		const { component, form, button } = mountFooter();

		const event = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: button });
		form.dispatchEvent(event);
		flushSync();

		expect(event.defaultPrevented).toBe(true);
		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('the browser checks the email first: an empty or bad address does not submit', () => {
		const { component, form, input, button } = mountFooter();

		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);

		input.value = 'not an email';
		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe('Join the list');

		input.value = 'reader@example.com';
		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('the success state stays after a second submit, as in React', () => {
		const { component, form, input, button } = mountFooter();

		input.value = 'reader@example.com';
		form.requestSubmit(button);
		form.requestSubmit(button);
		flushSync();

		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('each footer keeps its own state', () => {
		const first = mountFooter();
		const second = mount(NewsletterFooterSection, { target: document.body, props: {} });
		flushSync();
		const forms = document.body.querySelectorAll('form');

		first.input.value = 'reader@example.com';
		first.form.requestSubmit(first.button);
		flushSync();

		expect(forms[0].classList.contains('is-success')).toBe(true);
		expect(forms[1].classList.contains('is-success')).toBe(false);

		unmount(first.component);
		unmount(second);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const { component, root, form } = mountFooter({ class: 'extra', style: 'height: 300px;', id: 'footer' });

		expect(ownClasses(root)).toEqual(['section-element', 'section-element--newsletter-footer', 'extra']);
		expect(root.getAttribute('style')).toBe('height: 300px;');
		expect(root.id).toBe('footer');
		expect(form.hasAttribute('id')).toBe(false);

		unmount(component);
	});
});
```

Create `src/lib/components/section-elements.ssr.test.ts`. It guards plan decision 4. If a later edit goes back to `new URL(..., import.meta.url)`, this test fails with a `file:` URL.

```ts
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import EditorialIntroSection from './EditorialIntroSection.svelte';

// Plan decision 4. Svelte keeps the server value of `src` when the page hydrates. So a
// prerendered page shows the URL that the server render wrote. React's
// `new URL('./assets/x.svg', import.meta.url)` gives a `file:` URL on the server.
describe('section elements on the server', () => {
	test('EditorialIntroSection writes image URLs that a browser can load', () => {
		const { body } = render(EditorialIntroSection);
		const sources = [...body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map((match) => match[1]);

		expect(sources).toHaveLength(3);
		for (const source of sources) {
			expect(source).not.toMatch(/^file:/);
			expect(source).toMatch(/^(\/|data:image\/svg\+xml,)/);
		}
	});
});
```

- [ ] **Step 4: Run the tests and see them fail**

```bash
npx vitest run src/lib/components/section-elements
```

Expected: both files fail, with no test run. The output has these lines:

```
 FAIL  |ssr| src/lib/components/section-elements.ssr.test.ts [ src/lib/components/section-elements.ssr.test.ts ]
Error: Cannot find module './EditorialIntroSection.svelte' imported from .../src/lib/components/section-elements.ssr.test.ts
 FAIL  |jsdom| src/lib/components/section-elements.svelte.test.ts [ src/lib/components/section-elements.svelte.test.ts ]
Error: Failed to resolve import "../dom/section-elements/DarkGlassButton.svelte" from "src/lib/components/section-elements.svelte.test.ts". Does the file exist?
```

- [ ] **Step 5: Write DarkGlassButton**

The markup is `SectionElements.tsx:38-44`, with `SectionButton` (:27-34) inline and its default text "Sign up". React joined the classes with `classNames(base, className)` (:14-16), which drops an empty `className`. The `class={[...]}` array does the same. React put `style` on the root. In the port, `style` is in `rest`. The style block is `section-elements.css` lines 1-130, 195-261 and 584-592, with the one edit at lines 23-24 that the task introduction names.

Create `src/lib/dom/section-elements/DarkGlassButton.svelte`:

```svelte
<script lang="ts">
	import type { DarkGlassButtonProps } from './types.js';

	// SectionElements.tsx:38-44, with the SectionButton markup of :27-34 inline.
	let { class: className, mode = 'dark', ...rest }: DarkGlassButtonProps = $props();
</script>

<div {...rest} class={['section-element', 'section-element--glass-button', className]} data-mode={mode}>
	<button class="section-button" type="button">
		<span class="section-button__title">Sign up</span>
		<span class="section-button__circle" aria-hidden="true"></span>
	</button>
</div>

<style>
.section-element,
.section-element *,
.section-element *::before,
.section-element *::after {
  box-sizing: border-box;
}

.section-element {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.95);
  background: #0a0a0a;
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  container-type: size;
  isolation: isolate;
}

.section-element button {
  font: inherit;
}

.section-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0 32px;
  overflow: hidden;
  border: 0;
  border-radius: 32px;
  color: rgba(255, 255, 255, 0.7);
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}

.section-button::before,
.section-button::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}

.section-button::before {
  background: rgba(23, 23, 23, 0.7);
  box-shadow: inset 2px 4px 16px rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(50px);
  backdrop-filter: blur(50px);
}

.section-button::after {
  z-index: 2;
  border: 1px solid rgba(255, 255, 255, 0.25);
  opacity: 0.25;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.section-button__title {
  position: relative;
  z-index: 4;
}

.section-button__circle {
  position: absolute;
  z-index: 3;
  top: calc(50% - 100px);
  left: calc(50% - 100px);
  width: 200px;
  height: 200px;
}

.section-button__circle::before,
.section-button__circle::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  content: "";
}

.section-button__circle::before {
  background: conic-gradient(from 180deg, rgba(255, 255, 255, 0.012) 180deg, rgba(255, 255, 255, 0.05) 360deg);
  filter: blur(15px);
  animation: section-button-circle 3.6s linear infinite;
  transition: opacity 0.5s;
}

.section-button__circle::after {
  inset: 30px;
  background: rgba(255, 255, 255, 0.12);
  opacity: 0;
  filter: blur(5px);
  transform: scale(0.5);
  transition: opacity 0.5s, transform 0.7s;
  -webkit-mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
  mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
}

.section-button:hover .section-button__circle::before {
  opacity: 0;
}

.section-button:hover .section-button__circle::after {
  opacity: 1;
  transform: scale(1);
}

.section-button:active {
  transform: scale(0.98);
}

@keyframes section-button-circle {
  0% { transform: translate(0) rotate(0); }
  25% { transform: translateX(-30px) rotate(90deg); }
  50% { transform: translate(0) rotate(180deg); }
  75% { transform: translateX(30px) rotate(270deg); }
  100% { transform: translate(0) rotate(360deg); }
}

.section-element--glass-button {
  display: grid;
  place-items: center;
}

.section-element--glass-button::before {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(62cqw, 440px);
  height: min(50cqh, 240px);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.02);
  filter: blur(54px);
  transform: translate(-50%, -50%);
  content: "";
}

.section-element--glass-button .section-button {
  width: clamp(144px, 23cqw, 288px);
  height: clamp(52px, 8.3cqw, 104px);
  border-radius: 999px;
  font-size: clamp(14px, 2.25cqw, 28px);
}

/* ---------------------------------------------------------------- *
   Dark Glass on paper

   The same material read on the other ground, and scoped to this one
   composition so every other section keeps the dark stage it was drawn
   on. Each authored layer keeps its geometry, mask, and timing; only its
   direction flips — the body goes from smoked to frosted, and the two
   white highlights (the revolving conic and the hover pool) become the
   shade that white cast on charcoal, since white on paper is nothing.
 * ---------------------------------------------------------------- */
.section-element--glass-button[data-mode="light"] {
  background: #eeedeb;
  color: rgba(17, 17, 17, 0.95);
}

.section-element--glass-button[data-mode="light"]::before {
  background: rgba(17, 17, 17, 0.06);
}

.section-element--glass-button[data-mode="light"] .section-button {
  color: rgba(17, 17, 17, 0.72);
}

.section-element--glass-button[data-mode="light"] .section-button::before {
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 2px 4px 16px rgba(17, 17, 17, 0.05), 0 10px 26px -12px rgba(17, 17, 17, 0.4);
}

/* the hairline is masked to a quarter of its own opacity, which reads on
   charcoal but not on paper, so the ink is both darker and less faded */
.section-element--glass-button[data-mode="light"] .section-button::after {
  border-color: rgba(17, 17, 17, 0.34);
  opacity: 0.45;
}

.section-element--glass-button[data-mode="light"] .section-button__circle::before {
  background: conic-gradient(from 180deg, rgba(17, 17, 17, 0.012) 180deg, rgba(17, 17, 17, 0.07) 360deg);
}

.section-element--glass-button[data-mode="light"] .section-button__circle::after {
  background: rgba(17, 17, 17, 0.12);
}

@media (prefers-reduced-motion: reduce) {
  .section-element *,
  .section-element *::before,
  .section-element *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
```

- [ ] **Step 6: Check DarkGlassButton with the autofixer**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/dom/section-elements/DarkGlassButton.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []`.

- [ ] **Step 7: Write EditorialIntroSection**

The markup is `SectionElements.tsx:46-63`, with `GlassPill` (:18-25) inline. The heading id `section-testimonial-title` is fixed, as in React. So two instances on one page have the same id in both versions. The style block is `section-elements.css` lines 1-22, 123-194, 275-362, 567-574 and 583-592, without edits.

Create `src/lib/components/EditorialIntroSection.svelte`:

```svelte
<script lang="ts">
	import dotsUrl from '../dom/section-elements/assets/testimonials-dots.svg?url';
	import illustrationUrl from '../dom/section-elements/assets/testimonials-illustration.svg?url';
	import keyboardUrl from '../dom/section-elements/assets/testimonials-keyboard.svg?url';
	import type { EditorialIntroSectionProps } from '../dom/section-elements/types.js';

	// SectionElements.tsx:46-63, with the GlassPill markup of :18-25 inline. React loaded the
	// three layers with new URL(..., import.meta.url) at :5-7. The port imports them with ?url,
	// so that server rendering and prerender give the same URL as the browser build.
	let { class: className, ...rest }: EditorialIntroSectionProps = $props();
</script>

<section
	{...rest}
	class={['section-element', 'section-element--testimonial-intro', className]}
	aria-labelledby="section-testimonial-title"
>
	<div class="editorial-intro__graphic" aria-hidden="true">
		<img class="editorial-intro__dots" src={dotsUrl} alt="" width="368" height="368" />
		<div class="editorial-intro__device">
			<img src={illustrationUrl} alt="" width="368" height="368" />
			<img class="editorial-intro__keyboard" src={keyboardUrl} alt="" width="148" height="17" />
		</div>
	</div>
	<div class="editorial-intro__copy">
		<span class="section-label">
			<span class="section-label__title">Made for momentum</span>
			<span class="section-label__circle" aria-hidden="true"></span>
		</span>
		<h2 id="section-testimonial-title">Ideas, in motion.</h2>
		<p>A focused interface keeps every action clear and every handoff moving.</p>
	</div>
</section>

<style>
.section-element,
.section-element *,
.section-element *::before,
.section-element *::after {
  box-sizing: border-box;
}

.section-element {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.95);
  background: #0a0a0a;
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  container-type: size;
  isolation: isolate;
}

@keyframes section-button-circle {
  0% { transform: translate(0) rotate(0); }
  25% { transform: translateX(-30px) rotate(90deg); }
  50% { transform: translate(0) rotate(180deg); }
  75% { transform: translateX(30px) rotate(270deg); }
  100% { transform: translate(0) rotate(360deg); }
}

.section-label {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 2px 16px 0;
  overflow: hidden;
  border-radius: 16px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.65;
  text-transform: uppercase;
}

.section-label::before,
.section-label::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}

.section-label::before {
  z-index: 3;
  inset: 1.5px;
  background: #0a0a0a;
}

.section-label::after {
  z-index: 2;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  opacity: 0.25;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.section-label__title {
  position: relative;
  z-index: 4;
  opacity: 0.8;
}

.section-label__circle {
  position: absolute;
  z-index: 1;
  top: calc(50% - 100px);
  left: calc(50% - 100px);
  width: 200px;
  height: 200px;
}

.section-label__circle::before {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(from 180deg at 50% 51%, rgba(255, 255, 255, 0.012) 330deg, #fff 360deg);
  filter: blur(15px);
  animation: section-button-circle 3.6s linear infinite;
  content: "";
}

.section-element--testimonial-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: clamp(20px, 6cqh, 56px) 24px clamp(26px, 7cqh, 64px);
  text-align: center;
}

.editorial-intro__graphic {
  position: relative;
  width: min(58cqh, 38cqw, 420px);
  aspect-ratio: 1;
  flex: 0 0 auto;
}

.editorial-intro__graphic::before,
.editorial-intro__graphic::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 20%;
  background: rgba(255, 255, 255, 0.13);
  content: "";
  transform: translate(-50%, -50%);
}

.editorial-intro__graphic::before { top: -3%; }
.editorial-intro__graphic::after { top: 103%; }

.editorial-intro__dots,
.editorial-intro__device,
.editorial-intro__device > img:first-child {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.editorial-intro__dots {
  animation: section-dots-drift 8s ease-in-out infinite alternate;
}

.editorial-intro__device {
  animation: section-device-float 6s ease-in-out infinite;
}

.editorial-intro__keyboard {
  position: absolute;
  top: 59.6%;
  left: 50%;
  width: 40.2%;
  transform: translateX(-50%);
}

.editorial-intro__copy {
  position: relative;
  z-index: 2;
}

.editorial-intro__copy .section-label {
  margin-bottom: clamp(8px, 2cqh, 16px);
}

.editorial-intro__copy h2 {
  font-size: clamp(23px, 6.6cqw, 84px);
  line-height: 1;
}

.editorial-intro__copy p {
  margin: clamp(8px, 3.6cqh, 32px) 0 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: clamp(10px, 2.5cqw, 32px);
  font-weight: 300;
  line-height: 1.4;
}

@keyframes section-device-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

@keyframes section-dots-drift {
  from { transform: rotate(-0.4deg) scale(0.995); }
  to { transform: rotate(0.5deg) scale(1.008); }
}

@container (max-height: 360px) {
  .section-element--testimonial-intro {
    padding-block: 14px 18px;
  }

  .editorial-intro__copy p {
    margin-top: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-element *,
  .section-element *::before,
  .section-element *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
```

- [ ] **Step 8: Check EditorialIntroSection with the autofixer**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/EditorialIntroSection.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []`.

- [ ] **Step 9: Write NewsletterFooterSection**

The markup is `SectionElements.tsx:74-105`, with `SectionButton` (:27-34) and `EnvelopeIcon` (:65-72) inline. The two `<path>` elements keep the React `d` values byte for byte. React `useState(false)` becomes `$state(false)`. The React `onSubmit` handler with a `FormEvent` becomes the `onsubmit` attribute with a `SubmitEvent`. The template string `newsletter-footer__form${subscribed ? " is-success" : ""}` (:89) becomes the array `['newsletter-footer__form', subscribed && 'is-success']`. The style block is `section-elements.css` lines 1-130, 363-567 and 576-592, without edits.

Create `src/lib/components/NewsletterFooterSection.svelte`:

```svelte
<script lang="ts">
	import type { NewsletterFooterSectionProps } from '../dom/section-elements/types.js';

	// SectionElements.tsx:74-105, with the SectionButton markup of :27-34 and the EnvelopeIcon
	// markup of :65-72 inline.
	let { class: className, ...rest }: NewsletterFooterSectionProps = $props();

	let subscribed = $state(false);

	// SectionElements.tsx:77-80. The browser checks the required email field before it sends
	// the submit event, as in React.
	function submit(event: SubmitEvent) {
		event.preventDefault();
		subscribed = true;
	}
</script>

<footer {...rest} class={['section-element', 'section-element--newsletter-footer', className]}>
	<div class="newsletter-footer__row">
		<div class="newsletter-footer__brand">
			<span class="newsletter-footer__mark" aria-label="Section marker"><span>01</span></span>
			<p>A monthly edit of thoughtful interfaces,<br />practical patterns, and new experiments.</p>
		</div>
		<form
			class={['newsletter-footer__form', subscribed && 'is-success']}
			aria-label="Join the monthly design notes"
			onsubmit={submit}
		>
			<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M20.5 9.55v4.9c0 1.56 0 2.34-.3 2.94a2.75 2.75 0 0 1-1.21 1.21c-.6.3-1.38.3-2.94.3h-8.1c-1.56 0-2.34 0-2.94-.3a2.75 2.75 0 0 1-1.21-1.21c-.3-.6-.3-1.38-.3-2.94v-4.9c0-1.56 0-2.34.3-2.94A2.75 2.75 0 0 1 5.01 5.4c.6-.3 1.38-.3 2.94-.3h8.1c1.56 0 2.34 0 2.94.3a2.75 2.75 0 0 1 1.21 1.21c.3.6.3 1.38.3 2.94Z" />
				<path d="m3.55 6 6.61 5.14a3 3 0 0 0 3.68 0L20.45 6" fill="none" />
			</svg>
			<input aria-label="Email address" type="email" placeholder="Email for monthly notes" required />
			<button class={['section-button', 'newsletter-footer__button']} type="submit">
				<span class="section-button__title">{subscribed ? "You're subscribed" : 'Join the list'}</span>
				<span class="section-button__circle" aria-hidden="true"></span>
			</button>
			<span class="newsletter-footer__ring" aria-hidden="true"></span>
		</form>
	</div>
	<div class="newsletter-footer__wordmark" aria-label="Stay curious">STAY CURIOUS</div>
	<div class="newsletter-footer__legal">
		<span>© 2026. Built for thoughtful work.</span>
		<a href="#privacy">Privacy</a>
		<a href="#terms">Terms</a>
		<a href="#contact">Contact</a>
	</div>
</footer>

<style>
.section-element,
.section-element *,
.section-element *::before,
.section-element *::after {
  box-sizing: border-box;
}

.section-element {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.95);
  background: #0a0a0a;
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  container-type: size;
  isolation: isolate;
}

.section-element button,
.section-element input {
  font: inherit;
}

.section-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0 32px;
  overflow: hidden;
  border: 0;
  border-radius: 32px;
  color: rgba(255, 255, 255, 0.7);
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}

.section-button::before,
.section-button::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}

.section-button::before {
  background: rgba(23, 23, 23, 0.7);
  box-shadow: inset 2px 4px 16px rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(50px);
  backdrop-filter: blur(50px);
}

.section-button::after {
  z-index: 2;
  border: 1px solid rgba(255, 255, 255, 0.25);
  opacity: 0.25;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.section-button__title {
  position: relative;
  z-index: 4;
}

.section-button__circle {
  position: absolute;
  z-index: 3;
  top: calc(50% - 100px);
  left: calc(50% - 100px);
  width: 200px;
  height: 200px;
}

.section-button__circle::before,
.section-button__circle::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  content: "";
}

.section-button__circle::before {
  background: conic-gradient(from 180deg, rgba(255, 255, 255, 0.012) 180deg, rgba(255, 255, 255, 0.05) 360deg);
  filter: blur(15px);
  animation: section-button-circle 3.6s linear infinite;
  transition: opacity 0.5s;
}

.section-button__circle::after {
  inset: 30px;
  background: rgba(255, 255, 255, 0.12);
  opacity: 0;
  filter: blur(5px);
  transform: scale(0.5);
  transition: opacity 0.5s, transform 0.7s;
  -webkit-mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
  mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
}

.section-button:hover .section-button__circle::before {
  opacity: 0;
}

.section-button:hover .section-button__circle::after {
  opacity: 1;
  transform: scale(1);
}

.section-button:active {
  transform: scale(0.98);
}

@keyframes section-button-circle {
  0% { transform: translate(0) rotate(0); }
  25% { transform: translateX(-30px) rotate(90deg); }
  50% { transform: translate(0) rotate(180deg); }
  75% { transform: translateX(30px) rotate(270deg); }
  100% { transform: translate(0) rotate(360deg); }
}

.section-element--newsletter-footer {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 0 clamp(24px, 4.5cqw, 90px) clamp(12px, 2cqh, 24px);
}

.newsletter-footer__row {
  display: flex;
  align-items: center;
  gap: 40px;
  margin-bottom: clamp(18px, 4.5cqh, 32px);
}

.newsletter-footer__brand {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-right: auto;
}

.newsletter-footer__mark {
  display: grid;
  flex: none;
  width: clamp(32px, 4.4cqw, 56px);
  height: clamp(32px, 4.4cqw, 56px);
  margin-right: clamp(16px, 2.5cqw, 32px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24%;
  place-items: center;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.13), rgba(255, 255, 255, 0.025));
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.08), 0 14px 28px rgba(0, 0, 0, 0.28);
}

.newsletter-footer__mark span {
  color: rgba(255, 255, 255, 0.82);
  font-size: clamp(9px, 1.1cqw, 14px);
  font-weight: 600;
  letter-spacing: -0.04em;
}

.newsletter-footer__brand p {
  margin: 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: clamp(10px, 1.55cqw, 20px);
  font-weight: 300;
  line-height: 1.6;
}

.newsletter-footer__form {
  position: relative;
  flex: 0 1 400px;
  height: 60px;
  overflow: hidden;
  border-radius: 30px;
  background: rgba(23, 23, 23, 0.3);
}

.newsletter-footer__form::before {
  position: absolute;
  inset: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.02);
  border-radius: inherit;
  content: "";
  pointer-events: none;
  -webkit-mask-image: linear-gradient(175deg, #000, transparent 50%);
  mask-image: linear-gradient(175deg, #000, transparent 50%);
}

.newsletter-footer__form > svg {
  position: absolute;
  z-index: 1;
  top: 18px;
  left: 22px;
  fill: rgba(255, 255, 255, 0.62);
  stroke: rgba(255, 255, 255, 0.62);
  stroke-width: 1.5;
  pointer-events: none;
  transition: opacity 0.25s;
}

.newsletter-footer__form input {
  width: 100%;
  height: 60px;
  padding: 0 164px 0 60px;
  border: 0;
  outline: 0;
  border-radius: 30px;
  color: rgba(255, 255, 255, 0.95);
  background: transparent;
  font-size: 14px;
  line-height: 1.4;
  transition: opacity 0.25s;
}

.newsletter-footer__form input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.newsletter-footer__button {
  position: absolute;
  z-index: 2;
  top: 4px;
  right: 4px;
  width: 148px;
  padding: 0 12px;
  transition: width 0.45s cubic-bezier(0.32, 0.72, 0, 1), padding 0.45s cubic-bezier(0.32, 0.72, 0, 1);
}

.newsletter-footer__ring {
  position: absolute;
  inset: -1px;
  border: 1px solid transparent;
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s 0.25s;
}

.newsletter-footer__form.is-success > svg,
.newsletter-footer__form.is-success input {
  opacity: 0;
}

.newsletter-footer__form.is-success .newsletter-footer__button {
  width: calc(100% - 8px);
  padding: 0 20px;
}

.newsletter-footer__form.is-success .newsletter-footer__ring {
  border-color: rgba(255, 194, 61, 0.5);
  opacity: 1;
}

.newsletter-footer__wordmark {
  width: 100%;
  color: rgba(248, 248, 248, 0.055);
  font-size: clamp(50px, 12.7cqw, 164px);
  font-weight: 700;
  letter-spacing: -0.075em;
  line-height: 0.9;
  text-align: center;
  white-space: nowrap;
}

.newsletter-footer__legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px clamp(12px, 1.8cqw, 24px);
  margin-top: clamp(14px, 3.9cqh, 28px);
  color: rgba(255, 255, 255, 0.5);
  font-size: clamp(8px, 1.1cqw, 14px);
  line-height: 1.4;
  text-align: center;
}

.newsletter-footer__legal a {
  color: rgba(255, 255, 255, 0.64);
  text-decoration: none;
  transition: color 0.2s;
}

.newsletter-footer__legal a:hover {
  color: #fff;
}

@container (max-width: 720px) {
  .section-element--newsletter-footer {
    padding-inline: 18px;
  }

  .newsletter-footer__row {
    gap: 18px;
  }

  .newsletter-footer__form {
    flex-basis: 42%;
    height: 44px;
  }

  .newsletter-footer__form > svg {
    top: 13px;
    left: 14px;
    width: 18px;
    height: 18px;
  }

  .newsletter-footer__form input {
    height: 44px;
    padding: 0 92px 0 42px;
    font-size: 10px;
  }

  .newsletter-footer__button {
    top: 3px;
    right: 3px;
    width: 84px;
    height: 38px;
    padding: 0 8px;
    font-size: 10px;
  }
}

@container (max-height: 360px) {
  .newsletter-footer__row {
    margin-bottom: 12px;
  }

  .newsletter-footer__legal {
    margin-top: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-element *,
  .section-element *::before,
  .section-element *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
```

- [ ] **Step 10: Check NewsletterFooterSection with the autofixer**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/NewsletterFooterSection.svelte --svelte-version 5.61.1
```

Expected output: `issues: []` and `suggestions: []`.

- [ ] **Step 11: Prove that the CSS is verbatim, and that the compiler gives no warning**

Each `diff` compares one style block with the named line ranges of the React file at `HEAD`.

```bash
css() { git show HEAD:legacy/src/shaders/section-elements/section-elements.css | sed -n "$1"; }
style() { sed -n '/^<style>$/,/^<\/style>$/p' "$1" | sed '1d;$d'; }
diff <(css '1,130p;195,261p;584,592p') <(style src/lib/dom/section-elements/DarkGlassButton.svelte); echo "DarkGlassButton $?"
diff <(css '1,22p;123,194p;275,362p;567,574p;583,592p') <(style src/lib/components/EditorialIntroSection.svelte); echo "EditorialIntroSection $?"
diff <(css '1,130p;363,567p;576,592p') <(style src/lib/components/NewsletterFooterSection.svelte); echo "NewsletterFooterSection $?"
```

Expected output. The only difference is the selector edit of `DarkGlassButton`:

```
23,24c23
< .section-element button,
< .section-element input {
---
> .section-element button {
DarkGlassButton 1
EditorialIntroSection 0
NewsletterFooterSection 0
```

Then compile the three files. The check also proves that each `animation` name in the compiled CSS has its `@keyframes` rule in the same file. Svelte renames local keyframes per component, so a keyframes rule that a block leaves out shows up here.

```bash
node --input-type=module -e "
import { compile } from 'svelte/compiler';
import fs from 'node:fs';
for (const file of ['src/lib/dom/section-elements/DarkGlassButton.svelte', 'src/lib/components/EditorialIntroSection.svelte', 'src/lib/components/NewsletterFooterSection.svelte']) {
	const result = compile(fs.readFileSync(file, 'utf8'), { filename: file, generate: 'client', css: 'external' });
	const used = [...result.css.code.matchAll(/animation: ([\w-]+) /g)].map((match) => match[1]).filter((name) => name !== 'none');
	const defined = new Set([...result.css.code.matchAll(/@keyframes ([\w-]+)/g)].map((match) => match[1]));
	console.log(file.split('/').pop(), result.warnings.map((warning) => warning.code), used.length, used.filter((name) => !defined.has(name)));
}
" < /dev/null
```

Expected output: no warning, and no animation name without its keyframes. The counts are the animations of each file: `section-button-circle` in all three, plus `section-dots-drift` and `section-device-float` in the editorial intro.

```
DarkGlassButton.svelte [] 1 []
EditorialIntroSection.svelte [] 3 []
NewsletterFooterSection.svelte [] 1 []
```

- [ ] **Step 12: Run the tests and see them pass**

```bash
npx vitest run src/lib/components/section-elements
```

Expected: `Test Files  2 passed (2)` and `Tests  14 passed (14)`.

- [ ] **Step 13: Delete the React stylesheet**

The three style blocks now hold every rule of the file, except the dead rule at lines 262-273. Only the React file imports it.

```bash
grep -rn 'import "./section-elements.css"' legacy/src src
git rm -q legacy/src/shaders/section-elements/section-elements.css
```

Expected output of the `grep`: one line, `legacy/src/shaders/section-elements/SectionElements.tsx:3:import "./section-elements.css";`. The catalog `legacy/src/data/shaders.tsx` names the file three times as text in its source lists (lines 7750, 9079 and 9145). Those lists belong to stage 4, and nothing imports them.

- [ ] **Step 14: Parity pairs: none in this task**

This task adds no pair to `tests/parity/pairs.json`. The React catalog gives both public components `"variantOf": "saas-dark"` (`legacy/src/data/shaders.tsx:9055` and `:9121`). No catalog entry has the id `saas-dark` or the slug `saas-dark`. So `resolveShaderSelection` in `legacy/src/routes.js:108-112` returns `null`, and the router shows "Page not found". A probe of the React reference build showed this for `/sections/editorial-intro`, `/sections/newsletter-footer`, `/sections/saas-dark` and `/sections/saas-dark/editorial-intro`. All four have the title `Page Not Found | ThreeUI` and no `.shader-preview`. `DarkGlassButton` is visible in React only through `/buttons/rectangle-buttons`. That pair belongs to Task 6, as the `RectangleButtons` default variant `dark-pill`.

- [ ] **Step 15: Add the exports**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as EditorialIntroSection } from './components/EditorialIntroSection.svelte';
export { default as NewsletterFooterSection } from './components/NewsletterFooterSection.svelte';
export type {
	EditorialIntroSectionProps,
	NewsletterFooterSectionProps
} from './dom/section-elements/types.js';
```

`DarkGlassButton`, `DarkGlassButtonProps` and `SectionCompositionProps` are not exported, because React exported none of them from the package.

- [ ] **Step 16: Add the shared test rows**

In `src/lib/components/dom.svelte.test.ts`, add these two imports after the last import line:

```ts
import EditorialIntroSection from './EditorialIntroSection.svelte';
import NewsletterFooterSection from './NewsletterFooterSection.svelte';
```

Then add these rows at the end of the `PUBLIC_DOM_COMPONENTS` array:

```ts
	['EditorialIntroSection', EditorialIntroSection, 'section.section-element--testimonial-intro'],
	['NewsletterFooterSection', NewsletterFooterSection, 'footer.section-element--newsletter-footer'],
```

`DarkGlassButton` gets no row, because it is not public. The shared test with `variant: 'toString'` passes for both rows: the components have no variant, so `variant` goes to the root as an attribute.

- [ ] **Step 17: Add the dev route entries**

In `src/routes/dev/dom/effects.ts`, add these two imports after the last import line:

```ts
import { EditorialIntroSection, NewsletterFooterSection } from '#lib';
import DarkGlassButton from '#lib/dom/section-elements/DarkGlassButton.svelte';
```

If Task 1 or another task already imports from `'#lib'` in this file, add the two names to that import in alphabetical order. Then add these entries at the end of the `DOM_DEV_EFFECTS` object:

```ts
	'editorial-intro': EditorialIntroSection,
	'newsletter-footer': NewsletterFooterSection,
	'dark-glass-button': DarkGlassButton,
```

The keys `editorial-intro` and `newsletter-footer` are the catalog ids in `legacy/src/data/shaders.tsx` (lines 9054 and 9120). `dark-glass-button` is the kebab-case name of the internal component.

- [ ] **Step 18: Run all tests and the type check**

```bash
npx vitest run src/lib/components/section-elements src/lib/components/dom.svelte
npm test
npm run check
```

Expected:
- The first command: `Test Files  3 passed (3)`. The test count is 14 plus 4 shared tests from this task, plus the shared tests of other rows that exist at this time.
- `npm test`: every test passes. This task adds 18 tests: 13 in `section-elements.svelte.test.ts`, 1 in `section-elements.ssr.test.ts` and 4 in `dom.svelte.test.ts`.
- `npm run check`: `0 errors` and `0 warnings`. The stack trace about `legacy/vite.config.js` is known noise.

- [ ] **Step 19: Prove that the site build and the package ship the SVG files**

```bash
npm run build
grep -rhoE "_app/immutable/assets/testimonials-[a-z]+\.[A-Za-z0-9_-]+\.svg" .svelte-kit/output/server | sort -u
ls build/_app/immutable/assets | grep testimonials
ls build/dev/dom
ls dist/dom/section-elements/assets
grep -c "?url';" dist/components/EditorialIntroSection.svelte
npm pack --dry-run 2>&1 | grep -c "dist/dom/section-elements/assets/testimonials-"
```

Expected:
- `npm run build` succeeds, and `publint` prints `All good!`.
- The server `grep` prints two lines, `_app/immutable/assets/testimonials-dots.<hash>.svg` and `_app/immutable/assets/testimonials-illustration.<hash>.svg`. The keyboard file is inlined as a `data:` URL. The server build has no `file:` URL for these files.
- `build/_app/immutable/assets` has the same two files, with the same hashes as the server lines.
- `build/dev/dom` has `dark-glass-button.html`, `editorial-intro.html` and `newsletter-footer.html`, plus the pages of other tasks.
- `dist/dom/section-elements/assets` lists `testimonials-dots.svg`, `testimonials-illustration.svg` and `testimonials-keyboard.svg`.
- The `?url` count is `3`, and the `npm pack` count is `3`.

Then build a plain Vite app that imports the packaged component. It shows that a consumer resolves the `?url` imports in `dist`. The folder `.d11-consumer` is temporary.

```bash
mkdir -p .d11-consumer
cat > .d11-consumer/index.html <<'EOF'
<!doctype html><html><body><div id="app"></div><script type="module" src="./main.js"></script></body></html>
EOF
cat > .d11-consumer/main.js <<'EOF'
import { mount } from 'svelte';
import EditorialIntroSection from '../dist/components/EditorialIntroSection.svelte';
mount(EditorialIntroSection, { target: document.getElementById('app') });
EOF
cat > .d11-consumer/vite.config.mjs <<'EOF'
import { svelte } from '@sveltejs/vite-plugin-svelte';
export default { root: import.meta.dirname, plugins: [svelte()], build: { outDir: 'out', emptyOutDir: true } };
EOF
npx vite build --config .d11-consumer/vite.config.mjs
ls .d11-consumer/out/assets | grep testimonials
rm -rf .d11-consumer
```

Expected: the build succeeds, and `ls` prints `testimonials-dots-<hash>.svg` and `testimonials-illustration-<hash>.svg`.

- [ ] **Step 20: Open the dev pages (manual)**

Run `npm run dev` and open `/dev/dom/editorial-intro`, `/dev/dom/newsletter-footer`, `/dev/dom/dark-glass-button` and `/dev/dom/dark-glass-button?props={"mode":"light"}`. Check that the three editorial images load. Type an email address in the footer and press the button. The button grows to the full form width and shows the text `You're subscribed`. If you have no browser, skip this step, as the plan 3c rulings allow.

- [ ] **Step 21: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git status --short
git commit -m "$(cat <<'EOF'
Port the editorial intro and newsletter footer sections, and the dark glass button

The section elements are DOM and CSS rewrites with scoped styles. The three
editorial SVG files ship in the package and load with ?url imports, so the
server render writes the same URL as the browser build.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
)"
```

Expected `git status --short` before the commit. Git pairs the deleted CSS file with the new footer component as a rename, because the footer holds most of its lines:

```
A  src/lib/components/EditorialIntroSection.svelte
R  legacy/src/shaders/section-elements/section-elements.css -> src/lib/components/NewsletterFooterSection.svelte
M  src/lib/components/dom.svelte.test.ts
A  src/lib/components/section-elements.ssr.test.ts
A  src/lib/components/section-elements.svelte.test.ts
A  src/lib/dom/section-elements/DarkGlassButton.svelte
R  legacy/src/shaders/section-elements/assets/testimonials-dots.svg -> src/lib/dom/section-elements/assets/testimonials-dots.svg
R  legacy/src/shaders/section-elements/assets/testimonials-illustration.svg -> src/lib/dom/section-elements/assets/testimonials-illustration.svg
R  legacy/src/shaders/section-elements/assets/testimonials-keyboard.svg -> src/lib/dom/section-elements/assets/testimonials-keyboard.svg
A  src/lib/dom/section-elements/types.ts
M  src/lib/index.ts
M  src/routes/dev/dom/effects.ts
```

### Task 5: The text animation collection and the article headings

This task ports one export, `TextAnimationCollection`, and one internal component, `ArticleHeadings`. The React folder is `legacy/src/shaders/article-headings/`.

| Component | React source | Public | Port file | Catalog id | Root with no props |
| --- | --- | --- | --- | --- | --- |
| `TextAnimationCollection` | `article-headings/TextAnimationCollection.tsx:53` | yes | `src/lib/components/TextAnimationCollection.svelte` | `article-headings` | `.article-headings-component` (the `ArticleHeadings` root) |
| `ArticleHeadings` | `article-headings/ArticleHeadings.tsx:23` | no | `src/lib/dom/article-headings/ArticleHeadings.svelte` | none | `.article-headings-component` |

Read these rulings before you start.

1. The collection has five variants. Four of them are Neuform effects from plan 3a: `NeonTypography` (`neon-sign`), `ThreeUIIntro`, `ParticleWordmark` and `AudioWordmark`. They are public components in `src/lib/components/`. The fifth variant, `article-headings`, is the internal `ArticleHeadings`. It is the default.
2. React gave each variant every prop except `variant` (`TextAnimationCollection.tsx:54-94`). The port does the same. React sent every name that it did not test, `undefined` included, to `ArticleHeadings` (lines 90-95). The port looks the name up with `Object.hasOwn`, and an unknown name gets `ArticleHeadings`. So a name such as `toString` behaves as in React.
3. The variant record lives in `src/lib/dom/article-headings/collection.ts`, with the props types of `TextAnimationCollection.tsx:7-29`. It imports the five components statically. React loaded each one with `React.lazy` and showed the `FALLBACK` div of line 51 while it loaded. The port has no fallback.
4. `articleHeadingDecode.ts` moves with `git mv` and does not change. It has no imports.
5. `ARTICLE_HEADINGS_DEFAULTS` moves verbatim into the new module `src/lib/dom/article-headings/articleHeadings.ts`, with the types `ArticleHeadingsOptions` and `ArticleHeadingsProps`. React took no HTML attributes. The port puts them on the root element (plan decisions 3 and 6).
6. The React `useEffect` (`ArticleHeadings.tsx:28-32`) becomes an attachment. Its dependency list has the five decode numbers, not `mode`. So the port derives each of the five numbers as its own primitive `$derived`. The attachment is a `$derived.by` function of these five values. If one of them changes, Svelte runs the old cleanup, which puts the text back, and attaches the new function. A change to `mode`, `class` or an attribute does not restart the decode. The attachment reads no reactive state.
7. The decode reads `prefers-reduced-motion` inside `startArticleHeadingDecode`, at the start of each decode. The moved module keeps that read, so the port reads it at the same place and time as React.
8. CSS: the component takes its rules from `legacy/src/shaders/community.css`, verbatim. Step 8 lists the line ranges and proves the copy with a `diff`. Three selector lists in `community.css` also name other components. The port keeps only the `.article-headings-component` part of each one. No selector needs `:global()`, and no rule is dead.
9. Fonts: the `@font-face` rule for "ThreeUI Fragment Mono" (`community.css:255-261`) already moved in plan 3c to `src/lib/styles/fragment-mono.css`. The component imports that file. React never loaded "Geist", so both apps draw with the next font in the list. The port adds no font loader.
10. The root of `ArticleHeadings` has no `threeui-background` class, as in React. So the component does not import `src/lib/styles/background.css`. It copies the size rules of `community.css:2-18` for its own class.

**Files:**
- Move with `git mv`: `legacy/src/shaders/article-headings/articleHeadingDecode.ts` to `src/lib/dom/article-headings/articleHeadingDecode.ts`
- Create: `src/lib/dom/article-headings/articleHeadings.ts`, `src/lib/dom/article-headings/ArticleHeadings.svelte`, `src/lib/dom/article-headings/collection.ts`, `src/lib/components/TextAnimationCollection.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/dom.svelte.test.ts`, `src/routes/dev/dom/effects.ts`, `tests/parity/pairs.json`
- Delete: none. `community.css` stays, because other components still use it.
- Test: `src/lib/dom/article-headings/articleHeadingDecode.test.ts`, `src/lib/components/article-headings.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `DOM_DEV_EFFECTS` in `src/routes/dev/dom/effects.ts`, `PUBLIC_DOM_COMPONENTS` in `src/lib/components/dom.svelte.test.ts`, and the route `/dev/dom/[name]`.
  - From stage 2 and plan 3c: `splitProps` from `src/lib/attachments/splitProps.ts`, `src/lib/styles/fragment-mono.css`, and `installFakeAnimationFrames` and `installFakeObservers` from `src/lib/test-utils/observers.ts`.
  - From plan 3a: `NeonTypography`, `ThreeUIIntro`, `ParticleWordmark` and `AudioWordmark` in `src/lib/components/`. Also `CraftEffectComponentProps` and `EFFECTS` from `src/lib/neuform/craft.ts`, and `IsolatedEffectComponentProps` and `EFFECTS` from `src/lib/neuform/isolated.ts`.
- Produces:
  - `src/lib/dom/article-headings/articleHeadingDecode.ts`: `ARTICLE_HEADING_DECODE_POOL`, `startArticleHeadingDecode(root: HTMLElement, options: ArticleHeadingDecodeOptions): () => void`, and the type `ArticleHeadingDecodeOptions` (moved, unchanged).
  - `src/lib/dom/article-headings/articleHeadings.ts`: `ARTICLE_HEADINGS_DEFAULTS`, and the types `ArticleHeadingsOptions` and `ArticleHeadingsProps`.
  - `src/lib/dom/article-headings/collection.ts`: `TEXT_ANIMATION_VARIANTS: Record<TextAnimationVariant, Component<any>>`, and the types `TextAnimationVariant` and `TextAnimationCollectionProps`.
  - `src/lib/dom/article-headings/ArticleHeadings.svelte`: internal. Root classes `article-headings-component article-headings-component--<mode>`.
  - `src/lib/components/TextAnimationCollection.svelte`: public. `src/lib/index.ts` exports it with the types `TextAnimationCollectionProps`, `TextAnimationVariant` and `ArticleHeadingsOptions`.
  - Dev effect keys `article-headings` (`TextAnimationCollection`) and `internal-article-headings` (`ArticleHeadings`).
  - The parity pair `article-headings`.

- [ ] **Step 1: Check the React sources**

The line numbers in this task are from commit `7b5cbb7`. Check that the React folder and `community.css` have not changed since then:

```bash
git diff --quiet 7b5cbb7 -- legacy/src/shaders/article-headings legacy/src/shaders/community.css && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

- [ ] **Step 2: Write the failing decode test**

Create `src/lib/dom/article-headings/articleHeadingDecode.test.ts`. It runs the real decode on a small root with two headings. The fake frames run only on `step(now)`. The decode adds the stagger to `performance.now()`, so the test fixes that clock at 0.

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeAnimationFrames } from '../../test-utils/observers.js';
import {
	ARTICLE_HEADING_DECODE_POOL,
	startArticleHeadingDecode,
	type ArticleHeadingDecodeOptions
} from './articleHeadingDecode.js';

const OPTIONS: ArticleHeadingDecodeOptions = {
	duration: 560,
	stagger: 140,
	scrambleLength: 10,
	preserveChance: 0.3,
	tailChance: 0.18
};

const FIRST = 'Context Is Infrastructure, Not a Prompt';
const SECOND = 'The Last Mile Is Verification';

let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion: boolean;
let root: HTMLDivElement;

function heading(index: number) {
	return root.querySelectorAll('h2')[index];
}

beforeEach(() => {
	frames = installFakeAnimationFrames();
	reducedMotion = false;
	// jsdom has no matchMedia. The decode reads prefers-reduced-motion once, at its start.
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reducedMotion, media: query }));
	// The decode adds the stagger to performance.now(). Frame times below count from 0.
	vi.spyOn(performance, 'now').mockReturnValue(0);
	root = document.createElement('div');
	root.innerHTML = `<span>FIELD NOTES</span><h2 data-article-heading="true">${FIRST}</h2><h2 data-article-heading="true">${SECOND}</h2>`;
	document.body.append(root);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('startArticleHeadingDecode', () => {
	test('asks for no frame and keeps the text under reduced motion', () => {
		reducedMotion = true;
		const random = vi.spyOn(Math, 'random');

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(frames.pending).toBe(0);
		expect(heading(0).textContent).toBe(FIRST);
		expect(random).not.toHaveBeenCalled();
	});

	test('scrambles the first characters with the pool and keeps the spaces', () => {
		// 0.99 is not below preserveChance or tailChance, so the scramble window gets the last
		// pool character and the tail stays as it is.
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(ARTICLE_HEADING_DECODE_POOL.at(-1)).toBe('9');
		expect(heading(0).textContent).toBe('9999999 99 Infrastructure, Not a Prompt');
	});

	test('keeps scramble characters by preserveChance and adds tail noise by tailChance', () => {
		// 0 is below both chances: the window keeps its characters, and each tail character
		// that is not a space becomes the first pool character.
		vi.spyOn(Math, 'random').mockReturnValue(0);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(heading(0).textContent).toBe('Context Is ############### ### # ######');
	});

	test('takes every random value from Math.random', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		// The window "Context Is" has 9 characters that are not spaces. Each takes two calls: one
		// for the preserve test and one for the pool index. The space takes none. The 25 tail
		// characters that are not spaces take one call each, for the tail test.
		expect(random).toHaveBeenCalledTimes(9 * 2 + 25);
	});

	test('starts each heading one stagger after the one before', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		expect(heading(1).textContent).toBe(SECOND);

		frames.step(140);
		expect(heading(1).textContent).toBe('999 9999 9ile Is Verification');
	});

	test('reveals the whole text at the end and stops asking for frames', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		frames.step(700);

		expect(heading(0).textContent).toBe(FIRST);
		expect(heading(1).textContent).toBe(SECOND);
		expect(root.querySelector('span')!.textContent).toBe('FIELD NOTES');
		expect(frames.pending).toBe(0);
	});

	test('the cleanup cancels the frames and puts the text back', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		const stop = startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		expect(heading(0).textContent).not.toBe(FIRST);

		stop();

		expect(frames.pending).toBe(0);
		expect(heading(0).textContent).toBe(FIRST);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/dom/article-headings`

Expected: the file fails, because `./articleHeadingDecode.js` does not exist yet.

- [ ] **Step 3: Move the decode module**

The module has no imports, so it needs no edit.

```bash
git mv legacy/src/shaders/article-headings/articleHeadingDecode.ts src/lib/dom/article-headings/articleHeadingDecode.ts
git diff --cached -M --summary
```

Expected output:

```text
 rename {legacy/src/shaders => src/lib/dom}/article-headings/articleHeadingDecode.ts (100%)
```

Run: `npx vitest run --project jsdom src/lib/dom/article-headings`

Expected: 7 tests pass.

- [ ] **Step 4: Write the defaults module**

Create `src/lib/dom/article-headings/articleHeadings.ts`. The defaults object is `ArticleHeadings.tsx:14-21`, verbatim. The types come from lines 4-12. `className` becomes `class`, which `HTMLAttributes` brings.

```ts
// ArticleHeadings.tsx:4-21. React took no HTML attributes, so its props type had only the
// options and `className`. The port adds the attributes of the root element, `class` included.
import type { HTMLAttributes } from "svelte/elements";

export type ArticleHeadingsOptions = {
  mode: "dark" | "light";
  duration: number;
  stagger: number;
  scrambleLength: number;
  preserveChance: number;
  tailChance: number;
};

export type ArticleHeadingsProps = Partial<ArticleHeadingsOptions> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ArticleHeadingsOptions>;

export const ARTICLE_HEADINGS_DEFAULTS = {
  mode: "dark",
  duration: 560,
  stagger: 140,
  scrambleLength: 10,
  preserveChance: 0.3,
  tailChance: 0.18,
} as const;
```

Check the defaults against React. Run in bash:

```bash
diff <(sed -n 14,21p legacy/src/shaders/article-headings/ArticleHeadings.tsx) <(sed -n '/^export const ARTICLE_HEADINGS_DEFAULTS/,/^} as const;/p' src/lib/dom/article-headings/articleHeadings.ts) && echo defaults verbatim
```

Expected output: `defaults verbatim`.

- [ ] **Step 5: Write the failing component tests**

Create `src/lib/components/article-headings.svelte.test.ts`. The real decode runs. A `vi.fn` wraps `startArticleHeadingDecode`, so the tests can count the starts. The Neuform variants stay real, so the collection tests read their iframes.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import * as craft from '../neuform/craft.js';
import * as isolated from '../neuform/isolated.js';
import ArticleHeadings from '../dom/article-headings/ArticleHeadings.svelte';
import { startArticleHeadingDecode } from '../dom/article-headings/articleHeadingDecode.js';
import { ARTICLE_HEADINGS_DEFAULTS } from '../dom/article-headings/articleHeadings.js';
import type { TextAnimationVariant } from '../dom/article-headings/collection.js';
import { installFakeAnimationFrames, installFakeObservers } from '../test-utils/observers.js';
import TextAnimationCollection from './TextAnimationCollection.svelte';

// The real decode runs. The spy records each start, so the tests can count restarts.
vi.mock('../dom/article-headings/articleHeadingDecode.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../dom/article-headings/articleHeadingDecode.js')>();
	return { ...actual, startArticleHeadingDecode: vi.fn(actual.startArticleHeadingDecode) };
});

const FIRST = 'Context Is Infrastructure, Not a Prompt';

// ArticleHeadings.tsx:34-55, as React renders it with no props. Svelte adds a scoped class to
// each styled element and a space between elements, so `markup()` takes both out.
const REACT_MARKUP =
	'<div class="article-headings-component article-headings-component--dark" data-mode="dark">' +
	'<div class="article-headings-component__header"><span>FIELD NOTES</span><span>02 ENTRIES</span></div>' +
	'<article class="article-headings-component__entry">' +
	'<span class="article-headings-component__index">01</span>' +
	`<h2 data-article-heading="true">${FIRST}</h2>` +
	'<span class="article-headings-component__meta">SYSTEMS NOTE · 8 MIN</span></article>' +
	'<article class="article-headings-component__entry">' +
	'<span class="article-headings-component__index">02</span>' +
	'<h2 data-article-heading="true">The Last Mile Is Verification</h2>' +
	'<span class="article-headings-component__meta">FIELD GUIDE · 11 MIN</span></article></div>';

let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion: boolean;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

function markup(root: Element) {
	return root.outerHTML
		.replace(/ class="svelte-[\w-]+"/g, '')
		.replace(/ svelte-[\w-]+/g, '')
		.replace(/>\s+</g, '><');
}

beforeEach(() => {
	vi.mocked(startArticleHeadingDecode).mockClear();
	installFakeObservers();
	frames = installFakeAnimationFrames();
	reducedMotion = false;
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: reducedMotion,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
	vi.spyOn(performance, 'now').mockReturnValue(0);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('ArticleHeadings', () => {
	test('renders the React markup with no props', () => {
		const { component, root } = render(ArticleHeadings);

		expect(markup(root)).toBe(REACT_MARKUP);
		unmount(component);
	});

	test('mode light sets the light class and data-mode', () => {
		const { component, root } = render(ArticleHeadings, { mode: 'light' });

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['article-headings-component', 'article-headings-component--light'])
		);
		expect(root.dataset.mode).toBe('light');
		unmount(component);
	});

	test.each(['toString', 'blue'])('mode %s falls back to dark', (mode) => {
		const { component, root } = render(ArticleHeadings, { mode });

		expect(root.classList.contains('article-headings-component--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		unmount(component);
	});

	test('puts class and HTML attributes on the root and keeps the options off it', () => {
		const { component, root } = render(ArticleHeadings, {
			class: 'probe',
			id: 'headings',
			'aria-label': 'Notes',
			duration: 300
		});

		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('headings');
		expect(root.getAttribute('aria-label')).toBe('Notes');
		expect(root.hasAttribute('duration')).toBe(false);
		unmount(component);
	});

	test('starts the decode on the root with the defaults merged with the props', () => {
		const { component, root } = render(ArticleHeadings, { duration: 300, tailChance: 0 });

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(1);
		expect(startArticleHeadingDecode).toHaveBeenCalledWith(root, {
			duration: 300,
			stagger: ARTICLE_HEADINGS_DEFAULTS.stagger,
			scrambleLength: ARTICLE_HEADINGS_DEFAULTS.scrambleLength,
			preserveChance: ARTICLE_HEADINGS_DEFAULTS.preserveChance,
			tailChance: 0
		});
		unmount(component);
	});

	test('an option set to undefined takes its default', () => {
		const { component } = render(ArticleHeadings, { duration: undefined });

		expect(vi.mocked(startArticleHeadingDecode).mock.calls[0][1].duration).toBe(560);
		unmount(component);
	});

	test('a change to a decode option restarts the decode from the original text', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);
		const props = $state<Record<string, unknown>>({ duration: 560 });
		const component = mount(ArticleHeadings, { target: document.body, props });
		flushSync();
		frames.step(0);
		const heading = document.body.querySelector('h2')!;
		expect(heading.textContent).not.toBe(FIRST);

		props.duration = 900;
		flushSync();

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(2);
		expect(vi.mocked(startArticleHeadingDecode).mock.calls[1][1].duration).toBe(900);
		// The old cleanup put the text back, and the new decode has not drawn a frame yet.
		expect(heading.textContent).toBe(FIRST);
		unmount(component);
	});

	test('a change to mode, class or an attribute does not restart the decode', () => {
		const props = $state<Record<string, unknown>>({ mode: 'dark', id: 'a' });
		const component = mount(ArticleHeadings, { target: document.body, props });
		flushSync();

		props.mode = 'light';
		props.id = 'b';
		props.class = 'probe';
		flushSync();

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(1);
		expect(document.body.firstElementChild!.classList.contains('article-headings-component--light')).toBe(true);
		unmount(component);
	});

	test('unmount cancels the frames and puts the text back', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);
		const { component } = render(ArticleHeadings);
		frames.step(0);
		const heading = document.body.querySelector('h2')!;
		expect(heading.textContent).not.toBe(FIRST);

		unmount(component);

		expect(frames.pending).toBe(0);
		expect(heading.textContent).toBe(FIRST);
	});

	test('under reduced motion, the text never changes', () => {
		reducedMotion = true;
		const { component } = render(ArticleHeadings);
		frames.step(0);

		expect(frames.pending).toBe(0);
		expect(document.body.querySelector('h2')!.textContent).toBe(FIRST);
		unmount(component);
	});
});

describe('TextAnimationCollection', () => {
	test('shows ArticleHeadings by default, with every prop except the variant', () => {
		const { component, root } = render(TextAnimationCollection, {
			mode: 'light',
			stagger: 0,
			class: 'probe'
		});

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['article-headings-component', 'article-headings-component--light', 'probe'])
		);
		expect(vi.mocked(startArticleHeadingDecode).mock.calls[0][1].stagger).toBe(0);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('the variant article-headings shows ArticleHeadings with no variant attribute', () => {
		const { component, root } = render(TextAnimationCollection, { variant: 'article-headings' });

		expect(root.classList.contains('article-headings-component')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test.each([
		['neon-sign', craft.EFFECTS.neon.title],
		['threeui-intro', isolated.EFFECTS.threeUIIntro.title],
		['particle-wordmark', isolated.EFFECTS.particleWordmark.title],
		['audio-wordmark', isolated.EFFECTS.audioWordmark.title]
	])('the variant %s shows its Neuform effect with the other props', (variant, title) => {
		const { component, root } = render(TextAnimationCollection, {
			variant,
			hue: 20,
			class: 'probe'
		});
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect([...root.classList]).toEqual(expect.arrayContaining(['neuform-frame', 'probe']));
		expect(root.hasAttribute('variant')).toBe(false);
		expect(document.body.querySelector('.article-headings-component')).toBeNull();
		expect(startArticleHeadingDecode).not.toHaveBeenCalled();
		unmount(component);
	});

	// React sent every name that it did not test to ArticleHeadings. Object.hasOwn keeps that
	// true for a name that Object.prototype has.
	test.each(['ice', 'toString', 'constructor', '__proto__'])(
		'shows ArticleHeadings for the unknown name %s',
		(variant) => {
			const { component, root } = render(TextAnimationCollection, { variant });

			expect(root.classList.contains('article-headings-component')).toBe(true);
			expect(document.body.querySelector('iframe')).toBeNull();
			unmount(component);
		}
	);

	test('swaps ArticleHeadings for a Neuform variant and stops the decode', () => {
		const props = $state<{ variant: TextAnimationVariant }>({ variant: 'article-headings' });
		const component = mount(TextAnimationCollection, { target: document.body, props });
		flushSync();
		expect(frames.pending).toBeGreaterThan(0);

		props.variant = 'threeui-intro';
		flushSync();

		expect(document.body.querySelector('.article-headings-component')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(isolated.EFFECTS.threeUIIntro.title);
		expect(frames.pending).toBe(0);
		unmount(component);
	});
});

describe('package root', () => {
	test('exports TextAnimationCollection and not the internal ArticleHeadings', () => {
		expect('TextAnimationCollection' in lib).toBe(true);
		expect('ArticleHeadings' in lib).toBe(false);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/article-headings.svelte.test.ts`

Expected: the file fails, because `ArticleHeadings.svelte`, `collection.ts` and `TextAnimationCollection.svelte` do not exist yet.

- [ ] **Step 6: Write `ArticleHeadings.svelte`**

Create `src/lib/dom/article-headings/ArticleHeadings.svelte`. The script follows `ArticleHeadings.tsx:23-32`. The markup is lines 34-55, element for element. React renders the bare attribute `data-article-heading` as `data-article-heading="true"`, so the port writes the value. The `<style>` block is `community.css`, in the order of the source file. Step 8 lists the line ranges.

```svelte
<script lang="ts">
	import { splitProps } from '../../attachments/splitProps.js';
	import { startArticleHeadingDecode } from './articleHeadingDecode.js';
	import {
		ARTICLE_HEADINGS_DEFAULTS,
		type ArticleHeadingsOptions,
		type ArticleHeadingsProps
	} from './articleHeadings.js';
	import '../../styles/fragment-mono.css';

	let { class: className, ...rest }: ArticleHeadingsProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ArticleHeadingsOptions = ARTICLE_HEADINGS_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	// ArticleHeadings.tsx:26
	const options = $derived({ ...DEFAULTS, ...split.options });
	// ArticleHeadings.tsx:25
	const safeMode = $derived(options.mode === 'light' ? 'light' : 'dark');

	// ArticleHeadings.tsx:32 lists these five numbers as the effect dependencies. Each one is a
	// primitive $derived, so a change to another prop does not reach the decode below.
	const duration = $derived(options.duration);
	const stagger = $derived(options.stagger);
	const scrambleLength = $derived(options.scrambleLength);
	const preserveChance = $derived(options.preserveChance);
	const tailChance = $derived(options.tailChance);

	// ArticleHeadings.tsx:28-32. When one of the five numbers changes, this is a new function.
	// Svelte then runs the cleanup of the old decode, which puts the text back, and starts a new one.
	const decode = $derived.by(() => {
		const decodeOptions = { duration, stagger, scrambleLength, preserveChance, tailChance };
		return (root: HTMLDivElement) => startArticleHeadingDecode(root, decodeOptions);
	});
</script>

<!-- ArticleHeadings.tsx:34-55 -->
<div
	{...split.attrs}
	class={['article-headings-component', `article-headings-component--${safeMode}`, className]}
	data-mode={safeMode}
	{@attach decode}
>
	<div class="article-headings-component__header">
		<span>FIELD NOTES</span>
		<span>02 ENTRIES</span>
	</div>
	<article class="article-headings-component__entry">
		<span class="article-headings-component__index">01</span>
		<h2 data-article-heading="true">Context Is Infrastructure, Not a Prompt</h2>
		<span class="article-headings-component__meta">SYSTEMS NOTE · 8 MIN</span>
	</article>
	<article class="article-headings-component__entry">
		<span class="article-headings-component__index">02</span>
		<h2 data-article-heading="true">The Last Mile Is Verification</h2>
		<span class="article-headings-component__meta">FIELD GUIDE · 11 MIN</span>
	</article>
</div>

<style>
.article-headings-component {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.article-headings-component {
  container-type: inline-size;
  color: #ecece8;
  background: #0b0b0b;
  font-family: "Geist", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.article-headings-component {
  display: grid;
  grid-template-rows: auto 1fr 1fr;
  padding: clamp(20px, 5.4cqw, 74px) clamp(20px, 6.2cqw, 86px);
  isolation: isolate;
}

.article-headings-component::after {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  content: "";
  opacity: 0.12;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
  mix-blend-mode: soft-light;
}

.article-headings-component__header {
  display: flex;
  justify-content: space-between;
  padding-bottom: clamp(14px, 2.6cqw, 30px);
  color: #62625e;
  font: 400 clamp(8px, 0.85cqw, 10px) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.12em;
}

.article-headings-component__entry {
  display: grid;
  grid-template-columns: clamp(28px, 4cqw, 56px) minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(10px, 2.2cqw, 30px);
  border-top: 1px solid #2a2a28;
}

.article-headings-component__entry h2 {
  margin: 0;
  color: #e9e9e5;
  font-size: clamp(18px, 3.2cqw, 44px);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.02em;
}

.article-headings-component__index,
.article-headings-component__meta {
  color: #60605c;
  font: 400 clamp(8px, 0.85cqw, 10px) / 1.3 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.06em;
}

.article-headings-component__meta {
  text-align: right;
}

.article-headings-component--light {
  color: #202128;
  background: #f3f5f8;
}

.article-headings-component--light .article-headings-component__header,
.article-headings-component--light .article-headings-component__index,
.article-headings-component--light .article-headings-component__meta {
  color: #71737b;
}

.article-headings-component--light .article-headings-component__entry {
  border-color: #d9dce3;
}

.article-headings-component--light .article-headings-component__entry h2 {
  color: #1d1f26;
}

@media (max-width: 600px) {
  .article-headings-component {
    padding: 18px;
  }

  .article-headings-component__entry {
    grid-template-columns: 24px minmax(0, 1fr);
  }

  .article-headings-component__entry h2 {
    font-size: clamp(17px, 5.5vw, 26px);
  }

  .article-headings-component__meta {
    display: none;
  }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/dom/article-headings/ArticleHeadings.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 7: Check the four selector trims**

Four rule heads in the style block differ from `community.css`. Each one keeps only the part of a selector list that names this component. The rule bodies do not change.

`community.css:2-11`, before:

```css
.threeui-mount,
.text-path-study,
.article-headings-component,
.animated-top-dock-component,
.typography-vortex-component,
.landscape-scene,
.japanese-tower-landscape,
.liquid-metal-button,
.spark-badge,
.threeui-background {
```

After:

```css
.article-headings-component {
```

`community.css:263-265`, before:

```css
.article-headings-component,
.animated-top-dock-component,
.typography-vortex-component {
```

After:

```css
.article-headings-component {
```

`community.css:279-281`, before:

```css
.article-headings-component::after,
.animated-top-dock-component::after,
.typography-vortex-component::after {
```

After:

```css
.article-headings-component::after {
```

`community.css:499`, the media query `@media (max-width: 600px) {`, holds rules for the article headings (lines 500-514) and for the animated top dock (lines 516 and later). The port keeps lines 500-514 and adds the closing `}`.

- [ ] **Step 8: Check that the style block is the React CSS**

The style block holds these `community.css` lines, in this order, with the trims of Step 7:

- 12-18: the size rules of the shared root list.
- 266-277: the base colors and font, and the grid layout. The `sed` range 266-278 also takes the blank line after it.
- 282-346: the noise overlay, the header, the entries, the headings, the index and meta labels, and the light mode. The `sed` range 282-347 also takes the blank line after it.
- 500-514: the narrow-screen rules.

The `@font-face` rule at lines 255-261 does not move. The component imports `src/lib/styles/fragment-mono.css`, which plan 3c made from it.

Run in bash:

```bash
C=legacy/src/shaders/community.css
diff <({ echo '.article-headings-component {'; sed -n 12,18p $C; echo; echo '.article-headings-component {'; sed -n 266,278p $C; echo '.article-headings-component::after {'; sed -n 282,347p $C; echo '@media (max-width: 600px) {'; sed -n 500,514p $C; echo '}'; }) <(sed -n '/^<style>$/,/^<\/style>$/p' src/lib/dom/article-headings/ArticleHeadings.svelte | sed '1d;$d') && echo "css verbatim"
```

Expected output: `css verbatim`.

- [ ] **Step 9: Write the collection module**

Create `src/lib/dom/article-headings/collection.ts`. The types are `TextAnimationCollection.tsx:7-29`. React used `NeuformCraftEffectProps` and `NeuformIsolatedEffectProps`. The port uses the component props types of plan 3a, which add the attributes of the root element. The record replaces the five `React.lazy` imports of lines 31-49.

```ts
// TextAnimationCollection.tsx:1-49. The props types add the attributes of the root element.
import type { Component } from "svelte";
import AudioWordmark from "../../components/AudioWordmark.svelte";
import NeonTypography from "../../components/NeonTypography.svelte";
import ParticleWordmark from "../../components/ParticleWordmark.svelte";
import ThreeUIIntro from "../../components/ThreeUIIntro.svelte";
import type { CraftEffectComponentProps } from "../../neuform/craft.js";
import type { IsolatedEffectComponentProps } from "../../neuform/isolated.js";
import ArticleHeadings from "./ArticleHeadings.svelte";
import type { ArticleHeadingsProps } from "./articleHeadings.js";

export type TextAnimationVariant =
  | "article-headings"
  | "neon-sign"
  | "threeui-intro"
  | "particle-wordmark"
  | "audio-wordmark";

type ArticleHeadingsVariantProps = ArticleHeadingsProps & {
  variant?: "article-headings";
};

type NeonTypographyVariantProps = CraftEffectComponentProps & {
  variant: "neon-sign";
};

type IsolatedTextVariantProps = IsolatedEffectComponentProps & {
  variant: "threeui-intro" | "particle-wordmark" | "audio-wordmark";
};

export type TextAnimationCollectionProps =
  | ArticleHeadingsVariantProps
  | NeonTypographyVariantProps
  | IsolatedTextVariantProps;

// Static imports replace the five React.lazy imports of lines 31-49.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TEXT_ANIMATION_VARIANTS: Record<TextAnimationVariant, Component<any>> = {
  "article-headings": ArticleHeadings,
  "neon-sign": NeonTypography,
  "threeui-intro": ThreeUIIntro,
  "particle-wordmark": ParticleWordmark,
  "audio-wordmark": AudioWordmark,
};
```

- [ ] **Step 10: Write `TextAnimationCollection.svelte`**

Create `src/lib/components/TextAnimationCollection.svelte`. It replaces the five branches of `TextAnimationCollection.tsx:53-95`.

```svelte
<script lang="ts">
	import ArticleHeadings from '../dom/article-headings/ArticleHeadings.svelte';
	import {
		TEXT_ANIMATION_VARIANTS,
		type TextAnimationCollectionProps
	} from '../dom/article-headings/collection.js';

	let { variant = 'article-headings', ...rest }: TextAnimationCollectionProps = $props();

	// TextAnimationCollection.tsx:53-95. React sent every name that it did not test to
	// ArticleHeadings. Object.hasOwn makes a name such as toString count as unknown too.
	const Variant = $derived(
		Object.hasOwn(TEXT_ANIMATION_VARIANTS, variant)
			? TEXT_ANIMATION_VARIANTS[variant]
			: ArticleHeadings
	);
</script>

<!-- Each variant gets every prop except `variant`, as in React. -->
<Variant {...rest} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/TextAnimationCollection.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 11: Check that the compiler gives no warning**

Run:

```bash
node --input-type=module -e "import { readFileSync } from 'node:fs'; import { compile } from 'svelte/compiler'; for (const f of ['src/lib/dom/article-headings/ArticleHeadings.svelte', 'src/lib/components/TextAnimationCollection.svelte']) console.log(f, compile(readFileSync(f, 'utf8'), { filename: f, runes: true }).warnings.map((w) => w.code));"
```

Expected output:

```text
src/lib/dom/article-headings/ArticleHeadings.svelte []
src/lib/components/TextAnimationCollection.svelte []
```

So no `css_unused_selector` warning exists. The light-mode selectors match, because the root class list has a dynamic part.

- [ ] **Step 12: Run the component tests**

Run: `npx vitest run --project jsdom src/lib/components/article-headings.svelte.test.ts`

Expected: 22 tests pass. One test fails: `package root > exports TextAnimationCollection and not the internal ArticleHeadings`. It fails because `src/lib/index.ts` does not export `TextAnimationCollection` yet. Step 14 adds the export.

- [ ] **Step 13: Add the parity pair**

Append this object to the array in `tests/parity/pairs.json`. Put a comma after the object that was last before.

The React catalog entry is `article-headings` in `legacy/src/data/shaders.tsx`, in the category `Text Animation`. `shaderRoutePath` in `legacy/src/routes.js` makes `/text-animation/article-headings`. Its `variants` list has `threeui-intro`, `particle-wordmark` and `audio-wordmark`, and not `article-headings`. With no variant in the path, the detail page renders the first variant (`App.tsx:66-67`, `ShaderDocumentation.tsx:197`). It passes `{ ...variant.props, ...control defaults }` (`ShaderDocumentation.tsx:224`), with the controls of that variant. So the reference shows `ThreeUIIntro` in an iframe, and the pair passes the same props to the port collection. The pair copies the shape of the `threeui-intro` pair.

```json
	{
		"name": "article-headings",
		"reference": "/text-animation/article-headings",
		"port": "/dev/dom/article-headings",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"variant": "threeui-intro",
			"mode": "dark",
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

No React route renders `ArticleHeadings`, so its decode gets no pair. The unit tests of Steps 2 and 5 cover it.

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 14: Add the shared rows**

At the end of `src/lib/index.ts`, add:

```ts
export { default as TextAnimationCollection } from './components/TextAnimationCollection.svelte';
export type { TextAnimationCollectionProps, TextAnimationVariant } from './dom/article-headings/collection.js';
export type { ArticleHeadingsOptions } from './dom/article-headings/articleHeadings.js';
```

In `src/lib/components/dom.svelte.test.ts`, add this import next to the other component imports:

```ts
import TextAnimationCollection from './TextAnimationCollection.svelte';
```

Then add this row to `PUBLIC_DOM_COMPONENTS`. With no props, and with `toString` as its variant, the collection shows `ArticleHeadings`.

```ts
	['TextAnimationCollection', TextAnimationCollection, '.article-headings-component'],
```

In `src/routes/dev/dom/effects.ts`, add `TextAnimationCollection` to the import list from `'#lib'`. If the file has no import from `'#lib'` yet, add `import { TextAnimationCollection } from '#lib';` below the `Component` import. The package does not export `ArticleHeadings`, so its import uses the file path. Add this line below the `Component` import:

```ts
import ArticleHeadings from '#lib/dom/article-headings/ArticleHeadings.svelte';
```

Then add these two entries to `DOM_DEV_EFFECTS`:

```ts
	'article-headings': TextAnimationCollection,
	'internal-article-headings': ArticleHeadings,
```

- [ ] **Step 15: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/dom/article-headings src/lib/components/article-headings.svelte.test.ts src/lib/components/dom.svelte.test.ts src/lib/index.test.ts`

Expected: all tests pass. The decode test passes 7 tests and the component test passes 23. The shared DOM test passes its `TextAnimationCollection` rows.

Run: `npm run check`

Expected: 0 errors and 0 warnings.

Run: `npm run build`

Expected: the build passes and `publint` prints `All good!`. The files `build/dev/dom/article-headings.html` and `build/dev/dom/internal-article-headings.html` exist. The folder `dist/dom/article-headings/` holds `ArticleHeadings.svelte`, `articleHeadingDecode.js`, `articleHeadings.js` and `collection.js`.

- [ ] **Step 16: Run the parity pair**

If other tasks run in parallel, run this step after the merge, because the parity tool uses fixed ports.

Run: `node tests/parity/run.mjs article-headings`

Expected: `match  article-headings foreground 0.00% (frame 0.00%)`. If the pair fails, read its note in `tests/parity/report/` before you change code.

- [ ] **Step 17: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the text animation collection and its article headings

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 6: The rectangle buttons collection

This task ports one export, `RectangleButtons`, and one internal component, `SelectedPageButton`. The React file is `legacy/src/shaders/rectangle-buttons/RectangleButtons.tsx` (687 lines). The folder has no CSS file and no helper module.

| Component | React source | Public | Port file | Catalog id | Root with no props |
| --- | --- | --- | --- | --- | --- |
| `RectangleButtons` | `RectangleButtons.tsx:650` | yes | `src/lib/components/RectangleButtons.svelte` | `rectangle-buttons` | `.section-element--glass-button` (the `DarkGlassButton` root) |
| `SelectedPageButton` | `RectangleButtons.tsx:595` | no | `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte` | none | `.threeui-page-button-stage--trochil` |

The collection has 22 variants in four groups:

| Group | Variants | React lines | Port component |
| --- | --- | --- | --- |
| Dark glass | `dark-pill` (the default) | 651-653 | `DarkGlassButton` from Task 4 |
| Lumen | `lumen-cta`, `lumen-cta-ghost` | 655-661 | `LumenCta` from Task 3 |
| Page buttons | the 9 names of `SelectedPageButtonVariant` | 663-672 | `SelectedPageButton`, new in this task |
| Neuform isolated | the other 10 names | 674-679 | the 10 plan 3a components in `src/lib/components/` |

Read these rulings before you start.

1. The nine page buttons are one internal component, `SelectedPageButton`, with a `variant` prop. React wrote them as one function with a `switch` (lines 595-648). The port keeps that shape. The `switch` becomes an `{#if}` chain with the same nine branches in the same order.
2. React set the theme class and the button in the same `switch`. Svelte markup cannot set a variable, so a `THEMES` record maps each variant to its theme. A name that is not in the record gives `trochil`, the React start value (line 596).
3. The React helper `ArrowIcon` (lines 587-593) becomes the snippet `arrowIcon`. A snippet keeps the `<svg>` in the same component, so the scoped rules `.threeui-page-button--attune svg` and the others still match it. A separate component needs `:global()` for these rules.
4. The CSS string `SELECTED_PAGE_BUTTON_STYLES` (lines 112-580) becomes the scoped `<style>` block of `SelectedPageButton`, verbatim, with its `prefers-reduced-motion` block (lines 578-580). Every selector names markup of this one component. So no selector needs `:global()`, and the compiler finds no unused selector. Step 5 proves the copy with a `diff`.
5. React rendered the `<style>` element as the first child of the stage `<div>` (line 644). The port has no such child. The stage has one child, the button.
6. The variant record, the variant guard and the props of each variant live in `src/lib/dom/rectangle-buttons/collection.ts`. The record replaces the `React.lazy` imports of lines 58-93 with static imports. React rendered `<Suspense fallback={null}>` (lines 657 and 676). The port has no fallback, because the imports are static.
7. An unknown variant shows `dark-pill`, the React default. The lookup uses `Object.hasOwn`, so `toString` counts as unknown. React looked up `RECTANGLE_VARIANTS[variant]` (line 674). For an unknown name it got `undefined` and React threw. For `toString` it got `Object.prototype.toString` and React called it as a component.
8. Each variant gets the props that React passed to it (lines 650-680). The table shows them. "Attributes" means the HTML attributes of the root element, with `class`, `style` and attachments.

   | Variant group | React passed | The port passes |
   | --- | --- | --- |
   | `dark-pill` | `className`, `style`, and `mode` as `light` or `dark` | the attributes, and `mode` as `light` or `dark` |
   | Lumen | every prop, and `variant` as `primary` or `ghost` | every prop, and `variant` as `primary` or `ghost` |
   | Page buttons | `variant`, `mode`, `className`, `style` | the attributes, `variant`, and `mode` with no check |
   | Neuform isolated | every prop | every prop except `label`, `ring`, `disabled`, `type` and `onclick` |

9. The Neuform row differs from React on purpose. A React Neuform effect read only its own props and ignored the rest. The port effect spreads every unknown prop onto its frame root. So `label="Go"` becomes an attribute, and `onclick` becomes a click handler on the frame. The collection leaves the five `LumenCta` options out.
10. React `DarkGlassButton` takes no `onClick`, so `dark-pill` drops `onclick`. The page buttons drop it too, as in React.
11. The props type takes the `LumenCta` props with `ComponentProps<typeof LumenCta>`, as React took `LumenCtaProps`. This adds the attributes of the root element and `onclick` with the button element type. The type does not depend on the name of the Task 3 module.
12. React exported three deprecated names at lines 682-687: `DarkGlassButton`, `DarkGlassButtonProps` and `DarkGlassButtonVariant`. The React package index did not export them (inventory section 0). The port does not port them.
13. The stage reads `prefers-reduced-motion` only in CSS, as React did. jsdom does not apply media queries, so the `diff` of Step 5 is the check for that block.

**Files:**
- Create: `src/lib/dom/rectangle-buttons/collection.ts`, `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte`, `src/lib/components/RectangleButtons.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/dom.svelte.test.ts`, `src/routes/dev/dom/effects.ts`, `tests/parity/pairs.json`
- Move with `git mv`: none
- Delete: none. `RectangleButtons.tsx` stays in `legacy/`, as every React wrapper does.
- Test: `src/lib/components/rectangle-buttons.svelte.test.ts`

**Interfaces:**
- Consumes:
  - From Task 1: `DOM_DEV_EFFECTS` in `src/routes/dev/dom/effects.ts`, `PUBLIC_DOM_COMPONENTS` in `src/lib/components/dom.svelte.test.ts` (rows `[name, component, rootSelector]`), and the route `/dev/dom/[name]`.
  - From Task 3: `src/lib/components/LumenCta.svelte`.
    - Props that this task uses: `variant`, `mode`, `label`, `ring`, `hue`, `disabled`, `type`, `onclick`, `class` and `style`. Other HTML attributes go on the root `<div>`.
    - React markup that the tests read: the root classes `lumen-cta lumen-cta--<mode>` and the root `data-variant`.
    - Also: the CSS variable `--lumen-cta-hue` in the root style, the class `lumen-cta__button--ghost`, and `.lumen-cta__ring`.
  - From Task 4: `src/lib/dom/section-elements/DarkGlassButton.svelte`. This task uses `mode`, `class`, `style`, and HTML attributes on the root `<div>`, attachments included. The tests read the root classes `section-element section-element--glass-button`, `data-mode` on the root, and the button text `Sign up`.
  - From plan 3a: the 10 Neuform isolated components in `src/lib/components/` (`LaunchButton` and the others), `EFFECTS` and `NeuformIsolatedEffectProps` from `src/lib/neuform/isolated.ts`, and `installFakeObservers` from `src/lib/test-utils/observers.ts`.
- Produces:
  - `src/lib/dom/rectangle-buttons/collection.ts`: the types `RectangleButtonVariant`, `SelectedPageButtonVariant` and `RectangleButtonsProps`, the record `RECTANGLE_BUTTON_VARIANTS`, and the functions `isSelectedPageButtonVariant`, `resolveRectangleButtonVariant` and `rectangleButtonProps`.
  - `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte`: internal. Root classes `threeui-page-button-stage threeui-page-button-stage--<theme>`.
  - `src/lib/components/RectangleButtons.svelte`: public, exported from `src/lib/index.ts` with the types `RectangleButtonsProps` and `RectangleButtonVariant`.
  - Dev effect keys `rectangle-buttons` (`RectangleButtons`) and `selected-page-button` (`SelectedPageButton`).
  - Eleven parity pairs: `rectangle-buttons`, the nine `rectangle-buttons-<page variant>` pairs, and `rectangle-buttons-lumen-cta-ghost`.

- [ ] **Step 1: Check the React source and the pieces of Tasks 3 and 4**

The line numbers in this task are from commit `7b5cbb7`. Check that the folder has not changed since then:

```bash
git diff --quiet 7b5cbb7 -- legacy/src/shaders/rectangle-buttons && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Check that Tasks 3 and 4 made the two components that this task uses:

```bash
ls src/lib/components/LumenCta.svelte src/lib/dom/section-elements/DarkGlassButton.svelte
```

Expected output: the two paths. If a path is missing, stop. This task runs after Tasks 3 and 4.

- [ ] **Step 2: Write the failing tests**

Create `src/lib/components/rectangle-buttons.svelte.test.ts`. The Neuform variants stay real, so the tests read their iframe. `installFakeObservers` replaces the observers that the iframe frame uses. The helper `reactClasses` drops the scoping class that Svelte adds, so a class list compares with the React markup.

```ts
import { createAttachmentKey } from 'svelte/attachments';
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import { EFFECTS } from '../neuform/isolated.js';
import {
	RECTANGLE_BUTTON_VARIANTS,
	resolveRectangleButtonVariant,
	type RectangleButtonVariant
} from '../dom/rectangle-buttons/collection.js';
import SelectedPageButton from '../dom/rectangle-buttons/SelectedPageButton.svelte';
import { installFakeObservers } from '../test-utils/observers.js';
import RectangleButtons from './RectangleButtons.svelte';

// The tests pass unknown names and attachment keys, so these props have no type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UntypedRectangleButtons = RectangleButtons as Component<any>;

function render(props: Record<PropertyKey, unknown> = {}) {
	const component = mount(UntypedRectangleButtons, { target: document.body, props });
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

// RectangleButtons.tsx:62-93. The ten Neuform isolated buttons and their effect definitions.
const NEUFORM_VARIANTS: [RectangleButtonVariant, keyof typeof EFFECTS][] = [
	['launch-button', 'launchButton'],
	['dot-border-button', 'dotBorderButton'],
	['floating-dots-cta', 'floatingDotsCta'],
	['sliding-text-cta', 'slidingTextCta'],
	['gradient-beam-cta', 'gradientBeamCta'],
	['gradient-pill-button', 'gradientPillButton'],
	['generate-button', 'generateButton'],
	['glassmorphism-cta', 'glassmorphismCta'],
	['spinning-border-button', 'spinningBorderButton'],
	['gradient-cta', 'gradientCta']
];

// RectangleButtons.tsx:599-635: variant, theme, button classes, button text.
const PAGE_VARIANTS: [RectangleButtonVariant, string, string[], string][] = [
	['trochil-signal', 'trochil', ['threeui-page-button', 'threeui-page-button--trochil'], 'Request access'],
	['attune-thermal', 'attune', ['threeui-page-button', 'threeui-page-button--attune'], 'Start free'],
	['tideform-outline', 'tideform', ['threeui-page-button', 'threeui-page-button--tideform'], 'See the work'],
	[
		'understory-arrow-pill',
		'understory',
		['threeui-page-button', 'threeui-page-button--arrow-pill', 'threeui-page-button--understory'],
		'Begin'
	],
	[
		'meridian-keycap-primary',
		'meridian',
		['threeui-page-button', 'threeui-page-button--meridian', 'threeui-page-button--meridian-primary'],
		'Start free'
	],
	[
		'meridian-keycap-secondary',
		'meridian',
		['threeui-page-button', 'threeui-page-button--meridian'],
		'Book a walkthrough'
	],
	[
		'halvorsen-arrow-pill',
		'halvorsen',
		['threeui-page-button', 'threeui-page-button--arrow-pill', 'threeui-page-button--halvorsen'],
		'See the work'
	],
	[
		'aster-glass-access',
		'aster',
		['threeui-page-button', 'threeui-page-button--aster', 'threeui-page-button--aster-access'],
		'Get access'
	],
	[
		'aster-glass-arrow',
		'aster',
		['threeui-page-button', 'threeui-page-button--aster', 'threeui-page-button--aster-arrow'],
		'Start free'
	]
];

// The LumenCta options. Only the two Lumen variants read them.
const LUMEN_OPTIONS = { label: 'Go', ring: false, disabled: true, type: 'submit' };

/** The scoping class that Svelte adds is not part of the React markup. */
function reactClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

beforeEach(() => {
	installFakeObservers();
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('RectangleButtons variant lookup', () => {
	test('has the 22 React variants', () => {
		expect(Object.keys(RECTANGLE_BUTTON_VARIANTS)).toHaveLength(22);
		for (const [variant] of [...NEUFORM_VARIANTS, ...PAGE_VARIANTS]) {
			expect(resolveRectangleButtonVariant(variant)).toBe(variant);
		}
	});

	test.each(['ice', 'toString', 'constructor', '__proto__', 'hasOwnProperty'])('%s falls back to dark-pill', (name) => {
		expect(resolveRectangleButtonVariant(name)).toBe('dark-pill');
	});
});

describe('RectangleButtons dark-pill', () => {
	test('is the default and renders the dark glass button', () => {
		const { component, root } = render();

		expect(reactClasses(root)).toEqual(['section-element', 'section-element--glass-button']);
		expect(root.dataset.mode).toBe('dark');
		expect(root.querySelector('.section-button__title')!.textContent).toBe('Sign up');
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test.each([
		['light', 'light'],
		['dark', 'dark'],
		['toString', 'dark']
	])('mode %s gives data-mode %s', (mode, expected) => {
		const { component, root } = render({ variant: 'dark-pill', mode });

		expect(root.dataset.mode).toBe(expected);
		unmount(component);
	});

	test('passes class, style and attributes, and keeps every option off the root', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			class: 'probe',
			style: 'margin: 3px',
			id: 'pill',
			hue: 20,
			saturation: 2,
			brightness: 0.5,
			onclick,
			...LUMEN_OPTIONS
		});

		expect(reactClasses(root)).toEqual(['section-element', 'section-element--glass-button', 'probe']);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('pill');
		for (const name of ['hue', 'saturation', 'brightness', 'label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		// React DarkGlassButton took no onClick.
		root.querySelector('button')!.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});

	test.each(['ice', 'toString', 'constructor'])('shows the dark pill for the unknown name %s', (variant) => {
		const { component, root } = render({ variant });

		expect(root.classList.contains('section-element--glass-button')).toBe(true);
		unmount(component);
	});
});

describe('RectangleButtons Lumen variants', () => {
	test.each([
		['lumen-cta', 'primary'],
		['lumen-cta-ghost', 'ghost']
	])('%s renders LumenCta with the variant %s', (variant, lumenVariant) => {
		const { component, root } = render({ variant });

		expect(reactClasses(root)).toEqual(['lumen-cta', 'lumen-cta--dark']);
		expect(root.dataset.variant).toBe(lumenVariant);
		expect(root.querySelector('button')!.classList.contains('lumen-cta__button--ghost')).toBe(lumenVariant === 'ghost');
		unmount(component);
	});

	test('passes every other prop to LumenCta', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			variant: 'lumen-cta',
			mode: 'light',
			hue: 20,
			class: 'probe',
			onclick,
			label: 'Go',
			ring: false,
			type: 'submit'
		});
		const button = root.querySelector('button')!;

		expect(reactClasses(root)).toEqual(['lumen-cta', 'lumen-cta--light', 'probe']);
		expect(root.style.getPropertyValue('--lumen-cta-hue')).toBe('20deg');
		expect(button.textContent!.trim()).toBe('Go');
		expect(button.type).toBe('submit');
		expect(root.querySelector('.lumen-cta__ring')).toBeNull();
		button.click();
		expect(onclick).toHaveBeenCalledOnce();
		unmount(component);
	});
});

describe('RectangleButtons Neuform variants', () => {
	test.each(NEUFORM_VARIANTS)('%s renders the isolated effect %s', (variant, key) => {
		const { component, root } = render({ variant, hue: 20, class: 'probe', mode: 'light' });
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(EFFECTS[key].title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect(root.classList.contains('neuform-frame')).toBe(true);
		expect(root.classList.contains('probe')).toBe(true);
		expect(root.dataset.mode).toBe('light');
		unmount(component);
	});

	test('keeps the LumenCta options off the frame root', () => {
		const onclick = vi.fn();
		const { component, root } = render({ variant: 'launch-button', onclick, ...LUMEN_OPTIONS });

		for (const name of ['label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		root.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});
});

describe('RectangleButtons page-button variants', () => {
	test.each(PAGE_VARIANTS)('%s renders the %s stage and its button', (variant, theme, classes, text) => {
		const { component, root } = render({ variant });
		const button = root.querySelector('button')!;

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', `threeui-page-button-stage--${theme}`]);
		expect(root.dataset.mode).toBe('dark');
		expect(root.dataset.variant).toBe(variant);
		expect(root.children).toHaveLength(1);
		expect(reactClasses(button)).toEqual(classes);
		expect(button.type).toBe('button');
		expect(button.textContent).toBe(text);
		unmount(component);
	});

	test.each([
		['attune-thermal', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['tideform-outline', '0 0 21 9', 'M0 4.5h18M14.5 1.2 18.3 4.5l-3.8 3.3'],
		['understory-arrow-pill', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['halvorsen-arrow-pill', '0 0 12 12', 'M3 1.5 8 6 3 10.5'],
		['aster-glass-arrow', '0 0 12 12', 'M2 6h8M6.6 2.6 10 6 6.6 9.4']
	])('%s draws the React arrow icon', (variant, viewBox, path) => {
		const { component, root } = render({ variant });
		const svg = root.querySelector('button svg')!;

		expect(svg.getAttribute('viewBox')).toBe(viewBox);
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(svg.querySelector('path')!.getAttribute('d')).toBe(path);
		unmount(component);
	});

	test.each(['trochil-signal', 'aster-glass-access', 'meridian-keycap-primary', 'meridian-keycap-secondary'])(
		'%s has no arrow icon',
		(variant) => {
			const { component, root } = render({ variant });

			expect(root.querySelector('svg')).toBeNull();
			unmount(component);
		}
	);

	test('puts the arrow of the arrow pills in a disc, and the aster arrow in a chip', () => {
		const pill = render({ variant: 'understory-arrow-pill' });
		expect(pill.root.querySelector('.threeui-page-button__disc > svg')).not.toBeNull();
		unmount(pill.component);

		const aster = render({ variant: 'aster-glass-arrow' });
		expect(aster.root.querySelector('.threeui-page-button__chip > svg')).not.toBeNull();
		unmount(aster.component);
	});

	test('puts an empty LED in front of the meridian label', () => {
		const { component, root } = render({ variant: 'meridian-keycap-secondary' });
		const [led, label] = root.querySelector('button')!.children;

		expect(reactClasses(led)).toEqual(['threeui-page-button__led']);
		expect(led.childNodes).toHaveLength(0);
		expect(label.textContent).toBe('Book a walkthrough');
		unmount(component);
	});

	test.each(['light', 'toString'])('passes the mode %s to data-mode without a check, as React did', (mode) => {
		const { component, root } = render({ variant: 'tideform-outline', mode });

		expect(root.dataset.mode).toBe(mode);
		unmount(component);
	});

	test('passes class, style and attributes, and keeps every option off the stage', () => {
		const onclick = vi.fn();
		const { component, root } = render({
			variant: 'aster-glass-access',
			class: 'probe',
			style: 'margin: 3px',
			id: 'stage',
			hue: 20,
			onclick,
			...LUMEN_OPTIONS
		});

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--aster', 'probe']);
		expect(root.style.margin).toBe('3px');
		expect(root.id).toBe('stage');
		for (const name of ['hue', 'label', 'ring', 'disabled', 'type']) {
			expect(root.hasAttribute(name)).toBe(false);
		}
		root.querySelector('button')!.click();
		expect(onclick).not.toHaveBeenCalled();
		unmount(component);
	});

	test('runs an attachment on the stage', () => {
		const attach = vi.fn();
		const { component, root } = render({ variant: 'trochil-signal', [createAttachmentKey()]: attach });

		expect(attach).toHaveBeenCalledWith(root);
		unmount(component);
	});

	test('keeps one stage when the page variant changes', () => {
		const props = $state<{ variant: RectangleButtonVariant }>({ variant: 'trochil-signal' });
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();
		const stage = document.body.firstElementChild!;

		props.variant = 'halvorsen-arrow-pill';
		flushSync();

		expect(document.body.firstElementChild).toBe(stage);
		expect(reactClasses(stage)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--halvorsen']);
		expect(stage.querySelector('button')!.textContent).toBe('See the work');
		unmount(component);
	});

	test('follows a change of mode', () => {
		const props = $state<{ variant: RectangleButtonVariant; mode: 'light' | 'dark' }>({
			variant: 'understory-arrow-pill',
			mode: 'dark'
		});
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();

		props.mode = 'light';
		flushSync();

		expect((document.body.firstElementChild as HTMLElement).dataset.mode).toBe('light');
		unmount(component);
	});

	test('swaps the dark pill for a Neuform frame and back', () => {
		const props = $state<{ variant: RectangleButtonVariant }>({ variant: 'dark-pill' });
		const component = mount(RectangleButtons, { target: document.body, props });
		flushSync();

		props.variant = 'gradient-cta';
		flushSync();
		expect(document.body.querySelector('iframe')!.title).toBe(EFFECTS.gradientCta.title);

		props.variant = 'dark-pill';
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('.section-element--glass-button')).not.toBeNull();
		unmount(component);
	});
});

describe('SelectedPageButton', () => {
	test('with no button variant, renders the trochil stage with no button, as React did', () => {
		const component = mount(SelectedPageButton, { target: document.body, props: {} as never });
		flushSync();
		const root = document.body.firstElementChild as HTMLElement;

		expect(reactClasses(root)).toEqual(['threeui-page-button-stage', 'threeui-page-button-stage--trochil']);
		expect(root.children).toHaveLength(0);
		unmount(component);
	});
});

describe('package root', () => {
	test('exports RectangleButtons and not its internal components', () => {
		expect('RectangleButtons' in lib).toBe(true);
		expect('SelectedPageButton' in lib).toBe(false);
		expect('DarkGlassButton' in lib).toBe(false);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/rectangle-buttons.svelte.test.ts`

Expected: the file fails, because `../dom/rectangle-buttons/collection.js` does not exist.

- [ ] **Step 3: Write `SelectedPageButton.svelte`**

Create `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte`. The markup is `RectangleButtons.tsx:587-648`, element for element. The `<style>` block is `RectangleButtons.tsx:112-580`, verbatim, with no indent, as in React. Ruling 3 explains the snippet, and ruling 4 explains the style block.

```svelte
<script lang="ts" module>
	import type { SelectedPageButtonVariant } from './collection.js';

	// RectangleButtons.tsx:596-635. The theme class of each variant. React started from 'trochil'.
	const THEMES: Record<SelectedPageButtonVariant, string> = {
		'trochil-signal': 'trochil',
		'attune-thermal': 'attune',
		'tideform-outline': 'tideform',
		'understory-arrow-pill': 'understory',
		'meridian-keycap-primary': 'meridian',
		'meridian-keycap-secondary': 'meridian',
		'halvorsen-arrow-pill': 'halvorsen',
		'aster-glass-access': 'aster',
		'aster-glass-arrow': 'aster'
	};
</script>

<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { EffectMode } from '../../neuform/isolated.js';

	// RectangleButtons.tsx:583-585. The attributes of the root element replace className and style.
	type Props = { variant: SelectedPageButtonVariant; mode?: EffectMode } & Omit<
		HTMLAttributes<HTMLDivElement>,
		'children'
	>;

	let { variant, mode = 'dark', class: className, style, ...attrs }: Props = $props();

	const theme = $derived(Object.hasOwn(THEMES, variant) ? THEMES[variant] : 'trochil');
</script>

<!-- RectangleButtons.tsx:587-593 -->
{#snippet arrowIcon(long = false)}
	{#if long}
		<svg viewBox="0 0 21 9" aria-hidden="true"><path d="M0 4.5h18M14.5 1.2 18.3 4.5l-3.8 3.3" /></svg>
	{:else}
		<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5 8 6 3 10.5" /></svg>
	{/if}
{/snippet}

<!-- RectangleButtons.tsx:599-647. The <style> child of React (line 644) is the <style> block below. -->
<div
	{...attrs}
	class={['threeui-page-button-stage', `threeui-page-button-stage--${theme}`, className]}
	data-mode={mode}
	data-variant={variant}
	{style}
>
	{#if variant === 'trochil-signal'}
		<button class="threeui-page-button threeui-page-button--trochil" type="button"><span>Request access</span></button>
	{:else if variant === 'attune-thermal'}
		<button class="threeui-page-button threeui-page-button--attune" type="button"><span>Start free</span>{@render arrowIcon()}</button>
	{:else if variant === 'tideform-outline'}
		<button class="threeui-page-button threeui-page-button--tideform" type="button"><span>See the work</span>{@render arrowIcon(true)}</button>
	{:else if variant === 'understory-arrow-pill'}
		<button class="threeui-page-button threeui-page-button--arrow-pill threeui-page-button--understory" type="button"><span>Begin</span><span class="threeui-page-button__disc">{@render arrowIcon()}</span></button>
	{:else if variant === 'meridian-keycap-primary'}
		<button class="threeui-page-button threeui-page-button--meridian threeui-page-button--meridian-primary" type="button"><span class="threeui-page-button__led"></span><span>Start free</span></button>
	{:else if variant === 'meridian-keycap-secondary'}
		<button class="threeui-page-button threeui-page-button--meridian" type="button"><span class="threeui-page-button__led"></span><span>Book a walkthrough</span></button>
	{:else if variant === 'halvorsen-arrow-pill'}
		<button class="threeui-page-button threeui-page-button--arrow-pill threeui-page-button--halvorsen" type="button"><span>See the work</span><span class="threeui-page-button__disc">{@render arrowIcon()}</span></button>
	{:else if variant === 'aster-glass-access'}
		<button class="threeui-page-button threeui-page-button--aster threeui-page-button--aster-access" type="button"><span>Get access</span></button>
	{:else if variant === 'aster-glass-arrow'}
		<button class="threeui-page-button threeui-page-button--aster threeui-page-button--aster-arrow" type="button"><span>Start free</span><span class="threeui-page-button__chip"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.6 2.6 10 6 6.6 9.4" /></svg></span></button>
	{/if}
</div>

<style>
.threeui-page-button-stage {
  --threeui-page-ink: #fff;
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  min-height: 240px;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  background: #050505;
  color: var(--threeui-page-ink);
  font-family: Inter, "Helvetica Neue", Helvetica, Arial, sans-serif;
}
.threeui-page-button-stage::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}
.threeui-page-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  font: inherit;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-font-smoothing: antialiased;
}
.threeui-page-button:focus-visible {
  outline: 2px solid var(--threeui-page-ink);
  outline-offset: 5px;
}
.threeui-page-button-stage--trochil {
  background: #030303;
}
.threeui-page-button-stage--trochil::before {
  background: radial-gradient(circle at 71% 49%, rgba(251, 215, 54, .18), transparent 31%);
  opacity: .72;
}
.threeui-page-button--trochil {
  height: 52px;
  padding: 0 30px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, .27);
  background: linear-gradient(180deg, rgba(255, 255, 255, .07), rgba(0, 0, 0, .36));
  box-shadow: 0 15px 36px rgba(0, 0, 0, .48), inset 0 1px rgba(255, 255, 255, .08);
  color: rgba(255, 255, 255, .82);
  font-size: 14px;
  font-weight: 500;
  transition: border-color .28s ease, color .28s ease, transform .28s ease, box-shadow .28s ease;
}
.threeui-page-button--trochil::before {
  content: "";
  position: absolute;
  inset: -1px;
  background: linear-gradient(105deg, transparent 17%, rgba(251, 215, 54, .25) 48%, transparent 76%);
  transform: translateX(-125%);
  transition: transform .65s cubic-bezier(.22, .61, .36, 1);
}
.threeui-page-button--trochil span { position: relative; }
.threeui-page-button--trochil:hover {
  border-color: rgba(251, 215, 54, .58);
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 18px 42px rgba(0, 0, 0, .58), 0 0 24px rgba(251, 215, 54, .12);
}
.threeui-page-button--trochil:hover::before { transform: translateX(125%); }
.threeui-page-button-stage--attune {
  background: #070709;
}
.threeui-page-button-stage--attune::before {
  background: radial-gradient(circle at 50% 50%, rgba(255, 122, 20, .12), transparent 32%);
}
.threeui-page-button--attune {
  gap: 10px;
  height: 52px;
  padding: 0 22px;
  border-radius: 11px;
  background: linear-gradient(180deg, #ffa347 0%, #ff7a14 48%, #f2610a 100%);
  box-shadow: inset 0 1px rgba(255, 255, 255, .26), 0 8px 28px rgba(255, 122, 20, .28);
  color: #1a0e04;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: .012em;
  transition: filter .18s ease, transform .18s ease, box-shadow .18s ease;
}
.threeui-page-button--attune svg { width: 8px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.7; }
.threeui-page-button--attune:hover { filter: brightness(1.09); transform: translateY(-2px); box-shadow: inset 0 1px rgba(255, 255, 255, .34), 0 12px 34px rgba(255, 122, 20, .36); }
.threeui-page-button--attune:active { transform: translateY(1px); }
.threeui-page-button-stage--tideform {
  background: #16181a;
  font-family: "Roboto Mono", "SFMono-Regular", Consolas, monospace;
}
.threeui-page-button-stage--tideform::before {
  background: radial-gradient(ellipse at 76% 44%, rgba(255, 122, 24, .12), transparent 34%);
}
.threeui-page-button--tideform {
  gap: 18px;
  padding: 17px 24px;
  border: 1px solid rgba(255, 255, 255, .22);
  background: rgba(255, 255, 255, .055);
  box-shadow: inset 0 1px rgba(255, 255, 255, .035);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
  transition: border-color .25s ease, background-color .25s ease, color .25s ease;
}
.threeui-page-button--tideform svg { width: 21px; height: 9px; fill: none; stroke: currentColor; stroke-width: 1.25; transition: transform .25s cubic-bezier(.2, .8, .2, 1); }
.threeui-page-button--tideform:hover { border-color: #ff7a18; color: #ff7a18; background: rgba(255, 122, 24, .14); }
.threeui-page-button--tideform:hover svg { transform: translateX(4px); }
.threeui-page-button-stage--understory {
  --threeui-page-ink: #27222d;
  background: #f2efe7;
  color: #27222d;
}
.threeui-page-button-stage--understory::before {
  background: none;
}
.threeui-page-button--arrow-pill {
  gap: 18px;
  height: 54px;
  padding: 0 11px 0 36px;
  border-radius: 999px;
  font-size: 17px;
  letter-spacing: -.005em;
  transition: background .3s ease, transform .3s ease, color .3s ease;
}
.threeui-page-button--arrow-pill .threeui-page-button__disc {
  display: grid;
  width: 32px;
  height: 32px;
  flex: none;
  place-items: center;
  border-radius: 50%;
}
.threeui-page-button--arrow-pill svg { width: 11px; height: 11px; fill: none; stroke: currentColor; stroke-width: 2; transition: transform .3s ease; }
.threeui-page-button--arrow-pill:hover { transform: translateY(-2px); }
.threeui-page-button--arrow-pill:hover svg { transform: translateX(2px); }
.threeui-page-button--understory {
  background: #9b78d0;
  color: #fff;
  box-shadow: 0 14px 30px rgba(82, 53, 112, .18);
}
.threeui-page-button--understory .threeui-page-button__disc { background: #f6f3ed; color: #9b78d0; }
.threeui-page-button--understory:hover { background: #8d69c5; }
.threeui-page-button-stage--halvorsen {
  background: #111113;
}
.threeui-page-button-stage--halvorsen::before {
  background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, .06), transparent 35%);
}
.threeui-page-button--halvorsen {
  background: #f0eee7;
  color: #111113;
  box-shadow: 0 14px 34px rgba(0, 0, 0, .32);
}
.threeui-page-button--halvorsen .threeui-page-button__disc { background: #111113; color: #f0eee7; }
.threeui-page-button--halvorsen:hover { background: #fff; }
.threeui-page-button-stage--meridian {
  background: #04070d;
}
.threeui-page-button-stage--meridian::before {
  background: radial-gradient(circle at 50% 44%, rgba(77, 163, 255, .13), transparent 34%);
}
.threeui-page-button--meridian {
  height: 62px;
  padding: 0 30px;
  border-radius: 15px;
  flex-shrink: 0;
  background: #0c1017;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .07);
}
.threeui-page-button--meridian::before {
  content: "";
  position: absolute;
  inset: 3px 4px 9px;
  border-radius: 12px;
  background: linear-gradient(180deg, #2a3142, #1c2230);
  box-shadow: 0 5px 0 #080b11, 0 9px 15px -2px rgba(0, 0, 0, .62), inset 0 1px rgba(255, 255, 255, .11);
  transition: transform .13s cubic-bezier(.22, .61, .36, 1), box-shadow .13s cubic-bezier(.22, .61, .36, 1);
}
.threeui-page-button--meridian > span:not(.threeui-page-button__led) {
  position: relative;
  z-index: 1;
  color: #dde5f2;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -.005em;
}
.threeui-page-button--meridian .threeui-page-button__led {
  position: absolute;
  z-index: 1;
  top: 12px;
  left: 50%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(255, 255, 255, .16);
  transform: translateX(-50%);
  transition: background .22s ease, box-shadow .22s ease;
}
.threeui-page-button--meridian:hover::before { transform: translateY(4px); box-shadow: 0 1px 0 #080b11, 0 3px 8px -2px rgba(0, 0, 0, .55), inset 0 1px rgba(255, 255, 255, .11); }
.threeui-page-button--meridian:hover .threeui-page-button__led { background: #4da3ff; box-shadow: 0 0 7px #4da3ff; }
.threeui-page-button--meridian-primary { background: #050f1c; box-shadow: inset 0 0 0 1px rgba(77, 163, 255, .22); }
.threeui-page-button--meridian-primary::before { background: linear-gradient(180deg, #6db6ff, #2e85e8); box-shadow: 0 5px 0 #0b4a86, 0 9px 18px -2px rgba(21, 88, 158, .5), inset 0 1px rgba(255, 255, 255, .5); }
.threeui-page-button--meridian-primary > span:not(.threeui-page-button__led) { color: #04182f; }
.threeui-page-button--meridian-primary .threeui-page-button__led { background: rgba(4, 24, 47, .3); }
.threeui-page-button--meridian-primary:hover::before { box-shadow: 0 1px 0 #0b4a86, 0 3px 10px -2px rgba(21, 88, 158, .45), inset 0 1px rgba(255, 255, 255, .5); }
.threeui-page-button--meridian-primary:hover .threeui-page-button__led { background: #04182f; box-shadow: 0 0 6px rgba(4, 24, 47, .55); }
.threeui-page-button-stage--aster {
  background: #101010;
  font-family: "Roboto Flex", "Arial Narrow", Inter, "Helvetica Neue", Helvetica, Arial, sans-serif;
}
.threeui-page-button-stage--aster::before {
  background:
    radial-gradient(circle at 64% 42%, rgba(255, 255, 255, .07), transparent 21%),
    radial-gradient(circle at 38% 62%, rgba(255, 255, 255, .035), transparent 27%);
}
.threeui-page-button--aster {
  height: 52px;
  border-radius: 12px;
  isolation: isolate;
  background: rgba(255, 255, 255, .055);
  color: #f1f1f1;
  font-size: 17px;
  font-variation-settings: "wdth" 100, "opsz" 14;
  letter-spacing: -.004em;
  box-shadow: 0 12px 34px -22px rgba(255, 255, 255, .35);
  backdrop-filter: blur(16px) saturate(1.25);
  -webkit-backdrop-filter: blur(16px) saturate(1.25);
  transition: transform .5s cubic-bezier(.22, 1, .36, 1), background .4s ease, color .4s ease, box-shadow .5s cubic-bezier(.22, 1, .36, 1);
}
.threeui-page-button--aster::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(148deg, rgba(255, 255, 255, .72), rgba(255, 255, 255, .16) 34%, rgba(255, 255, 255, .05) 58%, rgba(255, 255, 255, .34));
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  pointer-events: none;
  transition: filter .45s cubic-bezier(.22, 1, .36, 1);
}
.threeui-page-button--aster::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, .13), transparent 46%);
  pointer-events: none;
}
.threeui-page-button--aster > span { position: relative; z-index: 1; }
.threeui-page-button--aster:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, .15);
  color: #fff;
  box-shadow: 0 8px 26px -12px rgba(255, 255, 255, .42);
}
.threeui-page-button--aster:hover::before { filter: brightness(1.55); }
.threeui-page-button--aster:active { transform: translateY(0); }
.threeui-page-button--aster-access { padding: 0 31px; }
.threeui-page-button--aster-arrow { gap: 17px; padding: 0 7px 0 22px; }
.threeui-page-button--aster-arrow .threeui-page-button__chip {
  display: grid;
  width: 34px;
  height: 34px;
  flex: none;
  place-items: center;
  border-radius: 9px;
  background: rgba(255, 255, 255, .10);
}
.threeui-page-button--aster-arrow .threeui-page-button__chip::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(150deg, rgba(255, 255, 255, .75), rgba(255, 255, 255, .10) 62%, rgba(255, 255, 255, .42));
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  pointer-events: none;
}
.threeui-page-button--aster-arrow svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform .5s cubic-bezier(.22, 1, .36, 1);
}
.threeui-page-button--aster-arrow:hover svg { transform: translateX(2px); }

/* ---------------------------------------------------------------- *
   The other ground

   Eight of these treatments were drawn on their page's dark ground and
   Understory on its paper one, so the opposite mode is a re-tone rather
   than a wash: the stage takes the other ground, and every value that
   ground would swallow — edge, ink, sheen, cast shadow — is restated at
   the weight it was authored to read at. Geometry and motion never move.
 * ---------------------------------------------------------------- */
.threeui-page-button-stage[data-mode="light"] { --threeui-page-ink: #14161a; }

/* Trochil — the amber signal sheen, now over warm paper */
.threeui-page-button-stage--trochil[data-mode="light"] { background: #f5f3ee; }
.threeui-page-button-stage--trochil[data-mode="light"]::before {
  background: radial-gradient(circle at 71% 49%, rgba(196, 142, 6, .22), transparent 31%);
  opacity: .9;
}
.threeui-page-button-stage--trochil[data-mode="light"] .threeui-page-button--trochil {
  border-color: rgba(20, 19, 14, .22);
  background: linear-gradient(180deg, rgba(255, 255, 255, .95), rgba(20, 19, 14, .05));
  box-shadow: 0 14px 30px rgba(20, 19, 14, .13), inset 0 1px rgba(255, 255, 255, .9);
  color: rgba(20, 19, 14, .78);
}
.threeui-page-button-stage--trochil[data-mode="light"] .threeui-page-button--trochil::before {
  background: linear-gradient(105deg, transparent 17%, rgba(196, 142, 6, .3) 48%, transparent 76%);
}
.threeui-page-button-stage--trochil[data-mode="light"] .threeui-page-button--trochil:hover {
  border-color: rgba(176, 126, 4, .62);
  color: #14130e;
  box-shadow: 0 18px 38px rgba(20, 19, 14, .17), 0 0 22px rgba(196, 142, 6, .2);
}

/* Attune — the thermal cap already carries its own ink, so only the ground
   and the cast heat change */
.threeui-page-button-stage--attune[data-mode="light"] { background: #faf4ee; }
.threeui-page-button-stage--attune[data-mode="light"]::before {
  background: radial-gradient(circle at 50% 50%, rgba(255, 122, 20, .18), transparent 32%);
}
.threeui-page-button-stage--attune[data-mode="light"] .threeui-page-button--attune {
  box-shadow: inset 0 1px rgba(255, 255, 255, .5), 0 8px 24px rgba(226, 92, 6, .28);
}
.threeui-page-button-stage--attune[data-mode="light"] .threeui-page-button--attune:hover {
  box-shadow: inset 0 1px rgba(255, 255, 255, .58), 0 12px 30px rgba(226, 92, 6, .34);
}

/* Tideform — the outline drops to graphite and the hot state to a deeper
   orange, which is where it clears text contrast on paper */
.threeui-page-button-stage--tideform[data-mode="light"] { background: #eeece7; --threeui-page-ink: #16181a; }
.threeui-page-button-stage--tideform[data-mode="light"]::before {
  background: radial-gradient(ellipse at 76% 44%, rgba(214, 96, 12, .16), transparent 34%);
}
.threeui-page-button-stage--tideform[data-mode="light"] .threeui-page-button--tideform {
  border-color: rgba(22, 24, 26, .26);
  background: rgba(22, 24, 26, .035);
  box-shadow: inset 0 1px rgba(255, 255, 255, .7);
  color: #16181a;
}
.threeui-page-button-stage--tideform[data-mode="light"] .threeui-page-button--tideform:hover {
  border-color: #c25a0c;
  background: rgba(194, 90, 12, .1);
  color: #b4530b;
}

/* Understory runs the other way: the violet capsule is the constant, and
   dark mode is the ground it was never given */
.threeui-page-button-stage--understory[data-mode="dark"] {
  --threeui-page-ink: #ece7e0;
  background: #17141b;
  color: #ece7e0;
}
.threeui-page-button-stage--understory[data-mode="dark"]::before {
  background: radial-gradient(circle at 50% 50%, rgba(155, 120, 208, .16), transparent 34%);
}
.threeui-page-button-stage--understory[data-mode="dark"] .threeui-page-button--understory {
  background: #a482d9;
  box-shadow: 0 16px 34px rgba(0, 0, 0, .5);
}
.threeui-page-button-stage--understory[data-mode="dark"] .threeui-page-button--understory:hover { background: #b08fe2; }

/* Halvorsen is a maximum-contrast pill, so on paper it inverts rather than
   fades — the capsule takes the ink and the endcap takes the paper */
.threeui-page-button-stage--halvorsen[data-mode="light"] { background: #eeece5; }
.threeui-page-button-stage--halvorsen[data-mode="light"]::before {
  background: radial-gradient(circle at 50% 50%, rgba(17, 17, 19, .05), transparent 35%);
}
.threeui-page-button-stage--halvorsen[data-mode="light"] .threeui-page-button--halvorsen {
  background: #111113;
  box-shadow: 0 14px 30px rgba(17, 17, 19, .22);
  color: #f0eee7;
}
.threeui-page-button-stage--halvorsen[data-mode="light"] .threeui-page-button--halvorsen .threeui-page-button__disc {
  background: #f0eee7;
  color: #111113;
}
.threeui-page-button-stage--halvorsen[data-mode="light"] .threeui-page-button--halvorsen:hover { background: #000; }

/* Meridian — the keycap keeps its travel and its hard base edge; only the
   housing, the cap face, and the legend follow the light ground */
.threeui-page-button-stage--meridian[data-mode="light"] { background: #e9eef5; --threeui-page-ink: #04070d; }
.threeui-page-button-stage--meridian[data-mode="light"]::before {
  background: radial-gradient(circle at 50% 44%, rgba(46, 133, 232, .2), transparent 34%);
}
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian {
  background: #dfe5ee;
  box-shadow: inset 0 0 0 1px rgba(4, 7, 13, .09);
}
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian::before {
  background: linear-gradient(180deg, #fbfcfe, #e3e8f1);
  box-shadow: 0 5px 0 #bcc5d3, 0 9px 15px -2px rgba(4, 7, 13, .2), inset 0 1px #fff;
}
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian > span:not(.threeui-page-button__led) { color: #1d2532; }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian .threeui-page-button__led { background: rgba(4, 7, 13, .18); }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian:hover::before { box-shadow: 0 1px 0 #bcc5d3, 0 3px 8px -2px rgba(4, 7, 13, .18), inset 0 1px #fff; }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian:hover .threeui-page-button__led { background: #2e85e8; box-shadow: 0 0 7px #2e85e8; }
/* the primary cap stays blue on both grounds, so it is restated after the
   secondary block rather than inheriting it */
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary {
  background: #dbe7f6;
  box-shadow: inset 0 0 0 1px rgba(46, 133, 232, .3);
}
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary::before {
  background: linear-gradient(180deg, #6db6ff, #2e85e8);
  box-shadow: 0 5px 0 #1d6dc4, 0 9px 18px -2px rgba(21, 88, 158, .32), inset 0 1px rgba(255, 255, 255, .5);
}
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary > span:not(.threeui-page-button__led) { color: #04182f; }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary .threeui-page-button__led { background: rgba(4, 24, 47, .3); }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary:hover::before { box-shadow: 0 1px 0 #1d6dc4, 0 3px 10px -2px rgba(21, 88, 158, .3), inset 0 1px rgba(255, 255, 255, .5); }
.threeui-page-button-stage--meridian[data-mode="light"] .threeui-page-button--meridian-primary:hover .threeui-page-button__led { background: #04182f; box-shadow: 0 0 6px rgba(4, 24, 47, .55); }

/* Aster — the glass is a white edge lit from one corner, so on paper the
   whole build flips to graphite and the hover brightening becomes darkening */
.threeui-page-button-stage--aster[data-mode="light"] { background: #eceae7; --threeui-page-ink: #101010; }
.threeui-page-button-stage--aster[data-mode="light"]::before {
  background:
    radial-gradient(circle at 64% 42%, rgba(16, 16, 16, .06), transparent 21%),
    radial-gradient(circle at 38% 62%, rgba(16, 16, 16, .035), transparent 27%);
}
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster {
  background: rgba(16, 16, 16, .05);
  box-shadow: 0 14px 34px -22px rgba(16, 16, 16, .55);
  color: #16181a;
}
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster::before {
  background: linear-gradient(148deg, rgba(16, 16, 16, .45), rgba(16, 16, 16, .12) 34%, rgba(16, 16, 16, .05) 58%, rgba(16, 16, 16, .26));
}
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster::after {
  background: linear-gradient(180deg, rgba(255, 255, 255, .8), transparent 46%);
}
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster:hover {
  background: rgba(16, 16, 16, .1);
  box-shadow: 0 8px 26px -12px rgba(16, 16, 16, .3);
  color: #000;
}
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster:hover::before { filter: brightness(.68); }
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster-arrow .threeui-page-button__chip { background: rgba(16, 16, 16, .07); }
.threeui-page-button-stage--aster[data-mode="light"] .threeui-page-button--aster-arrow .threeui-page-button__chip::before {
  background: linear-gradient(150deg, rgba(16, 16, 16, .5), rgba(16, 16, 16, .1) 62%, rgba(16, 16, 16, .3));
}
@media (prefers-reduced-motion: reduce) {
  .threeui-page-button, .threeui-page-button::before, .threeui-page-button svg { transition-duration: .01ms !important; }
}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/dom/rectangle-buttons/SelectedPageButton.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 4: Check that the compiler keeps every rule**

Run:

```bash
node -e "
const { compile } = require('svelte/compiler');
const source = require('fs').readFileSync('src/lib/dom/rectangle-buttons/SelectedPageButton.svelte', 'utf8');
const result = compile(source, { filename: 'SelectedPageButton.svelte', runes: true, css: 'external' });
console.log('warnings', JSON.stringify(result.warnings.map((w) => w.code)));
console.log('unused', (result.css.code.match(/unused/gi) || []).length);
"
```

Expected output:

```text
warnings []
unused 0
```

The compiler marks a removed rule with a comment that holds the word `unused`. A count of 0 means that every rule of the React string reaches the output.

- [ ] **Step 5: Check that the style block is the React string**

Run:

```bash
diff <(sed -n 112,580p legacy/src/shaders/rectangle-buttons/RectangleButtons.tsx) \
  <(awk '/^<style>$/{f=1;next}/^<\/style>$/{f=0}f' src/lib/dom/rectangle-buttons/SelectedPageButton.svelte) \
  && echo css verbatim
```

Expected output: `css verbatim`. The block has no `:global()` edit and no deleted rule.

- [ ] **Step 6: Write the collection module**

Create `src/lib/dom/rectangle-buttons/collection.ts`. The two variant unions are React lines 10-45 with single quotes and tabs. The record holds every variant, so the lookup of ruling 7 is one `Object.hasOwn` call. Rulings 8 to 10 explain `rectangleButtonProps`.

```ts
// RectangleButtons.tsx:1-109 and :650-680. The variant record, the variant guard, and the props
// that each variant gets.
import type { Component, ComponentProps } from 'svelte';
import DotBorderButton from '../../components/DotBorderButton.svelte';
import FloatingDotsCta from '../../components/FloatingDotsCta.svelte';
import GenerateButton from '../../components/GenerateButton.svelte';
import GlassmorphismCta from '../../components/GlassmorphismCta.svelte';
import GradientBeamCta from '../../components/GradientBeamCta.svelte';
import GradientCta from '../../components/GradientCta.svelte';
import GradientPillButton from '../../components/GradientPillButton.svelte';
import LaunchButton from '../../components/LaunchButton.svelte';
import LumenCta from '../../components/LumenCta.svelte';
import SlidingTextCta from '../../components/SlidingTextCta.svelte';
import SpinningBorderButton from '../../components/SpinningBorderButton.svelte';
import type { NeuformIsolatedEffectProps } from '../../neuform/isolated.js';
import DarkGlassButton from '../section-elements/DarkGlassButton.svelte';
import SelectedPageButton from './SelectedPageButton.svelte';

// RectangleButtons.tsx:10-32
export type RectangleButtonVariant =
	| 'dark-pill'
	| 'launch-button'
	| 'dot-border-button'
	| 'floating-dots-cta'
	| 'sliding-text-cta'
	| 'gradient-beam-cta'
	| 'gradient-pill-button'
	| 'generate-button'
	| 'glassmorphism-cta'
	| 'spinning-border-button'
	| 'gradient-cta'
	| 'lumen-cta'
	| 'lumen-cta-ghost'
	| 'trochil-signal'
	| 'attune-thermal'
	| 'tideform-outline'
	| 'understory-arrow-pill'
	| 'meridian-keycap-primary'
	| 'meridian-keycap-secondary'
	| 'halvorsen-arrow-pill'
	| 'aster-glass-access'
	| 'aster-glass-arrow';

// RectangleButtons.tsx:34-45
export type SelectedPageButtonVariant = Extract<
	RectangleButtonVariant,
	| 'trochil-signal'
	| 'attune-thermal'
	| 'tideform-outline'
	| 'understory-arrow-pill'
	| 'meridian-keycap-primary'
	| 'meridian-keycap-secondary'
	| 'halvorsen-arrow-pill'
	| 'aster-glass-access'
	| 'aster-glass-arrow'
>;

// RectangleButtons.tsx:52-56. React joined SectionCompositionProps, NeuformIsolatedEffectProps
// and LumenCtaProps. The port takes the LumenCta props from the component, which adds the
// attributes of the root element, class and style included.
export type RectangleButtonsProps = NeuformIsolatedEffectProps &
	Omit<ComponentProps<typeof LumenCta>, 'variant'> & {
		variant?: RectangleButtonVariant;
	};

// RectangleButtons.tsx:58-93. Static imports replace React.lazy.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const RECTANGLE_BUTTON_VARIANTS: Record<RectangleButtonVariant, Component<any>> = {
	'dark-pill': DarkGlassButton,
	'launch-button': LaunchButton,
	'dot-border-button': DotBorderButton,
	'floating-dots-cta': FloatingDotsCta,
	'sliding-text-cta': SlidingTextCta,
	'gradient-beam-cta': GradientBeamCta,
	'gradient-pill-button': GradientPillButton,
	'generate-button': GenerateButton,
	'glassmorphism-cta': GlassmorphismCta,
	'spinning-border-button': SpinningBorderButton,
	'gradient-cta': GradientCta,
	'lumen-cta': LumenCta,
	'lumen-cta-ghost': LumenCta,
	'trochil-signal': SelectedPageButton,
	'attune-thermal': SelectedPageButton,
	'tideform-outline': SelectedPageButton,
	'understory-arrow-pill': SelectedPageButton,
	'meridian-keycap-primary': SelectedPageButton,
	'meridian-keycap-secondary': SelectedPageButton,
	'halvorsen-arrow-pill': SelectedPageButton,
	'aster-glass-access': SelectedPageButton,
	'aster-glass-arrow': SelectedPageButton
};

// RectangleButtons.tsx:95-105
const SELECTED_PAGE_BUTTON_VARIANTS = new Set<RectangleButtonVariant>([
	'trochil-signal',
	'attune-thermal',
	'tideform-outline',
	'understory-arrow-pill',
	'meridian-keycap-primary',
	'meridian-keycap-secondary',
	'halvorsen-arrow-pill',
	'aster-glass-access',
	'aster-glass-arrow'
]);

// RectangleButtons.tsx:107-109
export function isSelectedPageButtonVariant(variant: RectangleButtonVariant): variant is SelectedPageButtonVariant {
	return SELECTED_PAGE_BUTTON_VARIANTS.has(variant);
}

/** An unknown name, such as `toString`, falls back to the React default `dark-pill`. */
export function resolveRectangleButtonVariant(variant: string): RectangleButtonVariant {
	return Object.hasOwn(RECTANGLE_BUTTON_VARIANTS, variant) ? (variant as RectangleButtonVariant) : 'dark-pill';
}

/** The LumenCta options that no other variant reads. */
const LUMEN_ONLY_OPTIONS = ['label', 'ring', 'disabled', 'type', 'onclick'];
/** Every option of the collection. What is left is the attributes of the root element. */
const OPTIONS = ['mode', 'hue', 'saturation', 'brightness', ...LUMEN_ONLY_OPTIONS];

/** A copy of `props` without `keys`. Symbol keys from `{@attach}` stay. */
function without(props: object, keys: readonly string[]): Record<PropertyKey, unknown> {
	const source = props as Record<PropertyKey, unknown>;
	const result: Record<PropertyKey, unknown> = {};
	for (const key of Reflect.ownKeys(source)) {
		if (typeof key === 'string' && keys.includes(key)) continue;
		result[key] = source[key];
	}
	return result;
}

/**
 * The props that `variant` gets, from the collection props without `variant`.
 * React passed `className` and `style` by name. In the port they are part of the attributes.
 */
export function rectangleButtonProps(
	variant: RectangleButtonVariant,
	props: Omit<RectangleButtonsProps, 'variant'>
): Record<PropertyKey, unknown> {
	// RectangleButtons.tsx:651-653
	if (variant === 'dark-pill') {
		return { ...without(props, OPTIONS), mode: props.mode === 'light' ? 'light' : 'dark' };
	}

	// RectangleButtons.tsx:655-661
	if (variant === 'lumen-cta' || variant === 'lumen-cta-ghost') {
		return { ...props, variant: variant === 'lumen-cta-ghost' ? 'ghost' : 'primary' };
	}

	// RectangleButtons.tsx:663-672
	if (isSelectedPageButtonVariant(variant)) {
		return { ...without(props, OPTIONS), variant, mode: props.mode };
	}

	// RectangleButtons.tsx:674-679. React spread every prop, and the Neuform effect read only its
	// own. In the port, an unread prop lands on the frame root, so the LumenCta options stay out.
	return without(props, LUMEN_ONLY_OPTIONS);
}
```

- [ ] **Step 7: Write `RectangleButtons.svelte`**

Create `src/lib/components/RectangleButtons.svelte`. The two lumen variants map to the same component, and so do the nine page buttons. So a change between two of them updates props and keeps the element.

```svelte
<script lang="ts">
	import {
		RECTANGLE_BUTTON_VARIANTS,
		rectangleButtonProps,
		resolveRectangleButtonVariant,
		type RectangleButtonsProps
	} from '../dom/rectangle-buttons/collection.js';

	// RectangleButtons.tsx:650
	let { variant = 'dark-pill', ...props }: RectangleButtonsProps = $props();

	// An unknown name, toString included, shows the default variant.
	const safeVariant = $derived(resolveRectangleButtonVariant(variant));
	const Variant = $derived(RECTANGLE_BUTTON_VARIANTS[safeVariant]);
	const variantProps = $derived(rectangleButtonProps(safeVariant, props));
</script>

<Variant {...variantProps} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/RectangleButtons.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 8: Run the tests**

Run: `npx vitest run --project jsdom src/lib/components/rectangle-buttons.svelte.test.ts`

Expected: 56 tests pass. One test fails: `package root > exports RectangleButtons and not its internal components`. It fails because `src/lib/index.ts` does not export `RectangleButtons` yet. Step 10 adds the export.

- [ ] **Step 9: Add the parity pairs**

Append these 11 objects to the array in `tests/parity/pairs.json`.

The React catalog entry is `rectangle-buttons` in `legacy/src/data/shaders.tsx` (line 7702), in the category `Buttons`. `shaderRoutePath` in `legacy/src/routes.js` makes `/buttons/rectangle-buttons` and `/buttons/rectangle-buttons/<variant id>`. The entry lists all 22 variant ids, so `resolveShaderSelection` accepts each one. With no variant id, the detail page shows the first variant, `dark-pill` (`ShaderDocumentation.tsx:197`). The detail page passes `{ ...variant.props, ...control defaults }` (`ShaderDocumentation.tsx:224`). The control defaults are `mode: "dark"`, `hue: 0`, `saturation: 1` and `brightness: 1`. These equal the defaults of every variant, so each pair keeps only the `variant` prop of its catalog variant.

The roots are the same on both sides, so no pair needs `portSelector`. The page buttons have CSS transitions but no animation, and the frame clock does not control CSS. At rest nothing moves, so the 120 frames change nothing.

```json
	{
		"name": "rectangle-buttons",
		"reference": "/buttons/rectangle-buttons",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".section-element--glass-button",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-trochil-signal",
		"reference": "/buttons/rectangle-buttons/trochil-signal",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "trochil-signal"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-attune-thermal",
		"reference": "/buttons/rectangle-buttons/attune-thermal",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "attune-thermal"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-tideform-outline",
		"reference": "/buttons/rectangle-buttons/tideform-outline",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "tideform-outline"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-understory-arrow-pill",
		"reference": "/buttons/rectangle-buttons/understory-arrow-pill",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "understory-arrow-pill"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-meridian-keycap-primary",
		"reference": "/buttons/rectangle-buttons/meridian-keycap-primary",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "meridian-keycap-primary"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-meridian-keycap-secondary",
		"reference": "/buttons/rectangle-buttons/meridian-keycap-secondary",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "meridian-keycap-secondary"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-halvorsen-arrow-pill",
		"reference": "/buttons/rectangle-buttons/halvorsen-arrow-pill",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "halvorsen-arrow-pill"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-aster-glass-access",
		"reference": "/buttons/rectangle-buttons/aster-glass-access",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "aster-glass-access"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-aster-glass-arrow",
		"reference": "/buttons/rectangle-buttons/aster-glass-arrow",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".threeui-page-button-stage",
		"props": {
			"variant": "aster-glass-arrow"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "rectangle-buttons-lumen-cta-ghost",
		"reference": "/buttons/rectangle-buttons/lumen-cta-ghost",
		"port": "/dev/dom/rectangle-buttons",
		"selector": ".lumen-cta",
		"props": {
			"variant": "lumen-cta-ghost"
		},
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Run: `node -e "JSON.parse(require('fs').readFileSync('tests/parity/pairs.json','utf8')); console.log('valid')"`

Expected output: `valid`.

- [ ] **Step 10: Add the shared rows**

At the end of `src/lib/index.ts`, add:

```ts
export { default as RectangleButtons } from './components/RectangleButtons.svelte';
export type { RectangleButtonsProps, RectangleButtonVariant } from './dom/rectangle-buttons/collection.js';
```

In `src/lib/components/dom.svelte.test.ts`, add the import next to the other component imports:

```ts
import RectangleButtons from './RectangleButtons.svelte';
```

Then add this row at the end of `PUBLIC_DOM_COMPONENTS`. With no props, and with the variant `toString`, the collection shows `dark-pill`. So the root is the `DarkGlassButton` root.

```ts
	['RectangleButtons', RectangleButtons, '.section-element.section-element--glass-button'],
```

In `src/routes/dev/dom/effects.ts`, add `RectangleButtons` to the import list from `'#lib'`. If the file has no import from `'#lib'` yet, add `import { RectangleButtons } from '#lib';`. The package does not export `SelectedPageButton`, so its import uses the file path:

```ts
import SelectedPageButton from '#lib/dom/rectangle-buttons/SelectedPageButton.svelte';
```

Then add these two entries at the end of `DOM_DEV_EFFECTS`:

```ts
	'rectangle-buttons': RectangleButtons,
	'selected-page-button': SelectedPageButton,
```

- [ ] **Step 11: Run the tests, the type check and the build**

Run: `npx vitest run --project jsdom src/lib/components/rectangle-buttons.svelte.test.ts src/lib/components/dom.svelte.test.ts src/lib/index.test.ts`

Expected: all tests pass. The rectangle buttons file passes 57 tests. The shared DOM test passes its two `RectangleButtons` rows.

Run: `npm run check`

Expected: 0 errors and 0 warnings. svelte-check reports compiler warnings too, so this also shows that no `css_unused_selector` warning exists.

Run: `npm run build`

Expected: the build passes and `publint` prints `All good!`. The files `build/dev/dom/rectangle-buttons.html` and `build/dev/dom/selected-page-button.html` exist.

- [ ] **Step 12: Run the parity pairs**

If other tasks run in parallel, run this step after the merge, because the parity tool uses fixed ports.

Run:

```bash
node tests/parity/run.mjs rectangle-buttons rectangle-buttons-trochil-signal rectangle-buttons-attune-thermal \
  rectangle-buttons-tideform-outline rectangle-buttons-understory-arrow-pill rectangle-buttons-meridian-keycap-primary \
  rectangle-buttons-meridian-keycap-secondary rectangle-buttons-halvorsen-arrow-pill rectangle-buttons-aster-glass-access \
  rectangle-buttons-aster-glass-arrow rectangle-buttons-lumen-cta-ghost
```

Expected: the 11 pairs pass. If a pair fails, read its note in `tests/parity/report/` before you change code. The parity tool does not hover, focus or press a button. So the `:hover`, `:focus-visible` and `:active` rules have no parity check.

- [ ] **Step 13: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the rectangle buttons collection and its page buttons

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 7: Server render, exports, package, and results

**Files:**
- Create: `src/lib/test-utils/domExports.ts`, `src/lib/components/dom.ssr.test.ts`, `docs/superpowers/specs/2026-12-17-stage-3d-results.md`
- Modify: `src/lib/index.test.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: the 6 public components of Tasks 2 to 6, exported from `src/lib/index.ts`. `DOM_DEV_EFFECTS` from `src/routes/dev/dom/effects.ts`. The parity pairs of Tasks 2 to 6 in `tests/parity/pairs.json`.
- Produces: `DOM_EXPORTS`, the one list of the 6 public names of this plan, and its type `DomExport`. The server test and the export test both read it.

- [ ] **Step 1: Write the export list**

Create `src/lib/test-utils/domExports.ts`:

```ts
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
```

The package does not ship this file. `package.json` has `"!dist/test-utils"` in `files`.

- [ ] **Step 2: Write the server render test**

Create `src/lib/components/dom.ssr.test.ts`. The SSR project runs it in Node, without a window. Each component renders its root element on the server. Attachments, such as the text decode, run only in the browser.

The test checks the root tag and one root class of each component. The values come from the React source:

- `CircleButtons.tsx:88-93`: a `<div>` with the class `circle-buttons`.
- `LumenCta.tsx:57-58`: a `<div>` with the class `lumen-cta`.
- `SectionElements.tsx:48`: a `<section>` with the class `section-element--testimonial-intro`.
- `SectionElements.tsx:83`: a `<footer>` with the class `section-element--newsletter-footer`.
- `TextAnimationCollection.tsx:90-95` renders `ArticleHeadings` by default. `ArticleHeadings.tsx:35-39` gives a `<div>` with the class `article-headings-component`.
- `RectangleButtons.tsx:650-652` renders the dark pill by default. `SectionElements.tsx:40` gives a `<div>` with the class `section-element--glass-button`.

```ts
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
```

The last check covers the three images of `EditorialIntroSection`. If the asset URL of Task 4 is empty in Node, this check fails.

- [ ] **Step 3: Extend the export test**

In `src/lib/index.test.ts`, add the import after the `canvasExports.js` import:

```ts
import { DOM_EXPORTS } from './test-utils/domExports.js';
```

Add this test after the test "exports every canvas component of plan 3c":

```ts
	test('exports every DOM component of plan 3d', () => {
		const missing = DOM_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});
```

In the test "exports no internal effect", add the three internal components of this plan at the end of the name list.

Before:

```ts
			'NeuformConstellationField',
			'CompanionCloth'
		]) {
```

After:

```ts
			'NeuformConstellationField',
			'CompanionCloth',
			'DarkGlassButton',
			'ArticleHeadings',
			'SelectedPageButton',
		]) {
```

React `legacy/src/index.ts` exports none of these names. `RectangleButtons.tsx:683` has a deprecated alias `DarkGlassButton`, but the React package root does not export it. `SelectedPageButton` is the internal page-button component of Task 6, in `src/lib/dom/rectangle-buttons/SelectedPageButton.svelte`.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/lib/components/dom.ssr.test.ts src/lib/index.test.ts`

Expected: `Tests  12 passed (12)`. That is 7 server tests and 5 export tests.

If a server test fails on the root check, compare the component root with the React line in Step 2. If it fails on the image check, the image URL of `EditorialIntroSection` is empty in Node. If it fails with `window is not defined` or `document is not defined`, the named component reads the browser during render. Move that read into an attachment or an effect.

Run: `npm test`

Expected: all tests pass in both projects. The count is 8 more than the count after Task 6: 1 export test, 1 name-count test and 6 server render tests. Write both counts into the results in Step 8.

- [ ] **Step 5: Update the test index**

In `src/routes/+page.svelte`, add the import after the `CANVAS_DEV_EFFECTS` import:

```svelte
	import { DOM_DEV_EFFECTS } from './dev/dom/effects.js';
```

Add this list item after the "Canvas and WebGL components" list item:

```svelte
	<li>
		DOM and CSS components
		<ul>
			{#each Object.keys(DOM_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/dom/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/routes/+page.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

This step comes before the build, so the build in Step 6 crawls the new links too.

- [ ] **Step 6: Check and build the package and the site**

Run: `npm run check && npm run build`

Expected: 0 errors and 0 warnings from the check. Svelte gives `css_unused_selector` as a compiler warning, so the check lists any dead CSS selector. The build passes, and `publint` prints `All good!`. Then run:

```bash
ls build/dev/dom | wc -l
grep -c -E "^\s+'?[a-z0-9-]+'?: [A-Z]" src/routes/dev/dom/effects.ts
grep -o 'href="/dev/dom/[a-z0-9-]*"' build/index.html | wc -l
grep -rlE "from ['\"]three['\"]" dist/dom dist/components/CircleButtons.svelte dist/components/LumenCta.svelte dist/components/EditorialIntroSection.svelte dist/components/NewsletterFooterSection.svelte dist/components/TextAnimationCollection.svelte dist/components/RectangleButtons.svelte | wc -l
du -sh dist/dom
find dist/dom -type f | wc -l
ls dist/dom/section-elements/assets
grep -rl 'file:///' build dist | wc -l
```

Expected:
- The first three counts are equal. This proves that prerender built a page for every key of `DOM_DEV_EFFECTS`, and that the test index links to each one.
- The fourth count is 0. Nothing in this plan imports `three`.
- Write the size and the file count of `dist/dom` into the results in Step 8.
- `ls` prints `testimonials-dots.svg`, `testimonials-illustration.svg` and `testimonials-keyboard.svg`. Task 4 imports the three images of `SectionElements.tsx:5-7` with `?url` from `src/lib/dom/section-elements/assets/`, and `svelte-package` copies them into `dist`.
- The last count is 0. No built page and no package file holds a `file:///` URL, so no image URL points at the build machine.

- [ ] **Step 7: Run the full parity set**

Run: `node -e "console.log(JSON.parse(require('fs').readFileSync('tests/parity/pairs.json', 'utf8')).length)"`

Expected: 102 plus the number of pairs that Tasks 2 to 6 added. The stage 3c results record 102 pairs.

Run: `uptime`, then `npm run parity`

Expected:
- Every pair of this plan prints `match`, or `known` for a difference that a task recorded.
- The older pairs print what the stage 3c results file recorded. That file lists the pairs that failed, the one `review` pair, the one `known` pair and the five unverified pairs.

If the load average is above 4, write it in the results. Some pairs are flaky, because the Tailwind CDN inside an iframe rebuilds a different number of times on each run. A DOM pair can be flaky for another reason. The frame clock controls `requestAnimationFrame`, `performance.now`, `Date.now` and `Math.random` only. CSS animations, CSS transitions and timers run on real time. So the two sides reach a different animation phase.

If a pair fails, prints `review`, or times out, run it 2 more times with `node tests/parity/run.mjs <name>`. Record every run. If a pair of this plan fails, note whether its component has a CSS animation or transition. Do not change the tool, a tolerance, a guard or a pair. If a pair never takes a screenshot, record it as "unverified (timeout)", never as a pass.

- [ ] **Step 8: Write the results**

Create `docs/superpowers/specs/2026-12-17-stage-3d-results.md`, with the sections of `docs/superpowers/specs/2026-12-17-stage-3c-results.md`. Fill them with the measured values. Do not write a claim without a number or a file that shows it. Name the run and the commit behind each number.

- A first paragraph: the branch, the commit of the full parity run, and any later change of that commit hash.
- Summary: the number of pairs in the full set. A table of verdicts for all pairs and for the pairs of this plan: match, known, review, fail, and unverified (timeout). The load average. Then a list "Other checks", with the output of each command of Steps 4 and 6: the test counts before and after this task, the check result, `publint`, the three page counts, the `three` count, and the image loop.
- Pairs of this plan: one row per pair. The columns are pair, verdict, foreground ratio, random calls on each side, and note. If a pair of this plan failed in a run, add a subsection with its runs. Also say whether its component has a CSS animation or transition.
- Controller rulings: each ruling from the ledger of this plan, with the condition that makes it wrong.
- Regressions: each older pair whose verdict changed since the stage 3c results.
- Decisions: for each plan decision, the test or the measurement that shows its effect. If parity cannot show a decision, name the unit test instead.
- Differences from React: each difference that a task accepted in its notes, with the test that covers it. This section takes the place of "Loop differences" in the stage 3c results. This plan has no frame loop.
- Bundle: the size and file count of `dist/dom`, and the largest moved module. Find that module with `find src/lib/dom -type f ! -name '*.test.ts' -exec wc -c {} + | sort -n | tail -4`. Say how the three images ship.
- Open items, each with the condition that brings it back. Include the stage 3c open items that are still open.

Write in plain English, with short sentences and no semicolons.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add server render and export tests for the DOM components, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Stop here. Report the results file to the owner. Plan 3e starts after the owner reads it.
