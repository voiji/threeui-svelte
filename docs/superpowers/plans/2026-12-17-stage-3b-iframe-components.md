# Stage 3b: Other Iframe Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the 29 iframe components that are not Neuform effects, including the four collections whose variants all exist after this plan.

**Architecture:** Each component shows an HTML page in the shared `HtmlDocumentFrame`. A page comes from a moved HTML source in `src/lib/iframes/<folder>/` (as `srcdoc`), or from a URL under `static/`. The document code moves without changes. Only the React wrapper is rewritten as a Svelte component. Task 1 gives the frame two more options and adds a shared test route. Tasks 2 to 8 each port one group.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read Section 2, "HTML pages in iframes" and "Iframe components", before you start. The inventory, section 1b, lists every component of this plan: `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The stage 3a results are in `docs/superpowers/specs/2026-12-17-stage-3a-results.md`.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3b`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- `browser` comes from `$app/env`. This SvelteKit version has no `$app/environment`.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../frames/HtmlDocumentFrame.svelte'` or `'../iframes/brand-orbs/document.js'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value. This includes values that only the markup uses, such as a background color or a filter.
- `$effect` only syncs with an external system, such as the iframe or its window.
- An attachment must not read reactive state during setup. Read such values with `untrack`.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too.
- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`. Decisions 3 and 10 name the other differences.
- Move the document code. Do not rewrite it. HTML sources and non-React modules move with `git mv`. Document code inside a `.tsx` file is copied verbatim into a `.ts` file. The HTML that the port gives the iframe must be the same string that the React code gave it.
- The React wrappers stay in `legacy/` until the port deletes that folder. After a move, some of their imports point at files that no longer exist. Nothing builds or checks `legacy/`, so leave them.
- The repository has no Prettier configuration. If you format a file that you created, use `npx prettier --use-tabs --single-quote --trailing-comma none --print-width 120 --write <file>`. Do not format files that you did not create.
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

1. One port folder for each React folder: `src/lib/iframes/<folder>/`. It holds the moved sources, the moved or copied document code, and the internal Svelte components. Public components stay in `src/lib/components/`. If wrong, files move. Nothing outside this plan imports them.
2. Off screen, each component does what its React wrapper did. A React wrapper with an observer gets the frame default, which removes the iframe off screen. Brand orbs, the character carousel, the elements and semantic bloom kept their iframe in React and paused the page by a message. The port removes the iframe instead. When the component comes back on screen, the page starts again. If wrong, those components pass `pauseOffscreen={false}` and post `paused`.
3. An unknown variant shows the default variant, in every component. React threw an error for an unknown name in `ConstellationField`, `ShaderButtons`, `TextPathStudies` and `LandscapeScene`. Lookups use `Object.hasOwn`, so a name such as `toString` counts as unknown. If wrong, those four components throw, as React did.
4. Koi studies and the five landing pages get an optional `sourceUrl` prop. Its default is the React URL. React had a fixed URL for them. The spec says that each URL-loaded component takes a `sourceUrl`. If wrong, remove the prop. The default behavior does not change.
5. A change of variant in the URL-loaded scenes makes a new frame, through `{#key}`. React made a new iframe through `key`. The port also makes a new root `<div>`, so a user attachment on the root runs again. If wrong, a user reference to the old root goes stale.
6. Under reduced motion, the frame shows the iframe at once after load, with no fade. Task 1 adds this rule to `HtmlDocumentFrame`. With normal motion, the sketchbook fades in over 180 ms. React showed it at once after load. If wrong, the sketchbook needs a frame option for "hide until load, no fade".
7. Internal components that need a function or an object as a prop get no entry in the test route: `CompanionCloth`, `TextPathStudy`, `LandingPageFrame` and `TypographyPage`. JSON in `?props=` cannot carry those values. Their public components reach them. If wrong, add a test page for each.
8. The character carousel, the elements and semantic bloom set the iframe opacity and its `aria-hidden` and `tabindex` attributes from an `$effect` on the bound frame. The frame has no props for them. If wrong, add a `frameAttributes` prop to the frame in a later plan. (Corrected after the final review: React BrandOrbs set none of these, and the port does not either.)
9. `AutomaticMode` from stage 3a gets two options for brand orbs: the attribute order to read, and whether to watch the root `class`. With no options, it behaves as before. If wrong, brand orbs gets its own class, which copies the subscriber code.
10. `LiquidMetalButton` keeps the React prop `onClick`. Its attribute type leaves out `onclick`, so that the two names do not mix. If wrong, a user who writes `onclick` gets a type error, not a silent no-op.
11. The landing pages keep the exact React sandbox, `allow-scripts allow-same-origin allow-downloads allow-forms allow-modals allow-popups`. For a same-origin page, that sandbox is not a security boundary. So a `srcDoc` value must be trusted HTML. Task 8 says this in the prop documentation. If wrong, the typography writes into the page stop working.
12. Three parity pairs more than one for each export: two woven cloth companions and two liquid metal shapes. They cover render code that the default variant does not reach. If wrong, delete the four pairs.

## The 29 components

| Task | Exports | React folder | How the page loads |
| --- | --- | --- | --- |
| 2 | `ConstellationField`, `ShaderButtons`, `WovenCloth` | `constellation-field`, `shader-buttons`, `woven-cloth` | Neuform effects from stage 3a. Woven cloth also has a local companion page. |
| 3 | `BrandOrbs`, `CharacterCarousel`, `CharacterFilmstrip`, `CharacterWave` | `brand-orbs`, `character-carousel` | `srcdoc` with live controls |
| 4 | `ElementsBackground`, `GenerativeTree`, `ElementsCollection`, `SemanticBloom` | `elements`, `semantic-bloom` | `srcdoc` with live controls. The collection also shows `CondensationBackground`. |
| 5 | `LiquidMetalButton`, `UplinkLoader`, `TextPathStudies`, `BallStudy`, `ClothStudy`, `MorphingGlyphCloud`, `OutlineTypeflow`, `RippleStudy` | `liquid-metal-button`, `uplink-loader`, `text-path-studies` | `srcdoc`. The button also listens to its page. |
| 6 | `Sketchbook`, `SylvaLivingWorldScene` | `sketchbook`, `sylva-living-world` | `srcdoc` from a generated JS string, and a page with Three.js inlined |
| 7 | `JapaneseTowerLandscape`, `LandscapeScene`, `KoiStudies` | `japanese-tower`, `landscape`, `koi-studies` | URL under `static/` |
| 8 | `BestsellersBookShowcase`, `CompleteShelfLandingPage`, `KageLandingPage`, `MengToSketchbookLandingPage`, `SylvaHero` | `landing-pages` | URL under `static/landing-pages/`, with typography written into the page |

## Order of execution

Tasks 2 to 8 each add lines to the same shared files:
- `src/lib/index.ts`
- `src/lib/index.test.ts`
- `src/lib/components/iframes.svelte.test.ts`
- `src/routes/dev/iframe/effects.ts`
- `tests/parity/pairs.json`

Each task adds lines only, so a merge keeps both sides.

- Task 1 runs first. Every other task uses its frame options, its stub helper and its test route.
- Task 4 runs after Task 3. Task 6 runs after Task 5, because it extends the test files of Task 5.
- Tasks 2, 3, 5, 7 and 8 do not depend on each other. They can run in parallel.
- The parity tool uses fixed ports. So run the parity steps one task at a time, after the merge.
- Task 9 runs last.

The parity tool loads the port page twice for each iframe pair, as it loads the reference. Some pages load Tailwind from a CDN, and it rebuilds a different number of times on each run. This moves the random sequence and can fail the seed guard. The stage 3a results file describes the effect. If a pair fails only on the seed guard, run it again before you look for a port bug.

---

### Task 1: Shared pieces for the other iframe components

**Files:**
- Modify: `src/lib/frames/HtmlDocumentFrame.svelte`
- Modify: `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`
- Create: `src/lib/test-utils/frames.ts`
- Modify: `src/lib/components/neuform.svelte.test.ts`, `src/lib/neuform/NeuformBatchEffect.svelte.test.ts`, `src/lib/neuform/NeuformIsolatedEffect.svelte.test.ts`
- Create: `src/routes/dev/iframe/effects.ts`, `src/routes/dev/iframe/[name]/+page.ts`, `src/routes/dev/iframe/[name]/+page.svelte`
- Create: `src/lib/components/iframes.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame` and its props from stage 3a. `installFakeObservers` and `setDocumentHidden` from `src/lib/test-utils/observers.ts`. `DevStage.svelte` from `src/routes/dev/`.
- Produces, for every later task:
  - `HtmlDocumentFrame` prop `onframeload?: (frame: HTMLIFrameElement) => void`. The frame calls it after each load, after it sets `ready` and after it posts `message`.
  - `HtmlDocumentFrame` prop `allow?: string`. The frame passes it to the iframe `allow` attribute.
  - `src/lib/test-utils/frames.ts` exports `stubFrameWindow(frame: HTMLIFrameElement): FrameWindowStub`, with `type FrameWindowStub = { contentWindow: { postMessage: Mock }; postMessage: Mock }`.
  - `src/routes/dev/iframe/effects.ts` exports `IFRAME_DEV_EFFECTS: Record<string, Component<any>>`. It starts with one entry, `spark-badge`.
  - The route `/dev/iframe/[name]` renders `IFRAME_DEV_EFFECTS[name]` with the JSON in `?props=` as its props.
  - `src/lib/components/iframes.svelte.test.ts` holds `PUBLIC_IFRAME_COMPONENTS: [name: string, component: Component<any>, title: string][]`. It starts with one row, `SparkBadge`. Later tasks add their imports and rows.

- [ ] **Step 1: Write the failing frame tests**

Add these tests at the end of the `describe` block in `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`, before its closing `});`:

```ts
	test('calls onframeload after each load, after it posts the message', () => {
		const calls: string[] = [];
		const onframeload = vi.fn(() => calls.push('onframeload'));
		const component = render({ message: { speed: 1 }, onframeload });
		const frame = document.body.querySelector('iframe')!;
		const stub = stubFrameWindow(frame);
		stub.postMessage.mockImplementation(() => calls.push('post'));

		frame.dispatchEvent(new Event('load'));
		expect(onframeload).toHaveBeenCalledWith(frame);
		expect(calls).toEqual(['post', 'onframeload']);
		expect(document.body.querySelector('div')!.dataset.state).toBe('ready');

		frame.dispatchEvent(new Event('load'));
		expect(onframeload).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('passes allow to the iframe', () => {
		const component = render({ allow: 'autoplay' });

		expect(document.body.querySelector('iframe')!.getAttribute('allow')).toBe('autoplay');
		unmount(component);
	});

	test('sets no allow attribute by default', () => {
		const component = render();

		expect(document.body.querySelector('iframe')!.hasAttribute('allow')).toBe(false);
		unmount(component);
	});
```

At the top of the file, add this import after the `observers.js` import:

```ts
import { stubFrameWindow } from '../test-utils/frames.js';
```

- [ ] **Step 2: Create the stub helper**

Create `src/lib/test-utils/frames.ts`:

```ts
import { vi, type Mock } from 'vitest';

export type FrameWindowStub = {
	/** The object that now answers `frame.contentWindow`. Use it as `source` of a page message. */
	contentWindow: { postMessage: Mock };
	/** The `postMessage` mock of that window. */
	postMessage: Mock;
};

/**
 * jsdom gives an iframe a window, but the page in it never runs. This replaces the window
 * with an object that records `postMessage` calls. Call it after the iframe mounts.
 */
export function stubFrameWindow(frame: HTMLIFrameElement): FrameWindowStub {
	const postMessage = vi.fn();
	const contentWindow = { postMessage };
	Object.defineProperty(frame, 'contentWindow', { configurable: true, value: contentWindow });
	return { contentWindow, postMessage };
}
```

- [ ] **Step 3: Run the frame tests to see them fail**

Run: `npx vitest run --project jsdom src/lib/frames`

Expected: the three new tests fail. `onframeload` is never called, and the iframe has no `allow` attribute. The older tests pass.

- [ ] **Step 4: Add the two props to the frame**

In `src/lib/frames/HtmlDocumentFrame.svelte`, change the `Props` type.

Before:

```ts
		/** The iframe, while it is mounted. */
		frame?: HTMLIFrameElement | null;
	};
```

After:

```ts
		/** The iframe, while it is mounted. */
		frame?: HTMLIFrameElement | null;
		/** Called after each load, after the frame posts `message`. */
		onframeload?: (frame: HTMLIFrameElement) => void;
		/** The iframe `allow` attribute, for example `autoplay`. */
		allow?: string;
	};
```

Change the props destructuring.

Before:

```ts
		message,
		frame = $bindable(null),
		class: className,
```

After:

```ts
		message,
		frame = $bindable(null),
		onframeload,
		allow,
		class: className,
```

Change the iframe markup.

Before:

```svelte
			{sandbox}
			loading="eager"
			onload={() => {
				ready = true;
				post(frame, $state.snapshot(message));
			}}
		></iframe>
```

After:

```svelte
			{sandbox}
			{allow}
			loading="eager"
			onload={() => {
				ready = true;
				post(frame, $state.snapshot(message));
				if (frame) onframeload?.(frame);
			}}
		></iframe>
```

In the `<style>` block of the same file, add this rule after the `iframe.no-fade` rule. With reduced motion, the iframe shows at once after load, as the React frames of the liquid metal button and the sketchbook did.

```css
	@media (prefers-reduced-motion: reduce) {
		iframe {
			transition: none;
		}
	}
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/frames/HtmlDocumentFrame.svelte --svelte-version 5.61.1`

Expected: no issues.

- [ ] **Step 5: Run the frame tests to see them pass**

Run: `npx vitest run --project jsdom src/lib/frames`

Expected: all frame tests pass.

- [ ] **Step 6: Use the helper in the existing tests**

The same stub is written five times in stage 3a tests. Replace each copy with the helper.

In `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`, in the test "posts the message after each load and after each change":

Before:

```ts
		const postMessage = vi.fn();
		// jsdom gives the iframe a window, but the srcdoc page never runs, so replace the window.
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
```

After:

```ts
		const { postMessage } = stubFrameWindow(frame);
```

In the same file, in the test "posts nothing without a message":

Before:

```ts
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
```

After:

```ts
		const { postMessage } = stubFrameWindow(frame);
```

In `src/lib/components/neuform.svelte.test.ts`:

Before:

```ts
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
```

After:

```ts
		const { postMessage } = stubFrameWindow(frame);
```

Add `import { stubFrameWindow } from '../test-utils/frames.js';` after the last import of that file.

In `src/lib/neuform/NeuformBatchEffect.svelte.test.ts`:

Before:

```ts
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
		return { component, frame, postMessage };
```

After:

```ts
		const { postMessage } = stubFrameWindow(frame);
		return { component, frame, postMessage };
```

Add `import { stubFrameWindow } from '../test-utils/frames.js';` after the last import of that file.

In `src/lib/neuform/NeuformIsolatedEffect.svelte.test.ts`:

Before:

```ts
		const postMessage = vi.fn();
		const contentWindow = { postMessage };
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: contentWindow });
		return { component, frame, postMessage, contentWindow };
```

After:

```ts
		const { postMessage, contentWindow } = stubFrameWindow(frame);
		return { component, frame, postMessage, contentWindow };
```

Add `import { stubFrameWindow } from '../test-utils/frames.js';` after the last import of that file.

If a file still imports `vi` and no longer uses it, remove `vi` from its `vitest` import. Each of these files still uses `vi.unstubAllGlobals()`, so normally `vi` stays.

Run: `grep -rn "'contentWindow'" src/lib`

Expected: one hit, in `src/lib/test-utils/frames.ts`.

Run: `npx vitest run --project jsdom src/lib`

Expected: all tests pass.

- [ ] **Step 7: Create the test route**

Create `src/routes/dev/iframe/effects.ts`:

```ts
import type { Component } from 'svelte';
import { SparkBadge } from '#lib';

/**
 * Every iframe component of stage 3b, by catalog id. Internal components use a kebab-case name.
 * The test route and the parity tool use these keys.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IFRAME_DEV_EFFECTS: Record<string, Component<any>> = {
	'spark-badge': SparkBadge
};
```

Create `src/routes/dev/iframe/[name]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';
import { IFRAME_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(IFRAME_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(IFRAME_DEV_EFFECTS, params.name)) {
		error(404, `Unknown iframe component: ${params.name}`);
	}
	return { name: params.name };
};
```

Create `src/routes/dev/iframe/[name]/+page.svelte`:

```svelte
<script lang="ts">
	import { browser } from '$app/env';
	import DevStage from '../../DevStage.svelte';
	import { IFRAME_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Effect = $derived(IFRAME_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const effectProps: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<DevStage>
	<Effect {...effectProps} />
</DevStage>
```

Run: `npx @sveltejs/mcp svelte-autofixer "src/routes/dev/iframe/[name]/+page.svelte" --svelte-version 5.61.1`

Expected: no issues.

- [ ] **Step 8: Create the shared component test**

Create `src/lib/components/iframes.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import SparkBadge from './SparkBadge.svelte';

// Every public iframe component outside the Neuform modules, with the iframe title it shows
// with no props. Later tasks add their imports and rows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PUBLIC_IFRAME_COMPONENTS: [name: string, component: Component<any>, title: string][] = [
	['SparkBadge', SparkBadge, 'Animated credential badge in rain']
];

describe('public iframe components', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// Some components follow the color scheme or reduced motion. jsdom has no matchMedia.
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
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(PUBLIC_IFRAME_COMPONENTS)('%s shows its iframe with its title', (_name, Effect, title) => {
		const component = mount(Effect, { target: document.body, props: {} });
		flushSync();

		const frame = document.body.querySelector('iframe');
		expect(frame).not.toBeNull();
		expect(frame!.title).toBe(title);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/iframes.svelte.test.ts`

Expected: one test passes, for `SparkBadge`.

- [ ] **Step 9: Run all checks**

Run: `npm test`

Expected: all tests pass.

Run: `npm run check`

Expected: 0 errors and 0 warnings. A stack trace about `legacy/vite.config.js` and `@vitejs/plugin-react` prints before the result. It is known noise. Ignore it.

Run: `npm run build`

Expected: the build passes, and `build/dev/iframe/spark-badge.html` exists.

- [ ] **Step 10: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add frame load and allow options, a frame stub helper, and the iframe test route

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: The collections over the Neuform effects

This task ports three collections. Each collection picks one effect by its `variant` prop. Stage 3a ported every effect that they show.

| Export | React wrapper | Variants | Default | React fallback for an unknown name |
| --- | --- | --- | --- | --- |
| `ConstellationField` | `constellation-field/ConstellationField.tsx:40-43` | 8 batch effects | `constellation-field` | none (React threw) |
| `ShaderButtons` | `shader-buttons/ShaderButtons.tsx:45-56` | 6 isolated effects, and the alias `uploading-button` | `star-portal` | none (React threw) |
| `WovenCloth` | `woven-cloth/WovenCloth.tsx:87-94` | the craft effect, and 3 companion pages | `woven-cloth` | `woven-cloth` (`:89`) |

Name traps:

- The public `ConstellationField` is this collection. The batch effect with the same React name is the internal `src/lib/neuform/effects/NeuformConstellationField.svelte`.
- The public `WovenCloth` is this collection. The craft effect with the same React name is the internal `src/lib/neuform/effects/NeuformWovenCloth.svelte`.
- The catalog id of `ShaderButtons` is `star-portal`, not `shader-buttons`. The dev route key, the pair name, and the reference route use `star-portal`.

Facts from the React code that this task keeps:

- Each React collection takes `variant` out of the props before the spread. The effect does not get it. So the batch host still sees its own default variant `'cube'`. All other props, `className` and `style` included, go to the effect.
- `CompanionCloth` (`WovenCloth.tsx:52-85`) reads `hue`, `saturation`, `brightness`, `className`, and `style`. It ignores `mode`. Its iframe has no `IntersectionObserver` and no fade. So the port passes `pauseOffscreen={false}` and `fadeIn={false}`. Its sandbox is `allow-scripts`, its loading is `eager`, and its background and title come from the companion table.
- The filter at `WovenCloth.tsx:48-50` and `:60-65` is the same code as `src/lib/neuform/gradeFilter.ts`. The port calls `gradeFilter`, so the formula exists in one place.
- `WovenCloth.tsx:93` gives the companion `key={variant}`, so a new variant mounts a new iframe. The port uses `{#key variant}`.
- None of the three collections posts a message of its own (D5). The batch effects post their live controls after each load in the port. In React, the batch host lost its first message. At the catalog defaults, `speed` and `opacity` are 1, the same values that the page bakes. So the React page and the port page show the same frame.

Decisions in this task (the owner approves them with the plan):

1. If the variant name is unknown, `ConstellationField` and `ShaderButtons` show their default variant. React threw an error for such a name. If wrong, the port must throw an error too.
2. The collections look up a variant with `Object.hasOwn`. React used `in` and plain indexing, so a name such as `toString` matched a key of `Object.prototype`. The port treats such a name as unknown.
3. The port imports all variants statically (D7). React loaded the six shader buttons with `React.lazy`. All six use `isolated.ts`, so the static imports add no other module.
4. `CompanionCloth` gets no entry in `IFRAME_DEV_EFFECTS`. It needs a `definition` object, which `?props=` JSON cannot carry well. The route reaches each companion through `woven-cloth` with `?props={"variant":"washi"}`. This differs from D10.
5. The task adds three parity pairs for the companion pages, beyond the one pair per public component in D11. They are the only new render code in this task. If the controller does not want them, delete the three `woven-cloth-*` pairs in Step 10.

**Files:**
- Move with `git mv`: `legacy/src/shaders/woven-cloth/woven-cloth-atelier.html`, `woven-cloth-iridescent.html`, and `woven-cloth-washi.html` to `src/lib/iframes/woven-cloth/sources/`
- Create: `src/lib/iframes/constellation-field/variants.ts`, `src/lib/iframes/shader-buttons/variants.ts`, `src/lib/iframes/woven-cloth/companions.ts`
- Create: `src/lib/iframes/woven-cloth/CompanionCloth.svelte`
- Create: `src/lib/components/ConstellationField.svelte`, `src/lib/components/ShaderButtons.svelte`, `src/lib/components/WovenCloth.svelte`
- Modify: `src/lib/index.ts`, `src/lib/index.test.ts`, `src/lib/components/iframes.svelte.test.ts`, `src/routes/dev/iframe/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/neuform-collections.svelte.test.ts`

The React wrappers `ConstellationField.tsx`, `ShaderButtons.tsx`, and `WovenCloth.tsx` stay in `legacy/` (see the notes for the controller).

**Interfaces:**
- Consumes, from Task 1: the frame prop `onframeload` (not used here), `stubFrameWindow` from `src/lib/test-utils/frames.ts`, `IFRAME_DEV_EFFECTS` in `src/routes/dev/iframe/effects.ts`, `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`, and the route `/dev/iframe/[name]`.
- Consumes, from stage 3a:
  - `HtmlDocumentFrame`, `gradeFilter`, and `NEUFORM_CRAFT_DEFAULTS`.
  - The types `BatchEffectComponentProps`, `IsolatedEffectComponentProps`, and `CraftEffectComponentProps`.
  - The 7 public batch effects and the 5 public isolated buttons.
  - The internal `NeuformConstellationField`, `StarPortal`, and `NeuformWovenCloth`.
- Produces:
  - The public components `ConstellationField`, `ShaderButtons`, and `WovenCloth`. Each root is the root of the chosen effect. A batch, isolated, or craft variant has the root class `neuform-frame`. A companion has the root class `woven-cloth-companion`.
  - The types `ConstellationFieldVariant`, `ShaderButtonVariant`, `LegacyShaderButtonVariant`, and `WovenClothVariant`, exported from the package root.
  - `WOVEN_CLOTH_VARIANTS`, `COMPANIONS`, and `type CompanionDefinition` in `src/lib/iframes/woven-cloth/companions.ts`. They are not exported from the package root.
  - The internal `src/lib/iframes/woven-cloth/CompanionCloth.svelte`, with props `CraftEffectComponentProps & { definition: CompanionDefinition }`.

- [ ] **Step 1: Move the companion pages and copy the variant code**

Run:

```bash
mkdir -p src/lib/iframes/woven-cloth/sources src/lib/iframes/constellation-field src/lib/iframes/shader-buttons
git mv legacy/src/shaders/woven-cloth/woven-cloth-atelier.html src/lib/iframes/woven-cloth/sources/woven-cloth-atelier.html
git mv legacy/src/shaders/woven-cloth/woven-cloth-iridescent.html src/lib/iframes/woven-cloth/sources/woven-cloth-iridescent.html
git mv legacy/src/shaders/woven-cloth/woven-cloth-washi.html src/lib/iframes/woven-cloth/sources/woven-cloth-washi.html
```

Expected: no output. Do not change the three HTML files.

Create `src/lib/iframes/woven-cloth/companions.ts`. The imports are `WovenCloth.tsx:8-10` with the new paths. The constant and its type are `WovenCloth.tsx:12-13`. The comment, the type, and the table are `WovenCloth.tsx:19-46`. The only change in those lines is `export` in front of `type CompanionDefinition` and `const COMPANIONS`.

```ts
import atelierSource from "./sources/woven-cloth-atelier.html?raw";
import iridescentSource from "./sources/woven-cloth-iridescent.html?raw";
import washiSource from "./sources/woven-cloth-washi.html?raw";

export const WOVEN_CLOTH_VARIANTS = ["woven-cloth", "iridescent", "atelier", "washi"] as const;
export type WovenClothVariant = (typeof WOVEN_CLOTH_VARIANTS)[number];

/* "woven-cloth" is the packaged Neuform export, rendered by its own isolated
   host so the authored document stays exactly as supplied. The other three are
   complete first-party documents: each keeps the parent's Verlet sheet and its
   habit of printing the wordmark into the textile, and rebuilds the material,
   the construction and the light around a different cloth. */
export type CompanionDefinition = {
  title: string;
  background: string;
  source: string;
};

export const COMPANIONS: Record<Exclude<WovenClothVariant, "woven-cloth">, CompanionDefinition> = {
  iridescent: {
    title: "Woven Cloth iridescent silk",
    background: "#05060d",
    source: iridescentSource,
  },
  atelier: {
    title: "Woven Cloth atelier flag",
    background: "#12100d",
    source: atelierSource,
  },
  washi: {
    title: "Woven Cloth washi noren",
    background: "#0d0a07",
    source: washiSource,
  },
};
```

Create `src/lib/iframes/constellation-field/variants.ts`. The type is `ConstellationField.tsx:15-23`, unchanged.

```ts
export type ConstellationFieldVariant =
  | "constellation-field"
  | "particle-drift"
  | "particle-network"
  | "gateway-flow"
  | "connectivity-graph"
  | "interface-lines"
  | "defense-lines"
  | "topo-field";
```

Create `src/lib/iframes/shader-buttons/variants.ts`. The two types are `ShaderButtons.tsx:5-14`. The alias table is `ShaderButtons.tsx:20-22`. The only change is `export` in front of `const LEGACY_SHADER_BUTTON_VARIANTS`.

```ts
export type ShaderButtonVariant =
  | "star-portal"
  | "ignition-button"
  | "induction-button"
  | "plasma-button"
  | "tactile-button"
  | "thinking-button";

/** @deprecated Variant names that shipped before a rename. Use {@link ShaderButtonVariant}. */
export type LegacyShaderButtonVariant = "uploading-button";

export const LEGACY_SHADER_BUTTON_VARIANTS = {
  "uploading-button": "thinking-button",
} satisfies Record<LegacyShaderButtonVariant, ShaderButtonVariant>;
```

Run `git status --short src/lib/iframes legacy/src/shaders/woven-cloth`. Expected: three renames (`R`) of the HTML files, and three new `.ts` files.

- [ ] **Step 2: Write the failing tests**

Create `src/lib/components/neuform-collections.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import atelierSource from '../iframes/woven-cloth/sources/woven-cloth-atelier.html?raw';
import iridescentSource from '../iframes/woven-cloth/sources/woven-cloth-iridescent.html?raw';
import washiSource from '../iframes/woven-cloth/sources/woven-cloth-washi.html?raw';
import * as batch from '../neuform/batch.js';
import * as craft from '../neuform/craft.js';
import * as isolated from '../neuform/isolated.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import ConstellationField from './ConstellationField.svelte';
import ShaderButtons from './ShaderButtons.svelte';
import WovenCloth from './WovenCloth.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const frame = document.body.querySelector('iframe')!;
	const root = frame.parentElement as HTMLElement;
	return { component, frame, root };
}

describe('Neuform collections', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// jsdom has no matchMedia. A batch effect in automatic mode reads it.
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {}
		}));
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	describe('ConstellationField', () => {
		// ConstellationField.tsx:29-38
		const VARIANTS: [string, keyof typeof batch.EFFECTS][] = [
			['constellation-field', 'constellationField'],
			['particle-drift', 'particleDrift'],
			['particle-network', 'particleNetwork'],
			['gateway-flow', 'gatewayFlow'],
			['connectivity-graph', 'connectivityGraph'],
			['interface-lines', 'interfaceLines'],
			['defense-lines', 'defenseLines'],
			['topo-field', 'topoField']
		];

		test.each(VARIANTS)('%s shows the batch effect %s', (variant, key) => {
			const { component, frame, root } = render(ConstellationField, {
				variant,
				mode: 'light',
				size: 1.4,
				length: 0.8,
				density: 1.2,
				strokeWidth: 2,
				hue: 20,
				class: 'probe'
			});

			expect(frame.title).toBe(batch.EFFECTS[key].title);
			// The collection keeps `variant`. The batch host sees its own default, 'cube'.
			expect(frame.getAttribute('srcdoc')).toBe(
				batch.buildFocusedDocument(batch.EFFECTS[key], {
					variant: 'cube',
					mode: 'light',
					speed: 1,
					size: 1.4,
					gap: 2,
					length: 0.8,
					density: 1.2,
					strokeWidth: 2,
					opacity: 1
				})
			);
			expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test('shows the constellation field by default', () => {
			const { component, frame } = render(ConstellationField);

			expect(frame.title).toBe(batch.EFFECTS.constellationField.title);
			unmount(component);
		});

		test.each(['nebula', 'toString'])('shows the default for the unknown name %s', (variant) => {
			const { component, frame } = render(ConstellationField, { variant });

			expect(frame.title).toBe(batch.EFFECTS.constellationField.title);
			unmount(component);
		});

		test('passes the live controls to the effect', () => {
			const { component, frame } = render(ConstellationField, {
				variant: 'gateway-flow',
				speed: 2,
				opacity: 0.5
			});
			const stub = stubFrameWindow(frame);

			frame.dispatchEvent(new Event('load'));

			expect(stub.postMessage).toHaveBeenLastCalledWith(
				{
					type: 'threeui-controls',
					controls: expect.objectContaining({ speed: 2, opacity: 0.5 })
				},
				'*'
			);
			unmount(component);
		});
	});

	describe('ShaderButtons', () => {
		// ShaderButtons.tsx:20-42
		const VARIANTS: [string, keyof typeof isolated.EFFECTS][] = [
			['star-portal', 'starfield'],
			['ignition-button', 'ignition'],
			['induction-button', 'induction'],
			['plasma-button', 'aetherisLabs'],
			['tactile-button', 'tactile'],
			['thinking-button', 'thinking'],
			['uploading-button', 'thinking']
		];

		test.each(VARIANTS)('%s shows the isolated effect %s', (variant, key) => {
			const { component, frame, root } = render(ShaderButtons, {
				variant,
				mode: 'light',
				saturation: 1.5,
				class: 'probe'
			});

			expect(frame.title).toBe(isolated.EFFECTS[key].title);
			expect(frame.getAttribute('srcdoc')).toBe(
				isolated.buildFocusedDocument(isolated.EFFECTS[key], 'light')
			);
			expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1.5) brightness(1)');
			expect(root.dataset.mode).toBe('light');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test('shows the star portal by default', () => {
			const { component, frame } = render(ShaderButtons);

			expect(frame.title).toBe(isolated.EFFECTS.starfield.title);
			unmount(component);
		});

		test.each(['nope', 'toString'])('shows the default for the unknown name %s', (variant) => {
			const { component, frame } = render(ShaderButtons, { variant });

			expect(frame.title).toBe(isolated.EFFECTS.starfield.title);
			unmount(component);
		});
	});

	describe('WovenCloth', () => {
		test('shows the craft effect by default', () => {
			const { component, frame, root } = render(WovenCloth, { mode: 'light', class: 'probe' });

			expect(frame.title).toBe(craft.EFFECTS.luminaWeaversCloth.title);
			expect(frame.getAttribute('srcdoc')).toBe(
				craft.buildFocusedDocument(craft.EFFECTS.luminaWeaversCloth, 'light')
			);
			expect(root.dataset.mode).toBe('light');
			expect(root.classList.contains('neuform-frame')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			unmount(component);
		});

		test.each(['velvet', 'toString'])('shows the craft effect for the unknown name %s', (variant) => {
			const { component, frame } = render(WovenCloth, { variant });

			expect(frame.title).toBe(craft.EFFECTS.luminaWeaversCloth.title);
			unmount(component);
		});

		// WovenCloth.tsx:30-46. The values are copied from React, not read from the moved table.
		const COMPANION_CASES: [string, string, string, string][] = [
			['iridescent', iridescentSource, 'Woven Cloth iridescent silk', '#05060d'],
			['atelier', atelierSource, 'Woven Cloth atelier flag', '#12100d'],
			['washi', washiSource, 'Woven Cloth washi noren', '#0d0a07']
		];

		test.each(COMPANION_CASES)('%s shows its companion page', (variant, source, title, background) => {
			const { component, frame, root } = render(WovenCloth, {
				variant,
				mode: 'light',
				class: 'probe'
			});

			expect(frame.title).toBe(title);
			expect(frame.getAttribute('srcdoc')).toBe(source);
			expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
			expect(root.style.getPropertyValue('--frame-background')).toBe(background);
			expect(frame.style.filter).toBe('');
			expect(frame.classList.contains('no-fade')).toBe(true);
			expect(root.classList.contains('woven-cloth-companion')).toBe(true);
			expect(root.classList.contains('probe')).toBe(true);
			// CompanionCloth ignores the mode. It must not land on the root as an attribute.
			expect(root.hasAttribute('mode')).toBe(false);
			expect(root.hasAttribute('data-mode')).toBe(false);
			unmount(component);
		});

		test('grades a companion with the color filter', () => {
			const { component, frame } = render(WovenCloth, {
				variant: 'washi',
				hue: 30,
				brightness: 2
			});

			expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1.65)');
			unmount(component);
		});

		test('keeps a companion mounted off screen', () => {
			const { component } = render(WovenCloth, { variant: 'atelier' });

			for (const observer of FakeIntersectionObserver.instances) observer.emit(false);
			flushSync();

			expect(document.body.querySelector('iframe')).not.toBeNull();
			unmount(component);
		});

		test('mounts a new iframe for a new companion', () => {
			const props = $state<Record<string, unknown>>({ variant: 'washi' });
			const { component, frame } = render(WovenCloth, props);

			props.variant = 'atelier';
			flushSync();

			const next = document.body.querySelector('iframe')!;
			expect(next).not.toBe(frame);
			expect(next.getAttribute('srcdoc')).toBe(atelierSource);
			unmount(component);
		});
	});
});
```

- [ ] **Step 3: Run the tests and see them fail**

Run: `npx vitest run --project jsdom src/lib/components/neuform-collections.svelte.test.ts`

Expected: the file fails, because `ConstellationField.svelte`, `ShaderButtons.svelte`, and `WovenCloth.svelte` do not exist.

- [ ] **Step 4: Write the companion frame**

Create `src/lib/iframes/woven-cloth/CompanionCloth.svelte`. It replaces `WovenCloth.tsx:52-85`.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import {
		NEUFORM_CRAFT_DEFAULTS as DEFAULTS,
		type CraftEffectComponentProps
	} from '../../neuform/craft.js';
	import { gradeFilter } from '../../neuform/gradeFilter.js';
	import type { CompanionDefinition } from './companions.js';

	type Props = CraftEffectComponentProps & { definition: CompanionDefinition };

	let {
		definition,
		// WovenCloth.tsx:52-59 ignores the mode. Taking it here keeps it off the root element.
		mode: _mode,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	// The same clamps and the same neutral case as WovenCloth.tsx:60-65.
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const title = $derived(definition.title);
	const source = $derived(definition.source);
	const background = $derived(definition.background);
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['woven-cloth-companion', className]}
	{title}
	srcdoc={source}
	{background}
	{filter}
	sandbox="allow-scripts"
	pauseOffscreen={false}
	fadeIn={false}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/iframes/woven-cloth/CompanionCloth.svelte --svelte-version 5.61.1`

Expected: no issues.

- [ ] **Step 5: Write ConstellationField**

Create `src/lib/components/ConstellationField.svelte`. It replaces `ConstellationField.tsx:25-43`.

```svelte
<script lang="ts" module>
	import type { Component } from 'svelte';
	import type { ConstellationFieldVariant } from '../iframes/constellation-field/variants.js';
	import type { BatchEffectComponentProps } from '../neuform/batch.js';
	import NeuformConstellationField from '../neuform/effects/NeuformConstellationField.svelte';
	import ConnectivityGraph from './ConnectivityGraph.svelte';
	import DefenseLines from './DefenseLines.svelte';
	import GatewayFlow from './GatewayFlow.svelte';
	import InterfaceLines from './InterfaceLines.svelte';
	import ParticleDrift from './ParticleDrift.svelte';
	import ParticleNetwork from './ParticleNetwork.svelte';
	import TopoField from './TopoField.svelte';

	// ConstellationField.tsx:29-38
	const VARIANT_COMPONENTS: Record<ConstellationFieldVariant, Component<BatchEffectComponentProps>> = {
		'constellation-field': NeuformConstellationField,
		'particle-drift': ParticleDrift,
		'particle-network': ParticleNetwork,
		'gateway-flow': GatewayFlow,
		'connectivity-graph': ConnectivityGraph,
		'interface-lines': InterfaceLines,
		'defense-lines': DefenseLines,
		'topo-field': TopoField
	};
</script>

<script lang="ts">
	type Props = Omit<BatchEffectComponentProps, 'variant'> & { variant?: ConstellationFieldVariant };

	// The effect does not get `variant`, as in React. Its batch host keeps its own default.
	let { variant = 'constellation-field', ...props }: Props = $props();

	// React threw on an unknown name. The port shows the default variant.
	const Variant = $derived(
		Object.hasOwn(VARIANT_COMPONENTS, variant)
			? VARIANT_COMPONENTS[variant]
			: VARIANT_COMPONENTS['constellation-field']
	);
</script>

<Variant {...props} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/ConstellationField.svelte --svelte-version 5.61.1`

Expected: no issues.

- [ ] **Step 6: Write ShaderButtons**

Create `src/lib/components/ShaderButtons.svelte`. It replaces `ShaderButtons.tsx:16-18` and `:24-56`.

```svelte
<script lang="ts" module>
	import type { Component } from 'svelte';
	import {
		LEGACY_SHADER_BUTTON_VARIANTS,
		type LegacyShaderButtonVariant,
		type ShaderButtonVariant
	} from '../iframes/shader-buttons/variants.js';
	import StarPortal from '../neuform/effects/StarPortal.svelte';
	import type { IsolatedEffectComponentProps } from '../neuform/isolated.js';
	import IgnitionButton from './IgnitionButton.svelte';
	import InductionButton from './InductionButton.svelte';
	import PlasmaButton from './PlasmaButton.svelte';
	import TactileButton from './TactileButton.svelte';
	import ThinkingButton from './ThinkingButton.svelte';

	// ShaderButtons.tsx:24-43, without React.lazy.
	const SHADER_BUTTON_VARIANTS: Record<ShaderButtonVariant, Component<IsolatedEffectComponentProps>> = {
		'star-portal': StarPortal,
		'ignition-button': IgnitionButton,
		'induction-button': InductionButton,
		'plasma-button': PlasmaButton,
		'tactile-button': TactileButton,
		'thinking-button': ThinkingButton
	};
</script>

<script lang="ts">
	type Props = IsolatedEffectComponentProps & {
		variant?: ShaderButtonVariant | LegacyShaderButtonVariant;
	};

	let { variant = 'star-portal', ...props }: Props = $props();

	// ShaderButtons.tsx:46-48. React threw on an unknown name. The port shows the default variant.
	const resolved = $derived.by((): ShaderButtonVariant => {
		if (Object.hasOwn(LEGACY_SHADER_BUTTON_VARIANTS, variant)) {
			return LEGACY_SHADER_BUTTON_VARIANTS[variant as LegacyShaderButtonVariant];
		}
		if (Object.hasOwn(SHADER_BUTTON_VARIANTS, variant)) return variant as ShaderButtonVariant;
		return 'star-portal';
	});
	const Variant = $derived(SHADER_BUTTON_VARIANTS[resolved]);
</script>

<Variant {...props} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/ShaderButtons.svelte --svelte-version 5.61.1`

Expected: no issues.

- [ ] **Step 7: Write WovenCloth**

Create `src/lib/components/WovenCloth.svelte`. It replaces `WovenCloth.tsx:15-17` and `:87-94`.

```svelte
<script lang="ts">
	import CompanionCloth from '../iframes/woven-cloth/CompanionCloth.svelte';
	import { COMPANIONS, type WovenClothVariant } from '../iframes/woven-cloth/companions.js';
	import type { CraftEffectComponentProps } from '../neuform/craft.js';
	import NeuformWovenCloth from '../neuform/effects/NeuformWovenCloth.svelte';

	type Props = CraftEffectComponentProps & { variant?: WovenClothVariant };

	let { variant = 'woven-cloth', ...props }: Props = $props();

	// WovenCloth.tsx:88-91. A name that is not a companion shows the packaged craft effect.
	const definition = $derived(
		variant !== 'woven-cloth' && Object.hasOwn(COMPANIONS, variant) ? COMPANIONS[variant] : undefined
	);
</script>

{#if definition}
	<!-- WovenCloth.tsx:93 gives the companion key={variant}, so a new variant mounts a new iframe. -->
	{#key variant}
		<CompanionCloth {...props} {definition} />
	{/key}
{:else}
	<NeuformWovenCloth {...props} />
{/if}
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/WovenCloth.svelte --svelte-version 5.61.1
npx vitest run --project jsdom src/lib/components/neuform-collections.svelte.test.ts
```

Expected: no autofixer issues. All tests in the file pass: 8 ConstellationField variants and 4 other ConstellationField tests, 7 ShaderButtons variants and 3 other ShaderButtons tests, and 9 WovenCloth tests. That is 31 tests.

If the `srcdoc` test of a ConstellationField variant fails, compare the `"variant"` that the page bakes. If it is not `cube`, the collection passed `variant` to the effect.

- [ ] **Step 8: Export, register, and add the shared rows**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as ConstellationField } from './components/ConstellationField.svelte';
export type { ConstellationFieldVariant } from './iframes/constellation-field/variants.js';
export { default as ShaderButtons } from './components/ShaderButtons.svelte';
export type {
	LegacyShaderButtonVariant,
	ShaderButtonVariant
} from './iframes/shader-buttons/variants.js';
export { default as WovenCloth } from './components/WovenCloth.svelte';
export type { WovenClothVariant } from './iframes/woven-cloth/companions.js';
```

In `src/lib/index.test.ts`, add the internal companion to the list of names that the root must not export.

Before:

```ts
			'NeuformWovenCloth',
			'NeuformConstellationField'
		]) {
```

After:

```ts
			'NeuformWovenCloth',
			'NeuformConstellationField',
			'CompanionCloth'
		]) {
```

In `src/lib/components/iframes.svelte.test.ts`, add these imports next to the other component imports:

```ts
import ConstellationField from './ConstellationField.svelte';
import ShaderButtons from './ShaderButtons.svelte';
import WovenCloth from './WovenCloth.svelte';
```

Add these rows to `PUBLIC_IFRAME_COMPONENTS`. Each title is the title of the default variant.

```ts
	['ConstellationField', ConstellationField, 'Constellation Field'],
	['ShaderButtons', ShaderButtons, 'Imaginie star portal'],
	['WovenCloth', WovenCloth, 'Woven Cloth kinetic textile'],
```

In `src/routes/dev/iframe/effects.ts`, add `ConstellationField`, `ShaderButtons`, and `WovenCloth` to the import from `'#lib'`. Add these entries to `IFRAME_DEV_EFFECTS`:

```ts
	'constellation-field': ConstellationField,
	'star-portal': ShaderButtons,
	'woven-cloth': WovenCloth,
```

`CompanionCloth` gets no entry (decision 4). Open `/dev/iframe/woven-cloth?props={"variant":"washi"}` to see a companion.

Run:

```bash
npx vitest run --project jsdom src/lib
npm run check
```

Expected: all tests pass, and `npm run check` reports 0 errors and 0 warnings.

- [ ] **Step 9: Look at the dev route**

Run `npm run dev`, and open these four pages in a browser:

- `/dev/iframe/constellation-field`
- `/dev/iframe/star-portal`
- `/dev/iframe/woven-cloth`
- `/dev/iframe/woven-cloth?props={"variant":"washi"}`

Expected: each page shows its effect and fills the stage. The washi page shows an indigo noren on a wooden rod. Stop the dev server.

- [ ] **Step 10: Add the parity pairs and run them**

The reference routes come from the catalog in `legacy/src/data/shaders.tsx` and the rule in `legacy/src/routes.js:22-28`:

- `constellation-field` has the category "Backgrounds" (`shaders.tsx:14051`).
- `star-portal` has the category "Buttons" (`shaders.tsx:5958`). It is the `ShaderButtons` entry.
- `woven-cloth` has the category "Three.js" (`shaders.tsx:12431`). The rule turns "Three.js" into `three-js`.
- None of the three has `variantOf`, so `resolveShaderSelection` (`routes.js:107-127`) returns the entry itself. A variant path such as `/three-js/woven-cloth/washi` resolves, because `washi` is in the `variants` list of the entry.

The detail page passes `{ ...activeVariant.props, ...previewSettings }` (`legacy/src/components/ShaderDocumentation.tsx:224`). So the `props` of each pair are the control defaults of the entry, and a companion pair adds its `variant`. The batch and isolated variants keep `.neuform-frame` as the port selector. A companion uses `.woven-cloth-companion`.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "constellation-field",
		"reference": "/backgrounds/constellation-field",
		"port": "/dev/iframe/constellation-field",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"mode": "dark",
			"speed": 1,
			"size": 1,
			"strokeWidth": 1,
			"length": 1,
			"density": 1,
			"opacity": 1,
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "star-portal",
		"reference": "/buttons/star-portal",
		"port": "/dev/iframe/star-portal",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"mode": "dark",
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "woven-cloth",
		"reference": "/three-js/woven-cloth",
		"port": "/dev/iframe/woven-cloth",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": {
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "woven-cloth-iridescent",
		"reference": "/three-js/woven-cloth/iridescent",
		"port": "/dev/iframe/woven-cloth",
		"selector": "iframe",
		"portSelector": ".woven-cloth-companion",
		"props": {
			"variant": "iridescent",
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "woven-cloth-atelier",
		"reference": "/three-js/woven-cloth/atelier",
		"port": "/dev/iframe/woven-cloth",
		"selector": "iframe",
		"portSelector": ".woven-cloth-companion",
		"props": {
			"variant": "atelier",
			"hue": 0,
			"saturation": 1,
			"brightness": 1
		},
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "woven-cloth-washi",
		"reference": "/three-js/woven-cloth/washi",
		"port": "/dev/iframe/woven-cloth",
		"selector": "iframe",
		"portSelector": ".woven-cloth-companion",
		"props": {
			"variant": "washi",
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

The companion pages load Three.js 0.160.0 from `cdn.jsdelivr.net`. The other pages load files from the CDNs that plan 3a names. So a parity run needs network access.

Stop any server on ports 5173 and 5174. Then run:

```bash
npm run build
npm run parity -- constellation-field star-portal woven-cloth woven-cloth-iridescent woven-cloth-atelier woven-cloth-washi
```

Expected: each of the six lines prints `match`. Open `tests/parity/report/index.html`. Each pair must show the same image on both sides.

If a pair does not print `match`, follow the cause list in plan 3a, Task 3, Step 8. If the note says `random calls differ` and the pixel difference is 0.00%, the cause can be the Tailwind CDN rebuilds that the stage 3a results describe. Run the pair a second time and report both results.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the Neuform collections: constellation field, shader buttons, and woven cloth

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Brand orbs and the character carousel, with live controls

This group is split in two sections. Task 3 ports `BrandOrbs`, `CharacterCarousel`, `CharacterFilmstrip` and `CharacterWave`. Task 4 ports `ElementsBackground`, `GenerativeTree`, `ElementsCollection` and `SemanticBloom`. Run Task 3 first. Task 4 edits the same shared files after it.

All four wrappers of this task post their controls with `postMessage`. None of them listens to its page, so no test checks a message from another window, and no component uses `onframeload`.

| Export | React source | Catalog id | Root class |
| --- | --- | --- | --- |
| `BrandOrbs` | `brand-orbs/BrandOrbs.tsx:182` | `brand-orbs` | `brand-orbs` |
| `CharacterCarousel` | `character-carousel/CharacterCarousel.tsx:89` | `character-carousel` | `character-carousel` |
| `CharacterFilmstrip` | `character-carousel/CharacterCarousel.tsx:163` | `character-filmstrip` | `character-carousel` |
| `CharacterWave` | `character-carousel/CharacterCarousel.tsx:167` | `character-wave` | `character-carousel` |

Read these rulings before you start. They hold for Task 4 too.

1. Off screen (D4). Each React wrapper kept its iframe mounted. It sent `paused: true` in its message while the iframe was off screen or the tab was hidden. The spec maps a pause off screen to an unmount. So the port keeps the frame default `pauseOffscreen = true`. The message keeps its `paused` key. It carries only the part that does not come from visibility: the `paused` prop for brand orbs, and `safeSpeed === 0` for the carousel.
2. Messages (D5). Each wrapper posted on `onLoad` and after each change. So React lost no first message. The frame `message` prop does the same.
3. Fade. No wrapper faded its iframe in, so each component passes `fadeIn={false}`.
4. Iframe opacity. The carousel sets `opacity` on its iframe, over a root with the same opaque color. The frame has no opacity prop. A root opacity also fades the root color. So the component binds `frame` and sets `opacity` on the iframe in an `$effect`. The filter string stays the same as in React.
5. Pointer events. The React root had `pointer-events: auto` before the user style. The component puts `pointer-events: auto;` in front of the `style` prop, so a user style still wins.
6. Automatic mode. The React brand orbs hook differs from the Neuform hook. It reads `data-theme` before `data-scheme`. It also reads the `light` and `dark` classes, and it watches the `class` attribute. So `AutomaticMode` gets two options: a reader and a list of attributes. The defaults keep the Neuform behavior. Brand orbs passes the copied React reader and the React attribute list.
7. Moved code. The HTML sources move with `git mv`. The document code is copied from the `.tsx` files with `sed -n` line ranges, so that no character changes. The `.tsx` files stay in `legacy/` as the record. Each copy drops only the React import and the `className` and `style` lines of the props type. Brand orbs also drops the React hook `useAutomaticMode`. Each module ends with a props type for Svelte and an `export { ... }` list.

**Files:**
- Move with `git mv`: `legacy/src/shaders/brand-orbs/sources/` to `src/lib/iframes/brand-orbs/sources/`, and `legacy/src/shaders/character-carousel/sources/` to `src/lib/iframes/character-carousel/sources/`
- Create: `src/lib/iframes/brand-orbs/document.ts`, `src/lib/iframes/character-carousel/document.ts`
- Create: `src/lib/components/BrandOrbs.svelte`, `src/lib/components/CharacterCarousel.svelte`, `src/lib/components/CharacterFilmstrip.svelte`, `src/lib/components/CharacterWave.svelte`
- Modify: `src/lib/neuform/automaticMode.svelte.ts`, `src/lib/neuform/automaticMode.svelte.test.ts`, `src/lib/index.ts`, `src/routes/dev/iframe/effects.ts`, `src/lib/components/iframes.svelte.test.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/brand-orbs-carousel.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame` with `pauseOffscreen`, `fadeIn`, `filter`, `message` and the bindable `frame`. From Task 1: `stubFrameWindow`, `IFRAME_DEV_EFFECTS`, `PUBLIC_IFRAME_COMPONENTS`, and the route `/dev/iframe/[name]`. From stage 3a: `AutomaticMode`, `installFakeObservers`, `setDocumentHidden`, `FakeIntersectionObserver`. From stage 2: `src/lib/styles/background.css`.
- Produces:
  - `AutomaticModeOptions` and `new AutomaticMode(options?)` in `src/lib/neuform/automaticMode.svelte.ts`. With no options, it works as before.
  - From `src/lib/iframes/brand-orbs/document.ts`, the values: `BRAND_ORB_VARIANTS`, `BRAND_ORB_SIZES`, `BRAND_ORBS_DEFAULTS`, `VARIANT_LABELS`.
  - From the same file, the functions: `buildFocusedDocument(variant, size, mode)`, `clamp`, `readAutomaticMode`.
  - From the same file, the types: `BrandOrbVariant`, `BrandOrbSize`, `BrandOrbMode`, `BrandOrbsProps`, `BrandOrbsComponentProps`.
  - From `src/lib/iframes/character-carousel/document.ts`: `CHARACTER_CAROUSEL_DEFAULTS`, the types `CharacterCarouselVariant`, `CharacterCarouselProps` and `CharacterCarouselComponentProps`, and `buildFocusedDocument(variant)`, `clamp`.
  - The four public components. Their root classes are in the table above.

- [ ] **Step 1: Move the HTML sources and copy the document code**

Run:

```bash
mkdir -p src/lib/iframes/brand-orbs src/lib/iframes/character-carousel
git mv legacy/src/shaders/brand-orbs/sources src/lib/iframes/brand-orbs/sources
git mv legacy/src/shaders/character-carousel/sources src/lib/iframes/character-carousel/sources
```

The line numbers below are from commit `3e8c4cf`. Check that the two `.tsx` files have not changed since then:

```bash
git diff --quiet 3e8c4cf -- legacy/src/shaders/brand-orbs/BrandOrbs.tsx legacy/src/shaders/character-carousel/CharacterCarousel.tsx && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Create `src/lib/iframes/brand-orbs/document.ts` from `BrandOrbs.tsx`. The command copies these lines:

- 3-43: the source import, the variant and size lists, the types, and the props type up to `"aria-label"`.
- 46-99: the end of the props type, the defaults, the pixel sizes, the labels, `clamp` and `readAutomaticMode`.
- 123-180: `extractOrbEngine`, `ORB_ENGINE` and `buildFocusedDocument`.

It leaves out lines 44-45 (`className` and `style`) and lines 100-121 (the React hook `useAutomaticMode`).

```bash
{
	printf "import type { HTMLAttributes } from 'svelte/elements';\n\n"
	sed -n '3,43p;46,99p;123,180p' legacy/src/shaders/brand-orbs/BrandOrbs.tsx
	cat <<'EOF'

/** Props of BrandOrbs: its options and the attributes of its root element. */
export type BrandOrbsComponentProps = BrandOrbsProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title" | "aria-label">;

export { VARIANT_LABELS, buildFocusedDocument, clamp, readAutomaticMode };
EOF
} > src/lib/iframes/brand-orbs/document.ts
```

Create `src/lib/iframes/character-carousel/document.ts` from `CharacterCarousel.tsx`. The command copies these lines:

- 3-15: the two source imports, the variant type, and the props type up to `brightness`.
- 18-87: the end of the props type, the defaults, `SOURCE_BY_VARIANT`, `clamp` and `buildFocusedDocument`.

It leaves out lines 16-17 (`className` and `style`).

```bash
{
	printf "import type { HTMLAttributes } from 'svelte/elements';\n\n"
	sed -n '3,15p;18,87p' legacy/src/shaders/character-carousel/CharacterCarousel.tsx
	cat <<'EOF'

/** Props of CharacterCarousel: its options and the attributes of its root element. */
export type CharacterCarouselComponentProps = CharacterCarouselProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;

export { buildFocusedDocument, clamp };
EOF
} > src/lib/iframes/character-carousel/document.ts
```

The import paths `./sources/*.html?raw` stay correct, because each `sources/` folder moved next to its new module. Check that each copy is exact:

```bash
diff <(sed -n '3,43p;46,99p;123,180p' legacy/src/shaders/brand-orbs/BrandOrbs.tsx) <(sed -n '3,155p' src/lib/iframes/brand-orbs/document.ts) && echo brand-orbs verbatim
diff <(sed -n '3,15p;18,87p' legacy/src/shaders/character-carousel/CharacterCarousel.tsx) <(sed -n '3,85p' src/lib/iframes/character-carousel/document.ts) && echo character-carousel verbatim
```

Expected output: `brand-orbs verbatim` and `character-carousel verbatim`, with no diff lines.

- [ ] **Step 2: Write the failing tests**

Add this test to `src/lib/neuform/automaticMode.svelte.test.ts`, inside the `describe` block, after the last test:

```ts
	test('takes its own reader and the attributes to watch', async () => {
		stubColorScheme(true);
		const root = document.documentElement;
		const mode = new AutomaticMode({
			read: () => (root.classList.contains('light') ? 'light' : 'dark'),
			attributes: ['class']
		});
		const seen: string[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(mode.current);
			});
		});
		flushSync();

		root.classList.add('light');
		await waitForObservers();
		flushSync();
		root.classList.remove('light');
		await waitForObservers();
		flushSync();

		expect(seen).toEqual(['dark', 'light', 'dark']);
		stop();
	});
```

Create `src/lib/components/brand-orbs-carousel.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as orbs from '../iframes/brand-orbs/document.js';
import * as carousel from '../iframes/character-carousel/document.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BrandOrbs from './BrandOrbs.svelte';
import CharacterCarousel from './CharacterCarousel.svelte';
import CharacterFilmstrip from './CharacterFilmstrip.svelte';
import CharacterWave from './CharacterWave.svelte';

function render(Effect: Component<any>, props: Record<string, unknown>, rootClass: string) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(`.${rootClass}`) as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	const stub = stubFrameWindow(frame);
	return { component, root, frame, stub };
}

const settleObservers = () => new Promise((resolve) => setTimeout(resolve));

describe('brand orbs and character carousel documents', () => {
	test('the orb page keeps only the engine, with the pause patch', () => {
		const html = orbs.buildFocusedDocument('figma', 'small', 'light');

		expect(html).toContain('<html lang="en" data-theme="light">');
		expect(html).toContain('<title>Figma Brand Orb</title>');
		expect(html).toContain('<script data-brand-orbs-controls>');
		expect(html).toContain('<canvas data-mode="figma" data-size="20" aria-hidden="true">');
		expect(html).toContain('if (document.visibilityState !== "hidden" && !window.__BRAND_ORB_PAUSED)');
	});

	test('the carousel pages get the clock and the controls', () => {
		for (const variant of ['filmstrip', 'wave'] as const) {
			const html = carousel.buildFocusedDocument(variant);
			expect(html).toContain('window.__CHARACTER_CAROUSEL_NOW()');
			expect(html).toContain('<style data-character-carousel-focus>');
			expect(html).toContain('<script data-character-carousel-controls>');
		}
	});
});

describe('BrandOrbs', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		const root = document.documentElement;
		root.classList.remove('light', 'dark');
		delete root.dataset.theme;
		delete root.dataset.scheme;
		document.body.innerHTML = '';
	});

	test('shows the focused orb page for its props', () => {
		const { component, root, frame } = render(
			BrandOrbs,
			{ variant: 'figma', size: 'small', class: 'hero' },
			'brand-orbs'
		);

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#050608');
		expect(frame.title).toBe('Figma animated brand orb');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('figma', 'small', 'dark'));
		unmount(component);
	});

	test('falls back to the default variant and size', () => {
		const { component, frame } = render(
			BrandOrbs,
			{ variant: 'nope', size: 'huge' },
			'brand-orbs'
		);

		expect(frame.title).toBe('Claude Code animated brand orb');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));
		unmount(component);
	});

	test('uses aria-label as the iframe title, not on the root', () => {
		const { component, root, frame } = render(BrandOrbs, { 'aria-label': 'Orb' }, 'brand-orbs');

		expect(frame.title).toBe('Orb');
		expect(root.hasAttribute('aria-label')).toBe(false);
		unmount(component);
	});

	test('shows the light page in light mode', () => {
		const { component, root, frame } = render(BrandOrbs, { mode: 'light' }, 'brand-orbs');

		expect(root.style.getPropertyValue('--frame-background')).toBe('#dad7cc');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'light'));
		unmount(component);
	});

	test('posts speed and paused after the load and after each change', () => {
		const props = $state<Record<string, unknown>>({ speed: 5, paused: false });
		const { component, frame, stub } = render(BrandOrbs, props, 'brand-orbs');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'brand-orbs-controls', controls: { speed: 3, paused: false } },
			'*'
		);

		props.paused = true;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'brand-orbs-controls', controls: { speed: 3, paused: true } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test('automatic mode reads the root class, and data-theme before data-scheme', async () => {
		vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }));
		const root = document.documentElement;
		const { component, frame } = render(BrandOrbs, { mode: 'auto' }, 'brand-orbs');
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));

		root.classList.add('light');
		await settleObservers();
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'light'));

		root.dataset.scheme = 'light';
		root.dataset.theme = 'dark';
		await settleObservers();
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(orbs.buildFocusedDocument('claude', 'medium', 'dark'));
		unmount(component);
	});
});

describe('CharacterCarousel', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('shows the filmstrip page by default', () => {
		const { component, root, frame } = render(
			CharacterCarousel,
			{ class: 'hero', style: 'opacity: 0.5' },
			'character-carousel'
		);

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'character-carousel--filmstrip', 'hero'])
		);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.opacity).toBe('0.5');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#d8c9ad');
		expect(frame.title).toBe('Interactive character filmstrip');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('filmstrip'));
		unmount(component);
	});

	test('shows the wave page for the wave variant', () => {
		const { component, root, frame } = render(
			CharacterCarousel,
			{ variant: 'wave' },
			'character-carousel'
		);

		expect(root.classList.contains('character-carousel--wave')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#121212');
		expect(frame.title).toBe('Interactive character wave');
		expect(frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('wave'));
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			CharacterCarousel,
			{ hue: 400, saturation: 3, brightness: 0.1, opacity: 0 },
			'character-carousel'
		);

		expect(frame.style.filter).toBe('hue-rotate(180deg) saturate(2) brightness(0.35)');
		expect(frame.style.opacity).toBe('0.05');
		unmount(component);
	});

	test('keeps the iframe opacity when the filter changes', () => {
		const props = $state<Record<string, unknown>>({ opacity: 0.5, hue: 0 });
		const { component, frame } = render(CharacterCarousel, props, 'character-carousel');

		props.hue = 30;
		flushSync();
		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(frame.style.opacity).toBe('0.5');
		unmount(component);
	});

	test('posts speed, scale and paused without a rebuild', () => {
		const props = $state<Record<string, unknown>>({ speed: 0, scale: 2 });
		const { component, frame, stub } = render(CharacterCarousel, props, 'character-carousel');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'character-carousel-controls', controls: { speed: 0, scale: 1.3, paused: true } },
			'*'
		);

		props.speed = 1;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'character-carousel-controls', controls: { speed: 1, scale: 1.3, paused: false } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test('the fixed exports ignore a variant prop', () => {
		const filmstrip = render(CharacterFilmstrip, { variant: 'wave' }, 'character-carousel');
		expect(filmstrip.frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('filmstrip'));
		unmount(filmstrip.component);

		const wave = render(CharacterWave, { variant: 'filmstrip' }, 'character-carousel');
		expect(wave.frame.getAttribute('srcdoc')).toBe(carousel.buildFocusedDocument('wave'));
		unmount(wave.component);
	});
});

describe('off screen', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each([
		['BrandOrbs', BrandOrbs, 'brand-orbs', {}],
		['CharacterCarousel', CharacterCarousel, 'character-carousel', { opacity: 0.5 }]
	] as const)('%s removes its page off screen and restores it', (_name, Effect, rootClass, props) => {
		const { component } = render(Effect, props, rootClass);
		const observer = FakeIntersectionObserver.instances.at(-1)!;

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();

		observer.emit(true);
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		expect(frame.getAttribute('srcdoc')).not.toBeNull();
		// The opacity goes on each new iframe.
		if ('opacity' in props) expect(frame.style.opacity).toBe('0.5');
		unmount(component);
	});
});
```

In `src/lib/components/iframes.svelte.test.ts`, add these imports:

```ts
import BrandOrbs from './BrandOrbs.svelte';
import CharacterCarousel from './CharacterCarousel.svelte';
import CharacterFilmstrip from './CharacterFilmstrip.svelte';
import CharacterWave from './CharacterWave.svelte';
```

Add these rows at the end of `PUBLIC_IFRAME_COMPONENTS`. Each title is the React title for no props.

```ts
	['BrandOrbs', BrandOrbs, 'Claude Code animated brand orb'],
	['CharacterCarousel', CharacterCarousel, 'Interactive character filmstrip'],
	['CharacterFilmstrip', CharacterFilmstrip, 'Interactive character filmstrip'],
	['CharacterWave', CharacterWave, 'Interactive character wave'],
```

- [ ] **Step 3: Run the tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/neuform/automaticMode.svelte.test.ts src/lib/components/brand-orbs-carousel.svelte.test.ts src/lib/components/iframes.svelte.test.ts`

Expected:
- The new automatic mode test fails. `seen` is `['dark']`, because the constructor ignores its options.
- `brand-orbs-carousel.svelte.test.ts` and `iframes.svelte.test.ts` fail, because `BrandOrbs.svelte` does not exist.
- The two older automatic mode tests pass.

- [ ] **Step 4: Give `AutomaticMode` a reader and a list of attributes**

In `src/lib/neuform/automaticMode.svelte.ts`, replace this block:

```ts
/**
 * Replaces the React hook `useAutomaticMode`. An effect that reads `current` runs again
 * when the page theme or the system color scheme changes. The listeners exist only
 * while such an effect exists, so a host in a fixed mode adds no listeners.
 */
export class AutomaticMode {
	#subscribe = createSubscriber((update) => {
		const observer = new MutationObserver(update);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-scheme', 'data-theme']
		});
		const off = on(window.matchMedia('(prefers-color-scheme: dark)'), 'change', update);
		return () => {
			observer.disconnect();
			off();
		};
	});

	get current(): NeuformMode {
		this.#subscribe();
		return readAutomaticMode();
	}
}
```

with this block:

```ts
export type AutomaticModeOptions = {
	/** Reads the current mode. The default is `readAutomaticMode`. */
	read?: () => NeuformMode;
	/** Attributes of the root element that change the mode. */
	attributes?: string[];
};

/**
 * Replaces the React hook `useAutomaticMode`. An effect that reads `current` runs again
 * when the page theme or the system color scheme changes. The listeners exist only
 * while such an effect exists, so a host in a fixed mode adds no listeners.
 * BrandOrbs passes its own reader and attributes, because its React hook differed.
 */
export class AutomaticMode {
	#read: () => NeuformMode;
	#subscribe: () => void;

	constructor({
		read = readAutomaticMode,
		attributes = ['data-scheme', 'data-theme']
	}: AutomaticModeOptions = {}) {
		this.#read = read;
		this.#subscribe = createSubscriber((update) => {
			const observer = new MutationObserver(update);
			observer.observe(document.documentElement, {
				attributes: true,
				attributeFilter: attributes
			});
			const off = on(window.matchMedia('(prefers-color-scheme: dark)'), 'change', update);
			return () => {
				observer.disconnect();
				off();
			};
		});
	}

	get current(): NeuformMode {
		this.#subscribe();
		return this.#read();
	}
}
```

Run: `npx vitest run --project jsdom src/lib/neuform/automaticMode.svelte.test.ts`

Expected: all 3 tests pass.

- [ ] **Step 5: Write `BrandOrbs`**

Create `src/lib/components/BrandOrbs.svelte`. The values come from `BrandOrbs.tsx:182-247`. React put `className` and `style` on the iframe. The port puts them on the root `<div>`, as plan 3a decision 3 does.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		BRAND_ORBS_DEFAULTS as DEFAULTS,
		BRAND_ORB_SIZES,
		BRAND_ORB_VARIANTS,
		VARIANT_LABELS,
		buildFocusedDocument,
		clamp,
		readAutomaticMode,
		type BrandOrbsComponentProps
	} from '../iframes/brand-orbs/document.js';
	import { AutomaticMode } from '../neuform/automaticMode.svelte.js';

	let {
		variant = DEFAULTS.variant,
		size = DEFAULTS.size,
		mode = DEFAULTS.mode,
		speed = DEFAULTS.speed,
		paused = DEFAULTS.paused,
		'aria-label': ariaLabel,
		class: className,
		...attrs
	}: BrandOrbsComponentProps = $props();

	// React read data-theme before data-scheme, read the light and dark classes,
	// and watched the class attribute. BrandOrbs.tsx:91-118.
	const automatic = new AutomaticMode({
		read: readAutomaticMode,
		attributes: ['class', 'data-scheme', 'data-theme']
	});

	const resolvedMode = $derived(mode === 'auto' ? automatic.current : mode);
	const safeVariant = $derived(BRAND_ORB_VARIANTS.includes(variant) ? variant : DEFAULTS.variant);
	const safeSize = $derived(BRAND_ORB_SIZES.includes(size) ? size : DEFAULTS.size);
	const safeSpeed = $derived(clamp(speed, 0.1, 3));
	const source = $derived(buildFocusedDocument(safeVariant, safeSize, resolvedMode));
	const background = $derived(resolvedMode === 'light' ? '#dad7cc' : '#050608');
	// React used aria-label only as the iframe title.
	const title = $derived(ariaLabel ?? `${VARIANT_LABELS[safeVariant]} animated brand orb`);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only the paused prop is left.
	const message = $derived({
		type: 'brand-orbs-controls',
		controls: { speed: safeSpeed, paused }
	});
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['brand-orbs', className]}
	{title}
	srcdoc={source}
	{background}
	{message}
	fadeIn={false}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/BrandOrbs.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 6: Write `CharacterCarousel` and its two fixed exports**

Create `src/lib/components/CharacterCarousel.svelte`. The values come from `CharacterCarousel.tsx:89-161`.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		CHARACTER_CAROUSEL_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type CharacterCarouselComponentProps
	} from '../iframes/character-carousel/document.js';
	import '../styles/background.css';

	let {
		variant = DEFAULTS.variant,
		speed = DEFAULTS.speed,
		scale = DEFAULTS.scale,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: CharacterCarouselComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeSpeed = $derived(clamp(speed, 0, 2.5));
	const safeScale = $derived(clamp(scale, 0.7, 1.3));
	const source = $derived(buildFocusedDocument(variant));
	const isFilmstrip = $derived(variant === 'filmstrip');
	const rootClass = $derived([
		'threeui-background',
		'character-carousel',
		`character-carousel--${variant}`,
		className
	]);
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const background = $derived(isFilmstrip ? '#d8c9ad' : '#121212');
	const title = $derived(
		isFilmstrip ? 'Interactive character filmstrip' : 'Interactive character wave'
	);
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.65)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only a zero speed is left.
	const message = $derived({
		type: 'character-carousel-controls',
		controls: { speed: safeSpeed, scale: safeScale, paused: safeSpeed === 0 }
	});

	// The frame has no opacity prop. React put the opacity on the iframe, over an opaque root.
	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={rootClass}
	style={rootStyle}
	{title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	fadeIn={false}
/>
```

