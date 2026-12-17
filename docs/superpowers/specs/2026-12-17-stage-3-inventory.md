# Stage 3 inventory: the React components left to port

Measured on 2026-12-17 at commit `d60d60b`, before stage 3 started. Plan 3a moves the Neuform files out of `legacy/`, so later plans find them under `src/lib/neuform/`.

Repo: `/Users/wporoslo/my-dev/others/threeui-svelte`, at commit `d60d60b`. Every path below is under `legacy/src/shaders/` unless it starts with `legacy/`, `static/` or `src/`. All line counts come from `wc -l`.

## 0. What `legacy/src/index.ts` exports

- `legacy/src/index.ts` has **103 `export` lines, and all 103 are components**. It has no type exports and no other exports. Line 2 is the only other statement: `import "./shaders/community.css"` (a side-effect CSS import, not an export).
- The generator is `git show 68802d5:scripts/generate-library-entry.mjs`. It reads `legacy/src/data/shaders.tsx` (17,277 lines) with two regexes:
  - lazy: `import("../shaders/…").then((module) => ({ default: module.X }))`. This matches 100 exports.
  - eager: `import { X as CommunityRendererN } from "../shaders/…"`. This matches 2 exports: `PredictiveArcCanvas` and `LiquidFormBackground`.
  - One hard-coded "compatibility export": `SkeuomorphicToggle` → `./shaders/neuform-isolated/NeuformBatchEffects`. It is not in the catalog.
  - It writes `src/package-components/X.ts` = `export { X } from "../shaders/<path>"`. **The export resolves by the catalog path, not by the name.** I re-ran both regexes. The 103 names match `index.ts` exactly, with no extra and no missing names.
- **Ported already (3):** CondensationBackground, SparkBadge, OrbitalSphereBackground. **Left to port: 100.**

### Name traps: the same name defined in more than one file

| Export | Real wrapper (from the catalog path) | Different symbol with the same name |
|---|---|---|
| `PredictiveArcCanvas` | `predictive-arc/PredictiveArcCollection.tsx:56` (the 8-variant collection) | `predictive-arc/PredictiveArcCanvas.tsx:101` (the 4-variant core, used inside the collection) |
| `ConstellationField` | `constellation-field/ConstellationField.tsx:40` (8-variant switch) | `neuform-isolated/NeuformBatchEffects.tsx:913` (a single effect, imported as `ConstellationFieldRenderer`) |
| `WovenCloth` | `woven-cloth/WovenCloth.tsx:87` (4 variants) | `neuform-isolated/NeuformCraftEffects.tsx:263` (the `"woven-cloth"` variant only) |
| `DarkGlassButton` (not exported from the index) | `section-elements/SectionElements.tsx:38` | `rectangle-buttons/RectangleButtons.tsx:683` (alias of `RectangleButtons`) |

## Legend

- **Technique** is classified from the wrapper's own code. The `getContext` and pointer code inside the Neuform HTML sources runs inside the iframe, so those exports count as iframe-raw.
  - `iframe-raw`: a `?raw` HTML import (or a JS string) passed to the iframe as `srcdoc`.
  - `iframe-url`: `<iframe src>` that loads a page from `static/`.
  - `canvas2d`: a 2D canvas context.
  - `webgl-raw`: `getContext("webgl")` without Three.js.
  - `three`: Three.js.
  - `dom-css`: plain DOM and CSS.
- **NB / NI / NC** are the three Neuform iframe host modules. Each one builds a "focused" `srcdoc` from an authored HTML page, has an `isolate()` script, and wraps it in a `createEffectComponent` factory. Each module is shared by many exports:
  - NB = `neuform-isolated/NeuformBatchEffects.tsx` (949 lines). Host `NeuformBatchEffect` at :807 and factory at :907. Defaults `NEUFORM_BATCH_DEFAULTS` at :70. Live `{type:"threeui-controls"}` postMessage at :863. Injected clock and RAF wrap at :725-768. Automatic light/dark mode by `prefers-color-scheme` at :110-130. The iframe has `sandbox="allow-scripts"` at :892.
  - NI = `neuform-isolated/NeuformIsolatedEffects.tsx` (1,367 lines). Host `NeuformIsolatedEffect` at :1181 and factory at :1280. Defaults `NEUFORM_ISOLATED_DEFAULTS` at :92. Live `{threeuiRuntime}` postMessage at :1246-1254. Optional pointer-hover handshake (`trackPointerHover`) at :1207-1244, which only GalleryHeading turns on (:1358). Per-effect `transformSource` hooks at :210-780. `sandbox="allow-scripts"` at :1265.
  - NC = `neuform-isolated/NeuformCraftEffects.tsx` (268 lines). Host `NeuformCraftEffect` at :216 and factory at :256. Defaults `NEUFORM_CRAFT_DEFAULTS` at :37. No postMessage. Injects a reduced-motion `@media` rule at :159. `sandbox="allow-scripts"` at :241.
  - All three apply hue, saturation and brightness as a CSS `filter` on the iframe.
- "Sources" means `neuform-isolated/sources/<name>.html`.
- Most self-written wrappers pause off-screen. They use `IntersectionObserver` plus `visibilitychange`, and canvas wrappers add a `ResizeObserver`. When a component differs, its row says so.

---

## 1. Phase 1: iframe components (75 to port, plus SparkBadge already done)

### 1a. Neuform factory exports, iframe-raw (46)

Each row is one line in a host module plus one HTML source. "Special" lists only what differs from the host's normal behavior.

