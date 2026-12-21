# Stage 4 inventory: the React site shell

Measured on 2026-12-21 at commit `a0a04a6` (branch `main`). The React reference is the worktree `../threeui-svelte-react-reference` at commit `68802d5` (tag `react-reference`).

Paths start with `legacy/src/` unless they start with `legacy/`, `src/`, `static/`, `tests/` or `ref:`. `ref:` means the reference worktree. All line counts come from `wc -l`. "Lines in rules" for CSS counts the lines inside rule blocks, not the file.

The catalog numbers come from a scratch script. It reads `data/shaders.tsx` lines 141-17273, replaces `component: CommunityRendererN` with a string, and evaluates the array. That works because the array holds only JSON plus that one field (see 1.2). The route numbers come from running `routes.js` `resolveAppRoute` on that catalog in Node.

---

## 1. The catalog

### 1.1 Files in `legacy/src/data`

| File | Lines | Content |
|---|---|---|
| `data/shaders.tsx` | 17,277 | 102 renderer constants (:2-103), types (:105-138), `getShaderAccess` (:139), `READY_SHADERS` array (:140-17274), 3 derived exports (:17275-17277) |
| `data/catalogResults.ts` | 65 | Search result type and matching (see 2) |
| `data/publicShaders.ts` | 19 | Re-exports the catalog with `catalogLabel` labels (see 2) |
| `data/communityOrder.ts` | 15 | `COMMUNITY_NEWEST_SHADER_IDS`, 12 ids (:2-15) |
| `data/mainCatalogSummary.ts` | 2 | `FULL_THREEUI_COLLECTION_COUNT = 378` (:2). Only `RightRailPromos.tsx:1` imports it. |

### 1.2 Entry type and counts

- `ReadyShader` type: `data/shaders.tsx:115-138`. `ShaderVariant`: :112. Control types: :105-111. `READY_SHADER_CATEGORIES` (10 names): :113.
- Each entry is written as `{ ...{ <JSON> }, component: CommunityRendererN },`. Example: the first entry opens at :141 and closes at :370.

| Count | Value |
|---|---|
| Entries in `READY_SHADERS` | **104** |
| Visible entries (no `variantOf`) | **43** |
| Hidden entries (`variantOf` set) | **61** |
| Entries with `variants` | 30 (all visible) |
| Variants, total | **163** |
| `READY_SHADER_COLLECTION_COUNT` (variants, or 1 for an entry without) | 176 |
| Unique tags | **583** (1,675 tag uses). Visible entries alone: 475. |
| Contract rows | 637 |
| `sourceFiles` strings | 355 |
| `variantAliases` | 0 entries use it (the type allows it, :118) |

Fields, by the number of entries that have them. These fields are on all 104 entries:

- `id`, `tags`, `category`, `label`
- `thumbnail`, `description`, `runtime`, `origin`
- `sourceCommit`, `sourceFiles`, `passes`, `interaction`
- `asset`, `assetCount`, `importName`, `contract`, `component`

The others: `controls` (93). `variantOf` (61). `variants` (30). No entry has `preview`.

Variant fields: `id`, `label`, `description`, `thumbnail`, `props` (163 each), `preview` (162, the variant `play-circle` of `liquid-metal-button` has none), `controls` (47). Variant `props` values: 150 strings, 2 numbers.

Categories come in four sets. They do not agree:

| Set | Where | Count | Names |
|---|---|---|---|
| Type list | `data/shaders.tsx:113` | 10 | includes "Motion Design" and "Sections" |
| All entries | catalog | 9 | Landing Pages 2, Hero 3, Backgrounds 29, Text Animation 14, Buttons 20, Sections 2, UI Elements 9, Three.js 20, CSS 5 |
| Visible entries | catalog | 8 | Landing Pages 2, Hero 3, Backgrounds 9, Text Animation 5, Buttons 4, UI Elements 7, Three.js 8, CSS 5 (no Sections) |
| Browse chips | `browseTaxonomy.js:208`, used at `components/BrowsePage.tsx:125` | 9 | includes "Motion Design", no "Sections" |

- `/motion-design` resolves to not-found (no entry has that category). `/sections` resolves to a browse page, because the two hidden entries `editorial-intro` and `newsletter-footer` have category Sections. That page lists 0 visible items.
- The sidebar uses the 10-name type list, filtered to categories with entries (`components/Sidebar.tsx:72-74`).

Dead hidden entries (3). Each one resolves to not-found:
- `editorial-intro` and `newsletter-footer`: `variantOf: "saas-dark"`, and no entry has id `saas-dark`.
- `neon-sign`: `variantOf: "article-headings"`, but `article-headings` has no variant `neon-sign`.

### 1.3 Non-data values in `data/shaders.tsx`

| Kind | Count | Lines |
|---|---|---|
| `import { lazy, type ComponentType } from "react"` | 1 | :1 |
| `lazy(() => import(...).then((module) => ({ default: module.X })))` | **100** | :2-6, :9-103 |
| Eager `import { X as CommunityRendererN }` | **2** | :7 (`PredictiveArcCanvas` from `PredictiveArcCollection`), :8 (`LiquidFormBackground`) |
| `component: CommunityRendererN` field | **104** | one per entry, for example :370, :588, :812 |
| A renderer used by more than one entry | 1 | `CommunityRenderer15` (`ElementsBackground`): `elemental-water`, `elemental-lightning`, `elemental-flame` |
| Functions | 2 | `getShaderAccess() { return undefined; }` :139 (no importer: `grep -rn getShaderAccess legacy/src` finds only :139), `getReadyShader` :17277 |
| Computed values | 2 | `VISIBLE_READY_SHADERS` :17275, `READY_SHADER_COLLECTION_COUNT` :17276 |
| JSX | 0 | `awk 'NR>140&&NR<17274 && /<[A-Za-z]/'` finds 0 lines |
| Arrow functions or `function` inside the array | 0 | `awk 'NR>140&&NR<17274 && /=>\|function /'` finds 0 lines |

`data/publicShaders.ts:5-8` computes a second `READY_SHADERS` with `catalogLabel` labels (strips " Hero"). The app imports this copy (`App.tsx:14`). `data/shaders.tsx:17275-17277` repeats the same derived exports without the label change.

### 1.4 Control kinds

| Kind | All controls | On entries | On variants | On visible entries and their variants | Spec |
|---|---|---|---|---|---|
| `choice` | **76** | 49 | 27 | 44 | 76 |
| `checkpoint` | **20** | 20 | 0 | 20 | 20 |
| `color` | **5** | 5 | 0 | 5 | 5 |
| `text` | **2** | 1 | 1 | 2 | 2 |
| range (no `kind` field) | **661** | 456 | 205 | 380 | not listed |