Create `src/lib/components/CharacterFilmstrip.svelte`. It matches `CharacterCarousel.tsx:163-165`. The fixed variant comes after the spread, so a `variant` prop has no effect.

```svelte
<script lang="ts">
	import type { CharacterCarouselComponentProps } from '../iframes/character-carousel/document.js';
	import CharacterCarousel from './CharacterCarousel.svelte';

	let props: Omit<CharacterCarouselComponentProps, 'variant'> = $props();
</script>

<CharacterCarousel {...props} variant="filmstrip" />
```

Create `src/lib/components/CharacterWave.svelte`. It matches `CharacterCarousel.tsx:167-169`.

```svelte
<script lang="ts">
	import type { CharacterCarouselComponentProps } from '../iframes/character-carousel/document.js';
	import CharacterCarousel from './CharacterCarousel.svelte';

	let props: Omit<CharacterCarouselComponentProps, 'variant'> = $props();
</script>

<CharacterCarousel {...props} variant="wave" />
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/CharacterCarousel.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/CharacterFilmstrip.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/CharacterWave.svelte --svelte-version 5.61.1
```

Expected: no issues. For `CharacterCarousel.svelte`, the autofixer also prints a suggestion about the function call in `$effect`. It does not apply, because the effect writes to the iframe and assigns no state. The other two files get no suggestions.