| Export | Wrapper file:line | Host | Source HTML (lines) | Defaults | Special |
|---|---|---|---|---|---|
| AmberHalftone | NB:919 | NB | amber-halftone (330) | NEUFORM_BATCH_DEFAULTS | Three.js clock in the source patched for speed (NB:330-331) |
| ConnectivityGraph | NB:944 | NB | connectivity-graph (268) | NEUFORM_BATCH_DEFAULTS | |
| DefenseLines | NB:947 | NB | defense-lines (231) | NEUFORM_BATCH_DEFAULTS | |
| DiagnosticsPanel | NB:933 | NB | diagnostics-panel (386) | DIAGNOSTICS_PANEL_DEFAULTS (NB:928) | 3 variants (layers/nodes/flow, NB:342-367) share one source, `patchDiagnosticsPanel` NB:162 |
| FlowField | NB:918 | NB | flow-field (307) | NEUFORM_BATCH_DEFAULTS | |
| FluxVortex | NB:916 | NB | flux-vortex (429) | NEUFORM_BATCH_DEFAULTS | |
| GatewayFlow | NB:943 | NB | gateway-flow (247) | NEUFORM_BATCH_DEFAULTS | |
| InterfaceLines | NB:945 | NB | interface-lines (324) | NEUFORM_BATCH_DEFAULTS | |
| ParticleDrift | NB:914 | NB | particle-drift (284) | NEUFORM_BATCH_DEFAULTS | |
| ParticleNetwork | NB:915 | NB | particle-network (260) | NEUFORM_BATCH_DEFAULTS | |
| SkeuomorphicToggle | NB:941 | NB | skeuomorphic-toggle (163) | NEUFORM_BATCH_DEFAULTS | the generator's compatibility export, not in the catalog |
| TopoField | NB:949 | NB | topo-field (297) | NEUFORM_BATCH_DEFAULTS | |
| WireframeForms | NB:946 | NB | wireframe-forms (356) | NEUFORM_BATCH_DEFAULTS | `patch()` picks a variant, NB:574 (`resolveWireframeVariant` NB:94) |
| AudioWordmark | NI:1326 | NI | audio-wordmark (389) | NEUFORM_ISOLATED_DEFAULTS | `transformAudioWordmarkSource` NI:765 |
| CloudField | NI:1364 | NI | strata-cloud (470) | NEUFORM_ISOLATED_DEFAULTS | |
| DataField | NI:1365 | NI | vertex-9 (243) | NEUFORM_ISOLATED_DEFAULTS | |
| DimensionalField | NI:1363 | NI | vanguard-dimensional (385) | NEUFORM_ISOLATED_DEFAULTS | |
| DotBorderButton | NI:1317 | NI | dot-border-button (395) | NEUFORM_ISOLATED_DEFAULTS | `transformDotBorderButtonSource` NI:315 |
| ExpanseField | NI:1286 | NI | digital-expanse (302) | NEUFORM_ISOLATED_DEFAULTS | |
| FloatingDotsCta | NI:1315 | NI | floating-dots-cta (342) | NEUFORM_ISOLATED_DEFAULTS | |
| GalleryHeading | NI:1327 | NI | gallery-heading (520) | GALLERY_HEADING_DEFAULTS (NI:205) | Rewrites large blocks of the source with regexes (NI:347-750). Font, weight and size go by postMessage, not by a rebuild (NI:341-345). Pointer-hover handshake (NI:1358). Alias `GradientCollection` NI:1362 |
| GenerateButton | NI:1321 | NI | generate-button (525) | NEUFORM_ISOLATED_DEFAULTS | |
| GlassmorphismCta | NI:1320 | NI | glassmorphism-cta (151) | NEUFORM_ISOLATED_DEFAULTS | |
| GradientBeamCta | NI:1323 | NI | gradient-beam-cta (150) | NEUFORM_ISOLATED_DEFAULTS | |
| GradientCta | NI:1318 | NI | gradient-cta (126) | NEUFORM_ISOLATED_DEFAULTS | |
| GradientPillButton | NI:1322 | NI | gradient-pill-button (139) | NEUFORM_ISOLATED_DEFAULTS | `transformGradientPillButtonSource` NI:299 |
| IgnitionButton | NI:1307 | NI | ignition-terminal (318) | NEUFORM_ISOLATED_DEFAULTS | |
| InductionButton | NI:1308 | NI | valence-core (371) | NEUFORM_ISOLATED_DEFAULTS | |
| LaunchButton | NI:1316 | NI | launch-button (126) | NEUFORM_ISOLATED_DEFAULTS | |
| LogicCoreField | NI:1306 | NI | platform-core (363) | NEUFORM_ISOLATED_DEFAULTS | |
| ParticleWordmark | NI:1325 | NI | epilude-footer (444) | NEUFORM_ISOLATED_DEFAULTS | `transformEpiludeWordmarkSource` NI:752 |
| PerformanceGauges | NI:1302 | NI | performance-gauges (802) | PERFORMANCE_GAUGES_DEFAULTS (NI:1297) | 4 variants (tachometer/speedometer/boost/power, NI:805-823) share one source |
| PlasmaButton | NI:1309 | NI | aetheris-labs (334) | NEUFORM_ISOLATED_DEFAULTS | |
| SlidingTextCta | NI:1314 | NI | sliding-text-cta (132) | NEUFORM_ISOLATED_DEFAULTS | |
| SpinningBorderButton | NI:1319 | NI | spinning-border-button (135) | NEUFORM_ISOLATED_DEFAULTS | |
| TactileButton | NI:1310 | NI | nexus-tactile (361) | NEUFORM_ISOLATED_DEFAULTS | |
| ThinkingButton | NI:1311 | NI | thinking-button (300) | NEUFORM_ISOLATED_DEFAULTS | `transformThinkingButtonSource` NI:210. Alias `UploadingButton` NI:1313 |
| ThreeUIIntro | NI:1324 | NI | creator-studio-intro (1,170) | NEUFORM_ISOLATED_DEFAULTS | Intro wordmark script inside `isolate()` reads reduced motion (NI:1133-1150) |
| TopologyField | NI:1366 | NI | nexus-topology (307) | NEUFORM_ISOLATED_DEFAULTS | |
| VoidField | NI:1367 | NI | void-protocol (357) | NEUFORM_ISOLATED_DEFAULTS | |
| EmberStorm | NC:267 | NC | aeonix-ember-storm (465) | NEUFORM_CRAFT_DEFAULTS | |
| EngravedCertificate | NC:268 | NC | kinetic-lathe-certificate (576) | NEUFORM_CRAFT_DEFAULTS | |
| FluidFieldBackground | NC:265 | NC | aura-ui-fluid (419) | NEUFORM_CRAFT_DEFAULTS | |
| HalftoneFlow | NC:266 | NC | nexus-unified-flow (281) | NEUFORM_CRAFT_DEFAULTS | |
| NebulaBackground | NC:264 | NC | julian-vance-nebula (324) | NEUFORM_CRAFT_DEFAULTS | |
| NeonTypography | NC:262 | NC | glassblown-neon (444) | NEUFORM_CRAFT_DEFAULTS | `animatedTypographySource` NC:101 |