- The spec counts for choice, checkpoint, color and text are correct (`grep -c '"kind": "choice"'` and the same for each kind gives 76/20/5/2).
- **The spec omits range controls.** There are 661. They have no `kind` field (`RangeControl` has `kind?: "range"`, :106) and are the largest kind. `grep -c '"min":' data/shaders.tsx` gives 661. `ShaderDocumentation.tsx:162-164` treats a missing `kind` as range.
- All 20 checkpoint and all 5 color controls belong to 5 full-page entries.
  - 2 are in Landing Pages: `kage-landing-page` and `meng-to-sketchbook-landing-page`.
  - 3 are in Hero: `complete-shelf-landing-page`, `bestsellers-book-showcase` and `sylva-hero`.
  - Checkpoint lines are :184-1189.
  - Color lines are :280, :498, :722, :964 and :1217. The 2 text controls are at :4161 and :8901.

How the detail page picks controls (`components/ShaderDocumentation.tsx:197-199`): the variant's own `controls`, else the controls of the entry whose id equals the variant id, else the parent's controls.
- 116 variants have no own controls. For 47 of them, an entry with the same id has controls. 7 of those 47 are the parent itself (for example the variant `globe-study` of `globe-study`). **The other 40 take their controls from a hidden `variantOf` entry.**
- So the hidden entries are data that the detail page reads, but their `component` is never rendered. The page renders only the visible parent's component (`ShaderDocumentation.tsx:223`). `routes.js:109-112` sends a hidden entry to its parent.
- Counted per rendered page (each visible entry, or each variant), the controls are: range 670, choice 124, checkpoint 20, color 5, text 2.

### 1.5 Split into `data.ts` and `loaders.ts`

What a script must do:
1. Drop :1-103 (the react import and the 102 renderer constants). Keep the 102 (path, export name) pairs as the loader source.
2. Keep the types :105-138, minus `component?: ComponentType<any>` (:127) and the `ComponentType` import.
3. Drop `getShaderAccess` (:139).
4. In the array (:141-17273), turn each `{ ...{` into `{` and remove each `}, component: CommunityRendererN }` tail. The rest is valid JSON objects, so the script can also emit JSON.
5. Keep or move the derived exports :17275-17277 and the label pass in `data/publicShaders.ts:5-8`.
6. Write `loaders.ts`. Only the 43 visible ids need a loader, because only visible entries render a component (1.4). There are 43 distinct components on those ids. If the contract test asks for a loader per id, 104 ids map to 102 components.

Every catalog import name has a ported Svelte file `src/lib/components/<importName>.svelte`. The script checked all 104 entries with `fs.existsSync`. **No id is without a Svelte component.** The name check alone can hit a trap name (stage 3 inventory, "Name traps"). So I also checked the three trap names by content. Every string variant prop value of `predictive-arc` (7) and `constellation-field` (7) occurs in `PredictiveArcCanvas.svelte` and `ConstellationField.svelte`. `WovenCloth.svelte` takes the `woven-cloth` variant and the 3 companion names from `src/lib/iframes/woven-cloth/companions.ts`. All three are the collection components. `importName` equals the lazy export name for all 104 entries.

94 entries export from `src/lib/index.ts`. 10 export only from `src/lib/three.ts`.

- The visible ids are `gallery`, `temple-night`, `bookshelf`, `structure-flow`, `warp-field`, `animated-top-dock` and `skeuomorphic-toggle`.
- The hidden ids are `emerald-horizon`, `orbital-sphere` and `dot-matrix`.

A loader that imports `#lib/components/X.svelte` works for both.

The 43 visible ids and their components:

| id | component | id | component |
|---|---|---|---|
| `kage-landing-page` | `KageLandingPage` | `sylva-living-world` | `SylvaLivingWorldScene` |
| `complete-shelf-landing-page` | `CompleteShelfLandingPage` | `temple-night` | `TempleNightScene` |
| `bestsellers-book-showcase` | `BestsellersBookShowcase` | `landscape` | `LandscapeScene` |
| `sylva-hero` | `SylvaHero` | `japanese-tower` | `JapaneseTowerLandscape` |
| `meng-to-sketchbook-landing-page` | `MengToSketchbookLandingPage` | `bookshelf` | `BookshelfScene` |
| `predictive-arc` | `PredictiveArcCanvas` (eager) | `structure-flow` | `StructureFlowCollection` |
| `liquid-form` | `LiquidFormBackground` (eager) | `warp-field` | `WarpFieldBackground` |
| `crt` | `CrtBackground` | `engraved-certificate` | `EngravedCertificate` |
| `energy-orb` | `GlobeCollection` | `woven-cloth` | `WovenCloth` |
| `spark-badge` | `SparkBadge` | `performance-gauges` | `PerformanceGauges` |
| `elements` | `ElementsCollection` | `uplink-loader` | `UplinkLoader` |
| `typography-vortex` | `TypographyVortexCanvas` | `koi-studies` | `KoiStudies` |
| `semantic-bloom` | `SemanticBloom` | `article-headings` | `TextAnimationCollection` |
| `globe-study` | `TextPathStudies` | `animated-top-dock` | `AnimatedTopDock` |
| `gallery-heading` | `GalleryHeading` | `sketchbook` | `Sketchbook` |
| `star-portal` | `ShaderButtons` | `constellation-field` | `ConstellationField` |
| `rectangle-buttons` | `RectangleButtons` | `portal-field` | `PortalFieldCollection` |
| `circle-buttons` | `CircleButtons` | `diagnostics-panel` | `DiagnosticsPanel` |
| `liquid-metal-button` | `LiquidMetalButton` | `skeuomorphic-toggle` | `SkeuomorphicToggleCollection` |
| `character-carousel` | `CharacterCarousel` | `matrix-field` | `LaserCollection` |
| `gallery` | `Gallery` | `wireframe-forms` | `WireframeForms` |
| | | `brand-orbs` | `BrandOrbs` |

### 1.6 Fields that belong to removed parts, or that do not carry over

- Pro, beta, locks, sponsorship, MCP: the catalog data has none. In the evaluated array, the strings `"pro"`, `beta`, `Beta`, `locked`, `sponsor`, `mcp`, `MCP` and `@designcodeio/threeui` occur 0 times. The one "Pro " hit is a font name ("SF Pro", :7769).
- `getShaderAccess` (:139) is a Pro access stub with no caller.
- `sourceFiles` (355 strings) are React paths: 295 start with `src/shaders`, 11 with `public/`, 49 are neither (original authored HTML file names, for example `Axiom---Predictive-Search-Engine (3).html`). 59 carry a note after a dash. None names a Svelte file, so the Code tab needs a new list (see 7).
- Contract rows with React text: 3 rows have value "React DOM + scoped CSS" (:7776, :9090, :9156). The variant label "React" at :17114 is an atom name in brand orbs, not the framework.