- [ ] **Step 7: Export, register, and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as BrandOrbs } from './components/BrandOrbs.svelte';
export { default as CharacterCarousel } from './components/CharacterCarousel.svelte';
export { default as CharacterFilmstrip } from './components/CharacterFilmstrip.svelte';
export { default as CharacterWave } from './components/CharacterWave.svelte';
export type { BrandOrbMode, BrandOrbSize, BrandOrbVariant } from './iframes/brand-orbs/document.js';
export type { CharacterCarouselVariant } from './iframes/character-carousel/document.js';
```

In `src/routes/dev/iframe/effects.ts`, add `BrandOrbs`, `CharacterCarousel`, `CharacterFilmstrip` and `CharacterWave` to the import from `#lib`. Add these entries to `IFRAME_DEV_EFFECTS`:

```ts
	'brand-orbs': BrandOrbs,
	'character-carousel': CharacterCarousel,
	'character-filmstrip': CharacterFilmstrip,
	'character-wave': CharacterWave,
```

Run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: all tests pass, and `npm run check` reports 0 errors and 0 warnings.

- [ ] **Step 8: Add the parity pairs and run them**

For a `variantOf` id, the React detail page renders the parent component. It passes the `props` of the variant and the control defaults. See `resolveShaderSelection` in `legacy/src/routes.js` and `ShaderDocumentation.tsx:197-224`. Both carousel variants are in the `variants` of `character-carousel`, so their routes resolve. The pairs use the short reference path, as the `condensation` pair does. The `character-carousel` pair passes `variant`, because the React page passes the props of its first variant. The two fixed exports get no `variant`.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "brand-orbs",
		"reference": "/ui-elements/brand-orbs",
		"port": "/dev/iframe/brand-orbs",
		"selector": "iframe",
		"portSelector": ".brand-orbs",
		"props": { "size": "medium", "mode": "dark", "speed": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "character-carousel",
		"reference": "/ui-elements/character-carousel",
		"port": "/dev/iframe/character-carousel",
		"selector": "iframe",
		"portSelector": ".character-carousel",
		"props": { "variant": "filmstrip", "speed": 1, "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "character-filmstrip",
		"reference": "/ui-elements/character-filmstrip",
		"port": "/dev/iframe/character-filmstrip",
		"selector": "iframe",
		"portSelector": ".character-carousel",
		"props": { "speed": 1, "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "character-wave",
		"reference": "/ui-elements/character-wave",
		"port": "/dev/iframe/character-wave",
		"selector": "iframe",
		"portSelector": ".character-carousel",
		"props": { "speed": 1, "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Stop any server on ports 5173 and 5174 first. Then run:

```bash
npm run parity -- brand-orbs character-carousel character-filmstrip character-wave
```

Expected: each pair prints `match`. If a pair does not match, follow the cause list in plan 3a, Task 3, Step 8. The likely cause here is a changed `srcdoc`. Compare `document.querySelector('iframe').srcdoc` in both pages.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port brand orbs and the character carousel, with live controls and parity pairs

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

---

### Task 4: The elements backgrounds and semantic bloom

This section ports `ElementsBackground`, `GenerativeTree`, `ElementsCollection` and `SemanticBloom`. Run it after Task 3. The rulings 1 to 5 and 7 of Task 3 hold here too. In the messages, `paused` is `false` for elements and semantic bloom, and `safeSpeed === 0` for the tree.

| Export | React source | Catalog id | Root class |
| --- | --- | --- | --- |
| `ElementsBackground` | `elements/ElementsBackground.tsx:280` | `elemental-water`, `elemental-lightning`, `elemental-flame` | `elements` |
| `GenerativeTree` | `elements/GenerativeTree.tsx:103` | `generative-tree` | `generative-tree` |
| `ElementsCollection` | `elements/ElementsCollection.tsx:37` | `elements` | the class of the chosen variant |
| `SemanticBloom` | `semantic-bloom/SemanticBloom.tsx:114` | `semantic-bloom` | `semantic-bloom` |

Four more rulings hold for this section:

1. Iframe attributes. `ElementsBackground` and `GenerativeTree` set `aria-hidden="true"` and `tabIndex={-1}` on the iframe. The frame cannot pass them. So each component sets them on the bound `frame` in an `$effect`.
2. Collection (D7). `ElementsCollection` keeps a `Record<ElementsVariant, Component>`. Only `ElementsBackground` gets the `variant` prop, as in React. `CondensationBackground` and `GenerativeTree` spread unknown props onto their root, so they must not get it. If the variant is unknown, React gave it to `ElementsBackground`, which falls back to water. The port does the same.
3. Collection props. `ElementsCollection.tsx:7-21` typed the props from the React components. `src/lib/iframes/elements/collection.ts` builds the same union from the props of the Svelte components, with `ComponentProps`.
4. Reduced motion. If the user prefers reduced motion, the semantic bloom page pauses itself (`SemanticBloom.tsx:72`). The first message then sets `paused: false`, which ends that pause. React posted that message on load too. So the port keeps this behavior and adds no new motion rule.

**Files:**
- Move with `git mv`: `legacy/src/shaders/elements/sources/` to `src/lib/iframes/elements/sources/`, and `legacy/src/shaders/semantic-bloom/sources/` to `src/lib/iframes/semantic-bloom/sources/`
- Create: `src/lib/iframes/elements/elementsBackground.ts`, `src/lib/iframes/elements/generativeTree.ts`, `src/lib/iframes/elements/collection.ts`, `src/lib/iframes/semantic-bloom/document.ts`
- Create: `src/lib/components/ElementsBackground.svelte`, `src/lib/components/GenerativeTree.svelte`, `src/lib/components/ElementsCollection.svelte`, `src/lib/components/SemanticBloom.svelte`
- Modify: `src/lib/index.ts`, `src/routes/dev/iframe/effects.ts`, `src/lib/components/iframes.svelte.test.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/elements-bloom.svelte.test.ts`

**Interfaces:**
- Consumes: the same frame props and Task 1 names as Task 3. `CondensationBackground.svelte` from stage 2. The test mocks `createCondensationRenderer` as `CondensationBackground.svelte.test.ts` does, because jsdom has no WebGL.
- Produces:
  - From `src/lib/iframes/elements/elementsBackground.ts`: `ELEMENT_VARIANTS`, `ELEMENTS_DEFAULTS`, the types `ElementVariant`, `ElementsBackgroundProps` and `ElementsBackgroundComponentProps`, and `DETAIL_PATCHES`, `VARIANT_LABELS`, `buildFocusedDocument(variant, size, particleAmount)`, `clamp`.
  - From `src/lib/iframes/elements/generativeTree.ts`: `GENERATIVE_TREE_DEFAULTS`, the types `GenerativeTreeProps` and `GenerativeTreeComponentProps`, and `buildFocusedDocument(size, particleAmount)`, `clamp`.
  - From `src/lib/iframes/elements/collection.ts`: the types `ElementsVariant` and `ElementsCollectionProps`.
  - From `src/lib/iframes/semantic-bloom/document.ts`: `SEMANTIC_BLOOM_DEFAULTS`, the types `SemanticBloomProps` and `SemanticBloomComponentProps`, and `buildFocusedDocument(mode)`, `clamp`.
  - The four public components.

- [ ] **Step 1: Move the HTML sources and copy the document code**

Run:

```bash
mkdir -p src/lib/iframes/elements src/lib/iframes/semantic-bloom
git mv legacy/src/shaders/elements/sources src/lib/iframes/elements/sources
git mv legacy/src/shaders/semantic-bloom/sources src/lib/iframes/semantic-bloom/sources
```

The line numbers below are from commit `3e8c4cf`. Check that the three `.tsx` files have not changed since then:

```bash
git diff --quiet 3e8c4cf -- legacy/src/shaders/elements/ElementsBackground.tsx legacy/src/shaders/elements/GenerativeTree.tsx legacy/src/shaders/semantic-bloom/SemanticBloom.tsx && echo unchanged
```

Expected output: `unchanged`. If the command prints nothing, stop and find the new line numbers before you go on.

Create `src/lib/iframes/elements/elementsBackground.ts` from `ElementsBackground.tsx`. The command copies these lines:

- 3-17: the source import, the variant list, the variant type, and the props type up to `brightness`.
- 20-278: the end of the props type, the defaults, the variant tables, `DETAIL_PATCHES`, `clamp`, `applyDetailPatches` and `buildFocusedDocument`.

It leaves out lines 18-19 (`className` and `style`).

```bash
{
	printf "import type { HTMLAttributes } from 'svelte/elements';\n\n"
	sed -n '3,17p;20,278p' legacy/src/shaders/elements/ElementsBackground.tsx
	cat <<'EOF'

/** Props of ElementsBackground: its options and the attributes of its root element. */
export type ElementsBackgroundComponentProps = ElementsBackgroundProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;

export { DETAIL_PATCHES, VARIANT_LABELS, buildFocusedDocument, clamp };
EOF
} > src/lib/iframes/elements/elementsBackground.ts
```

Create `src/lib/iframes/elements/generativeTree.ts` from `GenerativeTree.tsx`. The command copies these lines:

- 3-12: the source import, and the props type up to `brightness`.
- 15-101: the end of the props type, the defaults, `clamp` and `buildFocusedDocument`.

It leaves out lines 13-14 (`className` and `style`).

```bash
{
	printf "import type { HTMLAttributes } from 'svelte/elements';\n\n"
	sed -n '3,12p;15,101p' legacy/src/shaders/elements/GenerativeTree.tsx
	cat <<'EOF'

/** Props of GenerativeTree: its options and the attributes of its root element. */
export type GenerativeTreeComponentProps = GenerativeTreeProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;

export { buildFocusedDocument, clamp };
EOF
} > src/lib/iframes/elements/generativeTree.ts
```

Create `src/lib/iframes/semantic-bloom/document.ts` from `SemanticBloom.tsx`. The command copies these lines:

- 3-9: the source import, and the props type up to `opacity`.
- 12-112: the end of the props type, the defaults, `clamp` and `buildFocusedDocument`.

It leaves out lines 10-11 (`className` and `style`).

```bash
{
	printf "import type { HTMLAttributes } from 'svelte/elements';\n\n"
	sed -n '3,9p;12,112p' legacy/src/shaders/semantic-bloom/SemanticBloom.tsx
	cat <<'EOF'

/** Props of SemanticBloom: its options and the attributes of its root element. */
export type SemanticBloomComponentProps = SemanticBloomProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;

export { buildFocusedDocument, clamp };
EOF
} > src/lib/iframes/semantic-bloom/document.ts
```

Check that each copy is exact:

```bash
diff <(sed -n '3,17p;20,278p' legacy/src/shaders/elements/ElementsBackground.tsx) <(sed -n '3,276p' src/lib/iframes/elements/elementsBackground.ts) && echo elements verbatim
diff <(sed -n '3,12p;15,101p' legacy/src/shaders/elements/GenerativeTree.tsx) <(sed -n '3,99p' src/lib/iframes/elements/generativeTree.ts) && echo tree verbatim
diff <(sed -n '3,9p;12,112p' legacy/src/shaders/semantic-bloom/SemanticBloom.tsx) <(sed -n '3,110p' src/lib/iframes/semantic-bloom/document.ts) && echo bloom verbatim
```

Expected output: `elements verbatim`, `tree verbatim` and `bloom verbatim`, with no diff lines.

- [ ] **Step 2: Write the failing tests**

Create `src/lib/components/elements-bloom.svelte.test.ts`. The document tests check the result of the `.replace` calls in the copied code. If a target is missing from a moved source, `.replace` changes nothing and throws no error. These tests catch that.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as bloom from '../iframes/semantic-bloom/document.js';
import * as elements from '../iframes/elements/elementsBackground.js';
import * as tree from '../iframes/elements/generativeTree.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

// jsdom has no WebGL. The condensation variant of the collection gets a stand-in renderer,
// as in CondensationBackground.svelte.test.ts.
vi.mock('../renderers/condensation/condensationRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/condensation/condensationRenderer.js')>();
	return {
		...actual,
		createCondensationRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import ElementsBackground from './ElementsBackground.svelte';
import ElementsCollection from './ElementsCollection.svelte';
import GenerativeTree from './GenerativeTree.svelte';
import SemanticBloom from './SemanticBloom.svelte';

function render(Effect: Component<any>, props: Record<string, unknown>, rootClass: string) {
	const component = mount(Effect, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(`.${rootClass}`) as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	const stub = stubFrameWindow(frame);
	return { component, root, frame, stub };
}

beforeEach(() => {
	created.length = 0;
	installFakeObservers();
	setDocumentHidden(false);
	installFakeAnimationFrames();
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('element, tree and bloom documents', () => {
	test('the element page applies every detail patch', () => {
		// Water changes no patched line. Fire rewrites its particle count after the patches.
		const html = elements.buildFocusedDocument('water', 1, 1);

		for (const [, enhanced] of elements.DETAIL_PATCHES) expect(html).toContain(enhanced);
	});

	test('the element page gets the variant values and the controls', () => {
		const html = elements.buildFocusedDocument('fire', 1, 1);

		expect(html).toContain('<style data-elements-focus>');
		expect(html).toContain('.panel[data-fx="fire"] {');
		expect(html).toContain('count: 560');
		expect(html).toContain('zoom: 1.8200');
		expect(html).toContain('if (!window.__ELEMENTS_PAUSED) for (const p of panels) p.draw(t);');
		expect(html).not.toContain('fonts.googleapis.com');
	});

	test('the tree page bakes the particle count and the padding', () => {
		const html = tree.buildFocusedDocument(1, 2);

		expect(html).toContain('const PARTICLE_COUNT = 100;');
		expect(html).toContain('const _pad = 1.0000;');
		expect(html).toContain('requestAnimationFrame(startTreeWhenSized);');
		expect(html).toContain(
			'function frame(time) {\n    if (window.__GENERATIVE_TREE_CONTROLS.paused) { requestAnimationFrame(frame); return; }'
		);
		expect(html).toContain('b.growthSpeed * window.__GENERATIVE_TREE_CONTROLS.speed);');
		for (const timer of ['holdTimer', 'fadeTimer', 'waitTimer']) {
			expect(html).toContain(`${timer} += window.__GENERATIVE_TREE_CONTROLS.speed;`);
		}
		expect(html).not.toContain('cloudflareinsights.com');
	});

	test('the bloom page gets the mode colors and the controls', () => {
		const html = bloom.buildFocusedDocument('light');

		expect(html).toContain('<title vid="4">Semantic Bloom</title>');
		expect(html).toContain('<style data-semantic-bloom-focus>');
		expect(html).toContain("ctx.fillStyle = 'rgba(28, 28, 28, 0.78)';");
		expect(html).toContain("ctx.strokeStyle = 'rgba(48, 48, 46, 0.14)';");
		expect(html).toContain('function animate() {\n            window.__SEMANTIC_BLOOM_FRAME_PENDING = false;');
		expect(html).toContain('window.__SEMANTIC_BLOOM_FRAME_PENDING = true; requestAnimationFrame(animate);');
		expect(html).toContain('<script data-semantic-bloom-controls>');
		expect(html).toContain("window.matchMedia('(prefers-reduced-motion: reduce)').matches");
	});
});

describe('ElementsBackground', () => {
	test('shows the water page by default, hidden from assistive technology', () => {
		const { component, root, frame } = render(
			ElementsBackground,
			{ class: 'hero', style: 'opacity: 0.5' },
			'elements'
		);

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.element).toBe('water');
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.opacity).toBe('0.5');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#060708');
		expect(frame.title).toBe('Water element background');
		expect(frame.getAttribute('aria-hidden')).toBe('true');
		expect(frame.tabIndex).toBe(-1);
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('water', 1, 1));
		unmount(component);
	});

	test('falls back to water for an unknown variant', () => {
		const { component, root, frame } = render(ElementsBackground, { variant: 'ice' }, 'elements');

		expect(root.dataset.element).toBe('water');
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('water', 1, 1));
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			ElementsBackground,
			{ hue: -400, saturation: -1, brightness: 3, opacity: 0 },
			'elements'
		);

		expect(frame.style.filter).toBe('hue-rotate(-180deg) saturate(0) brightness(1.8)');
		expect(frame.style.opacity).toBe('0.05');
		unmount(component);
	});

	test('posts the speed live, and rebuilds the page for a new size', () => {
		const props = $state<Record<string, unknown>>({ variant: 'lightning', speed: 5, size: 1 });
		const { component, frame, stub } = render(ElementsBackground, props, 'elements');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'elements-controls', controls: { speed: 3, paused: false } },
			'*'
		);

		props.speed = 2;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'elements-controls', controls: { speed: 2, paused: false } },
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);

		props.size = 1.5;
		flushSync();
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('lightning', 1.5, 1));
		unmount(component);
	});
});