Effects that the 103 exports do not include, but that collections need. The port must build them too:

| Effect | Defined at | Source | Used by |
|---|---|---|---|
| StarPortal | NI:1287 | imaginie-starfield (396) | ShaderButtons |
| PortalField | NB:917 | portal-field (362) | PortalFieldCollection |
| MatrixField | NB:942 | matrix-field (371) | LaserCollection |
| SignalParticles | NB:940 | signal-particles (272) | PredictiveArcCanvas (core) |
| OverrideGrid | NB:948 | override-grid (257) | PredictiveArcCanvas (core) |
| WovenCloth (Neuform) | NC:263 | lumina-weavers-cloth (369) | WovenCloth `"woven-cloth"` variant |
| ConstellationField (Neuform) | NB:913 | constellation-field (324) | ConstellationField `"constellation-field"` variant |

All 53 files in `neuform-isolated/sources/` are imported: NB imports 18, NI imports 28, NC imports 7. Together they are 18,399 lines.

### 1b. Other iframe components (29)

| Export | Wrapper file:line (lines) | Technique | Helper and source files (lines) | Defaults | Special |
|---|---|---|---|---|---|
| ConstellationField | constellation-field/ConstellationField.tsx:40 (43) | iframe-raw (via NB) | NB | NEUFORM_BATCH_DEFAULTS (via NB) | Synchronous switch over 8 NB effects (:29-38) |
| ShaderButtons | shader-buttons/ShaderButtons.tsx:45 (56) | iframe-raw (via NI) | NI | NEUFORM_ISOLATED_DEFAULTS (via NI) | `React.lazy` + `Suspense` over 6 NI effects (:25-42), including the hidden StarPortal. Alias `"uploading-button"` maps to `"thinking-button"` (:21) |
| WovenCloth | woven-cloth/WovenCloth.tsx:87 (94) | iframe-raw | woven-cloth-atelier.html (487), woven-cloth-iridescent.html (551), woven-cloth-washi.html (481), NC | NEUFORM_CRAFT_DEFAULTS (imported :4), WOVEN_CLOTH_VARIANTS :12 | `"woven-cloth"` uses the NC host. The other 3 variants use a local `CompanionCloth` iframe (:60-85) |
| BrandOrbs | brand-orbs/BrandOrbs.tsx:182 (249) | iframe-raw | sources/brand-orbs-v2.html (2,505) | BRAND_ORBS_DEFAULTS :48, BRAND_ORB_VARIANTS :5 | postMessage `brand-orbs-controls` (:205). Automatic dark mode from `prefers-color-scheme` (:97-112) |
| CharacterCarousel | character-carousel/CharacterCarousel.tsx:89 (169) | iframe-raw | sources/character-filmstrip.html (443), sources/character-wave.html (520) | CHARACTER_CAROUSEL_DEFAULTS :20 | postMessage `character-carousel-controls` (:109). Variant `filmstrip`/`wave` |
| CharacterFilmstrip | character-carousel/CharacterCarousel.tsx:163 | iframe-raw | same as CharacterCarousel | same | `variant="filmstrip"` |
| CharacterWave | character-carousel/CharacterCarousel.tsx:167 | iframe-raw | same as CharacterCarousel | same | `variant="wave"` |
| ElementsBackground | elements/ElementsBackground.tsx:280 (357) | iframe-raw | sources/elemental-marks.html (860) | ELEMENTS_DEFAULTS :22, ELEMENT_VARIANTS :5 | postMessage `elements-controls` (:304) |
| GenerativeTree | elements/GenerativeTree.tsx:103 (174) | iframe-raw | sources/generative-tree.html (598) | GENERATIVE_TREE_DEFAULTS :17 | postMessage `generative-tree-controls` (:122) |
| ElementsCollection | elements/ElementsCollection.tsx:37 (62) | collection | ElementsBackground, GenerativeTree, CondensationBackground (already ported) | (from members) | lazy over water/lightning/fire, condensation, generative-tree |
| LiquidMetalButton | liquid-metal-button/LiquidMetalButton.tsx:153 (266) | iframe-raw | liquid-metal-button.html (895) | none (props inline) | Two-way postMessage: it sends `{liquidMetalButton:{text,…}}` (:188) and listens for a click message from the frame that calls `onClick` (:233) |
| SemanticBloom | semantic-bloom/SemanticBloom.tsx:114 (184) | iframe-raw | sources/design-f0ebbe02-….html (486) | SEMANTIC_BLOOM_DEFAULTS :14 | postMessage `semantic-bloom-controls`, including `text` (:130). Reduced motion is injected into the document (:72) |
| TextPathStudies | text-path-studies/TextPathStudies.tsx:300 (326) | iframe-raw | sources/text-on-a-path.html (474), sources/text-on-a-path-ii.html (1,316) | TEXT_PATH_STUDY_DEFAULTS :40 | Builds the document per variant (6 studies). Scale is a CSS transform. No postMessage |
| BallStudy | text-path-studies/TextPathStudies.tsx:324 | iframe-raw | same | same | fixed variant |
| ClothStudy | text-path-studies/TextPathStudies.tsx:316 | iframe-raw | same | same | fixed variant |
| MorphingGlyphCloud | text-path-studies/TextPathStudies.tsx:312 | iframe-raw | same | same | fixed variant |
| OutlineTypeflow | text-path-studies/TextPathStudies.tsx:308 | iframe-raw | same | same | fixed variant |
| RippleStudy | text-path-studies/TextPathStudies.tsx:320 | iframe-raw | same | same | fixed variant (GlobeStudy :304 is the default and is not exported) |
| UplinkLoader | uplink-loader/UplinkLoader.tsx:10 (44) | iframe-raw | uplink-loader.html (370) | none | no controls |
| SylvaLivingWorldScene | sylva-living-world/SylvaLivingWorldScene.tsx:12 (12 lines, 4,077 bytes) | iframe-raw | sources/inner-green-3d.html (4,304), sources/inner-green-assets/three.min.js (6 lines, **608,081 bytes**, inlined into the srcdoc) | SYLVA_LIVING_WORLD_VARIANTS :4 | Three.js runs **inside** the iframe. Reduced motion rebuilds the document and remounts (`key`). The source matches `static/landing-pages/inner-green-3d.html` byte for byte (`cmp` reports no difference) |
| Sketchbook | sketchbook/Sketchbook.tsx:9 (28) | **iframe-raw** (not a URL load) | sketchbookDocument.js (12 lines, **49,373 bytes**, an HTML string) | none, `assetBaseUrl="/sketchbook/"` :10 | `srcdoc` built by `createSketchbookDocument(assetBaseUrl)`. Images and fonts load from `static/sketchbook/` (17 files, about 8.6 MB) |
| JapaneseTowerLandscape | japanese-tower/JapaneseTowerLandscape.tsx:21 (52) | iframe-url | `static/japanese-tower.html` (3,418 lines, 2.4 MB) | none, TOWER_COUNTRIES :3 | `sourceUrl="/japanese-tower.html"`. Adds a `country` query parameter |
| `LandscapeScene` | `landscape/LandscapeScene.tsx:22` (56) | iframe-url | `static/landscape.html` (3,450 lines, 2.4 MB) | none, `LANDSCAPE_VARIANTS` :3 | `sourceUrl="/landscape.html"`. Adds `?variant&time&weather`. Remounts per variant (`key`) |
| KoiStudies | koi-studies/KoiStudies.tsx:10 (45) | iframe-url | `static/synthralos-halftone.html` (1,624 lines, **16.8 MB**) | none | URL **hard-coded** (`KOI_STUDIES_SOURCE_URL` :3). **No `sourceUrl` prop**. The spec's list of URL-loaded components leaves it out |
| BestsellersBookShowcase | landing-pages/LandingPages.tsx:26 (28) | iframe-url | landing-pages/pageTypography.ts (377), landing-pages/pageRecipes.ts (442), `static/landing-pages/bestsellers-book-showcase.html` (1,871 lines, 3.5 MB) | recipe BESTSELLERS_TYPOGRAPHY | See "Landing pages" below |
| CompleteShelfLandingPage | landing-pages/LandingPages.tsx:25 | iframe-url | same helpers, `static/landing-pages/complete-shelf-v2.html` (5,932 lines) | recipe COMPLETE_SHELF_TYPOGRAPHY | same |
| KageLandingPage | landing-pages/LandingPages.tsx:24 | iframe-url | same helpers, `static/landing-pages/kage.html` (4,821 lines) | recipe KAGE_TYPOGRAPHY | same |
| MengToSketchbookLandingPage | landing-pages/LandingPages.tsx:27 | iframe-url | `static/landing-pages/meng-to-sketchbook.html` (1,037 lines) | none (no typography) | Bare `LandingPageFrame` |
| SylvaHero | landing-pages/LandingPages.tsx:28 | iframe-url | same helpers, `static/landing-pages/inner-green-3d.html` (4,304 lines) | recipe SYLVA_TYPOGRAPHY | same page as SylvaLivingWorldScene's source |