---

## 2. Logic modules

"Pure" means no `window`, `document`, `localStorage` or React at import time and in the function body. A default parameter that reads `window` is evaluated only at call time.

| File | Lines | Exports | Imports | Pure? | Move with `git mv` unchanged? |
|---|---|---|---|---|---|
| `routes.js` | 242 | `STATIC_ROUTE_PATHS` :3. `LEGAL_ROUTE_PATHS` :13. `OAUTH_CONSENT_PATH` :18. `AFFILIATES_ROUTE_PATH` :19. `TAG_ROUTE_PREFIX` :20. `categoryRouteSegment` :22. `tagRouteSegment` :30. `browseCategoryRoutePath` :38. `browseTagRoutePath` :42. `shaderRoutePath` :46. `RENAMED_SHADER_IDS` :69. `RENAMED_SHADER_VARIANTS` :75. `LEGACY_SHADER_CATEGORY_SEGMENTS` :83. `resolveAppRoute` :147. `navigationUrl` :234 | `./catalogPresentation.js` | Yes, except `navigationUrl` (default `window.location`, :234) | Yes, it runs unchanged. Edits needed for removed parts: removed paths :5, :7-10, :13-19, their branches :136, :161-171. `navigationUrl` has no use under SvelteKit navigation. |
| `seo.js` | 298 | `SITE_TITLE` :5, `SITE_DESCRIPTION` :6, `buildRouteSeo` :71, `applyRouteSeo` :262 | `./routes.js`, `./browseTaxonomy.js`, `./mediaUrls.js` | `buildRouteSeo` yes (takes `origin`). `applyRouteSeo` no: `document.head`, `document.title`, `window.location.origin` (:254-298). | Partly. `buildRouteSeo` moves. `applyRouteSeo` is replaced by `<svelte:head>`. Removed branches: mcp :99-109, pricing :110-119, purchaseSuccess :120-122, designcode-claim :123-125, sponsorship :126-135, affiliates :136-150, privacy :151-160, terms :161-170, oauth-consent :171-173. The installation text says "Install ThreeUI for React" (:89-97). |
| `browseTaxonomy.js` | 245 | `INDEXABLE_BROWSE_TAGS` :152 (27 tags). `BROWSE_CATEGORIES` :208. `browseCategoryContent` :210. `browseRouteFaqs` :214. `browseTagLabel` :219. `isIndexableBrowseTag` :227. `browseTagContent` :231. `browseRouteContent` :241 | none | Yes | Yes. FAQ text names React (:98-99, :142-143). 5 of the 27 indexable tags are in no entry: gsap, point cloud, postprocessing, scrolltrigger, tailwind. |
| `catalogPresentation.js` | 37 | `catalogLabel` :1, `catalogSlug` :7, `sortCatalogResultsByPopularity` :26 | none | Yes | Yes |
| `mediaUrls.js` | 216 | `isPublicMediaPath` :23, `resolvePublicMediaUrl` :27, `localPublicMediaPath` :37, `fallbackToLocalMedia` :46, `startResilientVideoPlayback` :59 | none (reads `import.meta.env.VITE_MEDIA_BASE_URL` and `VITE_MEDIA_CACHE_NONCE`, :3-21) | First three yes. `startResilientVideoPlayback` uses `document` through an option (:62, :192, :209). | Yes. Only `resolvePublicMediaUrl` has an importer (`seo.js:3`). The other four have no importer in the shell or in `legacy/src/shaders` (`grep -rn mediaUrls legacy/src`). |
| `shaderMetrics.ts` | 55 | `THREEUI_METRICS_STORAGE_KEY` :3, `ShaderMetrics` :5, `readShaderMetrics` :31, `recordShaderView` :49, `recordShaderCopy` :53 | type from `./data/shaders` | No: `localStorage` (:20, :42), each in `try`, so a server render returns zeros. | Yes, with a new type import path. |
| `theme.ts` | 67 | `ThemeMode` :1. `ThemePalette` :2. `THEME_PALETTES` :4. `THEME_PALETTE_LABELS` :6. 3 storage keys :14-16, `isThemeMode` :18. `isThemePalette` :22. `nextThemePalette` :26. `resolveScheme` :31. `applyAppearance` :36. `readStoredTheme` :51. `readStoredPalette` :60 | none | Constants and guards yes. `applyAppearance` writes `document.documentElement` (:42-48). `resolveScheme` reads `matchMedia` by default (:31). | The pure half moves. The spec asks for a `$state` theme class, so the rest is a rewrite. |
| `detailPreviews.ts` | 11 | `resolveDetailPreviewSource` :1 | none | Yes | Not needed: no importer (`grep -rn detailPreviews legacy/src` finds only the file). |
| `index.ts` | 106 | the React package entry | shader modules | n/a | No. `src/lib/index.ts` (151 lines) and `src/lib/three.ts` (34 lines) replace it. |
| `data/catalogResults.ts` | 65 | `CatalogResult` :4, `createCatalogResults` :9, `catalogResultId` :17, `catalogResultLabel` :21, `catalogResultMatchesQuery` :38, `CATALOG_RESULTS` :65 | types from `./shaders`, `./publicShaders` | Yes | Yes, after the split, with new import paths. |
| `data/communityOrder.ts` | 15 | `COMMUNITY_NEWEST_SHADER_IDS` :2 | none | Yes | Yes. The comment at :1 names the removed sync script. |
| `data/publicShaders.ts` | 19 | `READY_SHADERS` :5, `VISIBLE_READY_SHADERS` :10, `READY_SHADER_COLLECTION_COUNT` :12, `getReadyShader` :17 | `../catalogPresentation.js`, `./shaders` | Yes | Yes, with a new import path. `getReadyShader` falls back to the first entry for an unknown id (:18). |
| `data/mainCatalogSummary.ts` | 2 | `FULL_THREEUI_COLLECTION_COUNT` :2 | none | Yes | No: only the removed `RightRailPromos` uses it. |

Existing unit tests for these modules: not found. `git -C ../threeui-svelte-react-reference ls-files | grep -i test | grep -v src/shaders` lists only `packages/cli/test/cli.test.mjs` and four `scripts/*.test.mjs` files, all for removed parts.

---

## 3. Routes