describe('GenerativeTree', () => {
	test('shows the tree page, hidden from assistive technology', () => {
		const { component, root, frame } = render(
			GenerativeTree,
			{ particleAmount: 2 },
			'generative-tree'
		);

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#0a0a0a');
		expect(frame.title).toBe('Generative Tree background');
		expect(frame.getAttribute('aria-hidden')).toBe('true');
		expect(frame.tabIndex).toBe(-1);
		expect(frame.getAttribute('srcdoc')).toBe(tree.buildFocusedDocument(1, 2));
		unmount(component);
	});

	test('pauses the page at speed zero', () => {
		const props = $state<Record<string, unknown>>({ speed: 0 });
		const { component, frame, stub } = render(GenerativeTree, props, 'generative-tree');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'generative-tree-controls', controls: { speed: 0, paused: true } },
			'*'
		);

		props.speed = 4;
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'generative-tree-controls', controls: { speed: 3, paused: false } },
			'*'
		);
		unmount(component);
	});

	test('grades and fades the iframe with the React ranges', () => {
		const { component, frame } = render(
			GenerativeTree,
			{ brightness: 3, opacity: 0.4 },
			'generative-tree'
		);

		expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1) brightness(1.8)');
		expect(frame.style.opacity).toBe('0.4');
		unmount(component);
	});
});

describe('ElementsCollection', () => {
	test('shows water by default', () => {
		const { component, root, frame } = render(ElementsCollection, {}, 'elements');

		expect(root.dataset.element).toBe('water');
		expect(frame.title).toBe('Water element background');
		unmount(component);
	});

	test('passes the variant and the other props to ElementsBackground', () => {
		const { component, frame } = render(
			ElementsCollection,
			{ variant: 'fire', particleAmount: 2 },
			'elements'
		);

		expect(frame.title).toBe('Fire element background');
		expect(frame.getAttribute('srcdoc')).toBe(elements.buildFocusedDocument('fire', 1, 2));
		unmount(component);
	});

	test('gives an unknown variant to ElementsBackground, which shows water', () => {
		const { component, root } = render(ElementsCollection, { variant: 'ice' }, 'elements');

		expect(root.dataset.element).toBe('water');
		unmount(component);
	});

	test('shows the generative tree without the variant prop', () => {
		const { component, root, frame } = render(
			ElementsCollection,
			{ variant: 'generative-tree', particleAmount: 2 },
			'generative-tree'
		);

		expect(root.hasAttribute('variant')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(tree.buildFocusedDocument(1, 2));
		unmount(component);
	});

	test('shows condensation without the variant prop', () => {
		const component = mount(ElementsCollection, {
			target: document.body,
			props: { variant: 'condensation', speed: 2 }
		});
		flushSync();
		const root = document.body.querySelector('.condensation')!;

		expect(document.body.querySelector('iframe')).toBeNull();
		expect(root.hasAttribute('variant')).toBe(false);
		expect(created[0].getOptions()).toEqual({ speed: 2, dropAmount: 1, opacity: 1 });
		unmount(component);
	});
});

describe('SemanticBloom', () => {
	test('shows the dark page with the default text', () => {
		const { component, root, frame } = render(SemanticBloom, { class: 'hero' }, 'semantic-bloom');

		expect(root.classList.contains('semantic-bloom--dark')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#030303');
		expect(frame.title).toBe('Semantic Bloom: Codex');
		expect(frame.style.filter).toBe('');
		expect(frame.getAttribute('srcdoc')).toBe(bloom.buildFocusedDocument('dark'));
		unmount(component);
	});

	test('treats an unknown mode as dark, and shows the light page in light mode', () => {
		const props = $state<Record<string, unknown>>({ mode: 'sepia' });
		const { component, root, frame } = render(SemanticBloom, props, 'semantic-bloom');
		expect(root.dataset.mode).toBe('dark');

		props.mode = 'light';
		flushSync();
		expect(root.classList.contains('semantic-bloom--light')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f4f4f2');
		expect(frame.getAttribute('srcdoc')).toBe(bloom.buildFocusedDocument('light'));
		unmount(component);
	});

	test('posts the text and the size live, without a rebuild', () => {
		const props = $state<Record<string, unknown>>({ text: '  Hello  ', size: 3 });
		const { component, frame, stub } = render(SemanticBloom, props, 'semantic-bloom');
		const before = frame.getAttribute('srcdoc');

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'semantic-bloom-controls', controls: { text: 'Hello', size: 1.6, paused: false } },
			'*'
		);
		expect(frame.title).toBe('Semantic Bloom: Hello');

		props.text = '   ';
		flushSync();
		expect(stub.postMessage).toHaveBeenLastCalledWith(
			{ type: 'semantic-bloom-controls', controls: { text: 'Codex', size: 1.6, paused: false } },
			'*'
		);
		expect(frame.title).toBe('Semantic Bloom: Codex');
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});

	test('fades the iframe with the React range', () => {
		const { component, frame } = render(SemanticBloom, { opacity: 0 }, 'semantic-bloom');

		expect(frame.style.opacity).toBe('0.1');
		unmount(component);
	});
});

describe('off screen', () => {
	test.each([
		['ElementsBackground', ElementsBackground, 'elements'],
		['GenerativeTree', GenerativeTree, 'generative-tree'],
		['SemanticBloom', SemanticBloom, 'semantic-bloom']
	] as const)('%s removes its page off screen and restores it', (_name, Effect, rootClass) => {
		const { component } = render(Effect, { opacity: 0.5 }, rootClass);
		const observer = FakeIntersectionObserver.instances.at(-1)!;

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();

		observer.emit(true);
		flushSync();
		expect(document.body.querySelector('iframe')!.style.opacity).toBe('0.5');
		unmount(component);
	});
});
```

In `src/lib/components/iframes.svelte.test.ts`, add these imports:

```ts
import ElementsBackground from './ElementsBackground.svelte';
import ElementsCollection from './ElementsCollection.svelte';
import GenerativeTree from './GenerativeTree.svelte';
import SemanticBloom from './SemanticBloom.svelte';
```

Add these rows at the end of `PUBLIC_IFRAME_COMPONENTS`:

```ts
	['ElementsBackground', ElementsBackground, 'Water element background'],
	['GenerativeTree', GenerativeTree, 'Generative Tree background'],
	['ElementsCollection', ElementsCollection, 'Water element background'],
	['SemanticBloom', SemanticBloom, 'Semantic Bloom: Codex'],
```

- [ ] **Step 3: Run the tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/components/elements-bloom.svelte.test.ts src/lib/components/iframes.svelte.test.ts`

Expected: both files fail, because `ElementsBackground.svelte` does not exist.

- [ ] **Step 4: Write `ElementsBackground` and `GenerativeTree`**

Create `src/lib/components/ElementsBackground.svelte`. The values come from `ElementsBackground.tsx:280-357`.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		ELEMENTS_DEFAULTS as DEFAULTS,
		ELEMENT_VARIANTS,
		VARIANT_LABELS,
		buildFocusedDocument,
		clamp,
		type ElementsBackgroundComponentProps
	} from '../iframes/elements/elementsBackground.js';
	import '../styles/background.css';

	let {
		variant = DEFAULTS.variant,
		speed = DEFAULTS.speed,
		size = DEFAULTS.size,
		particleAmount = DEFAULTS.particleAmount,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: ElementsBackgroundComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeVariant = $derived(ELEMENT_VARIANTS.includes(variant) ? variant : DEFAULTS.variant);
	const safeSpeed = $derived(clamp(speed, 0, 3));
	const source = $derived(buildFocusedDocument(safeVariant, size, particleAmount));
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const title = $derived(`${VARIANT_LABELS[safeVariant]} element background`);
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.8)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so the page never pauses while it shows.
	const message = $derived({
		type: 'elements-controls',
		controls: { speed: safeSpeed, paused: false }
	});

	// The frame has no props for these. React set them on the iframe, over an opaque root.
	$effect(() => {
		frame?.setAttribute('aria-hidden', 'true');
		frame?.setAttribute('tabindex', '-1');
	});

	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['threeui-background', 'elements', className]}
	data-element={safeVariant}
	style={rootStyle}
	{title}
	srcdoc={source}
	background="#060708"
	{filter}
	{message}
	fadeIn={false}
/>
```

Create `src/lib/components/GenerativeTree.svelte`. The values come from `GenerativeTree.tsx:103-174`.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		GENERATIVE_TREE_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type GenerativeTreeComponentProps
	} from '../iframes/elements/generativeTree.js';
	import '../styles/background.css';

	let {
		speed = DEFAULTS.speed,
		size = DEFAULTS.size,
		particleAmount = DEFAULTS.particleAmount,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: GenerativeTreeComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeSpeed = $derived(clamp(speed, 0, 3));
	const source = $derived(buildFocusedDocument(size, particleAmount));
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const frameOpacity = $derived(String(clamp(opacity, 0.05, 1)));
	const filter = $derived(
		`hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(saturation, 0, 2)}) brightness(${clamp(brightness, 0.35, 1.8)})`
	);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only a zero speed is left.
	const message = $derived({
		type: 'generative-tree-controls',
		controls: { speed: safeSpeed, paused: safeSpeed === 0 }
	});

	// The frame has no props for these. React set them on the iframe, over an opaque root.
	$effect(() => {
		frame?.setAttribute('aria-hidden', 'true');
		frame?.setAttribute('tabindex', '-1');
	});

	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['threeui-background', 'generative-tree', className]}
	style={rootStyle}
	title="Generative Tree background"
	srcdoc={source}
	background="#0a0a0a"
	{filter}
	{message}
	fadeIn={false}
/>
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/ElementsBackground.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/GenerativeTree.svelte --svelte-version 5.61.1
```

Expected: no issues. Each file also gets suggestions about the function calls in `$effect`. They do not apply, because the effects write to the iframe and assign no state.

- [ ] **Step 5: Write `ElementsCollection` and its props type**

Create `src/lib/iframes/elements/collection.ts`. It replaces the types of `ElementsCollection.tsx:7-21`.

```ts
import type { ComponentProps } from 'svelte';
import type CondensationBackground from '../../components/CondensationBackground.svelte';
import type ElementsBackground from '../../components/ElementsBackground.svelte';
import type GenerativeTree from '../../components/GenerativeTree.svelte';
import type { ElementVariant } from './elementsBackground.js';

// From ElementsCollection.tsx:7-21, with the props of the Svelte components.
export type ElementsVariant = ElementVariant | 'condensation' | 'generative-tree';

type ElementVariantProps = Omit<ComponentProps<typeof ElementsBackground>, 'variant'> & {
	variant?: ElementVariant;
};

type CondensationVariantProps = ComponentProps<typeof CondensationBackground> & {
	variant: 'condensation';
};

type GenerativeTreeVariantProps = ComponentProps<typeof GenerativeTree> & {
	variant: 'generative-tree';
};

export type ElementsCollectionProps =
	| ElementVariantProps
	| CondensationVariantProps
	| GenerativeTreeVariantProps;
```

Create `src/lib/components/ElementsCollection.svelte`. It replaces `ElementsCollection.tsx:23-62`. The `$derived<Component<any>>` type is needed. Without it, TypeScript reads `Variant` as `ElementsBackground` only, and `svelte-check` rejects the spread.

```svelte
<script lang="ts">
	import type { Component } from 'svelte';
	import type { ElementsCollectionProps, ElementsVariant } from '../iframes/elements/collection.js';
	import CondensationBackground from './CondensationBackground.svelte';
	import ElementsBackground from './ElementsBackground.svelte';
	import GenerativeTree from './GenerativeTree.svelte';

	// Static imports replace React.lazy. The three element variants share one component.
	const VARIANTS: Record<ElementsVariant, Component<any>> = {
		water: ElementsBackground,
		lightning: ElementsBackground,
		fire: ElementsBackground,
		condensation: CondensationBackground,
		'generative-tree': GenerativeTree
	};

	let { variant = 'water', ...rest }: ElementsCollectionProps = $props();

	// React sent every other value to ElementsBackground, which falls back to water.
	const Variant = $derived<Component<any>>(
		Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant] : ElementsBackground
	);
	// Only ElementsBackground takes the variant. The other two spread unknown props onto their root.
	const variantProps = $derived(Variant === ElementsBackground ? { ...rest, variant } : rest);
</script>

<Variant {...variantProps} />
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/ElementsCollection.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 6: Write `SemanticBloom`**

Create `src/lib/components/SemanticBloom.svelte`. The values come from `SemanticBloom.tsx:114-184`. React gave the iframe a transparent background over the root color. The frame paints the iframe with the root color. Both show the same color.

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		SEMANTIC_BLOOM_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		type SemanticBloomComponentProps
	} from '../iframes/semantic-bloom/document.js';
	import '../styles/background.css';

	let {
		text = DEFAULTS.text,
		mode = DEFAULTS.mode,
		size = DEFAULTS.size,
		opacity = DEFAULTS.opacity,
		class: className,
		style,
		...attrs
	}: SemanticBloomComponentProps = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeMode = $derived(mode === 'light' ? 'light' : 'dark');
	const source = $derived(buildFocusedDocument(safeMode));
	const shownText = $derived(text.trim() || DEFAULTS.text);
	const rootClass = $derived([
		'threeui-background',
		'semantic-bloom',
		`semantic-bloom--${safeMode}`,
		className
	]);
	// React put pointer-events first, so a user style can override it.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
	const background = $derived(safeMode === 'light' ? '#f4f4f2' : '#030303');
	const title = $derived(`Semantic Bloom: ${shownText}`);
	const frameOpacity = $derived(String(clamp(opacity, 0.1, 1)));
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so the page never pauses while it shows.
	// As in React, this first message also ends the reduced-motion pause of the page.
	const message = $derived({
		type: 'semantic-bloom-controls',
		controls: { text: shownText, size: clamp(size, 0.55, 1.6), paused: false }
	});

	// The frame has no opacity prop. React put the opacity on the iframe, over an opaque root.
	$effect(() => {
		frame?.style.setProperty('opacity', frameOpacity);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={rootClass}
	data-mode={safeMode}
	style={rootStyle}
	{title}
	srcdoc={source}
	{background}
	{message}
	fadeIn={false}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/SemanticBloom.svelte --svelte-version 5.61.1`

Expected: no issues. The suggestion about the function call in `$effect` does not apply, for the same reason as in Step 4.

- [ ] **Step 7: Export, register, and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as ElementsBackground } from './components/ElementsBackground.svelte';
export { default as GenerativeTree } from './components/GenerativeTree.svelte';
export { default as ElementsCollection } from './components/ElementsCollection.svelte';
export { default as SemanticBloom } from './components/SemanticBloom.svelte';
export type { ElementVariant } from './iframes/elements/elementsBackground.js';
export type { ElementsVariant } from './iframes/elements/collection.js';
```

In `src/routes/dev/iframe/effects.ts`, add `ElementsBackground`, `GenerativeTree`, `ElementsCollection` and `SemanticBloom` to the import from `#lib`. Add these entries to `IFRAME_DEV_EFFECTS`. `ElementsBackground` has three catalog ids, one per variant. The variant comes from `?props`, as the React page passes it.

```ts
	'elemental-water': ElementsBackground,
	'elemental-lightning': ElementsBackground,
	'elemental-flame': ElementsBackground,
	'generative-tree': GenerativeTree,
	elements: ElementsCollection,
	'semantic-bloom': SemanticBloom,
```

Run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: all tests pass, and `npm run check` reports 0 errors and 0 warnings.

- [ ] **Step 8: Add the parity pairs and run them**

