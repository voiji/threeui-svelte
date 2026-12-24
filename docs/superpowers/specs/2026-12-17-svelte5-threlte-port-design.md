# Svelte 5 and Threlte port of ThreeUI Community

Date: 2026-12-17. Status: the owner approved revision 1 and revision 2. Revision 2 corrects the package layout, the SvelteKit 3 setup, the Threlte color handling, and the parity check, after research for the implementation plan. Revision 3 records the owner's grey decision for r128 scenes, corrects the component inventory after a full count, and splits stage 3 into six plans. The owner approved revision 3 on 2026-12-17. Revision 4 corrects the route count after a full measurement of the React shell. It also records the owner's stage 4 decisions of 2026-12-21 and splits stage 4 into three plans. The measurement is in `docs/superpowers/specs/2026-12-21-stage-4-inventory.md`. The owner approved revision 4 on 2026-12-21. Revision 5 records what stage 5 changed: parity runs on the site pages and on the graphics chip, five pairs test an interaction, `legacy/` and the `/dev/` pages are deleted, and the owner publishes the first version by hand. The owner approved these decisions with the stage 5 plan on 2026-12-24.

## Goal

Port this fork of ThreeUI Community from React to Svelte 5. The port delivers two things:

1. The npm package `@voiji/threeui-svelte`, with the 103 exported Community components as Svelte 5 components. The React package exported 103 names from `src/index.ts`. Its generator script took them from the catalog.
2. The browsing site, rebuilt in SvelteKit, with the same routes, browse grid, search, themes, component pages, controls, variant picker, and Code tab.

The fork is independent. It does not sync with the upstream ThreeUI project. If a new upstream component is wanted, someone ports it by hand.

Success means three things. Each prerendered route looks and behaves the same as the React version, inside the tolerances in "Testing". The package installs and works in a new SvelteKit app. The build prerenders every route.

## Starting point

The measurements below come from the repository at commit `68802d5`.

| Layer | Size | Port effort |
| --- | --- | --- |
| Renderers in `src/shaders/**/*.ts` and `*.js` (WebGL, Three.js, canvas 2D) | About 14,000 lines | Move without changes, except the Three.js scenes. |
| Shader wrapper components in `src/shaders/**/*.tsx` | About 8,600 lines, 57 files | Rewrite. Most follow one pattern. |
| Site shell: `src/App.tsx` and `src/components/*` | About 3,000 lines | Rewrite. |
| Full HTML pages in `public/` and `src/shaders/**/sources/*.html` | About 30 pages | No change. |
| Catalog `src/data/shaders.tsx` | About 17,000 lines, mostly data | Split into data and loaders. |

The 103 exports use four rendering techniques. A full count in stage 3 replaced the estimates of revision 2:

| Technique | Exports | Examples |
| --- | --- | --- |
| Full HTML page in an iframe | 76 | 46 Neuform effects from three shared host modules, landing pages, liquid metal button, spark badge |
| Raw WebGL or canvas 2D in the wrapper | 11 | condensation, bell field, CRT, liquid form, ribbon field, typography vortex, predictive arc |
| DOM and CSS | 6 | circle buttons, rectangle buttons, section elements, text animations |
| Three.js scene | 10 | bookshelf, temple night, warp field, gallery, orbital sphere, dot matrix, emerald horizon, structure flow, skeuomorphic toggle, animated top dock |

Collections mix techniques. For example, the skeuomorphic toggle collection has an iframe variant, a DOM variant, a Three.js variant, and a raw WebGL variant. The "glass particle field" is a variant of the animated top dock, not a separate component. Most of the canvas 2D code runs inside the Neuform HTML pages, in the iframe.

The Three.js scenes use three different versions today: `three128` (Three.js r128), `three165` (r165), and `three` (r149).

## Decisions