**The spec's 111 is not reproduced.** No route list exists in the repository. I looked in these places:
- The spec. `grep -rn '\b111\b' docs/ tests/` finds only spec :14 and :283, outside code samples. `git log -S'111 routes' -- docs/` finds only the commit that added the spec (`561de5c`).
- `ref:public/robots.txt`. It names `https://threeui.com/sitemap.xml`, which is not in the repository.
- `ref:dist` and `grep -ln sitemap ref:scripts/*`. No route list, no hits.

Several sums of my numbers reach 111 by chance. So I give the table and do not choose one.

Method: build each URL kind from the catalog in Node, then run each URL through `resolveAppRoute(location, READY_SHADERS)` (`routes.js:147`), with the `catalogLabel` catalog that `App.tsx:61` uses.

| Kind | URLs | Resolves to | How built |
|---|---|---|---|
| Browse | 2 | `/` browse (legacy flag set, replaced by `/browse`, `routes.js:157-158`), `/browse` browse | static |
| Installation | 1 | installation | static |
| Category | 9 | browse with category | one per category in the catalog (1.2). `/sections` lists 0 items. `/motion-design` is not-found. |
| Tag, all | 583 | browse with tag | one per unique tag (583 unique segments). `resolveAppRoute` accepts any tag of any entry (:184-195). 108 tags are only on hidden entries. `BrowsePage` lists visible results only (`BrowsePage.tsx:69-72`, :84-90), so those 108 pages list 0 items. |
| Tag, indexable | 22 | browse with tag, `index` robots | `INDEXABLE_BROWSE_TAGS` present in the catalog. 20 of them are on visible entries. The other 561 tags get `noindex` (`seo.js:73-76`, :244-248). |
| Detail | 43 | shader | visible entries, `shaderRoutePath(shader)` |
| Variant | 163 | shader | `shaderRoutePath(shader, variant.id)`. 158 belong to collections with 2 or more variants, 5 collections have 1 variant (sylva-hero, energy-orb, spark-badge, sylva-living-world, temple-night). |
| Legacy: hidden entry `/<category>/<variantOf id>` | 59 | 58 shader (legacy) + 1 not-found (`neon-sign`) | hidden entries with a parent in the catalog |
| Legacy: swapped order `/<category>/<variant>/<parent>` | 58 | 58 shader (legacy) | `routes.js:205-215` |
| Legacy: renamed id | 2 | shader (legacy) | `RENAMED_SHADER_IDS` (`routes.js:69-73`): `uploading-button`, `gradient-collection`. The third target, `isometric-illustration`, is not in the catalog. A renamed id also works as the variant segment (:114-116), for example `/buttons/star-portal/uploading-button`. |
| Legacy: `-hero` slug | 1 | shader (legacy) | `/hero/sylva-hero` (`catalogSlug`, `catalogPresentation.js:7-11`) |
| Legacy: old category | 0 | none | all 16 ids in `LEGACY_SHADER_CATEGORY_SEGMENTS` (`routes.js:83-100`) are absent from the catalog |
| Legacy: query `?page=`, `?shader=`, `?variant=` on `/` and `/browse` | not countable | browse, installation, mcp, pricing, sponsorship, or a shader | `routes.js:134-155`. A prerendered site cannot serve these by path (see 12). |
| Removed | 9 | see below | `/mcp`, `/pricing`, `/purchase/success`, `/claim/designcode`, `/sponsorship`, `/privacy`, `/terms`, `/affiliates`, `/oauth/consent` |

What the removed routes render today. `App.tsx:75` maps only `oauth-consent` and `pricing` to not-found. `/mcp` renders `McpDocumentation` (:374-375). The other six fall through to the last branch (:387-396) and render `ShaderDocumentation` for `VISIBLE_READY_SHADERS[0]` (Kage, :62-64). The other six are `sponsorship`, `privacy`, `terms`, `affiliates`, `purchaseSuccess` and `designcode-claim`.

Prerender sizes for the Svelte site, by choice of tag set: 2 + 1 + 9 + 43 + 163 = 218 canonical pages without tags. Plus 22 or 583 tag pages. Plus 119 legacy redirect pages (58 + 58 + 2 + 1, without the not-found `neon-sign`).

---

## 4. `App.tsx` (414 lines)

- Types: `AppPage` = shader, browse, installation, mcp, not-found (:37). `RouteState` (:39-48): `active`, `activeVariantId`, `browseCategory`, `browseTag`, `routedVariantId`, `page`, `canonicalPath`, `legacy`. `ResolvedRoute` (:50-58).
- `routeStateFromUrl` (:60-79) calls `resolveAppRoute(window.location, READY_SHADERS)` (:61). A non-shader page keeps `VISIBLE_READY_SHADERS[0]` as `active` (:62-64). The active variant falls back to the first (:66-67).
- Capture mode: `?capture=preview` (:81-83) and `?scheme=light` (:85-87) render `ShaderCapturePage` (:101-129, chosen at :412-414). It renders only the preview with control defaults, sets the `mode` choice to the scheme (:89-99), and marks `data-capture-ready` (:125). The spec does not mention it.
- `ThreeUIApp` state (:132-139): route state, `sidebarOpen`, `searchOpen`, `searchQuery`, `theme`, `lightPalette`, `darkPalette`.
- Navigation handlers, each with `history.pushState`: `selectShader` (:149-166), `selectVariant` (:168-180), `selectInstallation` (:182-186), `selectBrowse` (:188-198), `selectBrowseCategory` (:200-211), `selectBrowseTag` (:213-225), `selectMcp` (:227-231), `selectPricing` (:233-235, `location.assign` to threeui.com), `selectFooterRoute` (:237-242).
- `selectTheme` (:244-275): clicking the active light or dark button cycles its palette (:245-266). Each change writes `localStorage`.
- Effects: SEO on each route change (:277-286). Replace a legacy URL with the canonical URL once (:288-291). Apply the theme and follow `prefers-color-scheme` for system mode (:293-301). Scroll `.pane-scroll` to the top on each path change (:303-305). `popstate`, Cmd/Ctrl+K opens search, Escape closes search and sidebar (:307-328).
- Render (:330-409): `header.topbar` with menu button, brand, `UpgradeLink`, `ThemeButtons` (:332-343). `Sidebar` (:345-360). Mobile scrim (:361). `.pane > .pane-scroll` (:362-363) holding one of `BrowsePage` (:365-371), `InstallationDocumentation` (:373), `McpDocumentation` (:375), an inline not-found page (:377-386), or `ShaderDocumentation` keyed by `active.id` (:388-396). Then `MainContentFooter` (:398). `SearchDialog` outside the app grid (:402-407).