**Landing pages.** `LandingPageFrame` (LandingPages.tsx:9) is the **only** iframe that uses `allow-same-origin` (sandbox at :7, also with `allow-downloads allow-forms allow-modals allow-popups`). `applyPageCustomization` writes CSS and a Google Fonts `<link>` straight into `contentDocument` (pageTypography.ts:348-352). The `fonts.googleapis.com` URL is built at pageTypography.ts:200-203. A postMessage bridge for opaque `srcDoc` frames is at pageTypography.ts:295-337. Each wrapper takes a `srcDoc` prop as an alternative to `sourceUrl` (LandingPages.tsx:5, :14).

---

## 2. Phase 2: canvas and raw WebGL (10)

| Export | Wrapper file:line (lines) | Technique | Three alias | Helper files (lines) | Defaults | Special |
|---|---|---|---|---|---|---|
| BellFieldBackground | bell-field/BellFieldBackground.tsx:9 (28) | **webgl-raw + canvas2d** (2 canvases, :12) | none | bellFieldShaders.ts (73) | BELL_FIELD_DEFAULTS :5 | pointermove and pointerdown "strike" (:24). The whole component is minified onto a few long lines |
| StreamConvergenceBackground | stream-convergence/StreamConvergenceBackground.tsx:8 (22) | webgl-raw | none | streamConvergenceShaders.ts (53) | STREAM_CONVERGENCE_DEFAULTS :5 | |
| RibbonFieldBackground | ribbon-field/RibbonFieldBackground.tsx:8 (22) | webgl-raw | none | ribbonFieldShaders.ts (76) | RIBBON_FIELD_DEFAULTS :5 | pointermove (:18) |
| LiquidFormBackground | liquid-form/LiquidFormBackground.tsx:27 (84) | webgl-raw | none | liquidFormShaders.ts (137) | LIQUID_FORM_DEFAULTS :16 | pointermove (:78). Imported eagerly by the catalog |
| CrtBackground | crt/CrtBackground.tsx:8 (12) | **webgl-raw + canvas2d** (crtRenderer.ts:25) | none | crtRenderer.ts (62), crtScreens.ts (396), crtShaders.ts (115) | CRT_DEFAULTS crtRenderer.ts:6, CRT_VARIANTS :4 | Text screens drawn in 2D and uploaded as a texture |
| TypographyVortexCanvas | typography-vortex/TypographyVortexCanvas.tsx:27 (54) | canvas2d | none | typographyVortexRenderer.ts (482) | TYPOGRAPHY_VORTEX_DEFAULTS :16 | Pointer enter, move, leave and down (renderer :462-465). Reduced motion (:74). `willReadFrequently` (:71). Fonts (4 hits). Uses community.css `.typography-vortex-component*` |
| PredictiveArcCanvas | **predictive-arc/PredictiveArcCollection.tsx:56** (78) | collection: canvas2d + webgl-raw + iframe | none | PredictiveArcCanvas.tsx (127), predictiveArcRenderer.ts (112), data-pixel-arc/DataPixelArcCanvas.tsx (43), data-pixel-arc/dataPixelArcRenderer.ts (106), RibbonField, NB, NI, NC | PREDICTIVE_ARC_DEFAULTS predictiveArcRenderer.ts:15, DATA_PIXEL_ARC_DEFAULTS dataPixelArcRenderer.ts:15 | 8 variants: predictive and data-pixel (canvas2d), signal-particles and override-grid (NB), ribbon-field (webgl), void-field (NI), halftone-flow (NC), amber-halftone (NB). Imported eagerly by the catalog |
| GlobeCollection | globe/GlobeCollection.tsx:6 (8) | **webgl-raw + canvas2d** (EnergyOrb) | none | energy-orb/EnergyOrb.tsx (252), energy-orb/energyOrbShaders.ts (106) | ENERGY_ORB_DEFAULTS EnergyOrb.tsx:21 | One variant, `energy-orb`. Lazy. Reduced motion (EnergyOrb :128) |
| LaserCollection | laser/LaserCollection.tsx:22 (38) | collection: webgl-raw + iframe | none | LaserVariants.tsx (250), laserShaders.ts (218), NB (MatrixField) | LASER_VARIANT_DEFAULTS LaserVariants.tsx:25 | Default variant `matrix-field` is an NB iframe. LaserVariants has pointer move and leave (:213-214) and reduced motion (10 hits) |
| PortalFieldCollection | portal-field/PortalFieldCollection.tsx:64 (87) | collection: iframe + webgl-raw | none | BellField, StreamConvergence, NB (PortalField, FlowField), NI (CloudField) | (from members) | 5 lazy variants |