| Decision | Choice |
| --- | --- |
| Scope | The package and the full site. |
| Threlte | Use Threlte only for the Three.js scenes. Raw WebGL, canvas 2D, and iframe components do not use Three.js. |
| Large Three.js scenes | Bookshelf and temple night first run as imperative code inside the Threlte `<Canvas>`. They become declarative in later steps. |
| Three.js version | One current version for all scenes. The `three128` and `three165` aliases stay as development dependencies until the last scene that uses them is ported. |
| Upstream sync | Removed. The fork is independent. |
| Package name | `@voiji/threeui-svelte`, published to npm with provenance by a release workflow. The owner publishes the first version, `0.1.0-beta.0`, by hand and without provenance. |
| Repository | `github.com/voiji/threeui-svelte`. |
| Site framework | SvelteKit 3 with `adapter-static`. Every route is prerendered. |
| TypeScript | `^6.0.3`. SvelteKit 3 accepts `^6.0.0 \|\| ^7.1.0`, and the newest 7.x release is 7.0.2, which is outside that range. |
| Implementation plans | One plan for each stage. Each plan starts after the previous stage passes, because later stages depend on the stage 2 spike results. |

## Section 1: Architecture and repository layout

One SvelteKit project holds the package and the site.

```
src/
  lib/                    the npm package, built with svelte-package
    components/           one .svelte file per public component
    scenes/               Threlte scenes for the Three.js components
    renderers/            the framework-free renderers, moved one at a time
    attachments/          shared lifecycle code (Section 2)
    styles/               shared CSS that components import
    frames/               the shared iframe component (Section 2)
    test-utils/           fake observers for unit tests, left out of the package
    index.ts              public exports
  routes/                 the site pages
  site/                   code that only the site uses: catalog, search, theme, SEO
static/                   the current public/ folder: iframe pages, fonts, assets
tests/parity/             the parity tool (Section 4)
```

SvelteKit 3 has these setup rules, taken from the `sv create --template library` output:

- The SvelteKit configuration lives in `vite.config.ts`, in the `sveltekit({ ... })` plugin call. There is no `svelte.config.js`.
- `tsconfig.json` extends `$app/tsconfig`.
- The library alias is `#lib`, declared in the `imports` field of `package.json`. The old `$lib` alias does not exist.
- Relative imports inside `src/lib` use full file names with the `.js` extension, because `svelte-package` output follows Node ESM rules.

`svelte-package` builds only `src/lib`. The site imports the package code through `#lib`, so the site tests the same code that npm users get. This replaces `vite.lib.config.js`, `tsconfig.lib.json`, `scripts/generate-library-entry.mjs`, and the generated files in `src/package-components/`.

The package ships `.svelte` source files. The consuming app compiles them, so `svelte` is a peer dependency.

### Package entry points

| Export | Target | Use |
| --- | --- | --- |
| `.` | `dist/index.js` | All components that do not need Three.js, from one import. |
| `./three` | `dist/three.js` | All Three.js components, from one import. These need `three` and `@threlte/core`. |
| `./components/*` | `dist/components/*.svelte` | One component, with the smallest import graph. |
| `./assets/*` | `static/*` | The HTML pages and their files that URL-loaded components need. |

- `three` and `@threlte/core` are optional peer dependencies, marked in `peerDependenciesMeta`. Only the Three.js components import them.
- The root entry `.` does not import `three`. A bundler reads every import of an entry before it removes unused code. So a Three.js component in `.` breaks the build of an app without `three`.
- An app that imports from `.`, or imports canvas or WebGL components through `./components/*`, does not download Three.js.
- `sideEffects` is `["**/*.css"]`, so bundlers can remove unused components from the root import.

### Styles

The React package shipped one global `style.css`. The Svelte package ships no global stylesheet. Each component keeps its own rules in a scoped `<style>` block. Rules that many components share, such as the `.threeui-background` size and position rules from `community.css`, move to files in `#lib/styles/`. Each component imports the shared files that it needs.

### HTML pages in iframes

The iframe components load their HTML in one of two ways. Both stay as they are.