Branches for removed parts: import `McpDocumentation` :6, import `UpgradeLink` :11, `"mcp"` in `AppPage` :37, `"oauth-consent" | "pricing"` :53, :75. `selectMcp` :227-231. `selectPricing` :233-235. `<UpgradeLink compact />` :340. `mcpActive` :349. `onMcp`, `onPricing` :356-357. `onPricing` on installation :373. MCP page :374-375. `onPricing` on detail :392.

---

## 5. `legacy/src/components`

Hook counts are calls (the import line is not counted).

| File | Lines | Renders | Hooks | Browser APIs | Imports (local) | Spec |
|---|---|---|---|---|---|---|
| `BrandMark.tsx` | 35 | SVG logo and wordmark | none | none | none | keep |
| `BrowsePage.tsx` | 260 | Browse header, category chips, search field, sort toggle, result grid with thumbnail and hover video | useState 3, useMemo 2 | `matchMedia` reduced motion (:99) | catalogResults, catalogPresentation, browseTaxonomy, routes, `RECENT_SHADERS` from Sidebar (:18), browse-sort-toggle.css, icons | rewrite |
| `CheckpointSliderControl.tsx` | 88 | Stepped slider for checkpoint controls | none | pointer events | none | rewrite |
| `GitHubStars.tsx` | 48 | Star count link | useState 1, useEffect 1 | `fetch` `api.github.com/repos/MengTo/threeui` (:4-6, :21) | icons | rewrite, repo changes to `voiji/threeui-svelte` |
| `InstallationDocumentation.tsx` | 133 | Installation page with TOC | useState 1 | clipboard, `setTimeout` | icons, InstallationSteps, RightRailPromos, SyntaxHighlightedCode | rewrite, Pro block :72-90 and `PRO_INSTALL_COMMAND` :27 removed, promos :110 removed |
| `InstallationSteps.tsx` | 96 | npm/pnpm/bun/yarn tabs and steps | useState 1 | clipboard | icons, SyntaxHighlightedCode | rewrite, `INSTALL_COMMANDS` name `@designcodeio/threeui` (:5-10) |
| `MainContentFooter.tsx` | 85 | Footer with Product, Explore, Company links | none | none | routes | rewrite, MCP link :17, Pricing :60, Affiliates/Privacy/Terms :73-75 removed, GitHub link `MengTo/threeui` :72 |
| `McpDocumentation.tsx` | 188 | `/mcp` page | useState 1, useMemo 1 | clipboard | icons (`LockIcon`), RightRailPromos, SyntaxHighlightedCode | **removed** |
| `PreviewFpsMeter.tsx` | 89 | FPS badge over the preview | useRef 1, useEffect 1 | `requestAnimationFrame`, `IntersectionObserver`, `document.hidden`, `visibilitychange` | none | rewrite |
| `RightRailPromos.tsx` | 37 | "GET PRO" card and sponsor slot | none | none | mainCatalogSummary | **removed** |
| `SearchDialog.tsx` | 201 | Modal search with result list, hover video, tag tooltip | useState 3, useRef 3, useEffect 2, useMemo 1 | `requestAnimationFrame` focus (:75), `matchMedia` (:83), `setTimeout`, `getBoundingClientRect` | catalogResults, icons | rewrite |
| `ShaderDocumentation.tsx` | 989 | Detail page (below) | useState 15, useEffect 8, useMemo 4, useRef 5, useCallback 1 | `fetch` ×2, `ResizeObserver`, scroll listeners, `hashchange`, document `pointerdown`/`keydown`, clipboard, `matchMedia`, `requestAnimationFrame`, `setTimeout`, `window.location` | publicShaders, shaderMetrics, icons, InstallationSteps, PreviewFpsMeter, RightRailPromos, ShaderTags, SyntaxHighlightedCode, buildCopyBundles, buildSkillMarkdown, CheckpointSliderControl | rewrite |
| `ShaderTags.tsx` | 47 | Tag links with "more" toggle | useState 1 | none | routes, icons | rewrite. A click opens search with the tag (:26-29), the `href` is the tag route (:24). |
| `Sidebar.tsx` | 242 | Brand, GitHub stars, search button, nav (Browse, Installation, MCP), catalog sections, theme buttons, hover thumbnail tooltip | useState 3 | `createPortal` to `document.body` (:230), `innerWidth`/`innerHeight` | shaders (categories), communityOrder, publicShaders, BrandMark, icons, GitHubStars, RightRailPromos, ThemeButtons, UpgradeLink | rewrite, MCP link :203-210, `RightRailPromos` :223, `UpgradeLink` :227, props `mcpActive`/`onMcp`/`onPricing` :19, :26-27 removed. Exports `RECENT_SHADERS` (:65), used by BrowsePage. |
| `SyntaxHighlightedCode.tsx` | 270 | `<code>` with token spans | useMemo 1 | none | none | rewrite (see 7) |
| `ThemeButtons.tsx` | 53 | Light, dark, system buttons with palette label | none | none | icons, theme | rewrite |
| `UpgradeLink.tsx` | 14 | "Get Pro" link to threeui.com/pricing | none | none | none | **removed** |
| `icons.tsx` | 171 | 18 SVG icons (:17-165) | none | none | none | keep, `LockIcon` (:138) is used only by McpDocumentation, `MailIcon` (:26), `MinusIcon` (:104), `PlusIcon` (:112) have no importer in the shell |
| `buildCopyBundles.js` | 223 | Markdown for Copy Prompt and Copy Code (see 7) | none | none | none | pure, moves |
| `buildSkillMarkdown.js` | 46 | `SKILLS` map, 43 keys, 181,316 bytes (:1-45), `buildSkillMarkdown` :46 | none | none (the `document`, `ResizeObserver` hits are inside the markdown strings) | none | pure, text is React-specific (see 7) |
| `browse-sort-toggle.css` | 62 | 9 rules for the sort toggle | none | none | imported at `BrowsePage.tsx:19` | keep |

### 5.1 `ShaderDocumentation.tsx` in parts