---

## 3. Phase 3: DOM and CSS (6)

| Export | Wrapper file:line (lines) | Technique | Helper files (lines) | Defaults | Special |
|---|---|---|---|---|---|
| CircleButtons | circle-buttons/CircleButtons.tsx:65 (115) | dom-css | circle-buttons.css (416) | CIRCLE_BUTTON_DEFAULTS :22 | `onClick` |
| LumenCta | lumen-cta/LumenCta.tsx:39 (80) | dom-css | lumen-cta.css (123) | LUMEN_CTA_DEFAULTS :23 | `sources/lumen.html` (720) is **not imported**, only a CSS comment names it (lumen-cta.css:29) |
| EditorialIntroSection | section-elements/SectionElements.tsx:46 (105) | dom-css | section-elements.css (592), assets/testimonials-illustration.svg (178), -keyboard.svg (29), -dots.svg (84) | none | SVGs loaded by `new URL(…, import.meta.url)` (:5-7) |
| NewsletterFooterSection | section-elements/SectionElements.tsx:74 | dom-css | same as EditorialIntroSection | none | Form state (`useState`, `FormEvent`) |
| RectangleButtons | rectangle-buttons/RectangleButtons.tsx:650 (687) | collection: dom-css + iframe | LumenCta, NI (10 buttons), SectionElements `DarkGlassButton` | (members) | It has 22 variants. `dark-pill` comes from SectionElements. Two are Lumen variants. Ten are NI iframe buttons. **Nine are inline "page button" variants**, rendered with an injected `<style>{SELECTED_PAGE_BUTTON_STYLES}</style>` (:112-585, :644) that has its own `prefers-reduced-motion` block (:578) |
| TextAnimationCollection | article-headings/TextAnimationCollection.tsx:53 (96) | collection: dom-css + iframe | ArticleHeadings.tsx (56), articleHeadingDecode.ts (95), NC (NeonTypography), NI (ThreeUIIntro, ParticleWordmark, AudioWordmark) | ARTICLE_HEADINGS_DEFAULTS ArticleHeadings.tsx:14 | Text-decode animation in JS. Reduced motion (articleHeadingDecode.ts:20). Uses community.css `.article-headings-component*` (lines 4-512) |