- About 20 components import the HTML with `?raw` and pass it to the iframe as `srcdoc`. These files move into `src/lib`, so they ship inside the package. This works in apps built with Vite, which handles `?raw` imports.
- Five components load a page by URL: spark badge, `landscape`, Japanese tower, the landing pages, and koi studies. These pages and their files stay in `static/`. Koi studies has its URL hard-coded in the React version, with no `sourceUrl` prop. The sketchbook builds its page from a JavaScript string as `srcdoc`, and loads only its images and fonts from `static/sketchbook/` through `assetBaseUrl`. The package `files` field includes those folders, and the `./assets/*` export points to them. As in the React package, each component takes a `sourceUrl` or `assetBaseUrl` prop. In stage 5, the README tells users to copy the files into their public folder or to set that prop.

### Routes

The routes are file-based. All current URLs stay the same.

| Route | Page |
| --- | --- |
| `/` and `/browse` | Browse grid |
| `/browse/tag/[tag]` | Browse filtered by tag |
| `/[category]` | Browse filtered by category |
| `/[category]/[slug]/[[variant]]` | Component detail page |
| `/installation` | Installation documentation |

The prerender crawler finds pages only through links. Each dynamic route therefore exports an `entries` function that lists every category, slug, variant, tag, and legacy path from the catalog.

The React site serves these URLs. The counts come from the stage 4 inventory, and they replace the 111 of revision 3:

| Kind | Pages | Svelte site |
| --- | --- | --- |
| Browse, `/` and `/browse` | 2 | Prerendered. |
| Installation | 1 | Prerendered. |
| Category | 9 | Prerendered. |
| Detail | 43 | Prerendered, one for each visible catalog entry. |
| Variant | 163 | Prerendered. |
| Tag | 583 in React | Prerendered only for a tag that lists at least one visible component: 475 pages. 20 of these tags are in `INDEXABLE_BROWSE_TAGS`, and only those 20 pages get `index` in robots, as in React. The other 7 tags of that list are on no visible entry, so they get no page. Any other tag URL gives 404. The owner chose this on 2026-12-21. Plan 4a measured the 475 and the 20. |
| Legacy path | 119 | A prerendered page that redirects in the browser. |
| Removed | 9 | 404. In React, 6 of them showed the first detail page. |

Reading `url.searchParams` during prerender is forbidden. The browse filters and sort read the search parameters only in the browser.

The legacy redirects in `RENAMED_SHADER_IDS`, `RENAMED_SHADER_VARIANTS`, and `LEGACY_SHADER_CATEGORY_SEGMENTS` stay, so old links still work. A prerendered site cannot send HTTP redirects. Each legacy path becomes a prerendered page that redirects in the browser. That page has a canonical link to the new URL. The legacy query URLs `?page=`, `?shader=` and `?variant=` on `/` and `/browse` redirect in the browser, from those two pages.

The site address comes from the environment variables `SITE_ORIGIN` and `BASE_PATH`. The build writes `/sitemap.xml` with the indexable pages, and `robots.txt` points at it. An unknown path gets the adapter file `404.html`. The owner chose these on 2026-12-22.

### Removed

- `scripts/sync-community-from-main.mjs`, `scripts/community-sanitizers.mjs`, and the other sync and audit scripts with their tests.
- `.github/workflows/community-sync-pr.yml` and the upstream release workflow.
- `packages/cli`, the Pro download tool.
- The pricing, purchase, sponsorship, claim, OAuth consent, affiliates, privacy, and terms routes.
- The `/mcp` page. It documents `https://threeui.com/api/mcp`, which needs a Pro login. Condition to bring it back: this project runs its own MCP server for the catalog.
- `RightRailPromos`, `UpgradeLink`, the Pro and Beta lock icons, "Get Pro" links, and the sponsorship text in the README.
- `public/source-code.json` and `public/community-sync-report.json`.
- The Skill.md tab and the Copy SKILL.md action, with the 43 texts in `buildSkillMarkdown.js`. The texts describe the React source. The owner chose this on 2026-12-21. Condition to bring them back: someone writes texts for the Svelte package.
- The Google Analytics tag in `index.html`. It sends visits to the upstream ThreeUI account. The owner chose this on 2026-12-21.
- The capture mode `?capture=preview`. Upstream used it to make thumbnails, and the port keeps the upstream thumbnails.

### Kept