| Part | Lines | Notes |
|---|---|---|
| Imports | 1-14 | |
| Types for the source registry | 16-62 | `StoredSourceFile`, `SourceCodeRegistry`, bundle size |
| Constants and helpers | 64-101 | tab labels (Usage, Code, Skill.md) :64-68, `formatBytes`, `assetsFact`, `sourceRoleLabel` ("React host", :90), `TOC_ITEMS` :94-99 |
| Source registry loader | 103-152 | `fetch("/source-code.json")` cached in a module variable (:103-112), per-file `sourceUrl` fetch (:136-148) |
| Settings helpers and prop formatting | 154-177 | `defaultSettings`, `isRangeControl` (missing kind = range), `formatControlProp`, `formatVariantProp` |
| Component state | 196-245 | settings stored per `${shader.id}:${variant.id}` (:210-213, :239-245), so values are remembered per variant while the page stays mounted |
| Variant hover video | 247-273 | plays the variant preview on hover or focus |
| Usage text | 275-288 | React JSX with `@designcodeio/threeui` and `style.css` (:282, :285, :287) |
| Effects | 290-539 | view metric (:290-294). Variant rail edge mask with `ResizeObserver` (:296-328). TOC scroll spy on `.pane-scroll` and `hashchange` (:330-366). Export menu outside click and Escape (:456-477). Bundle size, which loads the whole registry on every detail page (:479-494). Load files for the Code tab (:496-519). Resolve a `sourceUrl` file (:521-539). |
| Copy actions | 388-454 | toast (:388-391), Copy Prompt (:400-432), Copy Code (:440-454) |
| Detail header | 545-591 | title :547. Export control (Copy Prompt, menu with Copy Code and Copy SKILL.md) :549-571. Compact promos :572-574 (removed). Lede with category :577-581. Tags and view/copy metrics :582-590. |
| Preview | 593-611 | `Suspense` + `<Preview key=… {...previewProps}>` :598-600, `PreviewFpsMeter` :601, Restart button :602-610 |
| Variant picker | 613-680 | shown for 2 or more variants (:613). A radio group with thumbnail and hover video. |
| Controls panel | 682-855 | header with reset :683-696, controls :698-842 (checkpoint :700-720, color :721-753, choice :754-777, text :778-806, range :807-840), renderer facts :844-854 |
| Code tab | 857-916 | tab bar :858-884, file picker :885-904, Skill.md bar :905-913, `SyntaxHighlightedCode` :914 |
| Contract table | 919-933 | |
| Installation | 935-936 | `InstallationSteps` |
| Source integrity | 938-945 | |
| Pager | 947-958 | previous and next visible entry |
| Right rail | 961-984 | promos :962 (removed), animated TOC :963-983 |
| Toast | 986 | |

---

## 6. `styles.css` (5,773 lines) and `browse-sort-toggle.css`

Rule blocks hold 4,751 of the 5,773 lines. The file has few section comments (:153, :286, :4766, :5137, :5517). The table groups the rules by the first class name in each selector.

| Lines | Styles | Removed part? |
|---|---|---|
| 1-49 | `:root` tokens, 43 custom properties | |
| 50-89 | `html[data-theme]` / `html[data-scheme]` light and dark, dark has 30 custom properties | |
| 90-152 | `.monitoring-fallback` | yes (no shell class uses it) |
| 153-414 | Palettes: light sepia, azure, moss, mauve (:154-285), dark the same four (:287-414) | |
| 415-450 | `@media (prefers-color-scheme: dark)` for system mode | |
| 451-528 | Reset, base elements, `.card`, `.inset-shadow`, `.scroll-area` | |
| 529-653 | `.app` grid, sidebar, brand, GitHub stars, topbar | |
| 654-964 | account, Google sign-in, feedback | yes |
| 965-1207 | Sidebar search button, `kbd`, `.sb-*`, `.nav-*`, sidebar preview tooltip | |
| 1208-1332 | Theme buttons, icon buttons, pane, doc, rail | |
| 1333-1641 | Detail header: crumb, doc, export menu, h1, lede, tags, status, metrics, variant bits, with pro (:1595-1631) and beta (:1614-1619) | partly |
| 1642-1859 | Installation steps, code card, copy button, tab bar, tabs, `pre`, `code`, `.syntax-*` | |
| 1860-2121 | Demo, preview, capture page, `.shader-preview` | |
| 2122-2301 | Panel, variant picker | |
| 2302-2656 | Controls: control, renderer facts, slider, choice, color, checkpoint, text, source file bar | |
| 2657-2809 | Table, mono chip, integrity, pager, TOC, rail | |
| 2810-2873 | pro, become, sponsor | yes |
| 2874-3555 | pricing, commerce, auth, purchase, legal | yes |
| 3556-3793 | sponsorship | yes |
| 3794-3858 | legal | yes |
| 3859-4024 | MCP page | yes |
| 4025-4161 | pro | yes |
| 4162-4306 | TOC animation, actions, mobile scrim | |
| 4307-4555 | Search dialog, results, tooltip, toast | |
| 4528-4767 | Responsive topbar and mobile navigation (`@media` blocks) | |
| 4766-5136 | Browse page ("Recent component browser") | |
| 5137-5516 | Main content footer, browse item animation, responsive rules | |
| 5517-5773 | "macOS Desk surface language" override layer. It restyles earlier sections (app, sidebar, pane, rail, card, search, tags, controls, pricing, pro, sponsor, toc) and has its own pro, pricing and sponsor lines. | partly |

- Theme variables: 43 in `:root` (:1-49), 30 in dark (:56-89), 8 palette blocks (:154-414), 1 system block (:415-450). Attributes on `<html>`: `data-theme`, `data-scheme`, `data-palette`.
- **Lines that style only removed parts: 1,575** (lines in rules whose every selector part names a removed family). By family:
  - pricing 225, pro 192, sponsorship 189, purchase 160
  - account 155, mcp 152, auth 142, feedback 85
  - commerce 63, legal 54, monitoring 52, doc-promos 43
  - google 18, sponsor 18, beta 9, become 9, rail-promos 9
- A second check counts 1,417 lines in rules whose classes appear in no shell source. It overcounts, because classes built in template literals look unused, such as `syntax-${kind}` (`SyntaxHighlightedCode.tsx:266`) and `${shader.id}` on `.shader-preview` (`ShaderDocumentation.tsx:595`). Use the 1,575 figure.
- `browse-sort-toggle.css`: 62 lines, 9 rules, all used by `BrowsePage`.
- `main.tsx:4-5` also imports `./shaders/community.css`. Stage 3 moved the shared component rules to `src/lib/styles/`.

---

## 7. Code tab and copy bundles