Each `elemental-*` id and `generative-tree` is in the `variants` of `elements`, so their routes resolve. The React page renders `ElementsCollection` for each of them. The port renders the public component of the id. The `elements` and `elemental-*` pairs pass `variant`, because the React page passes the props of the variant. The `elemental-flame` variant is `fire`. The `generative-tree` pair gets no `variant`, because `GenerativeTree` puts an unknown prop on its root as an attribute.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "elements",
		"reference": "/backgrounds/elements",
		"port": "/dev/iframe/elements",
		"selector": "iframe",
		"portSelector": ".elements",
		"props": { "variant": "water", "speed": 1, "size": 1, "particleAmount": 1, "hue": 0, "saturation": 1, "brightness": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "elemental-water",
		"reference": "/backgrounds/elemental-water",
		"port": "/dev/iframe/elemental-water",
		"selector": "iframe",
		"portSelector": ".elements",
		"props": { "variant": "water", "speed": 1, "size": 1, "particleAmount": 1, "hue": 0, "saturation": 1, "brightness": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "elemental-lightning",
		"reference": "/backgrounds/elemental-lightning",
		"port": "/dev/iframe/elemental-lightning",
		"selector": "iframe",
		"portSelector": ".elements",
		"props": { "variant": "lightning", "speed": 1, "size": 1, "particleAmount": 1, "hue": 0, "saturation": 1, "brightness": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "elemental-flame",
		"reference": "/backgrounds/elemental-flame",
		"port": "/dev/iframe/elemental-flame",
		"selector": "iframe",
		"portSelector": ".elements",
		"props": { "variant": "fire", "speed": 1, "size": 1, "particleAmount": 1, "hue": 0, "saturation": 1, "brightness": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "generative-tree",
		"reference": "/backgrounds/generative-tree",
		"port": "/dev/iframe/generative-tree",
		"selector": "iframe",
		"portSelector": ".generative-tree",
		"props": { "speed": 1, "size": 1, "particleAmount": 1, "hue": 0, "saturation": 1, "brightness": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "semantic-bloom",
		"reference": "/text-animation/semantic-bloom",
		"port": "/dev/iframe/semantic-bloom",
		"selector": "iframe",
		"portSelector": ".semantic-bloom",
		"props": { "mode": "dark", "text": "Codex", "size": 1, "opacity": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Stop any server on ports 5173 and 5174 first. Then run:

```bash
npm run parity -- elements elemental-water elemental-lightning elemental-flame generative-tree semantic-bloom condensation
```

Expected: each pair prints `match`. `condensation` proves that the collection work left the stage 2 pair unchanged. If a pair does not match, follow the cause list in plan 3a, Task 3, Step 8.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the elements backgrounds, the elements collection, and semantic bloom, with parity pairs

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Liquid metal button, uplink loader, and the text path studies

This task ports 8 of the 10 exports in this group. Task 6 ports the other 2, Sketchbook and SylvaLivingWorldScene, because their documents need package checks.

| Export | React source | Port file | Catalog id |
| --- | --- | --- | --- |
| `LiquidMetalButton` | `liquid-metal-button/LiquidMetalButton.tsx:153` | `components/LiquidMetalButton.svelte` | `liquid-metal-button` |
| `UplinkLoader` | `uplink-loader/UplinkLoader.tsx:10` | `components/UplinkLoader.svelte` | `uplink-loader` |
| `TextPathStudies` | `text-path-studies/TextPathStudies.tsx:300` | `components/TextPathStudies.svelte` | `globe-study` |
| `OutlineTypeflow` | `text-path-studies/TextPathStudies.tsx:308` | `components/OutlineTypeflow.svelte` | `outline-typeflow` |
| `MorphingGlyphCloud` | `text-path-studies/TextPathStudies.tsx:312` | `components/MorphingGlyphCloud.svelte` | `morphing-glyph-cloud` |
| `ClothStudy` | `text-path-studies/TextPathStudies.tsx:316` | `components/ClothStudy.svelte` | `cloth-study` |
| `RippleStudy` | `text-path-studies/TextPathStudies.tsx:320` | `components/RippleStudy.svelte` | `ripple-study` |
| `BallStudy` | `text-path-studies/TextPathStudies.tsx:324` | `components/BallStudy.svelte` | `ball-study` |

How each component maps to the frame options (decision D4):

| Component | React pause off screen | React fade | Frame options |
| --- | --- | --- | --- |
| `LiquidMetalButton` | Yes, observer with `rootMargin: "80px"` and `visibilitychange` (:199-214) | Yes, `.liquid-metal-button__frame.is-ready` in `community.css:68-82` | Frame defaults. `background="#070708"` |
| `UplinkLoader` | No | No | `pauseOffscreen={false}`, `fadeIn={false}`, `background="#030806"` |
| Text path studies | No | No | `pauseOffscreen={false}`, `fadeIn={false}`, `background` is the study surface |

The React messages (decision D5):

- `LiquidMetalButton` posts `{ liquidMetalButton: { text, pillWidthUnits, embedded } }` after each load and after each change (:187-191, :220-224, :257-261). The play variant then posts a second message, `{ liquidMetalPlayButton: { diameter, strokeWidth, rendering, text } }` (:193-196).
- React posted both messages on load, so React lost no first message. The parity pairs have no known difference.
- The first message goes in the frame's `message` prop. The play message goes out from `onframeload` and from an `$effect` in the component.
- The order stays the same as in React, on load and on change. A scratch run with a `$state` prop change proved the order on change. The test in Step 7 checks it.
- The text path studies and the uplink loader post nothing.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/liquid-metal-button/liquid-metal-button.html` to `src/lib/iframes/liquid-metal-button/sources/liquid-metal-button.html`
  - `legacy/src/shaders/uplink-loader/uplink-loader.html` to `src/lib/iframes/uplink-loader/sources/uplink-loader.html`
  - `legacy/src/shaders/text-path-studies/sources/` to `src/lib/iframes/text-path-studies/sources/`
- Create, copied from React lines:
  - `src/lib/iframes/liquid-metal-button/document.ts`, from `LiquidMetalButton.tsx` lines 3-151
  - `src/lib/iframes/text-path-studies/studies.ts`, from `TextPathStudies.tsx` lines 2-258
- Create: `src/lib/iframes/text-path-studies/TextPathStudy.svelte` (internal host), `src/lib/components/LiquidMetalButton.svelte`, `src/lib/components/UplinkLoader.svelte`, `src/lib/components/TextPathStudies.svelte`, `src/lib/components/OutlineTypeflow.svelte`, `src/lib/components/MorphingGlyphCloud.svelte`, `src/lib/components/ClothStudy.svelte`, `src/lib/components/RippleStudy.svelte`, `src/lib/components/BallStudy.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/iframes.svelte.test.ts`, `src/routes/dev/iframe/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/iframes/documents.test.ts`, `src/lib/components/srcdoc-pages.svelte.test.ts`, `src/lib/components/srcdoc-pages.ssr.test.ts`

**Interfaces:**
- Consumes, from Task 1:
  - `HtmlDocumentFrame` with the prop `onframeload?: (frame: HTMLIFrameElement) => void`.
  - `stubFrameWindow` from `src/lib/test-utils/frames.ts`.
  - `IFRAME_DEV_EFFECTS` in `src/routes/dev/iframe/effects.ts`.
  - `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`.
- Produces, from `src/lib/iframes/liquid-metal-button/document.ts`:
  - The types `LiquidMetalButtonVariant` and `LiquidMetalButtonProps` (without `className`).
  - `sourceForVariant(variant)`, `liquidMetalPlayButtonSource`, and `clamp(value, min, max, fallback)`.
- Produces, from `src/lib/iframes/text-path-studies/studies.ts`:
  - The types `StudyDefinition`, `TextPathStudyProps` (without `className` and `style`), `TextPathStudiesVariant`, `TextPathStudiesProps`, and `TextPathStudyComponentProps`.
  - `TEXT_PATH_STUDY_DEFAULTS`, `STUDIES`, `TEXT_PATH_VARIANTS`, `clamp(value, minimum, maximum)`, and `focusedDocument(definition, mode)`.
- Produces: `src/lib/iframes/text-path-studies/TextPathStudy.svelte` with props `TextPathStudyComponentProps & { definition: StudyDefinition }`. Its root has the classes `text-path-study` and `text-path-study--<mode>`.
- Produces: the public types `LiquidMetalButtonVariant` and `TextPathStudiesVariant` from the package root.
- Produces: `src/lib/iframes/documents.test.ts`, `src/lib/components/srcdoc-pages.svelte.test.ts`, and `src/lib/components/srcdoc-pages.ssr.test.ts`. Task 6 adds to all three.

- [ ] **Step 1: Write the failing document tests**

Each document gets a length and a SHA-256 hash. The values come from the React code before the move. A scratch script computed them from the untouched files in `legacy/`, with the HTML read from disk. A scratch run of this test against the moved code passed with these values.

Create `src/lib/iframes/documents.test.ts`:

```ts
import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import * as liquidMetal from './liquid-metal-button/document.js';
import * as studies from './text-path-studies/studies.js';
import uplinkLoaderSource from './uplink-loader/sources/uplink-loader.html?raw';

// Length and SHA-256 of each document that the React code gave to its iframe.
// They were computed from the React files before the move. A change here means
// that the move changed the document code or a source page.
function fingerprint(html: string) {
	return [html.length, createHash('sha256').update(html).digest('hex')];
}

describe('liquid metal button documents', () => {
	test.each([
		['pill', 39551, 'ab85cf3d5d848e2d7ca0860f43b723b3091a45677bad8c49d37f6060e0b30992'],
		['circle', 39930, 'a1dda4318986d6b1fbdcccd2e41e700708f13f68a0bd20a7ee32d2f650029a0c']
	] as const)('%s is the React document', (variant, length, hash) => {
		expect(fingerprint(liquidMetal.sourceForVariant(variant))).toEqual([length, hash]);
	});

	test('play is the React document', () => {
		expect(fingerprint(liquidMetal.liquidMetalPlayButtonSource)).toEqual([
			40802,
			'720ae362c28b39c3e3c59ef1313f1a7fb91c0614d27c0867412fd6b1d3f0611f'
		]);
	});
});

describe('text path study documents', () => {
	test.each([
		['globe', 'dark', 64061, '156110b54572bc336ca284828cbb59c7dd7ce756dcb04d40888731f88141c08e'],
		['globe', 'light', 64297, 'c1793da2c60ae4075b020a05899a2d56a754f3e348aa9e7d1916ee18ad5d6ffc'],
		['outlineTypeflow', 'dark', 64085, 'a1b294529e930ec906ec455da62303916aa33903070d09f51c59439dad8069f4'],
		['outlineTypeflow', 'light', 64321, '0e4b7e0db5d59444d61841786645280fd214cd0e4fec36bad2105c761f845bf0'],
		['morphingGlyphCloud', 'dark', 64089, 'caa1f0db292b24ea6db56dab5a35194aa20b1d3fc72985ca75a4f4d3909f100f'],
		['morphingGlyphCloud', 'light', 64325, 'a025f0d2d8ffd747673d96f0b72abf8522cae1fef78da9fdd9722a6b8f116c43'],
		['cloth', 'dark', 64061, '2cad3d72f3c807afe2212e4759330b4f79bfe495d34a0109ea432da5d77fc8ca'],
		['cloth', 'light', 64297, '9f67502c160be20cccd12865176efbf36a3d939b0d5201d740542cb6ce4aee1a'],
		['ripple', 'dark', 16976, 'c3251f541e19bfec012adb3d8066521a4bce5690300ce25e19c735e43f593078'],
		['ripple', 'light', 17212, 'ce4936df42cdff587c362c0d92a8f6f79462f3595c227e2c95e99637ea082c72'],
		['ball', 'dark', 16974, '7524c553b5beffcdc03fd3ee61689cb0e757ef274cdb1e18ee62db2d7b4c34ec'],
		['ball', 'light', 17210, 'c7afccf67c2eedfe459380cf24e3cea2b5625f709e77c61f13b9fcedd4a8c5ee']
	] as const)('%s in %s mode is the React document', (key, mode, length, hash) => {
		expect(fingerprint(studies.focusedDocument(studies.STUDIES[key], mode))).toEqual([length, hash]);
	});
});

describe('uplink loader document', () => {
	test('is the React document', () => {
		expect(fingerprint(uplinkLoaderSource)).toEqual([
			15982,
			'f73bb2963501b88b1642bd94aca10d20d778f0881f70b71a30c7267a73f9b969'
		]);
	});
});
```

- [ ] **Step 2: Run the document tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/iframes/documents.test.ts`

Expected: the file fails, because `./liquid-metal-button/document.js` does not exist.

- [ ] **Step 3: Move the sources and copy the document code**

Run:

```bash
mkdir -p src/lib/iframes/liquid-metal-button/sources src/lib/iframes/uplink-loader/sources src/lib/iframes/text-path-studies
git mv legacy/src/shaders/liquid-metal-button/liquid-metal-button.html src/lib/iframes/liquid-metal-button/sources/liquid-metal-button.html
git mv legacy/src/shaders/uplink-loader/uplink-loader.html src/lib/iframes/uplink-loader/sources/uplink-loader.html
git mv legacy/src/shaders/text-path-studies/sources src/lib/iframes/text-path-studies/sources
sed -n '3,151p' legacy/src/shaders/liquid-metal-button/LiquidMetalButton.tsx > src/lib/iframes/liquid-metal-button/document.ts
sed -n '2,258p' legacy/src/shaders/text-path-studies/TextPathStudies.tsx > src/lib/iframes/text-path-studies/studies.ts
```

The `sed` commands copy the document code byte for byte. Do not type the code again.

- `LiquidMetalButton.tsx` lines 3-151 hold the HTML import, the types, the bridge script, the circle style, `sourceForVariant`, the play button source, and `clamp`. Line 1 is the React import. Lines 153-266 are the React component.
- `TextPathStudies.tsx` lines 2-258 hold the two HTML imports, the types, the defaults, the study table, the variant table, `clamp`, and the document builder. Line 1 is the React import. Lines 260-326 are the React components.

The `.tsx` files stay in `legacy/`, as decision D2 says.

- [ ] **Step 4: Edit the liquid metal document module**

Make only these changes in `src/lib/iframes/liquid-metal-button/document.ts`:

1. Line 1. The HTML moved into `sources/`.

Before:

```ts
import liquidMetalButtonSource from "./liquid-metal-button.html?raw";
```

After:

```ts
import liquidMetalButtonSource from "./sources/liquid-metal-button.html?raw";
```

2. In `type LiquidMetalButtonProps`, delete the line `  className?: string;`. The Svelte component takes `class`.

Before:

```ts
  variant?: LiquidMetalButtonVariant;
  className?: string;
  rendering?: "colored" | "monotone";
```

After:

```ts
  variant?: LiquidMetalButtonVariant;
  rendering?: "colored" | "monotone";
```

3. Add `export` to three names. Change `function sourceForVariant(` to `export function sourceForVariant(`. Change `const liquidMetalPlayButtonSource = liquidMetalButtonSource` to `export const liquidMetalPlayButtonSource = liquidMetalButtonSource`. Change `function clamp(value: number, min: number, max: number, fallback: number) {` to `export function clamp(value: number, min: number, max: number, fallback: number) {`.

- [ ] **Step 5: Edit the text path study module**

Make only these changes in `src/lib/iframes/text-path-studies/studies.ts`:

1. Add this line at the top of the file, above the two HTML imports:

```ts
import type { HTMLAttributes } from "svelte/elements";
```

2. In `type TextPathStudyProps`, delete the two React props. `CSSProperties` came from the React import, which this file does not have.

Before:

```ts
  brightness?: number;
  className?: string;
  style?: CSSProperties;
};
```

After:

```ts
  brightness?: number;
};
```

3. Add `export` to five names:
   - `type StudyDefinition = {` becomes `export type StudyDefinition = {`
   - `const STUDIES = {` becomes `export const STUDIES = {`
   - `const TEXT_PATH_VARIANTS: Record<TextPathStudiesVariant, StudyDefinition> = {` becomes `export const TEXT_PATH_VARIANTS: Record<TextPathStudiesVariant, StudyDefinition> = {`
   - `function clamp(value: number, minimum: number, maximum: number) {` becomes `export function clamp(value: number, minimum: number, maximum: number) {`
   - `function focusedDocument(definition: StudyDefinition, mode: "dark" | "light") {` becomes `export function focusedDocument(definition: StudyDefinition, mode: "dark" | "light") {`

4. Add this block at the end of the file:

```ts

/** Props of a text path study component: its options and the attributes of its root element. */
export type TextPathStudyComponentProps = TextPathStudyProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;
```

- [ ] **Step 6: Run the document tests and check the copies**

Run:

```bash
npx vitest run --project jsdom src/lib/iframes/documents.test.ts
diff <(sed -n '3,151p' legacy/src/shaders/liquid-metal-button/LiquidMetalButton.tsx) src/lib/iframes/liquid-metal-button/document.ts
diff <(sed -n '2,258p' legacy/src/shaders/text-path-studies/TextPathStudies.tsx) src/lib/iframes/text-path-studies/studies.ts
```

Expected: 16 tests pass. The first `diff` prints exactly this:

```
1c1
< import liquidMetalButtonSource from "./liquid-metal-button.html?raw";
---
> import liquidMetalButtonSource from "./sources/liquid-metal-button.html?raw";
7d6
<   className?: string;
62c61
< function sourceForVariant(variant: Exclude<LiquidMetalButtonVariant, "play">) {
---
> export function sourceForVariant(variant: Exclude<LiquidMetalButtonVariant, "play">) {
77c76
< const liquidMetalPlayButtonSource = liquidMetalButtonSource
---
> export const liquidMetalPlayButtonSource = liquidMetalButtonSource
147c146
< function clamp(value: number, min: number, max: number, fallback: number) {
---
> export function clamp(value: number, min: number, max: number, fallback: number) {
```

The second `diff` prints exactly this:

```
0a1
> import type { HTMLAttributes } from "svelte/elements";
4c5
< type StudyDefinition = {
---
> export type StudyDefinition = {
23,24d23
<   className?: string;
<   style?: CSSProperties;
48c47
< const STUDIES = {
---
> export const STUDIES = {
81c80
< const TEXT_PATH_VARIANTS: Record<TextPathStudiesVariant, StudyDefinition> = {
---
> export const TEXT_PATH_VARIANTS: Record<TextPathStudiesVariant, StudyDefinition> = {
90c89
< function clamp(value: number, minimum: number, maximum: number) {
---
> export function clamp(value: number, minimum: number, maximum: number) {
241c240
< function focusedDocument(definition: StudyDefinition, mode: "dark" | "light") {
---
> export function focusedDocument(definition: StudyDefinition, mode: "dark" | "light") {
257a257,260
> 
> /** Props of a text path study component: its options and the attributes of its root element. */
> export type TextPathStudyComponentProps = TextPathStudyProps &
>   Omit<HTMLAttributes<HTMLDivElement>, "title">;
```

If a hash test fails, stop. The copy or an edit changed the document code. Compare the file with the `diff` output above.

- [ ] **Step 7: Write the failing component tests**

Create `src/lib/components/srcdoc-pages.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as liquidMetal from '../iframes/liquid-metal-button/document.js';
import * as studies from '../iframes/text-path-studies/studies.js';
import uplinkLoaderSource from '../iframes/uplink-loader/sources/uplink-loader.html?raw';
import * as lib from '../index.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import BallStudy from './BallStudy.svelte';
import ClothStudy from './ClothStudy.svelte';
import LiquidMetalButton from './LiquidMetalButton.svelte';
import MorphingGlyphCloud from './MorphingGlyphCloud.svelte';
import OutlineTypeflow from './OutlineTypeflow.svelte';
import RippleStudy from './RippleStudy.svelte';
import TextPathStudies from './TextPathStudies.svelte';
import UplinkLoader from './UplinkLoader.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	return { component, root, frame };
}

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('LiquidMetalButton', () => {
	test('shows the pill button by default and pauses off screen', () => {
		const { component, root, frame } = render(LiquidMetalButton, { class: 'hero' });

		expect(root.classList.contains('liquid-metal-button')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.variant).toBe('pill');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#070708');
		expect(frame.title).toBe('Interactive liquid metal button');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.classList.contains('liquid-metal-button__frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(liquidMetal.sourceForVariant('pill'));
		expect(FakeIntersectionObserver.instances[0].options?.rootMargin).toBe('80px');
		unmount(component);
	});

	test.each([
		['circle', 'Interactive liquid metal circle button', liquidMetal.sourceForVariant('circle')],
		['play', 'Interactive liquid metal play button', liquidMetal.liquidMetalPlayButtonSource],
		['square', 'Interactive liquid metal button', liquidMetal.sourceForVariant('pill')]
	])('variant %s shows its own page', (variant, title, source) => {
		const { component, root, frame } = render(LiquidMetalButton, { variant });

		expect(root.dataset.variant).toBe(variant === 'square' ? 'pill' : variant);
		expect(frame.title).toBe(title);
		expect(frame.getAttribute('srcdoc')).toBe(source);
		unmount(component);
	});

	test('posts the label and the pill width after the page loads', () => {
		const { component, frame } = render(LiquidMetalButton);
		const stub = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));

		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text: 'Sign up', pillWidthUnits: 1478, embedded: false } }, '*']
		]);
		unmount(component);
	});

	test('posts the play config after the button config, on load and on change', () => {
		const props = $state<Record<string, unknown>>({
			variant: 'play',
			diameter: 500,
			strokeWidth: Number.NaN,
			text: 'Go'
		});
		const { component, frame } = render(LiquidMetalButton, props);
		const stub = stubFrameWindow(frame);

		frame.dispatchEvent(new Event('load'));
		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text: 'Go', pillWidthUnits: undefined, embedded: false } }, '*'],
			[
				{ liquidMetalPlayButton: { diameter: 160, strokeWidth: 3, rendering: 'colored', text: 'Go' } },
				'*'
			]
		]);

		stub.postMessage.mockClear();
		props.text = 'A label that is longer than twenty-four characters';
		flushSync();

		const text = 'A label that is longer t';
		expect(stub.postMessage.mock.calls).toEqual([
			[{ liquidMetalButton: { text, pillWidthUnits: undefined, embedded: false } }, '*'],
			[{ liquidMetalPlayButton: { diameter: 160, strokeWidth: 3, rendering: 'colored', text } }, '*']
		]);
		unmount(component);
	});

	test('calls onClick when its own page reports a click', () => {
		const onClick = vi.fn();
		const { component, frame } = render(LiquidMetalButton, { onClick });
		const stub = stubFrameWindow(frame);
		const source = stub.contentWindow as unknown as Window;

		window.dispatchEvent(
			new MessageEvent('message', { data: { liquidMetalButton: { type: 'activate' } }, source })
		);
		window.dispatchEvent(
			new MessageEvent('message', { data: { liquidMetalButton: { type: 'hover' } }, source })
		);

		expect(onClick).toHaveBeenCalledTimes(1);
		unmount(component);
	});

	test('ignores a click message from another window', () => {
		const onClick = vi.fn();
		const { component, frame } = render(LiquidMetalButton, { onClick });
		stubFrameWindow(frame);

		window.dispatchEvent(
			new MessageEvent('message', {
				data: { liquidMetalButton: { type: 'activate' } },
				source: window
			})
		);

		expect(onClick).not.toHaveBeenCalled();
		unmount(component);
	});
});

describe('UplinkLoader', () => {
	test('shows the loader page, stays mounted off screen, and does not fade', () => {
		const { component, root, frame } = render(UplinkLoader, { class: 'hero', style: 'height: 40px' });

		expect(root.classList.contains('uplink-loader')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.height).toBe('40px');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#030806');
		expect(frame.title).toBe('SYS.LINK uplink progress loader');
		expect(frame.getAttribute('srcdoc')).toBe(uplinkLoaderSource);
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});
});

describe('TextPathStudies', () => {
	test('shows the globe study by default', () => {
		const { component, root, frame } = render(TextPathStudies, { class: 'hero' });

		expect(root.classList.contains('text-path-study')).toBe(true);
		expect(root.classList.contains('text-path-study--dark')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#08090a');
		expect(root.style.opacity).toBe('1');
		expect(root.style.filter).toBe('');
		expect(root.style.getPropertyValue('--text-path-study-transform')).toBe('');
		expect(frame.title).toBe('Globe interactive canvas study');
		expect(frame.classList.contains('text-path-study-frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.globe, 'dark'));
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});

	test('chooses the study of the variant', () => {
		const { component, frame } = render(TextPathStudies, { variant: 'ripple-study', mode: 'light' });

		expect(frame.title).toBe('Ripple interactive canvas study');
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.ripple, 'light'));
		unmount(component);
	});

	test('falls back to the globe study for an unknown variant', () => {
		const { component, frame } = render(TextPathStudies, { variant: 'square-study' });

		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(studies.STUDIES.globe, 'dark'));
		unmount(component);
	});

	test('light mode changes the root and the page', () => {
		const { component, root } = render(TextPathStudies, { mode: 'light' });

		expect(root.classList.contains('text-path-study--light')).toBe(true);
		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f3f5f8');
		unmount(component);
	});

	test('puts the clamped opacity, filter, and scale on the root, before the user style', () => {
		const { component, root } = render(TextPathStudies, {
			scale: 3,
			opacity: 0,
			hue: 30,
			style: 'height: 40px'
		});

		expect(root.style.opacity).toBe('0.1');
		expect(root.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		expect(root.style.getPropertyValue('--text-path-study-transform')).toBe('scale(1.5)');
		expect(root.style.height).toBe('40px');
		unmount(component);
	});

	test('the user style wins over the opacity', () => {
		const { component, root } = render(TextPathStudies, { style: 'opacity: 0.5' });

		expect(root.style.opacity).toBe('0.5');
		unmount(component);
	});

	test.each([
		['OutlineTypeflow', OutlineTypeflow, studies.STUDIES.outlineTypeflow],
		['MorphingGlyphCloud', MorphingGlyphCloud, studies.STUDIES.morphingGlyphCloud],
		['ClothStudy', ClothStudy, studies.STUDIES.cloth],
		['RippleStudy', RippleStudy, studies.STUDIES.ripple],
		['BallStudy', BallStudy, studies.STUDIES.ball]
	])('%s shows its fixed study', (_name, Study, definition) => {
		const { component, root, frame } = render(Study, { mode: 'light' });

		expect(root.classList.contains('text-path-study')).toBe(true);
		expect(frame.title).toBe(`${definition.title} interactive canvas study`);
		expect(frame.getAttribute('srcdoc')).toBe(studies.focusedDocument(definition, 'light'));
		unmount(component);
	});
});

describe('package root', () => {
	test('exports the srcdoc components of this group', () => {
		const names = [
			'LiquidMetalButton',
			'UplinkLoader',
			'TextPathStudies',
			'OutlineTypeflow',
			'MorphingGlyphCloud',
			'ClothStudy',
			'RippleStudy',
			'BallStudy'
		];
		expect(names.filter((name) => !(name in lib))).toEqual([]);
		expect('GlobeStudy' in lib).toBe(false);
		expect('TextPathStudy' in lib).toBe(false);
	});
});
```

Create `src/lib/components/srcdoc-pages.ssr.test.ts`. Task 6 adds two rows.

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';

describe('srcdoc components on the server', () => {
	test.each([
		['LiquidMetalButton', 'liquid-metal-button'],
		['UplinkLoader', 'uplink-loader'],
		['TextPathStudies', 'text-path-study'],
		['OutlineTypeflow', 'text-path-study'],
		['MorphingGlyphCloud', 'text-path-study'],
		['ClothStudy', 'text-path-study'],
		['RippleStudy', 'text-path-study'],
		['BallStudy', 'text-path-study']
	])('%s renders its root without an iframe', (name, rootClass) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(new RegExp(`<div[^>]*class="[^"]*frame-root[^"]*${rootClass}`));
		expect(body).not.toContain('<iframe');
	});
});
```

Add these 8 rows to `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`:

```ts
	['LiquidMetalButton', LiquidMetalButton, 'Interactive liquid metal button'],
	['UplinkLoader', UplinkLoader, 'SYS.LINK uplink progress loader'],
	['TextPathStudies', TextPathStudies, 'Globe interactive canvas study'],
	['OutlineTypeflow', OutlineTypeflow, 'Outline Typeflow interactive canvas study'],
	['MorphingGlyphCloud', MorphingGlyphCloud, 'Morphing Glyph Cloud interactive canvas study'],
	['ClothStudy', ClothStudy, 'Cloth interactive canvas study'],
	['RippleStudy', RippleStudy, 'Ripple interactive canvas study'],
	['BallStudy', BallStudy, 'Ball interactive canvas study'],
```

Add these imports at the top of the same file:

```ts
import BallStudy from './BallStudy.svelte';
import ClothStudy from './ClothStudy.svelte';
import LiquidMetalButton from './LiquidMetalButton.svelte';
import MorphingGlyphCloud from './MorphingGlyphCloud.svelte';
import OutlineTypeflow from './OutlineTypeflow.svelte';
import RippleStudy from './RippleStudy.svelte';
import TextPathStudies from './TextPathStudies.svelte';
import UplinkLoader from './UplinkLoader.svelte';
```

- [ ] **Step 8: Run the component tests and make sure that they fail**

Run: `npx vitest run src/lib/components/srcdoc-pages.svelte.test.ts src/lib/components/srcdoc-pages.ssr.test.ts src/lib/components/iframes.svelte.test.ts`

Expected: the three files fail, because the component files do not exist.

- [ ] **Step 9: Write the uplink loader**

React lines 10-44 are a root `<div>` and an iframe with the raw page. The frame root already has the React root styles: position, size, overflow, and background. React had no observer and no fade.

Create `src/lib/components/UplinkLoader.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import uplinkLoaderSource from '../iframes/uplink-loader/sources/uplink-loader.html?raw';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

	let { class: className, ...attrs }: Props = $props();
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['uplink-loader', className]}
	title="SYS.LINK uplink progress loader"
	srcdoc={uplinkLoaderSource}
	background="#030806"
	pauseOffscreen={false}
	fadeIn={false}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/UplinkLoader.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 10: Write the liquid metal button**

This file replaces React lines 153-266. The values `safeVariant`, `safeText`, `pillWidthUnits`, `source`, and the title come from lines 168-185 and 249-253, with the same expressions. The click listener comes from lines 226-235.

Create `src/lib/components/LiquidMetalButton.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		clamp,
		liquidMetalPlayButtonSource,
		sourceForVariant,
		type LiquidMetalButtonProps,
		type LiquidMetalButtonVariant
	} from '../iframes/liquid-metal-button/document.js';

	type Props = LiquidMetalButtonProps & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onclick'>;

	let {
		variant = 'pill',
		rendering = 'colored',
		diameter = 88,
		strokeWidth = 3,
		text,
		embedded = false,
		onClick,
		class: className,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeVariant = $derived<LiquidMetalButtonVariant>(
		variant === 'circle' || variant === 'play' ? variant : 'pill'
	);
	const safeText = $derived(
		String(
			text ?? (safeVariant === 'pill' ? 'Sign up' : safeVariant === 'circle' ? 'Add' : 'Play')
		).slice(0, 24)
	);
	const pillWidthUnits = $derived(
		safeVariant === 'pill' ? Math.min(3000, Math.max(1407, 820 + safeText.length * 94)) : undefined
	);
	const source = $derived(
		safeVariant === 'play' ? liquidMetalPlayButtonSource : sourceForVariant(safeVariant)
	);
	const title = $derived(
		safeVariant === 'circle'
			? 'Interactive liquid metal circle button'
			: safeVariant === 'play'
				? 'Interactive liquid metal play button'
				: 'Interactive liquid metal button'
	);
	// The frame posts this message after each load and after each change.
	const buttonMessage = $derived({
		liquidMetalButton: { text: safeText, pillWidthUnits, embedded }
	});
	// The play button needs a second message. React posted it right after the first one.
	const playMessage = $derived(
		safeVariant === 'play'
			? {
					liquidMetalPlayButton: {
						diameter: clamp(diameter, 72, 160, 88),
						strokeWidth: clamp(strokeWidth, 1, 8, 3),
						rendering,
						text: safeText
					}
				}
			: undefined
	);

	function postPlayConfig(target: HTMLIFrameElement | null, data: typeof playMessage) {
		if (data === undefined) return;
		target?.contentWindow?.postMessage(data, '*');
	}

	// A message sent before the page loads is lost, so onframeload posts it again.
	$effect(() => {
		postPlayConfig(frame, playMessage);
	});

	function onMessage(event: MessageEvent) {
		if (!onClick) return;
		if (event.source !== frame?.contentWindow) return;
		if (event.data?.liquidMetalButton?.type !== 'activate') return;
		onClick();
	}
</script>

<svelte:window onmessage={onMessage} />

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['liquid-metal-button', className]}
	data-variant={safeVariant}
	{title}
	srcdoc={source}
	frameClass="liquid-metal-button__frame"
	background="#070708"
	message={buttonMessage}
	onframeload={(loaded) => postPlayConfig(loaded, playMessage)}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/LiquidMetalButton.svelte --svelte-version 5.61.1`

Expected: no issues. The autofixer gives one suggestion: it asks whether `postPlayConfig` inside the `$effect` assigns state. It does not. It only posts to the iframe, which is an external system. Leave the code as it is.

- [ ] **Step 11: Write the text path host and the 6 study components**

The host replaces React lines 260-298. The bounded values and the filter come from lines 271-280, with the same expressions.

- React put opacity and the filter on the root `<div>`, and the user `style` after them. The host builds one style string in the same order.
- If the scale was not 1, React put `transform: scale(...)` on the iframe. The iframe is inside the frame, so the host sets the custom property `--text-path-study-transform` on the root. A global rule applies it to the iframe.
- `community.css:120-129` gave the iframe `transform-origin: 50% 50%`. That is the default, so the port has no rule for it.

Create `src/lib/iframes/text-path-studies/TextPathStudy.svelte`:

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import {
		TEXT_PATH_STUDY_DEFAULTS as DEFAULTS,
		clamp,
		focusedDocument,
		type StudyDefinition,
		type TextPathStudyComponentProps
	} from './studies.js';

	type Props = TextPathStudyComponentProps & { definition: StudyDefinition };

	let {
		definition,
		mode = DEFAULTS.mode,
		scale = DEFAULTS.scale,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		style,
		...attrs
	}: Props = $props();

	const safeMode = $derived(mode === 'light' ? 'light' : 'dark');
	const source = $derived(focusedDocument(definition, safeMode));
	const surface = $derived(safeMode === 'light' ? '#f3f5f8' : '#08090a');
	const boundedScale = $derived(clamp(scale, 0.65, 1.5));
	const boundedOpacity = $derived(clamp(opacity, 0.1, 1));
	const boundedHue = $derived(clamp(hue, -180, 180));
	const boundedSaturation = $derived(clamp(saturation, 0, 2));
	const boundedBrightness = $derived(clamp(brightness, 0.4, 1.8));
	const filter = $derived(
		boundedHue === 0 && boundedSaturation === 1 && boundedBrightness === 1
			? undefined
			: `hue-rotate(${boundedHue}deg) saturate(${boundedSaturation}) brightness(${boundedBrightness})`
	);
	// React put opacity and the filter on the root, and the user style after them.
	// The scale goes to the iframe through a custom property, because the iframe is in the frame.
	const rootStyle = $derived(
		[
			`opacity: ${boundedOpacity}`,
			filter && `filter: ${filter}`,
			boundedScale !== 1 && `--text-path-study-transform: scale(${boundedScale})`,
			style
		]
			.filter(Boolean)
			.join('; ')
	);
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['text-path-study', `text-path-study--${safeMode}`, className]}
	data-mode={safeMode}
	style={rootStyle}
	title={`${definition.title} interactive canvas study`}
	srcdoc={source}
	frameClass="text-path-study-frame"
	background={surface}
	pauseOffscreen={false}
	fadeIn={false}
/>

<style>
	:global(.text-path-study > .text-path-study-frame) {
		transform: var(--text-path-study-transform, none);
	}
</style>
```

Create `src/lib/components/TextPathStudies.svelte`. It replaces React lines 300-302 (decision D7). React had no fallback, so an unknown variant threw there. The port shows the default study.

```svelte
<script lang="ts">
	import {
		TEXT_PATH_VARIANTS,
		type TextPathStudiesVariant,
		type TextPathStudyComponentProps
	} from '../iframes/text-path-studies/studies.js';
	import TextPathStudy from '../iframes/text-path-studies/TextPathStudy.svelte';

	type Props = TextPathStudyComponentProps & { variant?: TextPathStudiesVariant };

	let { variant = 'globe-study', ...props }: Props = $props();

	// React has no fallback: an unknown variant throws there. The port shows the default study.
	const definition = $derived(TEXT_PATH_VARIANTS[variant] ?? TEXT_PATH_VARIANTS['globe-study']);
</script>

<TextPathStudy {...props} {definition} />
```

Create `src/lib/components/OutlineTypeflow.svelte`. It replaces React lines 308-310.

```svelte
<script lang="ts">
	import { STUDIES, type TextPathStudyComponentProps } from '../iframes/text-path-studies/studies.js';
	import TextPathStudy from '../iframes/text-path-studies/TextPathStudy.svelte';

	let props: TextPathStudyComponentProps = $props();
</script>

<TextPathStudy {...props} definition={STUDIES.outlineTypeflow} />
```

Create the other 4 files from the same template. Change only the key after `STUDIES.`:

| File | React lines | Key |
| --- | --- | --- |
| `src/lib/components/MorphingGlyphCloud.svelte` | 312-314 | `morphingGlyphCloud` |
| `src/lib/components/ClothStudy.svelte` | 316-318 | `cloth` |
| `src/lib/components/RippleStudy.svelte` | 320-322 | `ripple` |
| `src/lib/components/BallStudy.svelte` | 324-326 | `ball` |

`GlobeStudy` (React lines 304-306) gets no file. The React package did not export it, and `TextPathStudies` shows the same study by default.

Run the autofixer on each new file:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/iframes/text-path-studies/TextPathStudy.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/TextPathStudies.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/OutlineTypeflow.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/MorphingGlyphCloud.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/ClothStudy.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/RippleStudy.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/BallStudy.svelte --svelte-version 5.61.1
```

Expected: no issues and no suggestions for any file.

- [ ] **Step 12: Export and register the components**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as LiquidMetalButton } from './components/LiquidMetalButton.svelte';
export { default as UplinkLoader } from './components/UplinkLoader.svelte';
export { default as TextPathStudies } from './components/TextPathStudies.svelte';
export { default as OutlineTypeflow } from './components/OutlineTypeflow.svelte';
export { default as MorphingGlyphCloud } from './components/MorphingGlyphCloud.svelte';
export { default as ClothStudy } from './components/ClothStudy.svelte';
export { default as RippleStudy } from './components/RippleStudy.svelte';
export { default as BallStudy } from './components/BallStudy.svelte';
export type { LiquidMetalButtonVariant } from './iframes/liquid-metal-button/document.js';
export type { TextPathStudiesVariant } from './iframes/text-path-studies/studies.js';
```

In `src/routes/dev/iframe/effects.ts`, add these 8 names to the import from `'#lib'`: `BallStudy`, `ClothStudy`, `LiquidMetalButton`, `MorphingGlyphCloud`, `OutlineTypeflow`, `RippleStudy`, `TextPathStudies`, and `UplinkLoader`. Then add these entries to `IFRAME_DEV_EFFECTS`:

```ts
	'liquid-metal-button': LiquidMetalButton,
	'uplink-loader': UplinkLoader,
	'globe-study': TextPathStudies,
	'outline-typeflow': OutlineTypeflow,
	'morphing-glyph-cloud': MorphingGlyphCloud,
	'cloth-study': ClothStudy,
	'ripple-study': RippleStudy,
	'ball-study': BallStudy,
```

`TextPathStudy.svelte` gets no entry. It needs a `definition` object, and the `?props=` JSON cannot carry the document source.

- [ ] **Step 13: Run the tests and the checks**

Run:

```bash
npx vitest run
npm run check
```

Expected: all tests pass, and `svelte-check` reports 0 errors and 0 warnings. A scratch run of this task's tests on a copy of the repository passed 21 component tests, 16 document tests, and 8 server tests.

- [ ] **Step 14: Add the parity pairs and run them**

Each pair passes the props that the React detail page passes: the props of the first variant, plus the control defaults. The routes come from `shaderRoutePath` in `legacy/src/routes.js:46`.

- The default page of `liquid-metal-button` shows its first variant, `play-circle`. Its props are `{"variant":"play"}` plus the variant controls. The two extra pairs check the pill and the circle documents. Their routes are `/buttons/liquid-metal-button/pill` and `/buttons/liquid-metal-button/circle`.
- The five fixed studies are catalog entries with `variantOf: "globe-study"`. The resolver sends `/text-animation/<id>` to the canonical path `/text-animation/globe-study/<id>`. That page renders `TextPathStudies` with `variant: "<id>"`, which gives the same document as the fixed export.
- The port props of the fixed studies leave out `variant`. The fixed components take no `variant` prop. If the props held it, it goes to the root `<div>` as an attribute.
- The React roots are `<div>` elements with the same classes as the port roots. So each pair uses one `selector` and no `portSelector`, as the `spark-badge` pair does.
- The liquid metal and uplink pages load Google Fonts. So every pair in this task uses `"settle": 3000`.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "liquid-metal-button",
		"reference": "/buttons/liquid-metal-button",
		"port": "/dev/iframe/liquid-metal-button",
		"selector": ".liquid-metal-button",
		"props": { "variant": "play", "rendering": "colored", "diameter": 88, "strokeWidth": 3, "text": "Play" },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "liquid-metal-button-pill",
		"reference": "/buttons/liquid-metal-button/pill",
		"port": "/dev/iframe/liquid-metal-button",
		"selector": ".liquid-metal-button",
		"props": { "variant": "pill" },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "liquid-metal-button-circle",
		"reference": "/buttons/liquid-metal-button/circle",
		"port": "/dev/iframe/liquid-metal-button",
		"selector": ".liquid-metal-button",
		"props": { "variant": "circle" },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "uplink-loader",
		"reference": "/css/uplink-loader",
		"port": "/dev/iframe/uplink-loader",
		"selector": ".uplink-loader",
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "globe-study",
		"reference": "/text-animation/globe-study",
		"port": "/dev/iframe/globe-study",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "outline-typeflow",
		"reference": "/text-animation/globe-study/outline-typeflow",
		"port": "/dev/iframe/outline-typeflow",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "morphing-glyph-cloud",
		"reference": "/text-animation/globe-study/morphing-glyph-cloud",
		"port": "/dev/iframe/morphing-glyph-cloud",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "cloth-study",
		"reference": "/text-animation/globe-study/cloth-study",
		"port": "/dev/iframe/cloth-study",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "ripple-study",
		"reference": "/text-animation/globe-study/ripple-study",
		"port": "/dev/iframe/ripple-study",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "ball-study",
		"reference": "/text-animation/globe-study/ball-study",
		"port": "/dev/iframe/ball-study",
		"selector": ".text-path-study",
		"props": { "mode": "dark", "scale": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Stop any server on ports 5173 and 5174. Then run:

```bash
npm run parity -- liquid-metal-button liquid-metal-button-pill liquid-metal-button-circle uplink-loader globe-study outline-typeflow morphing-glyph-cloud cloth-study ripple-study ball-study
```

Expected: each pair prints `match`. No pair in this task has a known difference, because React posted its messages on load.

If a pair does not print `match`, follow the cause list in plan 3a, Task 3, Step 8. Compare the two `srcdoc` strings first. The hash tests prove the port string, so a different string points to a different reference build.

- [ ] **Step 15: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the liquid metal button, the uplink loader, and the text path studies

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

---

### Task 6: Sketchbook and the Sylva living world scene

This task ports the 2 components whose documents are large or generated. It also checks how the package ships them.

| Export | React source | Port file | Catalog id |
| --- | --- | --- | --- |
| `Sketchbook` | `sketchbook/Sketchbook.tsx:9` | `components/Sketchbook.svelte` | `sketchbook` |
| `SylvaLivingWorldScene` | `sylva-living-world/SylvaLivingWorldScene.tsx:12` | `components/SylvaLivingWorldScene.svelte` | `sylva-living-world` |

| Component | React pause off screen | React fade | Frame options |
| --- | --- | --- | --- |
| `Sketchbook` | No | Hidden until load, with no transition (`community.css:245-253`) | `pauseOffscreen={false}`, fade kept, `background="#ece7dc"` |
| `SylvaLivingWorldScene` | Yes, observer with no options, so `rootMargin` 0px, and `visibilitychange` | No | `rootMargin="0px"`, `fadeIn={false}`, `background="#4a4d44"` |

Neither component posts a message. Neither listens to its page.

**How the package ships these files.** A scratch copy of the repository checked each point with the real tool versions: `@sveltejs/package` 3.0.3, Vitest 5.1.2, and Svelte 5.61.1.

- `svelte-package` copies `three.min.js` (608,081 bytes) and `sketchbookDocument.js` byte for byte (`cmp` reports no difference). It writes no `.d.ts` for `three.min.js`.
- The `?raw` imports stay in `dist` as they are. The consuming app needs Vite, as the spec says for all `?raw` pages. `publint` reports "All good!".
- `svelte-check` does not read `three.min.js`, so its `checkJs` setting reports nothing there. TypeScript leaves `.min.js` files out of the `include` globs. The file count was the same with and without the file.
- `sketchbookDocument.js` passes `checkJs` with 0 errors.
- Without help, `svelte-package` writes a 47 KB `sketchbookDocument.d.ts`. The HTML constant becomes a string literal type. Step 4 adds a small hand-written `.d.ts`. With it, `svelte-package` prints "Using $lib/iframes/sketchbook/sketchbookDocument.d.ts instead of generated .d.ts file", and `svelte-check` types the function as returning `string`.
- Vitest reads the 608 KB `?raw` import in under a second. jsdom does not load `srcdoc` documents (the frame document stays empty), so no test runs Three.js.
- `vite build` with the `/dev/iframe/[name]` route passes. The prerendered page has no `<iframe>` and is 2.6 KB. The client chunk of that route is about 990 KB, because it holds the Sylva document.

**Files:**
- Move with `git mv`:
  - `legacy/src/shaders/sketchbook/sketchbookDocument.js` to `src/lib/iframes/sketchbook/sketchbookDocument.js`, with no changes, because it is generated
  - `legacy/src/shaders/sylva-living-world/sources/` to `src/lib/iframes/sylva-living-world/sources/` (this holds `inner-green-3d.html` and `inner-green-assets/three.min.js`)
- Create, copied from React lines: `src/lib/iframes/sylva-living-world/document.ts`, from `SylvaLivingWorldScene.tsx` lines 2-5 and 7-11
- Create: `src/lib/iframes/sketchbook/sketchbookDocument.d.ts`, `src/lib/components/Sketchbook.svelte`, `src/lib/components/SylvaLivingWorldScene.svelte`
- Modify: `src/lib/iframes/documents.test.ts`, `src/lib/components/srcdoc-pages.ssr.test.ts`, `src/lib/components/iframes.svelte.test.ts`, `src/lib/index.ts`, `src/routes/dev/iframe/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/sketchbook-sylva.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame` and `IFRAME_DEV_EFFECTS` from Task 1. The three test files from Task 5.
- Produces, from `src/lib/iframes/sylva-living-world/document.ts`: `SYLVA_LIVING_WORLD_VARIANTS`, the type `SylvaLivingWorldVariant`, and `buildSceneDocument(reducedMotion: boolean): string`.
- Produces, from `src/lib/iframes/sketchbook/sketchbookDocument.js`: `createSketchbookDocument(assetBaseUrl?: string): string` and `CANONICAL_SKETCHBOOK_HTML`.
- Produces: the public type `SylvaLivingWorldVariant` from the package root.

- [ ] **Step 1: Write the failing document tests**

The values come from the React code before the move, as in Task 5. A scratch run against the moved code passed with them.

In `src/lib/iframes/documents.test.ts`, add these two imports below the other imports:

```ts
import { createSketchbookDocument } from './sketchbook/sketchbookDocument.js';
import { buildSceneDocument } from './sylva-living-world/document.js';
```

Add these blocks at the end of the same file:

```ts
describe('sketchbook documents', () => {
	test.each([
		['/sketchbook/', 47115, 'e80ba5a830533c41427787a1b6b7f24d4fc81773fa8703942553c82a0183b4da'],
		['https://cdn.example.com/sb', 47250, 'c2197ccbd9a396f19eb827b85af133e028a67868422ead150c60faeac8a04a50']
	])('base %s gives the React document', (base, length, hash) => {
		expect(fingerprint(createSketchbookDocument(base))).toEqual([length, hash]);
	});
});

describe('sylva living world documents', () => {
	test.each([
		[false, 795840, '90f1212310026018e5d75039b5d1d99bc7076e92ff83422fa6db1166da9d69a9'],
		[true, 795854, '005b209d0e40720d721cc5e59c6062a104c6207e322219641b76b97b7f158a1f']
	])('reduced motion %s gives the React document', (reducedMotion, length, hash) => {
		expect(fingerprint(buildSceneDocument(reducedMotion))).toEqual([length, hash]);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/iframes/documents.test.ts`

Expected: the file fails, because `./sketchbook/sketchbookDocument.js` does not exist.

- [ ] **Step 2: Move the sources and copy the document code**

Run:

```bash
mkdir -p src/lib/iframes/sketchbook src/lib/iframes/sylva-living-world
git mv legacy/src/shaders/sketchbook/sketchbookDocument.js src/lib/iframes/sketchbook/sketchbookDocument.js
git mv legacy/src/shaders/sylva-living-world/sources src/lib/iframes/sylva-living-world/sources
sed -n '2,5p;7,11p' legacy/src/shaders/sylva-living-world/SylvaLivingWorldScene.tsx > src/lib/iframes/sylva-living-world/document.ts
```

The React file has long lines, so `sed` copies them. Do not type them again.

- Lines 2-3 are the two `?raw` imports. Their paths start with `./sources/`, so they stay correct.
- Lines 4-5 are the variant list and its type.
- Lines 7-8 are the scene markup and the scene style.
- Lines 9-11 are `buildSceneDocument`. Its template string holds an empty line, which is line 10.
- Line 1 is the React import. Line 6 is the React props type. Line 12 is the React component.

The `.tsx` files stay in `legacy/`, as decision D2 says. `sketchbookDocument.js` says "Do not edit by hand", so it moves with no change.

- [ ] **Step 3: Edit the Sylva document module**

Make one change in `src/lib/iframes/sylva-living-world/document.ts`. Line 7 starts the function.

Before:

```ts
function buildSceneDocument(reducedMotion: boolean) { const presentationStart = innerGreenSource.indexOf('<main class="hero" id="hero">');
```

After:

```ts
export function buildSceneDocument(reducedMotion: boolean) { const presentationStart = innerGreenSource.indexOf('<main class="hero" id="hero">');
```

The line goes on after this text. Change only its first word.

- [ ] **Step 4: Add the type file for the sketchbook module**

Create `src/lib/iframes/sketchbook/sketchbookDocument.d.ts`:

```ts
/** Builds the Sketchbook page. Its images and fonts load from `assetBaseUrl`. */
export function createSketchbookDocument(assetBaseUrl?: string): string;
export const CANONICAL_SKETCHBOOK_HTML: string;
```

This file keeps the generated module unchanged. TypeScript reads it in place of the module, and `svelte-package` ships it in place of a 47 KB generated type file.

- [ ] **Step 5: Run the document tests and check the copy**

Run:

```bash
npx vitest run --project jsdom src/lib/iframes/documents.test.ts
diff <(sed -n '2,5p;7,11p' legacy/src/shaders/sylva-living-world/SylvaLivingWorldScene.tsx) src/lib/iframes/sylva-living-world/document.ts | grep '^[<>]' | cut -c1-40
```

Expected: 20 tests pass. The `diff` command prints exactly these two lines:

```
< function buildSceneDocument(reducedMot
> export function buildSceneDocument(red
```

If a hash test fails, stop. The move changed the document code.

- [ ] **Step 6: Write the failing component tests**

Create `src/lib/components/sketchbook-sylva.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createSketchbookDocument } from '../iframes/sketchbook/sketchbookDocument.js';
import { buildSceneDocument } from '../iframes/sylva-living-world/document.js';
import * as lib from '../index.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import Sketchbook from './Sketchbook.svelte';
import SylvaLivingWorldScene from './SylvaLivingWorldScene.svelte';

function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
	flushSync();
	const root = document.body.firstElementChild as HTMLElement;
	const frame = document.body.querySelector('iframe')!;
	return { component, root, frame };
}

/** A fake reduced-motion query. `set` changes the value and fires `change`, as a browser does. */
function stubReducedMotion(matches: boolean) {
	const media = Object.assign(new EventTarget(), {
		matches,
		media: '(prefers-reduced-motion: reduce)'
	});
	vi.stubGlobal('matchMedia', () => media);
	return {
		set(value: boolean) {
			media.matches = value;
			media.dispatchEvent(new Event('change'));
		}
	};
}

beforeEach(() => {
	installFakeObservers();
	setDocumentHidden(false);
});

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('Sketchbook', () => {
	test('builds the page with the default asset folder', () => {
		const { component, root, frame } = render(Sketchbook, { class: 'hero' });

		expect(root.classList.contains('sketchbook')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#ece7dc');
		expect(frame.title).toBe('Interactive Singapore sketchbook');
		expect(frame.classList.contains('sketchbook__frame')).toBe(true);
		expect(frame.classList.contains('no-fade')).toBe(false);
		expect(frame.getAttribute('srcdoc')).toBe(createSketchbookDocument('/sketchbook/'));
		expect(frame.getAttribute('srcdoc')).toContain('url(/sketchbook/instrument-serif.woff2)');
		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		unmount(component);
	});

	test('loads the assets from assetBaseUrl', () => {
		const { component, frame } = render(Sketchbook, { assetBaseUrl: 'https://cdn.example.com/sb' });

		expect(frame.getAttribute('srcdoc')).toContain(
			'url(https://cdn.example.com/sb/instrument-serif.woff2)'
		);
		unmount(component);
	});
});

describe('SylvaLivingWorldScene', () => {
	test('inlines Three.js into the scene page and pauses off screen', () => {
		stubReducedMotion(false);
		const { component, root, frame } = render(SylvaLivingWorldScene, {
			class: 'hero',
			style: 'height: 40px'
		});
		const source = frame.getAttribute('srcdoc')!;

		expect(root.classList.contains('threeui-background')).toBe(true);
		expect(root.classList.contains('sylva-living-world-scene')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.getAttribute('role')).toBe('img');
		expect(root.getAttribute('aria-label')).toBe(
			'Sylva Living Green with ferns, flowers, pollen, and a butterfly'
		);
		expect(root.dataset.variant).toBe('living-green');
		expect(root.hasAttribute('variant')).toBe(false);
		expect(root.style.pointerEvents).toBe('auto');
		expect(root.style.height).toBe('40px');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#4a4d44');
		expect(frame.title).toBe('Sylva Living Green');
		expect(frame.classList.contains('no-fade')).toBe(true);
		expect(source).toBe(buildSceneDocument(false));
		expect(source).toContain('<script data-threeui-three-runtime>');
		expect(source).not.toContain('<script src="inner-green-assets/three.min.js"></script>');
		expect(FakeIntersectionObserver.instances[0].options?.rootMargin).toBe('0px');
		unmount(component);
	});

	test('removes the iframe off screen', () => {
		stubReducedMotion(false);
		const { component } = render(SylvaLivingWorldScene);

		FakeIntersectionObserver.instances[0].emit(false);
		flushSync();

		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('stops the loop when the user prefers reduced motion', () => {
		stubReducedMotion(true);
		const { component, frame } = render(SylvaLivingWorldScene);

		expect(frame.getAttribute('srcdoc')).toBe(buildSceneDocument(true));
		expect(frame.getAttribute('srcdoc')).toContain('if (!REDUCED) requestAnimationFrame(loop);');
		unmount(component);
	});

	test('mounts a new iframe when the reduced motion setting changes', () => {
		const query = stubReducedMotion(false);
		const { component, frame } = render(SylvaLivingWorldScene);

		query.set(true);
		flushSync();
		const next = document.body.querySelector('iframe')!;

		expect(next).not.toBe(frame);
		expect(next.getAttribute('srcdoc')).toBe(buildSceneDocument(true));
		unmount(component);
	});
});

describe('package root', () => {
	test('exports the components of this group', () => {
		expect('Sketchbook' in lib).toBe(true);
		expect('SylvaLivingWorldScene' in lib).toBe(true);
	});
});
```

Add these 2 rows at the end of the `test.each` list in `src/lib/components/srcdoc-pages.ssr.test.ts`:

```ts
		['Sketchbook', 'sketchbook'],
		['SylvaLivingWorldScene', 'sylva-living-world-scene']
```

Add these 2 rows to `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`, and the 2 imports at the top of that file:

```ts
	['Sketchbook', Sketchbook, 'Interactive Singapore sketchbook'],
	['SylvaLivingWorldScene', SylvaLivingWorldScene, 'Sylva Living Green'],
```

```ts
import Sketchbook from './Sketchbook.svelte';
import SylvaLivingWorldScene from './SylvaLivingWorldScene.svelte';
```

Run: `npx vitest run src/lib/components/sketchbook-sylva.svelte.test.ts src/lib/components/srcdoc-pages.ssr.test.ts src/lib/components/iframes.svelte.test.ts`

Expected: the three files fail, because the component files do not exist.

- [ ] **Step 7: Write the sketchbook**

The file replaces `Sketchbook.tsx` lines 9-28. React built the page with `useMemo` on `assetBaseUrl` (:14). `$derived` does the same.

React hid the iframe until load with no transition (`community.css:245-253`). The frame has no such mode, so the port keeps the fade of 180 ms. The pages look the same after load.

Create `src/lib/components/Sketchbook.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { createSketchbookDocument } from '../iframes/sketchbook/sketchbookDocument.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of the folder with the sketchbook images and fonts. Copy the folder from
		 * `@voiji/threeui-svelte/assets/sketchbook/` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		assetBaseUrl?: string;
	};

	let { assetBaseUrl = '/sketchbook/', class: className, ...attrs }: Props = $props();

	const source = $derived(createSketchbookDocument(assetBaseUrl));
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['sketchbook', className]}
	title="Interactive Singapore sketchbook"
	srcdoc={source}
	frameClass="sketchbook__frame"
	background="#ece7dc"
	pauseOffscreen={false}
/>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/Sketchbook.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 8: Write the Sylva living world scene**

The file replaces `SylvaLivingWorldScene.tsx` line 12. These are the parts of that line and their port:

- The observer and the `visibilitychange` listener become the frame default `pauseOffscreen`, with `rootMargin="0px"`. React created its observer with no options.
- The reduced-motion state and its `change` listener become a `MediaQuery`. It is created in the instance script, not imported from `svelte/motion`. If a module imports the shared `prefersReducedMotion`, the import fails in jsdom. That value calls `matchMedia` at module load.
- `key={reducedMotion ? "reduced" : "motion"}` becomes `{#key reducedMotion.current}`. A change mounts a new iframe with the new document, as in React. The root `<div>` mounts again too.
- The root style `{ background: "#4a4d44", pointerEvents: "auto", ...style }` becomes the frame `background` and a style string with the user style last.
- React declared `variant` in its props type but did not read it. The port takes it and drops it, as `SparkBadge` does, so it does not reach the `<div>`.

Create `src/lib/components/SylvaLivingWorldScene.svelte`:

```svelte
<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		buildSceneDocument,
		type SylvaLivingWorldVariant
	} from '../iframes/sylva-living-world/document.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** The only variant. Kept for parity with the catalog. */
		variant?: SylvaLivingWorldVariant;
	};

	let {
		variant: _variant = 'living-green',
		class: className,
		style,
		...attrs
	}: Props = $props();

	// Not the shared `prefersReducedMotion` from svelte/motion: it calls matchMedia when the
	// module loads, so an import fails where matchMedia does not exist.
	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');

	const source = $derived(buildSceneDocument(reducedMotion.current));
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
</script>

{#key reducedMotion.current}
	<HtmlDocumentFrame
		{...attrs}
		class={['threeui-background', 'sylva-living-world-scene', className]}
		role="img"
		aria-label="Sylva Living Green with ferns, flowers, pollen, and a butterfly"
		data-variant="living-green"
		style={rootStyle}
		title="Sylva Living Green"
		srcdoc={source}
		background="#4a4d44"
		rootMargin="0px"
		fadeIn={false}
	/>
{/key}
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/SylvaLivingWorldScene.svelte --svelte-version 5.61.1`

Expected: no issues and no suggestions.

- [ ] **Step 9: Export and register the components**

Add these lines at the end of `src/lib/index.ts`. Sylva runs Three.js inside its iframe, and the package code does not import `three`, so it goes in the root entry (decision D13).

```ts
export { default as Sketchbook } from './components/Sketchbook.svelte';
export { default as SylvaLivingWorldScene } from './components/SylvaLivingWorldScene.svelte';
export type { SylvaLivingWorldVariant } from './iframes/sylva-living-world/document.js';
```

In `src/routes/dev/iframe/effects.ts`, add `Sketchbook` and `SylvaLivingWorldScene` to the import from `'#lib'`. Then add these entries to `IFRAME_DEV_EFFECTS`:

```ts
	sketchbook: Sketchbook,
	'sylva-living-world': SylvaLivingWorldScene,
```

- [ ] **Step 10: Run the tests, the checks, the package, and the build**

Run:

```bash
npx vitest run
npm run check
npm run build
ls -l dist/iframes/sylva-living-world/sources/inner-green-assets/three.min.js dist/iframes/sketchbook/
cmp dist/iframes/sylva-living-world/sources/inner-green-assets/three.min.js src/lib/iframes/sylva-living-world/sources/inner-green-assets/three.min.js
cmp dist/iframes/sketchbook/sketchbookDocument.js src/lib/iframes/sketchbook/sketchbookDocument.js
grep -c '<iframe' build/dev/iframe/sylva-living-world.html
```

Expected:

- All tests pass.
- `svelte-check` reports 0 errors and 0 warnings.
- `npm run build` ends with `publint` printing "All good!". `svelte-package` prints "Using $lib/iframes/sketchbook/sketchbookDocument.d.ts instead of generated .d.ts file". Vite can warn that a chunk is larger than 500 kB. That chunk holds the Sylva document, and the warning is expected.
- `three.min.js` in `dist` is 608081 bytes. `dist/iframes/sketchbook/` holds `sketchbookDocument.js` (49373 bytes) and `sketchbookDocument.d.ts` (about 200 bytes).
- Both `cmp` commands print nothing.
- `grep -c` prints `0`, because the iframe mounts only in the browser.

- [ ] **Step 11: Add the parity pairs and run them**

- The default page of `sylva-living-world` shows its first variant, `living-green`, with the props `{"variant":"living-green"}`.
- The sketchbook has no variants and no controls, so its pair has no `props`. The reference app serves `/sketchbook/` from its public folder, and the port serves it from `static/sketchbook/`.
- Both pages load large files (8.6 MB of sketchbook images, or an 800 KB document with Three.js), so both pairs use `"settle": 3000`.
- The React roots are `<div>` elements with the port root classes. So each pair uses one `selector`.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "sketchbook",
		"reference": "/css/sketchbook",
		"port": "/dev/iframe/sketchbook",
		"selector": ".sketchbook",
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "sylva-living-world",
		"reference": "/three-js/sylva-living-world",
		"port": "/dev/iframe/sylva-living-world",
		"selector": ".sylva-living-world-scene",
		"props": { "variant": "living-green" },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Stop any server on ports 5173 and 5174. Then run:

```bash
npm run parity -- sketchbook sylva-living-world
```

Expected: both pairs print `match`. If a pair does not print `match`, follow the cause list in plan 3a, Task 3, Step 8.

- [ ] **Step 12: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the sketchbook and the Sylva living world scene

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: The URL-loaded scenes

**Files:**
- Create: `src/lib/iframes/japanese-tower/tower.ts`, `src/lib/iframes/landscape/landscape.ts`, `src/lib/iframes/koi-studies/koi.ts`
- Create: `src/lib/components/JapaneseTowerLandscape.svelte`, `src/lib/components/LandscapeScene.svelte`, `src/lib/components/KoiStudies.svelte`
- Modify: `src/lib/index.ts`, `src/routes/dev/iframe/effects.ts`, `src/lib/components/iframes.svelte.test.ts`, `tests/parity/pairs.json`
- Move with `git mv`: nothing. The three pages stay in `static/`. The React wrappers stay in `legacy/` until the port deletes that folder.
- Test: `src/lib/components/url-scenes.svelte.test.ts` (create)

**Interfaces:**
- Consumes, from Task 1: the `IFRAME_DEV_EFFECTS` map in `src/routes/dev/iframe/effects.ts`, the route `/dev/iframe/[name]`, and `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`. This task does not use `onframeload`, `message` or `stubFrameWindow`, because no component in it posts to or listens to its page.
- Consumes: `HtmlDocumentFrame`, `src/lib/test-utils/observers.ts`.
- Consumes, from Task 1: the `HtmlDocumentFrame` prop `allow?: string`, for the iframe `allow` attribute.
- Produces, from `src/lib/iframes/japanese-tower/tower.ts`: `TOWER_COUNTRIES`, the type `TowerCountry`, `COUNTRY_LABELS`, and `buildTowerSource(sourceUrl, country)`.
- Produces, from `src/lib/iframes/landscape/landscape.ts`: `LANDSCAPE_VARIANTS`, the type `LandscapeVariant`, `LANDSCAPE_STATES`, and `buildLandscapeSource(sourceUrl, variant)`.
- Produces, from `src/lib/iframes/koi-studies/koi.ts`: `KOI_STUDIES_SOURCE_URL`.
- Produces: the public components `JapaneseTowerLandscape`, `LandscapeScene` and `KoiStudies`, and the root type exports `TowerCountry` and `LandscapeVariant`.

The three pages exist in `static/` at the paths that React used. React served them from `public/`, and commit `3d10af9` renamed `public/` to `static/` without changes:

| Component | React URL | File | Size |
| --- | --- | --- | --- |
| `JapaneseTowerLandscape` | `/japanese-tower.html` | `static/japanese-tower.html` | 2.4 MB |
| `LandscapeScene` | `/landscape.html` | `static/landscape.html` | 2.4 MB |
| `KoiStudies` | `/synthralos-halftone.html` | `static/synthralos-halftone.html` | 16.8 MB |

Each file is the same, byte for byte, as the file in `../threeui-svelte-react-reference/public/`. The tower page reads `country` from its query string. The page `landscape.html` reads `variant`, `time` and `weather`.

**Behavior that this task keeps from React:**

| | `JapaneseTowerLandscape` | `LandscapeScene` | `KoiStudies` |
| --- | --- | --- | --- |
| Root classes | `japanese-tower-landscape` | `landscape-scene` | `threeui-background koi-studies` |
| Root extras | none | `data-variant` | `aria-label`, inline `pointer-events: auto` before the user style |
| Iframe class | `japanese-tower-landscape__frame` | `landscape-scene__frame`, with `touch-action: none` | none |
| Background | `#ecdcbc` | `#ecdcbc` | `#10100e` |
| Sandbox | `allow-scripts` | `allow-scripts` | `allow-scripts`, and `allow="autoplay"` |
| Off screen | stays mounted (`pauseOffscreen={false}`) | stays mounted | stays mounted |
| Fade in | yes, 180 ms (frame default) | yes, 180 ms | no (`fadeIn={false}`) |
| React `key` | `country` | `variant` | none |

None of the three React wrappers had an `IntersectionObserver` or a `visibilitychange` listener. So all three pass `pauseOffscreen={false}`. The CSS for `.japanese-tower-landscape__frame` and `.landscape-scene__frame` in `legacy/src/shaders/community.css` (lines 20-61) fades the iframe in over 180 ms, as the frame does. The koi iframe has an inline style with no opacity, so it does not fade.

**A change of variant reloads the page.** In React, the iframe has `key={country}` (tower) or `key={variant}` (`LandscapeScene`). So a change of that prop makes a new iframe, which loads the new URL. React also sets `ready` to `false` after each change of the URL, so the frame fades in again. In the port, a new `src` on the same iframe loads the new URL in that iframe, but `HtmlDocumentFrame` keeps `ready` at `true`. So each component wraps its frame in `{#key frameSource}`. Each new URL then gets a new frame in the loading state. This covers the React key and the React reset with one rule. Two differences are left. First, `{#key}` makes a new root `<div>` too, where React kept its root and made only a new iframe. So a user attachment in `...attrs` runs again, and a reference to the old root goes stale. Second, a change of `sourceUrl` alone makes a new iframe in the port. React loaded that URL in the same iframe. The page loads again in both cases.

**The URL is built from props with `$derived`.** `frameSource` is `$derived(buildTowerSource(sourceUrl, country))` or `$derived(buildLandscapeSource(sourceUrl, variant))`. The builder is the body of the React `useMemo`, copied without changes. The title is `$derived` too.

- [ ] **Step 1: Copy the URL code into `src/lib/iframes/`**

The React wrappers hold the variant tables and the URL code. Copy them without changes. Each block keeps every string, value and order. Only `export` is new on `COUNTRY_LABELS`, `LANDSCAPE_STATES` and `KOI_STUDIES_SOURCE_URL`. Each `useMemo` body becomes the body of a function with the same parameters. The four-space indent of the React body stays.

Create `src/lib/iframes/japanese-tower/tower.ts`. Lines 3-13 and 28-31 of `legacy/src/shaders/japanese-tower/JapaneseTowerLandscape.tsx`:

```ts
// Copied without changes from legacy/src/shaders/japanese-tower/JapaneseTowerLandscape.tsx.
// Lines 3-13: the countries and their labels. Only `export` is new on COUNTRY_LABELS.
export const TOWER_COUNTRIES = ["japan", "china", "vietnam", "thailand", "cambodia", "turkey"] as const;
export type TowerCountry = (typeof TOWER_COUNTRIES)[number];

export const COUNTRY_LABELS: Record<TowerCountry, string> = {
  japan: "Japanese tenshu",
  china: "Chinese pagoda",
  vietnam: "Vietnamese tháp",
  thailand: "Thai prang",
  cambodia: "Khmer prasat",
  turkey: "Ottoman mosque",
};

/** Lines 28-31: the body of the React `frameSource` memo. */
export function buildTowerSource(sourceUrl: string, country: TowerCountry): string {
    const hashIndex = sourceUrl.indexOf("#");
    const base = hashIndex >= 0 ? sourceUrl.slice(0, hashIndex) : sourceUrl;
    const hash = hashIndex >= 0 ? sourceUrl.slice(hashIndex) : "";
    return `${base}${base.includes("?") ? "&" : "?"}country=${country}${hash}`;
}
```

Create `src/lib/iframes/landscape/landscape.ts`. Lines 3-14 and 29-34 of `legacy/src/shaders/landscape/LandscapeScene.tsx`:

```ts
// Copied without changes from legacy/src/shaders/landscape/LandscapeScene.tsx.
// Lines 3-14: the variants and their states. Only `export` is new on LANDSCAPE_STATES.
export const LANDSCAPE_VARIANTS = ["sunrise", "noon", "sunset", "night", "rain", "storm", "snow"] as const;
export type LandscapeVariant = (typeof LANDSCAPE_VARIANTS)[number];

export const LANDSCAPE_STATES: Record<LandscapeVariant, { time: string; weather: string; label: string }> = {
  sunrise: { time: "morning", weather: "clear", label: "sunrise" },
  noon: { time: "noon", weather: "clear", label: "noon" },
  sunset: { time: "sunset", weather: "clear", label: "sunset" },
  night: { time: "night", weather: "clear", label: "night" },
  rain: { time: "noon", weather: "rain", label: "rain" },
  storm: { time: "sunset", weather: "storm", label: "storm" },
  snow: { time: "noon", weather: "snow", label: "snow" },
};

/** Lines 29-34: the body of the React `frameSource` memo. */
export function buildLandscapeSource(sourceUrl: string, variant: LandscapeVariant): string {
    const state = LANDSCAPE_STATES[variant];
    const hashIndex = sourceUrl.indexOf("#");
    const base = hashIndex >= 0 ? sourceUrl.slice(0, hashIndex) : sourceUrl;
    const hash = hashIndex >= 0 ? sourceUrl.slice(hashIndex) : "";
    const separator = base.includes("?") ? "&" : "?";
    return `${base}${separator}variant=${variant}&time=${state.time}&weather=${state.weather}${hash}`;
}
```

Create `src/lib/iframes/koi-studies/koi.ts`. Line 3 of `legacy/src/shaders/koi-studies/KoiStudies.tsx`:

```ts
// Copied without changes from legacy/src/shaders/koi-studies/KoiStudies.tsx, line 3.
// Only `export` is new.
export const KOI_STUDIES_SOURCE_URL = "/synthralos-halftone.html";
```

The builders stay as React wrote them. In React, `LANDSCAPE_STATES[variant]` is `undefined` for an unknown variant, and `state.time` throws. By plan decision 9, `LandscapeScene` checks the variant before it calls the builder, and an unknown variant shows `sunrise`. An unknown country gives the title `undefined in a procedural landscape` in both versions, and the page falls back to Japan.

- [ ] **Step 2: Write the failing component tests**

Create `src/lib/components/url-scenes.svelte.test.ts`. The file name ends in `.svelte.test.ts`, so `$state` works in it. The tests that change a prop use a `$state` object, as `CondensationBackground.svelte.test.ts` does.

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LANDSCAPE_VARIANTS, type LandscapeVariant } from '../iframes/landscape/landscape.js';
import { TOWER_COUNTRIES, type TowerCountry } from '../iframes/japanese-tower/tower.js';
import * as lib from '../index.js';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import JapaneseTowerLandscape from './JapaneseTowerLandscape.svelte';
import KoiStudies from './KoiStudies.svelte';
import LandscapeScene from './LandscapeScene.svelte';

function root() {
	return document.body.querySelector('.frame-root') as HTMLElement;
}

function frame() {
	return document.body.querySelector('iframe')!;
}

describe('URL-loaded scenes', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	describe('JapaneseTowerLandscape', () => {
		test('loads the tower page for Japan, with the React classes and title', () => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: { class: 'hero' }
			});
			// mount() does not run attachments. flushSync() runs them, and the iframe mounts then.
			flushSync();

			expect(root().classList.contains('japanese-tower-landscape')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().style.getPropertyValue('--frame-background')).toBe('#ecdcbc');
			expect(frame().getAttribute('src')).toBe('/japanese-tower.html?country=japan');
			expect(frame().title).toBe('Japanese tenshu in a procedural landscape');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().classList.contains('japanese-tower-landscape__frame')).toBe(true);
			expect(frame().classList.contains('no-fade')).toBe(false);
			unmount(component);
		});

		test('stays mounted off screen, as the React version did', () => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: {}
			});
			flushSync();

			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			expect(frame()).not.toBeNull();
			unmount(component);
		});

		test.each([
			['/scenes/tower.html', 'china', '/scenes/tower.html?country=china'],
			['/tower.html?embed=1', 'thailand', '/tower.html?embed=1&country=thailand'],
			['/tower.html#top', 'turkey', '/tower.html?country=turkey#top'],
			['/tower.html?embed=1#top', 'cambodia', '/tower.html?embed=1&country=cambodia#top']
		] as const)('builds the URL from %s and %s', (sourceUrl, country, expected) => {
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props: { sourceUrl, country }
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe(expected);
			unmount(component);
		});

		test('titles each country', () => {
			const titles = TOWER_COUNTRIES.map((country) => {
				const component = mount(JapaneseTowerLandscape, {
					target: document.body,
					props: { country }
				});
				flushSync();
				const title = frame().title;
				unmount(component);
				return title;
			});

			expect(titles).toEqual([
				'Japanese tenshu in a procedural landscape',
				'Chinese pagoda in a procedural landscape',
				'Vietnamese tháp in a procedural landscape',
				'Thai prang in a procedural landscape',
				'Khmer prasat in a procedural landscape',
				'Ottoman mosque in a procedural landscape'
			]);
		});

		test('loads a new frame when the country changes', () => {
			const props = $state<{ country: TowerCountry }>({ country: 'japan' });
			const component = mount(JapaneseTowerLandscape, {
				target: document.body,
				props
			});
			flushSync();
			const first = frame();
			first.dispatchEvent(new Event('load'));
			flushSync();
			expect(root().dataset.state).toBe('ready');

			props.country = 'vietnam';
			flushSync();

			expect(frame()).not.toBe(first);
			expect(frame().getAttribute('src')).toBe('/japanese-tower.html?country=vietnam');
			expect(frame().classList.contains('is-ready')).toBe(false);
			expect(root().dataset.state).toBe('loading');
			unmount(component);
		});
	});

	describe('LandscapeScene', () => {
		test('shows the sunrise page for an unknown variant', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: { variant: 'toString' as never }
			});
			flushSync();

			expect(root().dataset.variant).toBe('sunrise');
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=sunrise&time=morning&weather=clear'
			);
			unmount(component);
		});

		test('loads the sunrise page, with the React classes and title', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: { class: 'hero' }
			});
			flushSync();

			expect(root().classList.contains('landscape-scene')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().dataset.variant).toBe('sunrise');
			expect(root().style.getPropertyValue('--frame-background')).toBe('#ecdcbc');
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=sunrise&time=morning&weather=clear'
			);
			expect(frame().title).toBe('Procedural landscape at sunrise');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().classList.contains('landscape-scene__frame')).toBe(true);
			expect(frame().classList.contains('no-fade')).toBe(false);
			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			unmount(component);
		});

		test('puts the time and weather of each variant in the URL', () => {
			const sources = LANDSCAPE_VARIANTS.map((variant) => {
				const component = mount(LandscapeScene, {
					target: document.body,
					props: { variant }
				});
				flushSync();
				const source = frame().getAttribute('src');
				unmount(component);
				return source;
			});

			expect(sources).toEqual([
				'/landscape.html?variant=sunrise&time=morning&weather=clear',
				'/landscape.html?variant=noon&time=noon&weather=clear',
				'/landscape.html?variant=sunset&time=sunset&weather=clear',
				'/landscape.html?variant=night&time=night&weather=clear',
				'/landscape.html?variant=rain&time=noon&weather=rain',
				'/landscape.html?variant=storm&time=sunset&weather=storm',
				'/landscape.html?variant=snow&time=noon&weather=snow'
			]);
		});

		test('keeps the query string and the hash of the source URL', () => {
			const component = mount(LandscapeScene, {
				target: document.body,
				props: {
					sourceUrl: '/scenes/landscape.html?embed=1#top',
					variant: 'night'
				}
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe(
				'/scenes/landscape.html?embed=1&variant=night&time=night&weather=clear#top'
			);
			unmount(component);
		});

		test('loads a new frame when the variant changes', () => {
			const props = $state<{ variant: LandscapeVariant }>({
				variant: 'sunrise'
			});
			const component = mount(LandscapeScene, { target: document.body, props });
			flushSync();
			const first = frame();
			first.dispatchEvent(new Event('load'));
			flushSync();
			expect(root().dataset.state).toBe('ready');

			props.variant = 'storm';
			flushSync();

			expect(frame()).not.toBe(first);
			expect(frame().getAttribute('src')).toBe(
				'/landscape.html?variant=storm&time=sunset&weather=storm'
			);
			expect(frame().title).toBe('Procedural landscape at storm');
			expect(frame().classList.contains('is-ready')).toBe(false);
			expect(root().dataset.state).toBe('loading');
			expect(root().dataset.variant).toBe('storm');
			unmount(component);
		});
	});

	describe('KoiStudies', () => {
		test('loads the koi page with the React root, title, and permissions', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { class: 'hero' }
			});
			flushSync();

			expect(root().classList.contains('threeui-background')).toBe(true);
			expect(root().classList.contains('koi-studies')).toBe(true);
			expect(root().classList.contains('hero')).toBe(true);
			expect(root().getAttribute('aria-label')).toBe(
				'Interactive stack of three Japanese koi studies'
			);
			expect(root().style.pointerEvents).toBe('auto');
			expect(root().style.getPropertyValue('--frame-background')).toBe('#10100e');
			expect(frame().getAttribute('src')).toBe('/synthralos-halftone.html');
			expect(frame().title).toBe('Koi Studies — Interactive Card Stack');
			expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
			expect(frame().getAttribute('allow')).toBe('autoplay');
			expect(frame().classList.contains('no-fade')).toBe(true);
			expect(FakeIntersectionObserver.instances).toHaveLength(0);
			unmount(component);
		});

		test('lets the style of the user override pointer-events, as React did', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { style: 'pointer-events: none; opacity: 0.5' }
			});
			flushSync();

			expect(root().style.pointerEvents).toBe('none');
			expect(root().style.opacity).toBe('0.5');
			unmount(component);
		});

		test('uses a custom source URL', () => {
			const component = mount(KoiStudies, {
				target: document.body,
				props: { sourceUrl: '/assets/synthralos-halftone.html' }
			});
			flushSync();

			expect(frame().getAttribute('src')).toBe('/assets/synthralos-halftone.html');
			unmount(component);
		});
	});

	test('the package root exports the three scenes', () => {
		expect(lib.JapaneseTowerLandscape).toBe(JapaneseTowerLandscape);
		expect(lib.LandscapeScene).toBe(LandscapeScene);
		expect(lib.KoiStudies).toBe(KoiStudies);
	});
});
```

Add these rows to `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`:

```ts
	['JapaneseTowerLandscape', JapaneseTowerLandscape, 'Japanese tenshu in a procedural landscape'],
	['LandscapeScene', LandscapeScene, 'Procedural landscape at sunrise'],
	['KoiStudies', KoiStudies, 'Koi Studies — Interactive Card Stack'],