- `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md`, and `THIRD_PARTY_NOTICES.md`.
- A README line that credits the original ThreeUI project and links to it.

### Open item: remote thumbnails

Catalog thumbnails and preview videos load from `https://threeui.com/thumbnails/...`. The port keeps these URLs and puts the base URL in one setting. Condition to replace them: threeui.com changes or removes a file, or this project wants its own thumbnails.

## Section 2: Component model

Each component type uses one shared building block.

### Canvas and raw WebGL components

The attachment factory `renderLoop(createRenderer, getOptions)` in `#lib/attachments/renderLoop.ts` replaces the `useEffect` block that every React wrapper repeats. It does these steps:

1. When the element mounts, calls `createRenderer(canvas, getOptions)`.
2. Resizes the renderer with a `ResizeObserver`.
3. If the element is off screen or `document.hidden` is true, pauses the frame loop. An `IntersectionObserver` detects the off-screen state.
4. When the element unmounts, disposes the renderer and both observers.

The renderer calls `getOptions()` once per frame. This replaces the React pattern `optionsRef.current = { ...DEFAULTS, ...props }`.

The helper `splitProps(rest, DEFAULTS)` separates renderer options from HTML attributes. A key that is in the defaults object is a renderer option. Every other key is an HTML attribute. The defaults object is the one list of option keys, so a new renderer option does not go to the DOM by mistake.

A typical component, in `src/lib/components/`. Inside `src/lib`, imports are relative, with the `.js` extension:

```svelte
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import { renderLoop } from '../attachments/renderLoop.js';
  import { splitProps } from '../attachments/splitProps.js';
  import {
    createCondensationRenderer,
    CONDENSATION_DEFAULTS,
    type CondensationOptions,
  } from '../renderers/condensation/condensationRenderer.js';

  type Props = Partial<CondensationOptions> & HTMLAttributes<HTMLDivElement>;
  let { class: className, ...rest }: Props = $props();

  const split = $derived(splitProps(rest, CONDENSATION_DEFAULTS));
  const options = $derived({ ...CONDENSATION_DEFAULTS, ...split.options });
</script>

<div
  {...split.attrs}
  class={['threeui-background', 'condensation', className]}
  style:opacity={options.opacity}
  {@attach renderLoop(createCondensationRenderer, () => options)}
>
  <canvas></canvas>
</div>
```

Two rules apply to this pattern:

- `options` is a `$derived` value. Svelte computes it again only after a prop change. Each frame reads the cached object.
- The attachment gets the getter `() => options`, never `options` itself. If an attachment reads state, a change to that state makes the attachment run again. If the attachment read `options`, every prop change destroys and rebuilds the WebGL context.

### Iframe components

The shared component `HtmlDocumentFrame.svelte` loads a page from `static/` or from inline HTML. It sends control values to the page in the same way that each React component does today, by URL parameters or by `postMessage`. Components keep their `sourceUrl` and `assetBaseUrl` props.

The iframe mounts only in the browser. If the React version of a component paused off screen, the port unmounts its iframe off screen. Otherwise the iframe stays mounted. The Neuform effects did not pause, so their iframes stay mounted.

The 46 Neuform effects share three host modules. Each module holds the effect definitions and a function that builds the focused HTML document. These modules move into `src/lib/neuform/` without changes to the document code. Only the React host component is rewritten, once per module. Each public effect is a small `.svelte` file in `src/lib/components/` that passes its definition to the host.

Components that no export names, but that a collection needs, live outside `src/lib/components/`. The `./components/*` export is a public wildcard, so every file in that folder becomes public API. A collection with a Three.js variant goes in the `./three` entry. A dynamic `import()` of Three.js code in the root entry still breaks the build of an app without `three`.

### Threlte scenes

Each Three.js component renders a Threlte `<Canvas>`. The scene lives in `#lib/scenes/<name>/<Name>Scene.svelte`, for example `#lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`.