- Source text: `ShaderDocumentation.tsx:107` fetches `/source-code.json`. That file is `ref:public/source-code.json`, 31.3 MB. Keys: `schemaVersion`, `generatedAt`, `readyIds` (43), `sharedFiles` (8), `components` (43, one per visible id). 160 component files, all with inline `code` and none with `sourceUrl`. 168 files in total, 32,575,403 code bytes, 59 assets.
- File paths in the registry: 157 under `src/shaders`, 8 under `public/landing-pages`, 1 `public/landscape.html`, 1 `public/synthralos-halftone.html`, 1 `scripts/generate-landscape.mjs`. The `public/` pages now live in `static/`, outside the spec's `import.meta.glob('#lib/**/*')`.
- The spec removes `public/source-code.json` (spec :140). The current Svelte sources: `src/lib` has 330 files that are not tests (143 `.svelte`, 104 `.ts`, 67 `.html`), 5,670,853 bytes.
- `SyntaxHighlightedCode.tsx` is a hand-written tokenizer (`tokenizeSyntax`, :103), with no library. Languages: css, glsl, javascript, jsx, markdown, shader-javascript, text, tsx, typescript (:3, :96-101). Others fall back to text. **It has no `svelte` or `html` language.** Sources over 100,000 characters are not highlighted (:17, :258-259).
- `buildCopyBundles.js`:
  - `buildCodeBundle` (:112): markdown with title, import name, variant, runtime and source revision. It has a usage fence (`tsx`). It has every source file in a fence with role, lines, bytes and SHA-256. It ends with an asset table.
  - `buildCopyPrompt` (:153): an "Integrate `<X />` from ThreeUI using its exact source" prompt with variant and brief. It has links to the canonical HTML and the source page. It has a file manifest and rules. It uses `window.location.origin` and `href` from the caller (`ShaderDocumentation.tsx:415-416`).
  - `buildPromptSourceFallback` (:76) and `sourceBundleCandidateIds` (:68) have no caller in `ShaderDocumentation.tsx`.
- `buildSkillMarkdown.js`: returns a fixed `SKILL.md` text from `SKILLS[shader.id]` (43 entries, 181,316 bytes). The texts describe the React sources. The spec does not mention the Skill.md tab or the Copy SKILL.md action.
- The Usage tab text is React JSX for `@designcodeio/threeui` (`ShaderDocumentation.tsx:282-287`). The spec does not say what replaces it.

---

## 8. Media

- Thumbnails: all 104 entries and all 163 variants have one, all `.jpg`, all `https://threeui.com/thumbnails/…`.
- Preview videos: 162 of 163 variants, all `.webm`, all `https://threeui.com/previews/…`. No entry has a `preview` field.
- 344 distinct media URLs.
- Fallback: `BrowsePage.tsx:187-191` falls back to `/previews/${shader.id}.webm` for an item without a preview. That applies to the 13 visible entries without variants and to `play-circle`. It is a local path. Neither `ref:public` nor `static/` has a `previews/` folder (`ls static`). So those hover videos fail on the reference app too.
- `mediaUrls.js`: base URL from `VITE_MEDIA_BASE_URL` (:15), nonce from `VITE_MEDIA_CACHE_NONCE` (:18). `resolvePublicMediaUrl` rewrites only paths that start with `/previews/` or `/thumbnails/` (:1, :23-35). The catalog URLs are absolute, so it changes none of them. Its one use is the SEO default image `/thumbnails/threeui-intro.jpg` (`seo.js:72`), which has no local file. No `.env` file exists in the reference (`ls -a ref: | grep -i env` finds nothing).
- `detailPreviews.ts` (maps a preview to `/previews/detail/*.webm`) has no importer.

---

## 9. npm dependencies of the React shell

From `ref:package.json`:
- Runtime: `three128`, `three165` (components only). Peer: `react`, `react-dom`, `three`.
- Dev: `@vitejs/plugin-react`, `react`, `react-dom`, `typescript`, `vite`, types.
- The shell uses only `react` and `react-dom` (`createPortal` in `Sidebar.tsx:2`, `createRoot` in `main.tsx:2`). No router (routing is hand-written in `routes.js` and `history.pushState`), no highlighter, no icon package (icons are inline SVG in `icons.tsx`).
- Svelte equivalents needed: none. SvelteKit replaces the routing. `createPortal` can become a plain element or a portal attachment.
- `legacy/index.html` loads JetBrains Mono from Google Fonts (:60-65).

---

## 10. Current Svelte site

- `src/routes`: 22 files. `+layout.svelte` (7 lines, renders children only), `+layout.ts` (`prerender = true`, :1), `+page.svelte` (54 lines, a list of dev pages. :10 says "The site shell replaces this page in stage 4"), and 19 files under `src/routes/dev/` (canvas, condensation, dom, iframe, neuform, spark-badge, three).
- `src/app.html` (11 lines): the default template. No theme script, no fonts, no `data-theme`.
- `src/app.d.ts` (6 lines): an empty `App` namespace.
- `vite.config.ts`: `adapter-static` with `strict: true` (:13). No `prerender` settings: no `origin`, no `entries`, no `handleHttpError`. `buildRouteSeo` needs an origin for absolute URLs, and React took it from `window.location.origin` (`seo.js:263`).
- `package.json` imports: `#lib` and `#lib/*` (:40-43).
- `src/site`: does not exist (`ls src/site` gives "No such file or directory").
- `static/` has `threeui-mark.svg` (the favicon) and `robots.txt`.

---

## 11. Parity for the shell

- `tests/parity/pairs.json`: an array of 136 pairs. Fields: `name`, `reference`, `port`, `selector`, `frames`, `random`, `tolerance` (all 136). `props` (106), `settle` (84), `portSelector` (71), `randomGuard` (2), `timeout` (2), `knownDifference` (1), `waitFor` (1).
- **All 136 `port` values start with `/dev/`.** The `reference` values are React detail URLs: 95 with two segments (many are legacy hidden-entry URLs such as `/backgrounds/condensation`), 41 with three.
- The tool compares one component, not a page:
  - Reference side: adds `REFERENCE_CSS`, which hides everything in `.shader-preview` except the component (`run.mjs:35-39`), clicks the Restart button (:138), and screenshots `.shader-preview <selector>` (:139).
  - Port side: opens the dev page with `?w&h&parity=1&props=…` (:151-155), waits for `.dev-stage` (:157), sends `parity:mount` (:163, :173), and screenshots the selector.
  - Both: viewport 1440×900 (:12), frame clock and seeded random (:50-52), GitHub API stubbed (:55-57).
  - `servers.mjs` starts `vite preview` in both folders (:38-49).
- So stage 4 cannot delete `src/routes/dev/` while the pairs point there.
- A page-level pair needs:
  - a full-page or `.app` screenshot mode with no component selector.
  - no `REFERENCE_CSS` and no Restart click.
  - a port URL that is a site route, with no `.dev-stage` wait and no `parity:mount`.
  - masks or frozen values for live parts: the preview canvas, hover videos, view and copy metrics from `localStorage`, the FPS meter, the GitHub count.
  - the same theme and palette in `localStorage` on both sides.

---

## 12. Things that do not fit a simple rewrite