```

Add these imports at the top of that file:

```ts
import JapaneseTowerLandscape from './JapaneseTowerLandscape.svelte';
import KoiStudies from './KoiStudies.svelte';
import LandscapeScene from './LandscapeScene.svelte';
```

Run: `npx vitest run --project jsdom src/lib/components/url-scenes.svelte.test.ts src/lib/components/iframes.svelte.test.ts`

Expected: both files fail to load, because the three `.svelte` files do not exist yet.

- [ ] **Step 3: Write `JapaneseTowerLandscape`**

Create `src/lib/components/JapaneseTowerLandscape.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		COUNTRY_LABELS,
		buildTowerSource,
		type TowerCountry
	} from '../iframes/japanese-tower/tower.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of japanese-tower.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/japanese-tower.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** The tower to build. The page reads it from the `country` query parameter. */
		country?: TowerCountry;
	};

	let {
		sourceUrl = '/japanese-tower.html',
		country = 'japan',
		class: className,
		...attrs
	}: Props = $props();

	const frameSource = $derived(buildTowerSource(sourceUrl, country));
	const title = $derived(`${COUNTRY_LABELS[country]} in a procedural landscape`);
	// React keys the iframe by country, and it sets `ready` to false after each URL change.
	// The {#key} block below does both: each new URL gets a new frame in the loading state.