- Small and medium scenes become declarative `<T.Mesh>` and `<T.ShaderMaterial>` trees. Props set the uniforms directly. Threlte then requests a new frame without extra code.
- Bookshelf and temple night first run as one imperative module inside `<Canvas>`. They use the renderer, the camera, and the `useTask` frame loop from Threlte. Parts become declarative in later steps.
- Scenes that do not animate use `renderMode="on-demand"`.
- The Threlte `<Canvas>` defaults differ from the original renderers. Each scene sets `toneMapping={NoToneMapping}` and `dpr={[1, 2]}`, because the originals use no tone mapping and `Math.min(devicePixelRatio, 2)`.
- In Three.js, `ColorManagement.enabled` is one global value for the whole page. Each Threlte `<Canvas>` sets it to `true`, the Three.js default. Scenes do not change it, because a change in one scene changes all the others. To get the look of an r128 scene, the scene sets the canvas `colorSpace` to `LinearSRGBColorSpace` and creates its colors with the `legacyColor(hex)` helper. That helper reads the hex value as linear, as r128 did.
- The stage 2 spike measured this approach. See `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`. The opaque colors match. The additive materials differ, because r187 changed the additive blend factors of r128. The owner chose grey, the look that Chrome shows for the React version. A small shim gives a material the r128 blend factors. The plan for each r128 scene checks the scene for additive materials and a canvas filter, and uses the shim only where both are present.

### DOM and CSS components

Rectangle buttons, circle buttons, section elements, and text animations are direct rewrites of JSX into Svelte markup with scoped `<style>`.

### Public API rules

- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`.
- Each component spreads its HTML attributes onto its root element. Users can pass `id`, `style`, `aria-*`, and attachments.
- Each component checks `prefers-reduced-motion` in the same place as the React version. The port adds no new motion behavior.

### Svelte rules for all code

- Runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no stores for new state.
- If no other tool fits, use `$effect`. Otherwise do not use it. Attachments sync DOM elements with external libraries.
- `class={[...]}` arrays, not string templates or `class:` directives.
- `<svelte:window>` and `<svelte:document>` for global listeners.
- `createContext` for shared state such as the theme.
- Keyed `{#each}` blocks, with a unique key that is not the index.
- The Svelte autofixer runs on every `.svelte` file before the file is final.

## Section 3: Catalog and site shell

### Catalog

`src/data/shaders.tsx` splits into two files:

- `src/site/catalog/data.ts` holds the metadata: ids, labels, tags, controls, variants, and contract rows. It is plain typed data, moved one time by a script. It does not reference components.
- `src/site/catalog/loaders.ts` maps each id to `() => import('#lib/components/X.svelte')`. The detail page loads the component after mount, so each page downloads only its own component.

Because the data does not reference components, `+page.ts` can import it during prerender without loading WebGL code. The server never evaluates `three` and never reads `window`.

### Shell

| React part | Svelte version |
| --- | --- |
| `App.tsx` route state and `resolveAppRoute` | `+layout.svelte` of the route group `src/routes/(site)/` with sidebar, header, and search, plus route files. `+page.ts` loads by slug and calls `error(404)` for an unknown slug. |
| `seo.js` `applyRouteSeo` | `<svelte:head>` in each page, with the same `buildRouteSeo` logic. The prerendered HTML contains the metadata. |
| `theme.ts` with light, dark, and system modes and 5 palettes for each scheme, saved in `localStorage` | A theme class with `$state`, shared with `createContext`. Before the first paint, an inline script in `app.html` sets `data-theme`, `data-scheme` and `data-palette`, as `index.html` in the tag `react-reference` does. So the page does not show the wrong theme first. A click on the active light or dark button moves to the next palette, as in React. |
| `BrowsePage`, `Sidebar`, `SearchDialog`, `ShaderTags` | Direct rewrites. Category and tag are path routes. The search query and the sort stay in component state, as in React. Revision 3 said that they were URL search parameters, but React never put them there. |
| Controls: 661 sliders without a `kind`, 76 `choice`, 20 `checkpoint`, 5 `color`, 2 `text` | One `Control.svelte` that switches on `kind`, with the slider as the default. Values live in one `$state` object per variant and go to the component as `{...values}`. As in React, the page keeps the values of each variant while it stays open, so a return to a variant shows its last values. |
| `App.tsx` keyboard and scroll code | Cmd or Ctrl and K opens search, and Escape closes search and the sidebar. The page scrolls inside `.pane-scroll`, not the window, so the layout scrolls that element to the top after each navigation. |
| `shaderMetrics.ts` view and copy counts in `localStorage` | Kept, with the same storage key. |
| `PreviewFpsMeter`, `SyntaxHighlightedCode`, `CheckpointSliderControl`, `InstallationSteps` | Direct rewrites. |
| `GitHubStars` | Points at `voiji/threeui-svelte`. |

Live previews render only in the browser. The prerendered HTML shows the thumbnail in place of the preview.

### Code tab

The Code tab reads the Svelte source with `import.meta.glob('#lib/**/*', { query: '?raw' })` at build time. The pages in `static/` that URL-loaded components use are outside `#lib`. The site already serves them. If a visitor selects such a page, the Code tab downloads it. `npm run catalog:sources` writes the list of source files of each entry from the imports. A file over 1 MB shows its size and not its text. The "copy as prompt" bundle in `buildCopyBundles.js` reads the same files, and its install text describes the Svelte package. The site does not download a source registry at run time: React fetched a 31 MB `source-code.json` on each detail page. The Usage tab shows a Svelte import from `@voiji/threeui-svelte`. The syntax highlighter gets `svelte` and `html` languages.

### Installation page

The page shows `npm install @voiji/threeui-svelte` and Svelte usage examples. It also lists the components that need Three.js and those that need files in the `static/` folder of an app.

## Section 4: Testing and order of work

### Visual parity

Before the first change, tag the current commit as `react-reference`.

A Playwright script runs both apps: the React app from a git worktree of the tag, and the Svelte app. Each pair in its list names the detail page of one component state in both apps. For each pair, it does these steps:

1. Opens the detail page in both apps.
2. Freezes the clock, replaces `Math.random` with the same seeded generator, and moves both apps forward by the same number of frames.
3. Takes a screenshot of the live preview in each app.
4. Compares the screenshots with a pixel tolerance.

The script writes a report that lists each pair and shows the two images side by side. A pair that fails runs a second time, alone.

A second script takes pictures of whole pages. It gives no verdict, because the pages differ on purpose. A person compares them.

A frozen clock alone is not enough. The renderers call `Math.random()`. Some scenes, such as the orbital sphere, move by a fixed step per frame and not per unit of time. These rules apply:

- For a seed to work, the port must call `Math.random()` in the same order as the original. A ported canvas component therefore keeps the order in which the original creates its random values.
- The seed is reset right before the component mounts, so random calls by the app shell do not shift the sequence.
- Three.js r128 and r187 both call `Math.random()` four times for the UUID of each object. A Threlte scene creates objects in a different order, so Three.js pairs replace `Math.random` with a constant value. Such a pair tests color and shape, but not values that come from random numbers.
- Both apps run as production builds. The React dev build runs each effect twice under `StrictMode`, which uses up random values.

Limits:

- If a component runs in a sandboxed iframe, make sure that the clock and the seed also reach that iframe.
- Both apps draw on the graphics chip, through Metal. `PARITY_RENDERER=software` uses SwiftShader, which is much slower for the heavy scenes. Before the script depends on the frozen clock, make sure that the clock controls `requestAnimationFrame` and `performance.now()`.
- The Three.js scenes will not match pixel for pixel after the version change. A person reviews those images and fixes visible color and lighting changes. The target is no visible difference, not zero pixels of difference.
- Scripted interaction checks cover five components: two with the pointer and three with a control. None of them is a DOM and CSS component, and no pair scrolls.

### Other checks

| Check | What it catches |
| --- | --- |
| `svelte-check` and the Svelte autofixer | Type errors, wrong rune use, accessibility warnings. |
| Vitest unit tests for `splitProps`, route resolution, legacy redirects, and SEO output | Logic moved from the old JavaScript files. Existing test cases stay where they still apply. |
| Catalog contract test | Every catalog id has a loader. Every control `key` is a key in that component's defaults. Without this test, a renamed prop fails silently. |
| `publint` and an install smoke test in a new SvelteKit app | Package exports and peer dependencies. |
| Vitest SSR tests (`*.ssr.test.ts`) | Components that read `window` or `document` during server render. They render each component with `svelte/server` in a Node environment. The prerender build does not catch this, because the site renders the live previews only in the browser. |
| Full `vite build` with prerender | Routes that fail to prerender. |

### Order of work

Each stage is one branch that ends with a passing build.

1. Scaffold and clean up. Move the React code to `legacy/`. Create the SvelteKit project and the `svelte-package` configuration. Remove the items in "Removed". Each renderer moves from `legacy/` into `src/lib/renderers/` in the same task as its component, because everything in `src/lib` is packaged.
2. Shared parts and a Three.js spike. Build `renderLoop`, `splitProps`, and `HtmlDocumentFrame`. Set up Threlte on one current Three.js version. Port the orbital sphere scene (r128, 57 lines) first, to measure the cost of the color management change before the plan depends on it. The results are in `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`.
3. Components, from the lowest risk to the highest. Each component gets a temporary test page until the shell exists. Stage 3 has 100 components, so it has six plans, and each plan starts after the previous one passes. A collection goes in the first plan in which all its variants exist.
   - 3a. The three Neuform host modules, their 46 public effects, and the 7 effects that only collections use.
   - 3b. The other iframe components, and the collections that use only iframe effects.
   - 3c. Canvas and raw WebGL components, and their collections.
   - 3d. DOM and CSS components, and their collections.
   - 3e. Small Threlte scenes, the r128 additive blend shim, a shared Threlte wrapper, and the collections with Three.js variants.
   - 3f. Bookshelf and temple night.
4. Site shell: layout, browse, search, theme, detail page, controls, and the Code tab. Stage 4 has three plans, and each plan starts after the previous one passes. The owner chose this split on 2026-12-21.
   - 4a. The catalog split into `data.ts` and `loaders.ts`, with the catalog contract test. The logic modules with unit tests: `routes.js`, `seo.js`, `browseTaxonomy.js`, `catalogPresentation.js`, `mediaUrls.js`, `shaderMetrics.ts` and the data half of `theme.ts`. No UI.
   - 4b. The global shell: styles, theme, sidebar, top bar, footer, search, keyboard and scroll. Every route file with its `entries`, the legacy redirect pages, SEO and the 404 page. The browse pages for browse, category and tag.
   - 4c. The detail page (preview, variant picker, controls, FPS meter, contract table, pager, table of contents), the Code tab, the copy bundles, and the installation page.
   - The parity pairs keep their `/dev/` test pages during stage 4. Stage 5 moves them to site routes, adds pictures of whole pages, and deletes `src/routes/dev/`.
5. Parity sweep and release. Run the full screenshot comparison and fix the differences. Write the README for `@voiji/threeui-svelte`. Add a release workflow that publishes with provenance. The port does not publish. The owner publishes the first version by hand, because npm accepts the workflow only for a package that exists.

Stage 5 deleted `legacy/`, `src/routes/dev/` and `assets/`. The tag `react-reference` keeps the React version for comparison, and the Git history keeps the test pages.

## Risks

| Risk | Effect | Response |
| --- | --- | --- |
| Three.js r152 changed the default color management | r128 scenes show different colors after the upgrade. | The stage 2 spike measured the cost. See `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`. No version alias is needed. The owner chose grey, so r128 scenes with additive materials and a canvas filter use the r128 additive blend shim. |
| Bookshelf (4,241 lines) and temple night (2,536 lines) are large | A full declarative rewrite is slow and can change how the scenes look. | Run them as imperative modules inside Threlte first. |
| The frozen clock does not control every animation source | Screenshots of the same app differ, and parity checks give false results. | In stage 2, make sure that the clock controls these sources. Do this before the parity script depends on it. |
| Remote thumbnails from threeui.com | If upstream changes the images, they break on this site. | One base URL setting. See "Open item". |