---

## 4. Phase 4: small Three.js scenes (7, plus OrbitalSphereBackground already done)

| Export | Wrapper file:line (lines) | Technique | Three alias | Helper files (lines) | Defaults | Special |
|---|---|---|---|---|---|---|
| DotMatrixBackground | dot-matrix/DotMatrixBackground.tsx:6 (19) | three | `three128` (:2) | dotMatrixShaders.ts (34) | DOT_MATRIX_DEFAULTS :5 | pointermove (:16) |
| EmeraldHorizonBackground | emerald-horizon/EmeraldHorizonBackground.tsx:7 (21) | three | `three128` (:2) | emeraldHorizonShaders.ts (42) | EMERALD_HORIZON_DEFAULTS :6 | |
| WarpFieldBackground | warp-field/WarpFieldBackground.tsx:5 (9) | **three + canvas2d** (2D tiles as textures, renderer :126-380) | `three128` (warpFieldRenderer.ts:1) | warpFieldRenderer.ts (487) | WARP_FIELD_DEFAULTS warpFieldRenderer.ts:7, WARP_FIELD_VARIANTS :3 | 4 variants (streaks/letters/keycaps/hyperspace) |
| StructureFlowCollection | structure-flow/StructureFlowCollection.tsx:92 (144) | collection: three + iframe | `three128` (structureFlowRenderer.ts:1) | StructureFlowBackground.tsx (20), structureFlowRenderer.ts (46), three128.d.ts (4), EmeraldHorizon, DotMatrix, OrbitalSphere (ported), NI ×5, NC ×3, NB ×1 | STRUCTURE_FLOW_DEFAULTS structureFlowRenderer.ts:4, STRUCTURE_FLOW_VARIANTS :11 | 13 lazy variants. Only 4 of them are Three.js |
| Gallery | gallery/Gallery.tsx:37 (204) | three | **`three`** (:2) | gallery.css (17), assets/gallery-1…5.webp (binary, 5 files) | GALLERY_DEFAULTS :24 | `TextureLoader` with `new URL(…, import.meta.url)` webp files (:6-10, :69). Reduced motion (:76) |
| SkeuomorphicToggleCollection | skeuomorphic-toggle/SkeuomorphicToggleCollection.tsx:50 (87) | **collection with 4 techniques** | **`three`** (glassToggleScene.ts:1) | `ModernToggle.tsx (165) + modern-toggle.css (216)`. `GlassToggle.tsx (178) + glass-toggle.css (108) + glassToggleScene.ts (662)`. `ShaderToggle.tsx (179) + shader-toggle.css (108) + shaderToggleScene.ts (199) + shaderToggleGlsl.ts (298)`. `toggleMode.ts (45)`. NB (SkeuomorphicToggle). | MODERN_TOGGLE_DEFAULTS ModernToggle.tsx:20, GLASS_TOGGLE_DEFAULTS GlassToggle.tsx:22, SHADER_TOGGLE_DEFAULTS ShaderToggle.tsx:22, SKEUOMORPHIC_TOGGLE_VARIANTS :5 | Variants: `skeuomorphic-toggle` (NB iframe), `modern` (dom-css), `glass` (three + canvas2d textures), `shader` (webgl-raw). Pointer move and leave on glass and shader. `toggleMode.ts` follows `prefers-color-scheme` (:13-31) |
| AnimatedTopDock | animated-top-dock/AnimatedTopDock.tsx:185 (339) | **dom-css + webgl-raw + three** | `three128` (glassParticleField.ts:1) | topDockController.ts (256), retroPixelField.ts (182), glassParticleField.ts (321) | ANIMATED_TOP_DOCK_DEFAULTS :31, ANIMATED_TOP_DOCK_VARIANTS :4, RETRO_PIXEL_DEFAULTS retroPixelField.ts:8, GLASS_PARTICLE_DEFAULTS glassParticleField.ts:12 | 4 variants: `sable` and `modern` are DOM, `retro` loads a raw WebGL field by dynamic `import()` (:202), `glass` loads a three128 field the same way (:211). Pointer, focus, keyboard and click (controller :229-237). `matchMedia` for reduced motion and `(hover:hover)` (:40-41). `document.fonts` (:221). Uses community.css `.animated-top-dock*` and `.atd-*` (about lines 377-1268, the largest block in that file) |

---

## 5. Phase 5: bookshelf and temple night (2)

| Export | Wrapper file:line (lines) | Technique | Three alias | Helper files (lines) | Defaults | Special |
|---|---|---|---|---|---|---|
| BookshelfScene | bookshelf/BookshelfScene.tsx:14 (114) | three + canvas2d (14 `getContext("2d")`) | **`three165`** (bookshelfRenderer.js:9) | bookshelfRenderer.js (4,241 lines, **863,153 bytes**: cover atlas and wood texture inlined as 2 `data:image` URIs, `new Image()` at :267 and :271), vendored add-ons three165/OrbitControls.js (1,536), RoomEnvironment.js (148), RoundedBoxGeometry.js (159), RectAreaLightUniformsLib.js (83) | none | A generated file ("Do not edit by hand", with SHA-256 headers, :1-8). Pointer, wheel, click and keydown (:4163-4191). `webglcontextlost` (:4179). `visibilitychange` (:4061, :4183). Reduced motion (:308). `document.fonts` (:4086). Ready and error callbacks drive the "loading/ready/unavailable" state (wrapper :27-40) |
| TempleNightScene | temple-night/TempleNightScene.tsx:5 (9 lines, 3,389 bytes) | three + canvas2d (34 `getContext` hits) | **`three`** (templeNightRenderer.js:6) | templeNightRenderer.js (2,536 lines, 124,050 bytes) | none | Wrapper minified. Pointer enter, move and leave, blur, and `visibilitychange` (wrapper :7). `matchMedia` for reduced motion and `(hover: none)` (renderer :13-14) |