</script>

{#key frameSource}
	<HtmlDocumentFrame
		{...attrs}
		class={['japanese-tower-landscape', className]}
		{title}
		src={frameSource}
		frameClass="japanese-tower-landscape__frame"
		background="#ecdcbc"
		pauseOffscreen={false}
	/>
{/key}
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/JapaneseTowerLandscape.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 4: Write `LandscapeScene`**

Create `src/lib/components/LandscapeScene.svelte`. The `touch-action` rule comes from `community.css` line 56. The iframe is in `HtmlDocumentFrame`, so a scoped rule here cannot reach it.

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		LANDSCAPE_STATES,
		buildLandscapeSource,
		type LandscapeVariant
	} from '../iframes/landscape/landscape.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of landscape.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/landscape.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** Time of day and weather. The page reads them from the query string. */
		variant?: LandscapeVariant;
	};

	let {
		sourceUrl = '/landscape.html',
		variant = 'sunrise',
		class: className,
		...attrs
	}: Props = $props();

	// React threw on an unknown variant. The port shows the default variant (plan decision 9).
	const safeVariant = $derived(Object.hasOwn(LANDSCAPE_STATES, variant) ? variant : 'sunrise');
	const frameSource = $derived(buildLandscapeSource(sourceUrl, safeVariant));
	const title = $derived(`Procedural landscape at ${LANDSCAPE_STATES[safeVariant].label}`);
	// React keys the iframe by variant, and it sets `ready` to false after each URL change.
	// The {#key} block below does both: each new URL gets a new frame in the loading state.
</script>

{#key frameSource}
	<HtmlDocumentFrame
		{...attrs}
		class={['landscape-scene', className]}
		data-variant={safeVariant}
		{title}
		src={frameSource}
		frameClass="landscape-scene__frame"
		background="#ecdcbc"
		pauseOffscreen={false}
	/>
{/key}

<style>
	/* The iframe belongs to HtmlDocumentFrame, so this rule must be global. */
	:global(.landscape-scene__frame) {
		touch-action: none;
	}
</style>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/LandscapeScene.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 5: Write `KoiStudies`**

Create `src/lib/components/KoiStudies.svelte`. React set `position`, `overflow` and the background inline on the root. The frame root already has the first two, and `background="#10100e"` sets the third. The `aria-label` comes before `{...attrs}`, so a user can replace it. React took no other attributes, so this is new and harmless.

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { KOI_STUDIES_SOURCE_URL } from '../iframes/koi-studies/koi.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of synthralos-halftone.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/synthralos-halftone.html` into your public folder,
		 * or set this prop to the URL of your copy. The React version had no such prop.
		 */
		sourceUrl?: string;
	};

	let { sourceUrl = KOI_STUDIES_SOURCE_URL, class: className, style, ...attrs }: Props = $props();

	// React put `pointer-events: auto` in the inline style, before the style of the user.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto');
</script>

<HtmlDocumentFrame
	aria-label="Interactive stack of three Japanese koi studies"
	{...attrs}
	class={['threeui-background', 'koi-studies', className]}
	style={rootStyle}
	title="Koi Studies — Interactive Card Stack"
	src={sourceUrl}
	allow="autoplay"
	background="#10100e"
	pauseOffscreen={false}
	fadeIn={false}
/>
```

The component does not import `../styles/background.css`. The frame root already has the size rules, and its scoped background wins over the shared `.threeui-background` background.

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/components/KoiStudies.svelte --svelte-version 5.61.1`

Expected: `issues: []` and `suggestions: []`.

- [ ] **Step 6: Export, register, and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as JapaneseTowerLandscape } from './components/JapaneseTowerLandscape.svelte';
export { default as LandscapeScene } from './components/LandscapeScene.svelte';
export { default as KoiStudies } from './components/KoiStudies.svelte';
export type { TowerCountry } from './iframes/japanese-tower/tower.js';
export type { LandscapeVariant } from './iframes/landscape/landscape.js';
```

In `src/routes/dev/iframe/effects.ts`, add `JapaneseTowerLandscape`, `KoiStudies` and `LandscapeScene` to the import from `#lib`, and add these entries to `IFRAME_DEV_EFFECTS`:

```ts
	'japanese-tower': JapaneseTowerLandscape,
	landscape: LandscapeScene,
	'koi-studies': KoiStudies,
```

Run: `npx vitest run --project jsdom src/lib && npx vitest run --project ssr && npm run check`

Expected: all tests pass, and `svelte-check` reports 0 errors. `url-scenes.svelte.test.ts` has 16 tests.

- [ ] **Step 7: Add the parity pairs and run them**

The catalog ids and categories are in `legacy/src/data/shaders.tsx`: `landscape` (line 10073, category `Three.js`), `japanese-tower` (line 10241, `Three.js`), and `koi-studies` (line 13139, `CSS`). None has `variantOf`. So `shaderRoutePath` in `legacy/src/routes.js` gives `/three-js/landscape`, `/three-js/japanese-tower` and `/css/koi-studies`. The three entries have no `controls`. The React detail page passes the props of the first variant (`ShaderDocumentation.tsx` lines 197 and 224). Those are `{"country":"japan"}` and `{"variant":"sunrise"}`. Koi studies has no variants, so its pair has no `props`. Each root class is the same in both versions, so no pair needs a `portSelector`. The other fields come from the `spark-badge` pair.

Add these pairs to `tests/parity/pairs.json`:

```json
	{
		"name": "japanese-tower",
		"reference": "/three-js/japanese-tower",
		"port": "/dev/iframe/japanese-tower",
		"selector": ".japanese-tower-landscape",
		"props": { "country": "japan" },
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "landscape",
		"reference": "/three-js/landscape",
		"port": "/dev/iframe/landscape",
		"selector": ".landscape-scene",
		"props": { "variant": "sunrise" },
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "koi-studies",
		"reference": "/css/koi-studies",
		"port": "/dev/iframe/koi-studies",
		"selector": ".threeui-background.koi-studies",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Run:

```bash
npm run parity -- japanese-tower landscape koi-studies
```

Expected: each pair prints `match`. Both versions load the same page with the same URL. So a difference comes from the page load, not from the component. If a pair fails, check these causes in order:

1. `port image is blank` or `reference image is blank`. The page did not load within the default settle time of 1,000 ms. Add `"settle": 3000` to the pair and run it again. The pages are 2.4 MB and 16.8 MB.
2. A difference only where the koi cards show video. The frame clock does not control the time of an MP4 clip. Record the pair as a known difference in the stage results. Do not change the component.
3. `mounts after reseed` is not `1 / 1`. Check that `{#key frameSource}` does not run again after the mount. The URL must not change after the first render.

- [ ] **Step 8: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the URL-loaded scenes: Japanese tower, landscape, and koi studies

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: The landing pages

This task ports the five full landing pages. All five share one internal frame, `LandingPageFrame`, which `LandingPages.tsx:9-16` defines. Four pages also have typography controls. They share the internal `TypographyPage` (`LandingPages.tsx:18-22`).

| Export | File | Page URL | Recipe | Catalog id | React line |
| --- | --- | --- | --- | --- | --- |
| `BestsellersBookShowcase` | `components/BestsellersBookShowcase.svelte` | `/landing-pages/bestsellers-book-showcase.html` | `BESTSELLERS_TYPOGRAPHY` | `bestsellers-book-showcase` | 26 |
| `CompleteShelfLandingPage` | `components/CompleteShelfLandingPage.svelte` | `/landing-pages/complete-shelf-v2.html` | `COMPLETE_SHELF_TYPOGRAPHY` | `complete-shelf-landing-page` | 25 |
| `KageLandingPage` | `components/KageLandingPage.svelte` | `/landing-pages/kage.html` | `KAGE_TYPOGRAPHY` | `kage-landing-page` | 24 |
| `MengToSketchbookLandingPage` | `components/MengToSketchbookLandingPage.svelte` | `/landing-pages/meng-to-sketchbook.html` | none | `meng-to-sketchbook-landing-page` | 27 |
| `SylvaHero` | `components/SylvaHero.svelte` | `/landing-pages/inner-green-3d.html` | `SYLVA_TYPOGRAPHY` | `sylva-hero` | 28 |

The pages stay in `static/landing-pages/`. Each HTML file and asset folder is byte for byte the same as in the React reference checkout. `diff -rq` against its `public/landing-pages/` reports no difference.

**How React styles the page.** React does not change the page file. After each load, `applyPageCustomization` (`pageTypography.ts:347-377`) appends one `<style>` element to the head of `contentDocument`. If a chosen face is not in the page, it also appends a Google Fonts `<link>`. React calls it in two places:

1. In `onLoad` of the iframe (`LandingPages.tsx:14`).
2. In a `useEffect` after each change of the customization (`LandingPages.tsx:12`).

The port does the same in two places. The frame prop `onframeload` from Task 1 covers the load. One `$effect` over `frame` and `customization` covers each change.

**The message bridge is not used.** `pageTypography.ts:294-339` holds `PAGE_CUSTOMIZATION_BRIDGE` and `postPageCustomization`, a bridge for opaque `srcDoc` frames. No React file imports either name. `LandingPages.tsx` calls only `applyPageCustomization`. A `srcDoc` frame with `allow-same-origin` is not opaque, so `contentDocument` works on that path too. The port therefore does not wire the bridge, and it passes no `message` prop. The `srcdoc` attribute is exactly the string that the caller gives. Both bridge exports move with the file and stay unused.

**Security: `allow-scripts` together with `allow-same-origin`.** `LandingPageFrame` is the only frame in the package with this sandbox. The port keeps the React string exactly, in the same token order:

```text
allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts
```

Do not add a token, remove a token or reorder the tokens. This is what the string means for these pages:

- The pages load from the origin of the app. With both tokens, a page script runs with the full rights of the host page. It can read and change the host DOM through `window.parent`. It can read the cookies and the storage of the origin.
- A page script can also remove the `sandbox` attribute through `window.frameElement` and reload itself. For a same-origin page, the sandbox is therefore not a security boundary.
- The string has no `allow-top-navigation`, so the sandbox blocks a direct attempt of the page to load a new top-level page. A page script can still go around this through `window.parent`. The string has no `allow-popups-to-escape-sandbox`, so a popup gets the same sandbox.
- The typography controls need `allow-same-origin`. Without it, `contentDocument` is `null`, and no style can reach the page.
- A `srcDoc` frame with `allow-same-origin` gets the origin of the host. A `srcDoc` string therefore runs as host code. The port must treat `srcDoc` as trusted HTML only, and the JSDoc of the prop says so.
- If `sourceUrl` points to another origin, the page runs in that origin. Then `contentDocument` is `null`, and the typography props do nothing. They give no error. The JSDoc of `sourceUrl` says so.
- The pages are files that the package ships. The trust model is therefore the same as in React. The port does not widen it and does not narrow it.

**Decision for the owner: `sourceUrl`.** The React wrappers do not take `sourceUrl`. `LandingPageProps` omits it (`LandingPages.tsx:6`), and each wrapper sets the URL after the spread. The spec says that each URL-loaded component takes a `sourceUrl` prop. So each port wrapper adds an optional `sourceUrl`, with the React URL as its default, as D8 does for Koi studies. If the owner rejects this, delete the prop from the five wrappers and from one test.

**Files:**

- Move with `git mv`: `legacy/src/shaders/landing-pages/pageTypography.ts` to `src/lib/iframes/landing-pages/pageTypography.ts`
- Move with `git mv`: `legacy/src/shaders/landing-pages/pageRecipes.ts` to `src/lib/iframes/landing-pages/pageRecipes.ts`
- Keep: `legacy/src/shaders/landing-pages/LandingPages.tsx` stays in `legacy/` as the reference. Its two imports then point to moved files. Nothing builds or checks `legacy/`, and the port deletes `legacy/` at the end.
- Create: `src/lib/iframes/landing-pages/props.ts`, `src/lib/iframes/landing-pages/LandingPageFrame.svelte`, `src/lib/iframes/landing-pages/TypographyPage.svelte`
- Create: `src/lib/components/BestsellersBookShowcase.svelte`, `src/lib/components/CompleteShelfLandingPage.svelte`, `src/lib/components/KageLandingPage.svelte`, `src/lib/components/MengToSketchbookLandingPage.svelte`, `src/lib/components/SylvaHero.svelte`
- Modify: `src/lib/index.ts`, `src/lib/components/iframes.svelte.test.ts`, `src/routes/dev/iframe/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/components/landing-pages.svelte.test.ts`

**Interfaces:**

- Consumes, from Task 1:
  - the `HtmlDocumentFrame` props `onframeload`, `frame`, `pauseOffscreen`, `fadeIn`, `background` and `sandbox`
  - `stubFrameWindow` from `src/lib/test-utils/frames.ts`
  - `IFRAME_DEV_EFFECTS` in `src/routes/dev/iframe/effects.ts`, and the route `/dev/iframe/[name]`
  - `PUBLIC_IFRAME_COMPONENTS` in `src/lib/components/iframes.svelte.test.ts`
- Produces:
  - `src/lib/iframes/landing-pages/pageTypography.ts`, with every React export. Only the `useMemo` call is gone.
    - Types: `PageFont`, `PageTypographyProps`, `PageTypography`, `PageInlineStyleOverride`, `PageTypographyRecipe`, `LandingPageCustomization`.
    - Fonts: `INSTRUMENT_SERIF`, `NEWSREADER`, `GEIST`.
    - Functions: `splitTypographyProps`, `usePageTypography`, `postPageCustomization`, `applyPageCustomization`.
    - The string `PAGE_CUSTOMIZATION_BRIDGE`.
  - `src/lib/iframes/landing-pages/pageRecipes.ts`, with `KAGE_TYPOGRAPHY`, `SYLVA_TYPOGRAPHY`, `COMPLETE_SHELF_TYPOGRAPHY` and `BESTSELLERS_TYPOGRAPHY`.
  - `LandingPageProps` in `src/lib/iframes/landing-pages/props.ts`.
  - The internal `LandingPageFrame.svelte`, with props `LandingPageProps & { title: string; sourceUrl: string; customization?: LandingPageCustomization }`. Its root has the classes `threeui-background` and `landing-page-frame`.
  - The internal `TypographyPage.svelte`, with props `LandingPageProps & PageTypographyProps & { recipe: PageTypographyRecipe; title: string; sourceUrl: string }`.
  - Five public components, and the type export `PageTypographyProps` from the package root.

- [ ] **Step 1: Move the two modules and delete their React parts**

```bash
mkdir -p src/lib/iframes/landing-pages
git mv legacy/src/shaders/landing-pages/pageTypography.ts src/lib/iframes/landing-pages/pageTypography.ts
git mv legacy/src/shaders/landing-pages/pageRecipes.ts src/lib/iframes/landing-pages/pageRecipes.ts
```

Make only these three changes in `src/lib/iframes/landing-pages/pageTypography.ts`.

1. Delete line 1, the React import, and the empty line 2. Before:

```ts
import { useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════════════
```

After:

```ts
/* ═══════════════════════════════════════════════════════════════════════
```

2. Replace the `useMemo` call at React line 230 with a plain block. Before:

```ts
  const { headingFont, bodyFont, headingWeight, bodyWeight, primaryColor, headingSize, bodySize, headingLetterSpacing } = props;

  return useMemo(() => {
    const heading = selectFont(headingFont, recipe.headingFonts);
```

After:

```ts
  const { headingFont, bodyFont, headingWeight, bodyWeight, primaryColor, headingSize, bodySize, headingLetterSpacing } = props;

  {
    const heading = selectFont(headingFont, recipe.headingFonts);
```

3. Replace the end of the `useMemo` call at React line 285. Before:

```ts
    return { css: recipe.css(type), fontHref: fontHrefFor([heading, body]), inlineStyles: recipe.inlineStyles?.(type) };
  }, [recipe, headingFont, bodyFont, headingWeight, bodyWeight, primaryColor, headingSize, bodySize, headingLetterSpacing]);
}
```

After:

```ts
    return { css: recipe.css(type), fontHref: fontHrefFor([heading, body]), inlineStyles: recipe.inlineStyles?.(type) };
  }
}
```

The plain block keeps the 54 lines of document code byte for byte. Their `return` now returns from `usePageTypography`. The Svelte caller wraps the call in `$derived`, which does the work of `useMemo`. The name `usePageTypography` stays, so that a search finds the same name on both sides.

Make only this change in `src/lib/iframes/landing-pages/pageRecipes.ts`. Inside `src/lib`, a relative import needs the `.js` extension. Before (line 1):

```ts
import type { PageTypographyRecipe } from "./pageTypography";
```

After:

```ts
import type { PageTypographyRecipe } from "./pageTypography.js";
```

Run:

```bash
git add -A -- src/lib/iframes/landing-pages legacy/src/shaders/landing-pages
git diff --cached -M --stat
git diff --cached -M -- src/lib/iframes/landing-pages
```

Expected: git shows two renames from `legacy/src/shaders/landing-pages/` to `src/lib/iframes/landing-pages/`. The diff shows 4 removed lines and 2 added lines in `pageTypography.ts`, and 1 changed line in `pageRecipes.ts`. Every changed line belongs to the four changes above.

- [ ] **Step 2: Write the failing tests**

Create `src/lib/components/landing-pages.svelte.test.ts`:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	BESTSELLERS_TYPOGRAPHY,
	COMPLETE_SHELF_TYPOGRAPHY,
	KAGE_TYPOGRAPHY,
	SYLVA_TYPOGRAPHY
} from '../iframes/landing-pages/pageRecipes.js';
import {
	usePageTypography,
	type PageTypographyRecipe
} from '../iframes/landing-pages/pageTypography.js';
import { stubFrameWindow } from '../test-utils/frames.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import BestsellersBookShowcase from './BestsellersBookShowcase.svelte';
import CompleteShelfLandingPage from './CompleteShelfLandingPage.svelte';
import KageLandingPage from './KageLandingPage.svelte';
import MengToSketchbookLandingPage from './MengToSketchbookLandingPage.svelte';
import SylvaHero from './SylvaHero.svelte';

// LandingPages.tsx:7. The only sandbox in the package with allow-same-origin.
const SANDBOX =
	'allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts';
// pageTypography.ts:290-291.
const STYLE_ID = 'threeui-page-typography';
const FONT_LINK_ID = 'threeui-page-typography-fonts';
const GEIST_HREF = 'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap';
const INLINE_PAGE =
	'<!doctype html><html><head></head><body><h1 class="h-hero">Kage</h1></body></html>';