- **Theme before paint.** `legacy/index.html:15-37` already has an inline script. It reads 3 storage keys (`threeui-theme`, `threeui-palette-light`, `threeui-palette-dark`) and sets `data-theme`, `data-scheme` and `data-palette`. The default is dark. The spec names only light, dark and system. **There are 5 palettes per scheme** (`theme.ts:2-12`). Clicking the active button cycles them (`App.tsx:245-266`).
- **Analytics: found.** Google tag `G-5WP9FS3ECK` at `legacy/index.html:4-12`. The spec does not mention it.
- **Keyboard:** Cmd/Ctrl+K opens search, Escape closes search and sidebar (`App.tsx:311-320`). The export menu closes on Escape and outside pointer (`ShaderDocumentation.tsx:456-477`).
- **Scroll:** the page scrolls in `.pane-scroll`, not in the window (`App.tsx:363`). React scrolls it to the top on each path change (:303-305). SvelteKit restores only window scroll, so this needs its own code. The TOC scroll spy also listens on `.pane-scroll` (`ShaderDocumentation.tsx:330-366`).
- **Legacy query URLs:** `?page=`, `?shader=`, `?variant=` on `/` and `/browse` (`routes.js:134-155`). They need a browser-side redirect in the `/` and `/browse` pages, because the spec forbids reading `url.searchParams` during prerender.
- **Capture mode:** `?capture=preview` (`App.tsx:81-129`, :412). The spec does not mention it.
- **Browse state:** the search query and sort live in `useState` (`BrowsePage.tsx:75-77`), not in URL parameters. The spec says filters and sort "stay in URL search parameters". Category and tag are path routes.
- **Per-variant settings:** remembered per `shader:variant` key while the detail page stays mounted (`ShaderDocumentation.tsx:210-213`). The spec says "a variant change replaces the object".
- **Local metrics:** view and copy counts in `localStorage` key `threeui-metrics-v1` (`shaderMetrics.ts:3`). A view counts after mount (`ShaderDocumentation.tsx:290-294`).
- **Registry fetch:** every detail page fetches the 31.3 MB `/source-code.json` to show the bundle size (`ShaderDocumentation.tsx:479-494`).
- **Portals and layout reads:** the sidebar thumbnail tooltip portals to `document.body` (`Sidebar.tsx:230`). The search tooltip measures with `getBoundingClientRect` (`SearchDialog.tsx:88-98`).
- **Popularity order:** a fixed list of 17 ids (`BrowsePage.tsx:41-63`) and the "Recent" order from `communityOrder.ts`.
- **The removed routes fall through:** 6 of them render the Kage detail page today (see 3). Svelte drops them, so they become 404.
- Service worker, `sessionStorage`, `beforeunload`, `history.scrollRestoration`: not found (`grep -rn 'serviceWorker\|webmanifest\|sessionStorage\|beforeunload\|scrollRestoration' legacy/src/App.tsx legacy/src/main.tsx legacy/src/components legacy/index.html` returns nothing).
- The React app runs under `StrictMode` (`main.tsx:8-10`).

---

## Totals

| Area | Files | Lines | Of these, removed parts |
|---|---|---|---|
| Catalog data (`data/*`) | 5 | 17,378 (shaders.tsx 17,277, others 101) | `mainCatalogSummary.ts` 2, `getShaderAccess` 1 |
| Logic modules (`routes`, `seo`, `browseTaxonomy`, `catalogPresentation`, `mediaUrls`, `shaderMetrics`, `theme`, `detailPreviews`) | 8 | 1,171 | `seo.js` branches about 75, `routes.js` about 20 |
| `App.tsx` | 1 | 414 | about 20 lines across the branches in 4 |
| Components `*.tsx` | 18 | 3,046 (ShaderDocumentation 989) | McpDocumentation 188, RightRailPromos 37, UpgradeLink 14 = 239, plus Pro block in InstallationDocumentation (19) |
| Components `*.js` (copy bundles, skills) | 2 | 269 (skills file 181,316 bytes) | none |
| CSS (`styles.css`, `browse-sort-toggle.css`) | 2 | 5,835 | 1,575 lines in rules |
| `legacy/index.html` | 1 | 72 | gtag :4-12 (spec silent) |
| Package entry and boot (`index.ts`, `main.tsx`, `vite-env.d.ts`) | 3 | 118 | replaced, not ported |
| **Shell total** | 40 | **28,303** | |

The spec's "About 3,000 lines" for the shell (spec :24) matches the components alone (3,046). With `App.tsx`, the logic modules and the CSS, the shell is 10,735 lines before the catalog.

---

## Natural seams

Groups of work that share files, in dependency order.

1. **Catalog and logic.** No UI. Everything else imports these files.
   - Files: the `data/shaders.tsx` split script, `data/*.ts`, `routes.js`, `catalogPresentation.js`, `browseTaxonomy.js`.
   - Also: the `buildRouteSeo` half of `seo.js`, `shaderMetrics.ts`, the pure half of `theme.ts`, the `mediaUrls.js` base URL.
2. **Global shell.** Needs 1.
   - Styles: `styles.css` without the 1,575 removed lines.
   - Theme: the script at `legacy/index.html:15-37`, `theme.ts` state, `ThemeButtons`.
   - Layout: the `App.tsx` topbar and grid, `Sidebar`, `BrandMark`, `icons`, `GitHubStars`, `MainContentFooter`.
   - Behavior: `SearchDialog`, keyboard shortcuts, `.pane-scroll` scroll handling.
3. **Routes, SEO and prerender.** Needs 1. The pages render inside 2.
   - Route files and `entries` for the URL kinds in 3.
   - Legacy redirect pages and the query redirect.
   - `<svelte:head>` from `buildRouteSeo`, the 404 page, the prerender origin.
4. **Browse.** Needs 1-3.
   - `BrowsePage`, `browse-sort-toggle.css`, `ShaderTags`.
   - Category and tag pages, thumbnails and hover videos.
5. **Detail page.** Needs 1-3.
   - `loaders.ts` and the preview, with the thumbnail in the server render.
   - Variant picker and per-variant settings.
   - Controls: 5 kinds including range, and `CheckpointSliderControl`.
   - `PreviewFpsMeter`, contract table, pager, TOC.
6. **Code tab, copy bundles and installation.** Needs 5.
   - `SyntaxHighlightedCode`, with a Svelte language.
   - The Svelte source glob and per-entry file lists. The `static/` pages are outside `#lib`.
   - `buildCopyBundles.js`, the Usage text, the Skill.md texts.
   - `InstallationSteps` and the installation page.
7. **Parity move.** Needs 5, and 2-4 for page-level pairs.
   - Move the 136 pairs from `/dev/` pages to site routes, or keep the dev pages.
   - Add page-level pairs.
   - Delete `src/routes/dev/` last.