The spec says the bare `three` alias is r149 (spec line 37). I did not check that version. Today `package.json:100` pins `three` to `^0.187.0`, with `three128` (`npm:three@^0.128.0`) at :101 and `three165` (`npm:three@^0.165.0`) at :102.

---

## 6. Totals per phase (text lines, each file counted once)

Each file is assigned to the first phase that needs it. Shared host modules (NB, NI, NC) count in Phase 1 only. Later collections reuse them at no added cost.

| Group | Exports | Files | Lines to port | Breakdown |
|---|---|---|---|---|
| Phase 1: iframe | 75 | 92 | **38,355** | TS/TSX/JS code: 5,666 lines. NB, NI and NC are 2,584 of these. HTML: 32,689 lines. The Neuform sources are 18,399 of these, and the Sylva copy of a static page is 4,304. three.min.js counts as 6 lines but is 608 KB. sketchbookDocument.js counts as 12 lines but is 49 KB. |
| Phase 2: canvas and raw WebGL | 10 | 26 | **3,041** | .tsx 1,105 + .ts 1,936 |
| Phase 3: DOM and CSS | 6 | 13 | **2,656** | .tsx 1,139 + .ts 95 + .css 1,131 + .svg 291 |
| Phase 4: small Three.js | 7 | 32 | **4,390** (+ 5 webp files) | .tsx 1,365 + .ts 2,576 + .css 449 |
| Phase 5: bookshelf and temple night | 2 | 4 | **6,900** | renderers 6,777 (bookshelf 4,241, temple 2,536) + wrappers 123 |
| Phase 5: vendored three165 add-ons | none | 4 | 1,926 | Do not port these. When the scene moves to the current Three.js, import them from `three/examples/jsm` instead. |
| Already ported (legacy files left) | 3 | 4 | 88 | |
| Shared | none | 2 | 1,271 | community.css (+ fonts/fragment-mono.woff2, binary) |
| Dead (not imported) | none | 3 | 5,019 | japanese-tower/Towers.html (3,387), lumen-cta/sources/lumen.html (720), spark-badge/spark-badge.html (912, which differs from `static/spark-badge.html` from line 19 on) |
| **Sum** | **103** | **180** | 63,646 text + 4,473 (`wc -l` of the 6 binaries) = **68,119** | This equals `wc -l` over all of `legacy/src/shaders` |

Phase 1 by kind: the 46 Neuform exports cost about 2,584 lines of host code plus 18,399 lines of HTML. The other 29 wrappers cost about 3,082 lines of TS/TSX/JS plus 14,290 lines of HTML.

The `static/` pages that the iframe-url components load stay in place (spec line 110) and are not counted above. Total `static/` size is 46 MB. The pages are these:

- `japanese-tower.html` (3,418 lines)
- `landscape.html` (3,450 lines)
- `synthralos-halftone.html` (1,624 lines, 16.8 MB)
- `spark-badge.html` (766 lines)
- the 5 landing pages (1,037 to 5,932 lines each)
- `sketchbook/` (17 asset files)

---

## 7. Shared helpers and who uses them

There is **no shared hooks or utils folder** in `legacy/src/shaders`. Each wrapper writes its own `useEffect`, observers and `clamp`. These are the shared pieces:

| Helper | Lines | Used by |
|---|---|---|
| `community.css` (imported by `legacy/src/index.ts:2` and `legacy/src/main.tsx:4`) | 1,271 | `.threeui-background` (:11-154) is the base class for 31 wrapper files: `TextAnimationCollection, BellField, CharacterCarousel, Condensation, Crt, DataPixelArc, DotMatrix, ElementsBackground, ElementsCollection, GenerativeTree, EmeraldHorizon, EnergyOrb, Gallery, GlobeCollection, KoiStudies, LandingPages, LaserCollection, LaserVariants, LiquidForm, OrbitalSphere, PortalFieldCollection, PredictiveArcCanvas, PredictiveArcCollection, RibbonField, SemanticBloom, SkeuomorphicToggleCollection, StreamConvergence, StructureFlowBackground, StructureFlowCollection, SylvaLivingWorld, WarpField`. The component sections are `text-path-study (3-120), article-headings (4-512), animated-top-dock and atd-* (5-1268), typography-vortex (6-372), landscape-scene (7-59), japanese-tower-landscape (8-37), liquid-metal-button (9-85), spark-badge (10-107), condensation (137), predictive-arc and data-pixel-arc (141-142), temple-night (162-186), bookshelf (196-228), sketchbook (198-251)`. The @font-face for fragment-mono is at line 260. |
| `fonts/fragment-mono.woff2` | binary | community.css:260 |
| NB host + factory | 949 | 13 direct exports, ConstellationField, PredictiveArcCanvas, LaserCollection, PortalFieldCollection, StructureFlowCollection, SkeuomorphicToggleCollection |
| NI host + factory | 1,367 | 27 direct exports, ShaderButtons, RectangleButtons, TextAnimationCollection, PortalFieldCollection, PredictiveArcCanvas, StructureFlowCollection |
| NC host + factory | 268 | 6 direct exports, WovenCloth, TextAnimationCollection, PredictiveArcCanvas, StructureFlowCollection |
| `landing-pages/pageTypography.ts` + `pageRecipes.ts` | 377 + 442 | the 4 typography landing pages (not MengToSketchbook) |
| `skeuomorphic-toggle/toggleMode.ts` | 45 | ModernToggle, GlassToggle, ShaderToggle |
| `data-pixel-arc/*` | 149 | PredictiveArcCanvas only (it is not a top-level export) |
| `energy-orb/*` | 358 | GlobeCollection only |
| Leaf wrappers reused by collections | none | BellField and StreamConvergence → PortalFieldCollection. RibbonField → PredictiveArcCanvas. EmeraldHorizon, DotMatrix and OrbitalSphere → StructureFlowCollection. LumenCta and SectionElements `DarkGlassButton` → RectangleButtons. Condensation → ElementsCollection |