// Each page with typography controls: its page URL and the recipe that styles it.
const TYPOGRAPHY_PAGES: [string, Component<any>, string, PageTypographyRecipe][] = [
	[
		'BestsellersBookShowcase',
		BestsellersBookShowcase,
		'/landing-pages/bestsellers-book-showcase.html',
		BESTSELLERS_TYPOGRAPHY
	],
	[
		'CompleteShelfLandingPage',
		CompleteShelfLandingPage,
		'/landing-pages/complete-shelf-v2.html',
		COMPLETE_SHELF_TYPOGRAPHY
	],
	['KageLandingPage', KageLandingPage, '/landing-pages/kage.html', KAGE_TYPOGRAPHY],
	['SylvaHero', SylvaHero, '/landing-pages/inner-green-3d.html', SYLVA_TYPOGRAPHY]
];

function render(Page: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Page, { target: document.body, props });
	flushSync();
	return {
		component,
		root: document.body.querySelector('.landing-page-frame') as HTMLElement,
		frame: document.body.querySelector('iframe')!
	};
}

// jsdom does not fetch a src page, so the document of a src frame has no head. A same-origin
// page load gives the frame a new document with a head. This gives it one, then fires the load.
function loadPage(frame: HTMLIFrameElement) {
	// No title argument, so the head starts empty.
	const page = document.implementation.createHTMLDocument();
	Object.defineProperty(frame, 'contentDocument', { configurable: true, value: page });
	frame.dispatchEvent(new Event('load'));
	// The load handler sets the ready state. Svelte writes it to the DOM on the next flush.
	flushSync();
	return page;
}

describe('landing pages', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(TYPOGRAPHY_PAGES)(
		'%s loads its page by URL in the same-origin sandbox',
		(_name, Page, url) => {
			const { component, root, frame } = render(Page);

			expect(frame.getAttribute('src')).toBe(url);
			expect(frame.hasAttribute('srcdoc')).toBe(false);
			expect(frame.getAttribute('sandbox')).toBe(SANDBOX);
			expect(frame.getAttribute('loading')).toBe('eager');
			expect(frame.classList.contains('no-fade')).toBe(true);
			expect(root.classList.contains('threeui-background')).toBe(true);
			expect(root.style.getPropertyValue('--frame-background')).toBe('#080808');
			expect(root.style.pointerEvents).toBe('auto');
			expect(root.dataset.state).toBe('loading');
			unmount(component);
		}
	);

	test.each(TYPOGRAPHY_PAGES)(
		'%s writes its authored typography into the page on load',
		(_name, Page, _url, recipe) => {
			const { component, root, frame } = render(Page);
			const page = loadPage(frame);
			const style = page.getElementById(STYLE_ID)!;

			expect(root.dataset.state).toBe('ready');
			expect(style.tagName).toBe('STYLE');
			expect(style.textContent).toBe(usePageTypography(recipe, {}).css);
			expect(page.head.lastElementChild).toBe(style);
			// Each authored face is in the page, so the defaults fetch no font.
			expect(page.getElementById(FONT_LINK_ID)).toBeNull();
			unmount(component);
		}
	);

	test('KageLandingPage follows prop changes and fetches only a chosen face', () => {
		// Each key that the test changes exists from the start.
		const props = $state<Record<string, unknown>>({
			headingFont: 'onest',
			primaryColor: '#e0231c'
		});
		const { component, frame } = render(KageLandingPage, props);
		const page = loadPage(frame);
		const css = () => page.getElementById(STYLE_ID)!.textContent;

		expect(css()).toContain('--vermilion: #e0231c;');
		expect(css()).toContain(".h-hero { font-size: clamp(26px, 3.05vw, 46px); }");
		expect(page.getElementById(FONT_LINK_ID)).toBeNull();

		props.headingFont = 'geist';
		props.primaryColor = '#00ff00';
		flushSync();
		const link = page.getElementById(FONT_LINK_ID) as HTMLLinkElement;
		expect(link.rel).toBe('stylesheet');
		expect(link.getAttribute('href')).toBe(GEIST_HREF);
		expect(css()).toContain('--vermilion: #00ff00;');
		expect(css()).toContain('font-family: "Geist", system-ui');

		props.headingFont = 'onest';
		flushSync();
		expect(page.getElementById(FONT_LINK_ID)).toBeNull();
		unmount(component);
	});

	test('KageLandingPage styles each new page that the frame loads', () => {
		const { component, frame } = render(KageLandingPage, { headingFont: 'geist' });
		loadPage(frame);
		const next = loadPage(frame);

		expect(next.getElementById(STYLE_ID)!.textContent).toContain('"Geist"');
		expect(next.getElementById(FONT_LINK_ID)!.getAttribute('href')).toBe(GEIST_HREF);
		unmount(component);
	});

	test('puts class and style on the root, and a user style wins over pointer-events', () => {
		const { component, root } = render(KageLandingPage, {
			class: 'hero',
			style: 'height: 400px; pointer-events: none'
		});

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.classList.contains('landing-page-frame')).toBe(true);
		expect(root.style.height).toBe('400px');
		expect(root.style.pointerEvents).toBe('none');
		unmount(component);
	});

	test('loads a copy of the page from sourceUrl', () => {
		const { component, frame } = render(KageLandingPage, { sourceUrl: '/copies/kage.html' });

		expect(frame.getAttribute('src')).toBe('/copies/kage.html');
		unmount(component);
	});

	test('shows srcDoc in place of the URL and styles the same-origin document', () => {
		const { component, frame } = render(KageLandingPage, {
			srcDoc: INLINE_PAGE,
			sourceUrl: '/ignored.html'
		});
		const stub = stubFrameWindow(frame);

		expect(frame.getAttribute('srcdoc')).toBe(INLINE_PAGE);
		expect(frame.hasAttribute('src')).toBe(false);
		expect(frame.getAttribute('sandbox')).toBe(SANDBOX);

		// jsdom does not parse srcdoc. It gives the frame a same-origin about:blank document
		// with a head, as a browser gives a srcdoc frame with allow-same-origin. So this test
		// uses the real frame document. Remove the style, then prove that a load writes it again.
		const page = frame.contentDocument!;
		page.getElementById(STYLE_ID)?.remove();
		frame.dispatchEvent(new Event('load'));

		expect(page.getElementById(STYLE_ID)!.textContent).toContain('--vermilion: #e0231c;');
		// React never used the message bridge of pageTypography.ts, so the frame posts nothing.
		expect(stub.postMessage).not.toHaveBeenCalled();
		unmount(component);
	});

	test('treats an empty srcDoc as absent, as React did', () => {
		const { component, frame } = render(KageLandingPage, { srcDoc: '' });

		expect(frame.getAttribute('src')).toBe('/landing-pages/kage.html');
		expect(frame.hasAttribute('srcdoc')).toBe(false);
		unmount(component);
	});

	test('MengToSketchbookLandingPage loads its page and writes no typography', () => {
		const { component, frame } = render(MengToSketchbookLandingPage);

		expect(frame.getAttribute('src')).toBe('/landing-pages/meng-to-sketchbook.html');
		expect(frame.getAttribute('sandbox')).toBe(SANDBOX);
		const page = loadPage(frame);
		expect(page.head.children).toHaveLength(0);
		unmount(component);
	});

	test('MengToSketchbookLandingPage shows srcDoc in place of the URL', () => {
		const { component, frame } = render(MengToSketchbookLandingPage, { srcDoc: INLINE_PAGE });

		expect(frame.getAttribute('srcdoc')).toBe(INLINE_PAGE);
		expect(frame.hasAttribute('src')).toBe(false);
		unmount(component);
	});
});
```

In `src/lib/components/iframes.svelte.test.ts`, add these imports:

```ts
import BestsellersBookShowcase from './BestsellersBookShowcase.svelte';
import CompleteShelfLandingPage from './CompleteShelfLandingPage.svelte';
import KageLandingPage from './KageLandingPage.svelte';
import MengToSketchbookLandingPage from './MengToSketchbookLandingPage.svelte';
import SylvaHero from './SylvaHero.svelte';
```

Add these rows at the end of `PUBLIC_IFRAME_COMPONENTS`. The titles are copied from `LandingPages.tsx:24-28`:

```ts
	['BestsellersBookShowcase', BestsellersBookShowcase, 'Field Manuals — Tools for Thought'],
	['CompleteShelfLandingPage', CompleteShelfLandingPage, 'Working Volumes — Seven Tools for Making'],
	['KageLandingPage', KageLandingPage, 'Kage — Where stillness reveals the unseen'],
	['MengToSketchbookLandingPage', MengToSketchbookLandingPage, 'Meng To — Singapore Sketchbook'],
	['SylvaHero', SylvaHero, 'Sylva — Into the living world'],
```

- [ ] **Step 3: Run the tests and make sure that they fail**

Run:

```bash
npx vitest run --project jsdom src/lib/components/landing-pages.svelte.test.ts src/lib/components/iframes.svelte.test.ts
```

Expected: both files fail, because `BestsellersBookShowcase.svelte` and the other four components do not exist.

- [ ] **Step 4: Write the props type and the frame**

Create `src/lib/iframes/landing-pages/props.ts`:

```ts
import type { HTMLAttributes } from 'svelte/elements';

/**
 * Props that every landing page takes. From `LandingPageProps` in LandingPages.tsx:6.
 * `className` and `style` become attributes of the root `<div>`.
 */
export type LandingPageProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
	/**
	 * Inline HTML of the page. If it is not empty, the frame shows it in place of `sourceUrl`.
	 * The frame allows scripts and the same origin, so this HTML runs with all the rights of
	 * your page. Pass only HTML that you trust.
	 */
	srcDoc?: string;
};
```

Create `src/lib/iframes/landing-pages/LandingPageFrame.svelte`. It replaces `LandingPageFrame` in `LandingPages.tsx:9-16`:

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import { applyPageCustomization, type LandingPageCustomization } from './pageTypography.js';
	import type { LandingPageProps } from './props.js';

	// LandingPages.tsx:7, unchanged. The only sandbox in the package with allow-same-origin.
	// With allow-scripts as well, a page from this origin runs with the rights of the host page,
	// so the sandbox is not a security boundary for it. The typography needs allow-same-origin,
	// because it writes into contentDocument. Do not widen or narrow this string.
	const FRAME_SANDBOX =
		'allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts';

	type Props = LandingPageProps & {
		title: string;
		sourceUrl: string;
		customization?: LandingPageCustomization;
	};

	let {
		title,
		sourceUrl,
		srcDoc,
		customization,
		class: className,
		style,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	// React passed srcDoc if it was not empty, and src otherwise (LandingPages.tsx:14).
	const src = $derived(srcDoc ? undefined : sourceUrl);
	const srcdoc = $derived(srcDoc ? srcDoc : undefined);
	// React put pointer-events: auto before the user style (LandingPages.tsx:13), so a user
	// style wins. The frame root already sets the position, the size and the overflow.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto;');

	// React applied the customization after each change (LandingPages.tsx:12). A change of
	// frame or customization runs this again. A new page load does not, so onframeload covers it.
	$effect(() => {
		applyPageCustomization(frame, customization);
	});
</script>

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['threeui-background', 'landing-page-frame', className]}
	style={rootStyle}
	{title}
	{src}
	{srcdoc}
	sandbox={FRAME_SANDBOX}
	background="#080808"
	pauseOffscreen={false}
	fadeIn={false}
	onframeload={(loaded) => applyPageCustomization(loaded, customization)}
/>
```

React had no `IntersectionObserver` and no opacity on this iframe, so `pauseOffscreen` and `fadeIn` are `false` (D4). Both iframes use `loading="eager"`, which is the frame default. The port does not import `background.css`, because the frame root already sets the rules of `.threeui-background`. The class stays, so a user selector still matches.

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/iframes/landing-pages/LandingPageFrame.svelte --svelte-version 5.61.1
```

Expected: no issues, and one suggestion about the call to `applyPageCustomization` inside `$effect`. Keep the `$effect`. The function assigns no state. It syncs the frame document, which is an external system (D9).

- [ ] **Step 5: Write the typography page**

Create `src/lib/iframes/landing-pages/TypographyPage.svelte`. It replaces `TypographyPage` in `LandingPages.tsx:18-22`:

```svelte
<script lang="ts">
	import LandingPageFrame from './LandingPageFrame.svelte';
	import {
		usePageTypography,
		type PageTypographyProps,
		type PageTypographyRecipe
	} from './pageTypography.js';
	import type { LandingPageProps } from './props.js';

	type Props = LandingPageProps &
		PageTypographyProps & {
			recipe: PageTypographyRecipe;
			title: string;
			sourceUrl: string;
		};

	// The eight control props build the customization. The rest go to the frame,
	// as splitTypographyProps did in LandingPages.tsx:19.
	let {
		recipe,
		headingFont,
		bodyFont,
		headingWeight,
		bodyWeight,
		primaryColor,
		headingSize,
		bodySize,
		headingLetterSpacing,
		...frame
	}: Props = $props();

	const customization = $derived(
		usePageTypography(recipe, {
			headingFont,
			bodyFont,
			headingWeight,
			bodyWeight,
			primaryColor,
			headingSize,
			bodySize,
			headingLetterSpacing
		})
	);
</script>

<LandingPageFrame {...frame} {customization} />
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/iframes/landing-pages/TypographyPage.svelte --svelte-version 5.61.1
```

Expected: no issues.

- [ ] **Step 6: Write the five public components**

Create `src/lib/components/KageLandingPage.svelte` (`LandingPages.tsx:24`):

```svelte
<script lang="ts">
	import { KAGE_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of kage.html. Copy `landing-pages/kage.html` and the folder
			 * `landing-pages/secret-pathways-assets/` from `@voiji/threeui-svelte/assets/`
			 * into your public folder, or set this prop to the URL of your copy.
			 * The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/kage.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={KAGE_TYPOGRAPHY}
	title="Kage — Where stillness reveals the unseen"
	{sourceUrl}
/>
```

Create `src/lib/components/CompleteShelfLandingPage.svelte` (`LandingPages.tsx:25`):

```svelte
<script lang="ts">
	import { COMPLETE_SHELF_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of complete-shelf-v2.html. Copy `landing-pages/complete-shelf-v2.html` from
			 * `@voiji/threeui-svelte/assets/` into your public folder, or set this prop to the
			 * URL of your copy. The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/complete-shelf-v2.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={COMPLETE_SHELF_TYPOGRAPHY}
	title="Working Volumes — Seven Tools for Making"
	{sourceUrl}
/>
```

Create `src/lib/components/BestsellersBookShowcase.svelte` (`LandingPages.tsx:26`):

```svelte
<script lang="ts">
	import { BESTSELLERS_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of bestsellers-book-showcase.html. Copy
			 * `landing-pages/bestsellers-book-showcase.html` from `@voiji/threeui-svelte/assets/`
			 * into your public folder, or set this prop to the URL of your copy.
			 * The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/bestsellers-book-showcase.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={BESTSELLERS_TYPOGRAPHY}
	title="Field Manuals — Tools for Thought"
	{sourceUrl}
/>
```

Create `src/lib/components/MengToSketchbookLandingPage.svelte` (`LandingPages.tsx:27`). This page has no typography recipe, so it uses the frame directly, as React did:

```svelte
<script lang="ts">
	import LandingPageFrame from '../iframes/landing-pages/LandingPageFrame.svelte';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';

	type Props = LandingPageProps & {
		/**
		 * URL of meng-to-sketchbook.html. Copy `landing-pages/meng-to-sketchbook.html` and the
		 * folder `landing-pages/meng-to-sketchbook/` from `@voiji/threeui-svelte/assets/` into
		 * your public folder, or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
	};

	let { sourceUrl = '/landing-pages/meng-to-sketchbook.html', ...props }: Props = $props();
</script>

<LandingPageFrame {...props} title="Meng To — Singapore Sketchbook" {sourceUrl} />
```

Create `src/lib/components/SylvaHero.svelte` (`LandingPages.tsx:28`):

```svelte
<script lang="ts">
	import { SYLVA_TYPOGRAPHY } from '../iframes/landing-pages/pageRecipes.js';
	import type { PageTypographyProps } from '../iframes/landing-pages/pageTypography.js';
	import type { LandingPageProps } from '../iframes/landing-pages/props.js';
	import TypographyPage from '../iframes/landing-pages/TypographyPage.svelte';

	type Props = LandingPageProps &
		PageTypographyProps & {
			/**
			 * URL of inner-green-3d.html. Copy `landing-pages/inner-green-3d.html` and the folder
			 * `landing-pages/inner-green-assets/` from `@voiji/threeui-svelte/assets/` into your
			 * public folder, or set this prop to the URL of your copy.
			 * The typography props work only for a page on the origin of your app.
			 */
			sourceUrl?: string;
		};

	let { sourceUrl = '/landing-pages/inner-green-3d.html', ...props }: Props = $props();
</script>

<TypographyPage
	{...props}
	recipe={SYLVA_TYPOGRAPHY}
	title="Sylva — Into the living world"
	{sourceUrl}
/>
```

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/BestsellersBookShowcase.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/CompleteShelfLandingPage.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/KageLandingPage.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/MengToSketchbookLandingPage.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/SylvaHero.svelte --svelte-version 5.61.1
```

Expected: no issues.

- [ ] **Step 7: Export the components and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as BestsellersBookShowcase } from './components/BestsellersBookShowcase.svelte';
export { default as CompleteShelfLandingPage } from './components/CompleteShelfLandingPage.svelte';
export { default as KageLandingPage } from './components/KageLandingPage.svelte';
export { default as MengToSketchbookLandingPage } from './components/MengToSketchbookLandingPage.svelte';
export { default as SylvaHero } from './components/SylvaHero.svelte';
export type { PageTypographyProps } from './iframes/landing-pages/pageTypography.js';
```

None of these files imports `three`. Sylva runs Three.js inside its page, so `SylvaHero` goes in the root entry (D13).

Run:

```bash
npx vitest run --project jsdom src/lib/components/landing-pages.svelte.test.ts src/lib/components/iframes.svelte.test.ts
npx vitest run --project jsdom src/lib
npm run check
```

Expected: the landing page file passes 16 tests, and the shared file passes its 5 new rows. All `src/lib` tests pass. `npm run check` reports 0 errors.

If the `srcDoc` test fails because `frame.contentDocument.head` is `null`, the jsdom in Vitest differs from the probe in the notes. In that case, use `loadPage(frame)` in that test in place of the real document. Keep the `srcdoc` and `src` assertions.

- [ ] **Step 8: Register the test route entries**

In `src/routes/dev/iframe/effects.ts`, add these names to the import from `'#lib'`:

```ts
	BestsellersBookShowcase,
	CompleteShelfLandingPage,
	KageLandingPage,
	MengToSketchbookLandingPage,
	SylvaHero,
```

Add these entries to `IFRAME_DEV_EFFECTS`. Each key is the catalog id:

```ts
	'bestsellers-book-showcase': BestsellersBookShowcase,
	'complete-shelf-landing-page': CompleteShelfLandingPage,
	'kage-landing-page': KageLandingPage,
	'meng-to-sketchbook-landing-page': MengToSketchbookLandingPage,
	'sylva-hero': SylvaHero,
```

This task adds no entry for `LandingPageFrame` or `TypographyPage`. No collection uses them. They also need a title, a URL and a recipe with CSS functions, and JSON in `?props=` cannot carry a function.

Run `npm run check`. Expected: 0 errors. Then run `npm run dev` and open `/dev/iframe/kage-landing-page`. Expected: the Kage page shows. In the browser console, `document.querySelector('iframe').contentDocument.getElementById('threeui-page-typography')` returns a `<style>` element. Stop the dev server.

- [ ] **Step 9: Add the parity pairs and run them**

The reference routes come from `shaderRoutePath` in `legacy/src/routes.js:46-52`: the category segment, then `catalogSlug`, which removes a trailing `-hero`. Kage and Meng To are in the category "Landing Pages". The other three are in "Hero". So the Sylva route is `/hero/sylva`.

The `props` are the catalog control defaults from `legacy/src/data/shaders.tsx`. They are the same as the recipe defaults. For Sylva, the React detail page also passes `variant: "living-green"`, from its first catalog variant. `SylvaHero` ignores that prop, so the pair leaves it out. For Meng To, the catalog lists eight typography controls, but React drops them. The port passes them through `...attrs`, so they become unused attributes on the root `<div>`. They do not change a pixel.

The pairs use `"selector": "iframe"` with a `portSelector`, as the Neuform pairs do. The tool loads the port iframe twice only for the selector `iframe`. The reference iframe loads twice too, once at page load and once after the Restart click. Then the cache is warm on both sides. This matters for `complete-shelf-landing-page`, which loads files from cdn.jsdelivr.net and fonts.googleapis.com. So that pair settles for 5,000 ms. A parity run needs network access.

Add these pairs at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "bestsellers-book-showcase",
		"reference": "/hero/bestsellers-book-showcase",
		"port": "/dev/iframe/bestsellers-book-showcase",
		"selector": "iframe",
		"portSelector": ".landing-page-frame",
		"props": { "headingFont": "iowan-old-style", "bodyFont": "iowan-old-style", "headingWeight": "500", "bodyWeight": "400", "primaryColor": "#c3a47b", "headingSize": 325, "bodySize": 17, "headingLetterSpacing": -0.085 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "complete-shelf-landing-page",
		"reference": "/hero/complete-shelf-landing-page",
		"port": "/dev/iframe/complete-shelf-landing-page",
		"selector": "iframe",
		"portSelector": ".landing-page-frame",
		"props": { "headingFont": "iowan-old-style", "bodyFont": "inter", "headingWeight": "400", "bodyWeight": "400", "primaryColor": "#c87046", "headingSize": 60, "bodySize": 12, "headingLetterSpacing": -0.055 },
		"settle": 5000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "kage-landing-page",
		"reference": "/landing-pages/kage-landing-page",
		"port": "/dev/iframe/kage-landing-page",
		"selector": "iframe",
		"portSelector": ".landing-page-frame",
		"props": { "headingFont": "onest", "bodyFont": "onest", "headingWeight": "400", "bodyWeight": "300", "primaryColor": "#e0231c", "headingSize": 46, "bodySize": 17, "headingLetterSpacing": -0.012 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "meng-to-sketchbook-landing-page",
		"reference": "/landing-pages/meng-to-sketchbook-landing-page",
		"port": "/dev/iframe/meng-to-sketchbook-landing-page",
		"selector": "iframe",
		"portSelector": ".landing-page-frame",
		"props": { "headingFont": "instrument-serif", "bodyFont": "newsreader", "headingWeight": "400", "bodyWeight": "400", "primaryColor": "#2b2721", "headingSize": 30, "bodySize": 20, "headingLetterSpacing": 0.01 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "sylva-hero",
		"reference": "/hero/sylva",
		"port": "/dev/iframe/sylva-hero",
		"selector": "iframe",
		"portSelector": ".landing-page-frame",
		"props": { "headingFont": "lexend", "bodyFont": "lexend", "headingWeight": "300", "bodyWeight": "300", "primaryColor": "#ffffff", "headingSize": 63, "bodySize": 16.5, "headingLetterSpacing": -0.006 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Stop any server on ports 5173 and 5174 first. Then run:

```bash
npm run parity -- bestsellers-book-showcase complete-shelf-landing-page kage-landing-page meng-to-sketchbook-landing-page sylva-hero
```

Expected: each pair prints `match`. These pairs are not measured yet, so each expected verdict is an assumption. Open `tests/parity/report/index.html` and look at the images. Each pair must show the top of the same page on both sides.

If a pair does not print `match`, use superpowers:systematic-debugging. Report the verdict, the foreground ratio, the random calls and the note from `tests/parity/report/results.json`. Check these causes in this order:

1. The note says `random calls differ`. Compare `window.__parity.randomCalls` in the iframe of each page. The pages are same-origin, so the parity clock runs inside both iframes.
2. The note names a page error from a CDN. Report it. Do not hide it.
3. The images differ in typography. In each page, run `document.querySelector('iframe').contentDocument.getElementById('threeui-page-typography').textContent`. The two strings must be equal. If they differ, Step 1 changed the document code, or the props did not reach the port.
4. The images differ in layout. Compare the box sizes in the report. React set the iframe to `position: absolute; inset: 0`, and the frame does the same.

- [ ] **Step 10: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the landing pages and their same-origin frame

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

---

### Task 9: Server render, exports, package, and results

**Files:**
- Create: `src/lib/test-utils/iframeExports.ts`, `src/lib/components/iframes.ssr.test.ts`, `docs/superpowers/specs/2026-12-17-stage-3b-results.md`
- Modify: `src/lib/index.test.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: every public component of Tasks 2 to 8, exported from `src/lib/index.ts`. `IFRAME_DEV_EFFECTS` from `src/routes/dev/iframe/effects.ts`.
- Produces: `IFRAME_EXPORTS`, the one list of the 29 public names of this plan. The server test and the export test both read it.

- [ ] **Step 1: Write the export list**

Create `src/lib/test-utils/iframeExports.ts`:

```ts
/** The 29 public iframe components of plan 3b, in task order. */
export const IFRAME_EXPORTS = [
	// Task 2
	'ConstellationField',
	'ShaderButtons',
	'WovenCloth',
	// Task 3
	'BrandOrbs',
	'CharacterCarousel',
	'CharacterFilmstrip',
	'CharacterWave',
	// Task 4
	'ElementsBackground',
	'GenerativeTree',
	'ElementsCollection',
	'SemanticBloom',
	// Task 5
	'LiquidMetalButton',
	'UplinkLoader',
	'TextPathStudies',
	'BallStudy',
	'ClothStudy',
	'MorphingGlyphCloud',
	'OutlineTypeflow',
	'RippleStudy',
	// Task 6
	'Sketchbook',
	'SylvaLivingWorldScene',
	// Task 7
	'JapaneseTowerLandscape',
	'LandscapeScene',
	'KoiStudies',
	// Task 8
	'BestsellersBookShowcase',
	'CompleteShelfLandingPage',
	'KageLandingPage',
	'MengToSketchbookLandingPage',
	'SylvaHero'
] as const;
```

- [ ] **Step 2: Write the server render test**

Create `src/lib/components/iframes.ssr.test.ts`. The SSR project runs it in Node, without a window.

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { IFRAME_EXPORTS } from '../test-utils/iframeExports.js';

describe('iframe components on the server', () => {
	test('lists 29 names', () => {
		expect(new Set(IFRAME_EXPORTS).size).toBe(29);
	});

	test.each(IFRAME_EXPORTS)('%s renders its frame root without an iframe', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(/<div[^>]*class="[^"]*frame-root/);
		expect(body).not.toContain('<iframe');
	});
});
```

- [ ] **Step 3: Extend the export test**

In `src/lib/index.test.ts`, add the import after the `neuformExports.js` import:

```ts
import { IFRAME_EXPORTS } from './test-utils/iframeExports.js';
```

Add this test after the test "exports every Neuform effect":

```ts
	test('exports every iframe component of plan 3b', () => {
		const missing = IFRAME_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});
```

- [ ] **Step 4: Run the tests**

Run: `npm test`

Expected: all tests pass in both projects. If a server render test fails, the named component reads `window` or `document` during render. Move that read into an attachment or an effect.

- [ ] **Step 5: Build the package and the site**

Run: `npm run check && npm run build`

Expected: 0 errors. `publint` reports no errors. Then run:

```bash
find src/lib/iframes -name '*.html' | wc -l
find dist/iframes -name '*.html' | wc -l
ls build/dev/iframe | wc -l
grep -c -E "^\s+'?[a-z0-9-]+'?: [A-Z]" src/routes/dev/iframe/effects.ts
du -sh dist/iframes
```

Expected:
- The first two numbers are equal. This proves that `svelte-package` copied every moved HTML source.
- The last two counts are equal. This proves that prerender built a page for every key of `IFRAME_DEV_EFFECTS`.
- Write the size of `dist/iframes` into the results in Step 7.

- [ ] **Step 6: Run the full parity set**

Run: `npm run parity`

Expected:
- Every pair of this plan prints `match`, or `known` for a difference that a task recorded.
- The pairs of stages 2 and 3a print what the stage 3a results file recorded. These are `match` for most pairs, `known` for wireframe forms, and `fail` for orbital sphere.

Some pairs are flaky, because the Tailwind CDN inside the iframe rebuilds a different number of times on each run. If a pair fails or prints `review`, run it 2 more times with `npm run parity -- <name>`. Record every run. Do not change the tool, a tolerance, a guard or a pair.

- [ ] **Step 7: Write the results**

Create `docs/superpowers/specs/2026-12-17-stage-3b-results.md` with these sections, filled with the measured values. Do not write a claim without a number or a file that shows it.

- Summary: how many pairs match, how many are `known`, how many fail.
- A table with one row per pair of this plan: name, verdict, foreground ratio, random calls on each side, note.
- Regressions: each stage 2 or stage 3a pair whose verdict changed since the stage 3a results.
- Decisions: the measured effect of each plan decision that a task checked.
- Bundle: the size of `dist/iframes`, and the largest moved source.
- Open items, each with the condition that brings it back.

Write in plain English, with short sentences and no semicolons.

- [ ] **Step 8: Update the test index**

In `src/routes/+page.svelte`, add the import:

```svelte
	import { IFRAME_DEV_EFFECTS } from './dev/iframe/effects.js';
```

Add this list item after the Neuform list item:

```svelte
	<li>
		Other iframe components
		<ul>
			{#each Object.keys(IFRAME_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/iframe/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
```

Run: `npx @sveltejs/mcp svelte-autofixer src/routes/+page.svelte --svelte-version 5.61.1`, then `npm run check`.

Expected: no issues, and 0 errors.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add server render and export tests for the iframe components, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Stop here. Report the results file to the owner. Plan 3c starts after the owner reads it.