Already in the Svelte port and ready to reuse: `src/lib/frames/HtmlDocumentFrame.svelte`, `src/lib/attachments/observeVisibility.ts`, `renderLoop.ts`, `splitProps.ts`, `src/lib/scenes/legacyColor.ts`, `src/lib/styles/background.css` (19 lines, it replaces the `.threeui-background` part of community.css), and `src/lib/renderers/condensation/condensationRenderer.ts`.

---

## 8. What breaks the simple one-component, one-technique pattern

1. **Collections that mix techniques.**
   - SkeuomorphicToggleCollection: iframe, DOM, three and raw WebGL.
   - AnimatedTopDock: DOM, raw WebGL and three128. Both fields load by dynamic import.
   - PredictiveArcCanvas: canvas2d, raw WebGL and the three Neuform hosts.
   - StructureFlowCollection: three128 and the three Neuform hosts.
   - RectangleButtons: DOM, Lumen and NI iframes.
   - Also `TextAnimationCollection, PortalFieldCollection, LaserCollection, ElementsCollection`.

   Each one needs its leaf variants ported first, so phase order follows dependencies, not technique.
2. **Two contexts in one component.**
   - BellField: WebGL with a 2D ember canvas.
   - Crt: 2D screens as a WebGL texture.
   - EnergyOrb: 2D and WebGL.
   - WarpField: three128 and 2D tile textures.
   - GlassToggle: three and 2D.
   - Bookshelf and Temple: three and many 2D textures.
3. **One renderer behind many exports.** NB, NI and NC serve 46 direct exports and about 30 collection variants. DiagnosticsPanel (3 variants) and PerformanceGauges (4 variants) each share one HTML source. CharacterCarousel, CharacterFilmstrip and CharacterWave are one component. TextPathStudies and its 5 study exports are one component. The 5 landing pages share `LandingPageFrame`.
4. **Exports that are variants.** BallStudy, ClothStudy, MorphingGlyphCloud, OutlineTypeflow, RippleStudy, CharacterFilmstrip and CharacterWave are thin fixed-variant wrappers. SkeuomorphicToggle exists only because of the generator's compatibility list.
5. **Components that no export names, but that collections need:** `StarPortal, PortalField, MatrixField, SignalParticles, OverrideGrid, the Neuform ConstellationField and WovenCloth, EnergyOrb, ArticleHeadings, LaserVariants, StructureFlowBackground, DataPixelArcCanvas, the Modern, Glass and Shader toggles, GlobeStudy`, and the 9 page-button variants.
6. **Dependence on `legacy/src/data` or site code: none.** A grep for `../data`, `../components`, `../../` and `@/` under `legacy/src/shaders` finds no imports outside the shaders folder. The only cross-folder imports stay inside the shaders folder, for example `predictive-arc` → `data-pixel-arc`. `legacy/src/data/shaders.tsx` is the catalog: names, controls, and Code-tab file lists such as lines 3954, 7764 and 13253. The site shell (stage 4) needs it, not the components.
7. **Corrections to the spec (spec lines 32-35 and 110).**
   - Spec line 32 lists "glass particle field" as a Three.js scene. It is a variant inside AnimatedTopDock.
   - The "canvas 2D: 48 files" row is mostly 2D code inside Neuform HTML sources that run in an iframe. Only TypographyVortex, PredictiveArc and DataPixelArc are 2D canvases in wrapper code.
   - About 20 iframe-raw components means about 20 wrapper files. Those files back 75 exports.
   - Spec line 110 lists Sketchbook as loaded by URL. It is a `srcdoc` built from a JS string, and only its assets come from `static/sketchbook/`.
   - KoiStudies is a URL-loaded component that the spec does not list. Its 16.8 MB page URL is hard-coded, with no `sourceUrl` prop.
8. **Iframe security and fonts.** Landing pages need `allow-same-origin` and write into `contentDocument`, and they fetch Google Fonts at runtime. Every other iframe is `allow-scripts` only.
9. **Duplicates.** `sylva-living-world/sources/inner-green-3d.html` is byte for byte the same as `static/landing-pages/inner-green-3d.html`. SylvaLivingWorldScene also inlines a 608 KB three.min.js into its srcdoc. Its Three.js version is unknown and it runs inside the iframe, so it is outside the "one Three.js version" decision.
10. **Generated or minified sources.** bookshelfRenderer.js and sketchbookDocument.js are marked "generated … do not edit" with canonical SHA-256 headers. BellFieldBackground, SylvaLivingWorldScene and TempleNightScene are written on a few very long lines.
11. **Assets that must ship.** Gallery uses 5 webp files and SectionElements uses 3 svg files, both through `new URL(…, import.meta.url)`. Bookshelf inlines its images as data URIs (863 KB). The assets for `Sketchbook`, the landing pages, `KoiStudies`, `LandscapeScene` and `JapaneseTowerLandscape` live in `static/`.

Method note: the count used shell tools (`grep`, `wc`, `cmp`, Python).
