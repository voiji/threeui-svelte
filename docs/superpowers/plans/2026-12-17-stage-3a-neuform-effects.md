# Stage 3a: Neuform Effects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the three Neuform iframe host modules, their 46 public effects, and the 7 effects that only collections use.

**Architecture:** Each React host module builds a focused HTML document from an authored page and shows it in a sandboxed iframe. The document code moves into `src/lib/neuform/` with `git mv`, and only the React parts are deleted. One Svelte host per module replaces the React host. Each effect is a small `.svelte` file that passes its definition to the host. The shared `HtmlDocumentFrame` gets options for these hosts: no off-screen unmount, no fade, a CSS filter, a message to post, and a binding to the iframe.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, Vite 8, TypeScript 6.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 3). Read Section 2, "Iframe components", before you start. The full component inventory for stage 3 is in `docs/superpowers/specs/2026-12-17-stage-3-inventory.md`. The tables in this plan hold everything that this stage needs from it.

## Global Constraints

- Work in `/Users/wporoslo/my-dev/others/threeui-svelte` on the branch `port/stage-3a`. Run every command from that folder.
- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../frames/HtmlDocumentFrame.svelte'` or `'./batch.js'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value. This includes values that only the markup uses, such as a background color or a filter.
- An attachment must not read reactive state during setup. Read such values with `untrack`.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too.
- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`.
- Move the Neuform document code. Do not rewrite it. Delete only the parts that this plan names. The focused document that the port builds must be the same string that the React code built.
- For code navigation, use jCodeMunch (`mcp__jcodemunch__order`, `route`, `menu`), as the owner's `CLAUDE.md` requires. Use `Read` before you edit a file.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push. Do not push tags.
- Never commit `.claude/`, `.pi/`, `.serena/`, `.superpowers/`, or `.impeccable/`. They hold the owner's local tool configuration. Stage files with this command:

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
```

## Decisions in this plan

The owner approved these on 2026-12-17, and chose the fix in decision 4. Each line names the cost of a wrong decision.

1. Stage 3 has six plans, not one. The spec said "one plan for each stage". Stage 3 holds 100 components and about 55,000 lines, so one plan cannot hold real code for each task. If wrong, the later plans merge into one. No code changes.
2. The Neuform iframes stay mounted off screen and do not fade in, because the React hosts did neither. If wrong, set `pauseOffscreen` or `fadeIn` in the three hosts.
3. The root element is a `<div>` that holds the iframe, not the bare iframe of the React version. The iframe mounts only in the browser, so server render does not ship and run 50 KB pages. `class`, `style`, and other attributes go on the `<div>`. The box is the same size. If wrong, a user selector such as `.my-class iframe` changes.
4. The batch host posts its live controls after each page load, as the isolated host already did. The React batch host posted only after a change. A message that it sent before the page loaded went to the old window and was lost. So in React, a first value for `speed` or `opacity` other than the default did not apply until the next change. The catalog default for wireframe forms (`speed: 3`, `opacity: 0.35`) shows this. If wrong, the port draws wireframe forms at opacity 0.35 where the React site drew opacity 1. Task 4 measures this.
5. The 7 effects that no export names live in `src/lib/neuform/effects/`, outside the public `./components/*` wildcard. If wrong, move the files. Nothing outside this stage imports them yet.
6. One test route, `/dev/neuform/[name]`, serves all 53 effects, in place of 53 route folders. The parity tool passes the catalog default props to it in `?props=`, because the React detail page passes them too. If wrong, the route splits later. The site shell replaces it in stage 4.
7. The aliases `UploadingButton` and `GradientCollection` are not ported. The React package did not export them, because its index came from the catalog. If wrong, add two one-line exports.

## File Map

| Path | Responsibility | Task |
| --- | --- | --- |
| `src/lib/frames/HtmlDocumentFrame.svelte` | Add `pauseOffscreen`, `fadeIn`, `filter`, `message`, and a bindable `frame` | 1 |
| `src/lib/neuform/sources/*.html` | The 53 authored pages, moved without changes | 2, 5, 6 |
| `src/lib/neuform/batch.ts` | Batch definitions and document builder, moved from `NeuformBatchEffects.tsx` | 2 |
| `src/lib/neuform/automaticMode.svelte.ts` | Reactive light or dark mode from the page theme and the system setting | 2 |
| `src/lib/neuform/gradeFilter.ts` | The hue, saturation, and brightness filter that all three hosts share | 2 |
| `src/lib/neuform/documents.test.ts` | Builds every document in every mode and variant | 2, 5, 6 |
| `src/lib/neuform/NeuformBatchEffect.svelte` | Batch host | 3 |
| `src/lib/neuform/craft.ts` | Craft definitions and document builder, moved from `NeuformCraftEffects.tsx` | 5 |
| `src/lib/neuform/NeuformCraftEffect.svelte` | Craft host | 5 |
| `src/lib/neuform/isolated.ts` | Isolated definitions and document builder, moved from `NeuformIsolatedEffects.tsx` | 6 |
| `src/lib/neuform/NeuformIsolatedEffect.svelte` | Isolated host, with live runtime values and the pointer handshake | 6 |
| `src/lib/neuform/effects/*.svelte` | The 7 effects that only collections use | 4, 5, 6 |
| `src/lib/components/<Name>.svelte` | The 46 public effects | 3 to 7 |
| `src/lib/components/neuform.svelte.test.ts` | Each public effect shows the right definition | 3 to 7 |
| `src/lib/components/neuform.ssr.test.ts` | Each public effect renders on the server without an iframe | 8 |
| `src/lib/index.ts`, `src/lib/index.test.ts` | Public exports, and a test that lists them | 3 to 8 |
| `src/routes/dev/neuform/effects.ts` | Map from catalog id to component, for the test route | 3 to 7 |
| `src/routes/dev/neuform/[name]/+page.ts`, `+page.svelte` | The test route | 3 |
| `tests/parity/run.mjs`, `tests/parity/pairs.json` | Per-pair settle time, port selector, and props | 3 |
| `docs/superpowers/specs/2026-12-17-stage-3a-results.md` | Measured results | 8 |

## The 53 effects

Each row is one effect. "Host" names the module. "Key" is the key in that module's `EFFECTS` object. "File" is the new Svelte file. "Catalog id" is the slug of the test route and the name of the parity pair. A dash means that the catalog has no page for the effect, so it has no parity pair.

| Export | Host | Key | File | Catalog id | Task |
| --- | --- | --- | --- | --- | --- |
| `ParticleDrift` | batch | `particleDrift` | `components/ParticleDrift.svelte` | `particle-drift` | 3 |
| `ParticleNetwork` | batch | `particleNetwork` | `components/ParticleNetwork.svelte` | `particle-network` | 4 |
| `FluxVortex` | batch | `fluxVortex` | `components/FluxVortex.svelte` | `flux-vortex` | 4 |
| `FlowField` | batch | `flowField` | `components/FlowField.svelte` | `flow-field` | 4 |
| `AmberHalftone` | batch | `amberHalftone` | `components/AmberHalftone.svelte` | `amber-halftone` | 4 |
| `SkeuomorphicToggle` | batch | `skeuomorphicToggle` | `components/SkeuomorphicToggle.svelte` | - | 4 |
| `GatewayFlow` | batch | `gatewayFlow` | `components/GatewayFlow.svelte` | `gateway-flow` | 4 |
| `ConnectivityGraph` | batch | `connectivityGraph` | `components/ConnectivityGraph.svelte` | `connectivity-graph` | 3 |
| `InterfaceLines` | batch | `interfaceLines` | `components/InterfaceLines.svelte` | `interface-lines` | 4 |
| `WireframeForms` | batch | `wireframeForms` | `components/WireframeForms.svelte` | `wireframe-forms` | 4 |
| `DefenseLines` | batch | `defenseLines` | `components/DefenseLines.svelte` | `defense-lines` | 4 |
| `TopoField` | batch | `topoField` | `components/TopoField.svelte` | `topo-field` | 4 |
| `DiagnosticsPanel` | batch | variants, see Task 4 | `components/DiagnosticsPanel.svelte` | `diagnostics-panel` | 4 |
| `NeuformConstellationField` (internal) | batch | `constellationField` | `neuform/effects/NeuformConstellationField.svelte` | - | 4 |
| `PortalField` (internal) | batch | `portalField` | `neuform/effects/PortalField.svelte` | - | 4 |
| `SignalParticles` (internal) | batch | `signalParticles` | `neuform/effects/SignalParticles.svelte` | - | 4 |
| `MatrixField` (internal) | batch | `matrixField` | `neuform/effects/MatrixField.svelte` | - | 4 |
| `OverrideGrid` (internal) | batch | `overrideGrid` | `neuform/effects/OverrideGrid.svelte` | - | 4 |
| `NeonTypography` | craft | `neon` | `components/NeonTypography.svelte` | `neon-sign` | 5 |
| `NebulaBackground` | craft | `julianVanceNebula` | `components/NebulaBackground.svelte` | `nebula` | 5 |
| `FluidFieldBackground` | craft | `fluid` | `components/FluidFieldBackground.svelte` | `fluid-field` | 5 |
| `HalftoneFlow` | craft | `nexusUnifiedFlow` | `components/HalftoneFlow.svelte` | `halftone-flow` | 5 |
| `EmberStorm` | craft | `emberStorm` | `components/EmberStorm.svelte` | `ember-storm` | 5 |
| `EngravedCertificate` | craft | `engravedCertificate` | `components/EngravedCertificate.svelte` | `engraved-certificate` | 5 |
| `NeuformWovenCloth` (internal) | craft | `luminaWeaversCloth` | `neuform/effects/NeuformWovenCloth.svelte` | - | 5 |
| `ExpanseField` | isolated | `expanse` | `components/ExpanseField.svelte` | `expanse-field` | 6 |
| `LogicCoreField` | isolated | `logicCore` | `components/LogicCoreField.svelte` | `logic-core` | 6 |
| `IgnitionButton` | isolated | `ignition` | `components/IgnitionButton.svelte` | `ignition-button` | 6 |
| `InductionButton` | isolated | `induction` | `components/InductionButton.svelte` | `induction-button` | 6 |
| `PlasmaButton` | isolated | `aetherisLabs` | `components/PlasmaButton.svelte` | `plasma-button` | 6 |
| `TactileButton` | isolated | `tactile` | `components/TactileButton.svelte` | `tactile-button` | 6 |
| `ThinkingButton` | isolated | `thinking` | `components/ThinkingButton.svelte` | `thinking-button` | 6 |
| `SlidingTextCta` | isolated | `slidingTextCta` | `components/SlidingTextCta.svelte` | `sliding-text-cta` | 6 |
| `FloatingDotsCta` | isolated | `floatingDotsCta` | `components/FloatingDotsCta.svelte` | `floating-dots-cta` | 6 |
| `LaunchButton` | isolated | `launchButton` | `components/LaunchButton.svelte` | `launch-button` | 6 |
| `DotBorderButton` | isolated | `dotBorderButton` | `components/DotBorderButton.svelte` | `dot-border-button` | 6 |
| `GradientCta` | isolated | `gradientCta` | `components/GradientCta.svelte` | `gradient-cta` | 6 |
| `SpinningBorderButton` | isolated | `spinningBorderButton` | `components/SpinningBorderButton.svelte` | `spinning-border-button` | 6 |
| `GlassmorphismCta` | isolated | `glassmorphismCta` | `components/GlassmorphismCta.svelte` | `glassmorphism-cta` | 6 |
| `GenerateButton` | isolated | `generateButton` | `components/GenerateButton.svelte` | `generate-button` | 6 |
| `GradientPillButton` | isolated | `gradientPillButton` | `components/GradientPillButton.svelte` | `gradient-pill-button` | 6 |
| `GradientBeamCta` | isolated | `gradientBeamCta` | `components/GradientBeamCta.svelte` | `gradient-beam-cta` | 6 |
| `ThreeUIIntro` | isolated | `threeUIIntro` | `components/ThreeUIIntro.svelte` | `threeui-intro` | 6 |
| `ParticleWordmark` | isolated | `particleWordmark` | `components/ParticleWordmark.svelte` | `particle-wordmark` | 6 |
| `AudioWordmark` | isolated | `audioWordmark` | `components/AudioWordmark.svelte` | `audio-wordmark` | 6 |
| `DimensionalField` | isolated | `dimensional` | `components/DimensionalField.svelte` | `dimensional-field` | 6 |
| `CloudField` | isolated | `cloud` | `components/CloudField.svelte` | `cloud-field` | 6 |
| `DataField` | isolated | `vertex9` | `components/DataField.svelte` | `data-field` | 6 |
| `TopologyField` | isolated | `topology` | `components/TopologyField.svelte` | `topology-field` | 6 |
| `VoidField` | isolated | `voidField` | `components/VoidField.svelte` | `void-field` | 6 |
| `StarPortal` (internal) | isolated | `starfield` | `neuform/effects/StarPortal.svelte` | - | 6 |
| `PerformanceGauges` | isolated | variants, see Task 7 | `components/PerformanceGauges.svelte` | `performance-gauges` | 7 |
| `GalleryHeading` | isolated | `galleryHeading`, see Task 7 | `components/GalleryHeading.svelte` | `gallery-heading` | 7 |

The test route uses the catalog id as its slug. An effect without a catalog id uses the kebab-case form of its export name, for example `/dev/neuform/skeuomorphic-toggle` and `/dev/neuform/neuform-woven-cloth`.

## Parity pairs

Each pair passes the catalog defaults of its controls as `props`, because the React detail page renders the component with them. Every pair uses `"selector": "iframe"`, `"portSelector": ".neuform-frame"`, `"settle": 3000`, `"frames": 120`, `"random": "seeded"`, and `"tolerance": 0.02`. The settle time is longer than the default of 1,000 ms, because most pages load Tailwind, fonts, or Three.js from public CDNs (cdn.tailwindcss.com, cdnjs.cloudflare.com, fonts.googleapis.com). A parity run therefore needs network access.

| Catalog id | Reference route | `props` |
| --- | --- | --- |
| `particle-drift` | `/backgrounds/particle-drift` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `particle-network` | `/backgrounds/particle-network` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `flux-vortex` | `/three-js/flux-vortex` | `{"speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `flow-field` | `/backgrounds/flow-field` | `{"speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `amber-halftone` | `/backgrounds/amber-halftone` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `gateway-flow` | `/backgrounds/gateway-flow` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `connectivity-graph` | `/backgrounds/connectivity-graph` | `{"mode":"light","speed":1,"size":0.35,"length":1.5,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `interface-lines` | `/backgrounds/interface-lines` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `wireframe-forms` | `/ui-elements/wireframe-forms` | `{"mode":"dark","speed":3,"size":1,"length":1,"density":1,"opacity":0.35,"hue":0,"saturation":1,"brightness":1}` |
| `defense-lines` | `/backgrounds/defense-lines` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `topo-field` | `/backgrounds/topo-field` | `{"mode":"dark","speed":1,"size":1,"length":1,"density":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `diagnostics-panel` | `/ui-elements/diagnostics-panel` | `{"mode":"dark","speed":1,"size":1,"opacity":1,"hue":0,"saturation":1,"brightness":1}` |
| `neon-sign` | `/text-animation/neon-sign` | `{"mode":"dark","brightness":1}` |
| `nebula` | `/three-js/nebula` | `{"hue":0,"saturation":1,"brightness":1}` |
| `fluid-field` | `/three-js/fluid-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `halftone-flow` | `/backgrounds/halftone-flow` | `{"hue":0,"saturation":1,"brightness":1}` |
| `ember-storm` | `/three-js/ember-storm` | `{"hue":0,"saturation":1,"brightness":1}` |
| `engraved-certificate` | `/ui-elements/engraved-certificate` | `{"hue":0,"saturation":1,"brightness":1}` |
| `expanse-field` | `/three-js/expanse-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `logic-core` | `/three-js/logic-core` | `{"hue":0,"saturation":1,"brightness":1}` |
| `ignition-button` | `/buttons/ignition-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `induction-button` | `/buttons/induction-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `plasma-button` | `/buttons/plasma-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `tactile-button` | `/buttons/tactile-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `thinking-button` | `/buttons/thinking-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `sliding-text-cta` | `/buttons/sliding-text-cta` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `floating-dots-cta` | `/buttons/floating-dots-cta` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `launch-button` | `/buttons/launch-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `dot-border-button` | `/buttons/dot-border-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `gradient-cta` | `/buttons/gradient-cta` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `spinning-border-button` | `/buttons/spinning-border-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `glassmorphism-cta` | `/buttons/glassmorphism-cta` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `generate-button` | `/buttons/generate-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `gradient-pill-button` | `/buttons/gradient-pill-button` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `gradient-beam-cta` | `/buttons/gradient-beam-cta` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `threeui-intro` | `/text-animation/threeui-intro` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `particle-wordmark` | `/text-animation/particle-wordmark` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `audio-wordmark` | `/text-animation/audio-wordmark` | `{"mode":"dark","hue":0,"saturation":1,"brightness":1}` |
| `dimensional-field` | `/three-js/dimensional-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `cloud-field` | `/backgrounds/cloud-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `data-field` | `/three-js/data-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `topology-field` | `/three-js/topology-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `void-field` | `/backgrounds/void-field` | `{"hue":0,"saturation":1,"brightness":1}` |
| `performance-gauges` | `/css/performance-gauges` | `{"hue":0,"saturation":1,"brightness":1}` |
| `gallery-heading` | `/text-animation/gallery-heading` | `{"mode":"dark","font":"sans","weight":"400","headlineSize":1.15,"hue":0,"saturation":1,"brightness":1}` |

The reference route comes from the React rule in `legacy/src/routes.js:22`: the category in lower case, with each run of other characters replaced by `-`. The `props` come from the `controls` of each catalog entry in `legacy/src/data/shaders.tsx`.

---

### Task 1: Frame options for the Neuform hosts

**Files:**
- Modify: `src/lib/frames/HtmlDocumentFrame.svelte`
- Test: `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`

**Interfaces:**
- Consumes: `observeVisibility(element, onChange, { rootMargin })` from `src/lib/attachments/observeVisibility.ts`.
- Produces: these new props of `HtmlDocumentFrame`, used by the three hosts:
  - `pauseOffscreen?: boolean`, default `true`. Read once per mount.
  - `fadeIn?: boolean`, default `true`.
  - `filter?: string`, a CSS filter on the iframe.
  - `message?: unknown`. If it is not `undefined`, the frame posts it to the page with `postMessage(message, '*')` after each load and after each change.
  - `frame?: HTMLIFrameElement | null`, bindable. It holds the iframe while the iframe is mounted.

- [ ] **Step 1: Write the failing tests**

Add these tests at the end of the `describe` block in `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`. The file name ends in `.svelte.test.ts`, so runes work in it.

```ts
	test('keeps the iframe mounted when pauseOffscreen is false', () => {
		const component = render({ pauseOffscreen: false });

		expect(FakeIntersectionObserver.instances).toHaveLength(0);
		expect(document.body.querySelector('iframe')).not.toBeNull();
		unmount(component);
	});

	test('shows the iframe without a fade when fadeIn is false', () => {
		const component = render({ fadeIn: false });

		expect(document.body.querySelector('iframe')!.classList.contains('no-fade')).toBe(true);
		unmount(component);
	});

	test('puts the filter on the iframe', () => {
		const component = render({ filter: 'hue-rotate(30deg)' });

		expect(document.body.querySelector('iframe')!.style.filter).toBe('hue-rotate(30deg)');
		unmount(component);
	});

	test('posts the message after each load and after each change', () => {
		const props = $state<Record<string, unknown>>({ message: { speed: 1 } });
		const component = render(props);
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		// jsdom gives the iframe a window, but the srcdoc page never runs, so replace the window.
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith({ speed: 1 }, '*');

		props.message = { speed: 2 };
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith({ speed: 2 }, '*');
		expect(postMessage).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('posts nothing without a message', () => {
		const component = render();
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});
```

Change the `render` helper in the same file, so that it accepts a reactive props object. Replace the helper with this code:

```ts
	function render(props: Record<string, unknown> = {}) {
		const defaults = { title: 'Demo', src: '/demo.html', frameClass: 'demo__frame' };
		for (const [key, value] of Object.entries(defaults)) {
			if (!(key in props)) props[key] = value;
		}
		const component = mount(HtmlDocumentFrame, {
			target: document.body,
			props: props as { title: string }
		});
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		return component;
	}
```

The helper writes the defaults into the given object and does not copy it. A copy is a plain object, so a later change to the `$state` object does not reach the component.

- [ ] **Step 2: Run the tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/frames/HtmlDocumentFrame.svelte.test.ts`

Expected: the 5 new tests fail. The 5 old tests pass.

- [ ] **Step 3: Write the implementation**

Replace the `<script>` block and the markup of `src/lib/frames/HtmlDocumentFrame.svelte` with this code. Keep the `<style>` block, and add the `.no-fade` rule at its end.

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { observeVisibility } from '../attachments/observeVisibility.js';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** Accessible title of the iframe. */
		title: string;
		/** URL of the page. Pass `src` or `srcdoc`. */
		src?: string;
		/** Inline HTML of the page. */
		srcdoc?: string;
		/** Extra class for the iframe. The iframe also gets `is-ready` after it loads. */
		frameClass?: string;
		/** Color behind the page while it loads. */
		background?: string;
		sandbox?: string;
		rootMargin?: string;
		/** Remove the iframe while it is off screen or the page is hidden. Read once per mount. */
		pauseOffscreen?: boolean;
		/** Fade the iframe in after it loads. */
		fadeIn?: boolean;
		/** CSS filter on the iframe. */
		filter?: string;
		/** A value that the frame posts to the page after each load and after each change. */
		message?: unknown;
		/** The iframe, while it is mounted. */
		frame?: HTMLIFrameElement | null;
	};

	let {
		title,
		src,
		srcdoc,
		frameClass,
		background = '#000',
		sandbox = 'allow-scripts',
		rootMargin = '80px',
		pauseOffscreen = true,
		fadeIn = true,
		filter,
		message,
		frame = $bindable(null),
		class: className,
		...attrs
	}: Props = $props();

	// The iframe mounts only in the browser, so server render and prerender do not load the page.
	let mounted = $state(false);
	let ready = $state(false);

	const frameState = $derived(!mounted ? 'paused' : ready ? 'ready' : 'loading');

	function trackVisibility(host: HTMLElement) {
		mounted = true;
		// Both values are read once per mount, so a change does not re-run the attachment.
		const options = untrack(() => ({ pause: pauseOffscreen, rootMargin }));
		if (!options.pause) return;
		// observeVisibility reports only changes, and its first value is `true`.
		return observeVisibility(
			host,
			(visible) => {
				mounted = visible;
				if (!visible) ready = false;
			},
			{ rootMargin: options.rootMargin }
		);
	}

	function post(target: HTMLIFrameElement | null, data: unknown) {
		if (data === undefined) return;
		target?.contentWindow?.postMessage(data, '*');
	}

	// A message sent before the page loads goes to the old window and is lost.
	// So the frame posts after each change here, and again after each load.
	$effect(() => {
		post(frame, $state.snapshot(message));
	});
</script>

<div
	{...attrs}
	class={['frame-root', className]}
	style:--frame-background={background}
	data-state={frameState}
	{@attach trackVisibility}
>
	{#if mounted}
		<iframe
			bind:this={frame}
			class={[frameClass, ready && 'is-ready', !fadeIn && 'no-fade']}
			style:filter
			{title}
			{src}
			{srcdoc}
			{sandbox}
			loading="eager"
			onload={(event) => {
				ready = true;
				post(event.currentTarget, $state.snapshot(message));
			}}
		></iframe>
	{/if}
</div>
```

Add this rule at the end of the `<style>` block:

```css
	iframe.no-fade {
		opacity: 1;
		transition: none;
	}
```

- [ ] **Step 4: Run the autofixer**

Run: `npx @sveltejs/mcp svelte-autofixer src/lib/frames/HtmlDocumentFrame.svelte --svelte-version 5.61.1`

Expected: no issues. If it reports issues, fix them and run it again.

- [ ] **Step 5: Run the tests and make sure that they pass**

Run: `npx vitest run --project jsdom src/lib/frames/HtmlDocumentFrame.svelte.test.ts src/lib/components/SparkBadge.svelte.test.ts`

Expected: all tests pass. SparkBadge uses the defaults, so its behavior does not change.

- [ ] **Step 6: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Give the iframe frame the options that the Neuform hosts need

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Move the batch module and its shared helpers

**Files:**
- Move: `legacy/src/shaders/neuform-isolated/sources/` to `src/lib/neuform/sources/` (all 53 files, in this task)
- Move: `legacy/src/shaders/neuform-isolated/NeuformBatchEffects.tsx` to `src/lib/neuform/batch.ts`
- Create: `src/lib/neuform/automaticMode.svelte.ts`, `src/lib/neuform/gradeFilter.ts`
- Test: `src/lib/neuform/documents.test.ts`, `src/lib/neuform/automaticMode.svelte.test.ts`, `src/lib/neuform/gradeFilter.test.ts`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces, from `src/lib/neuform/batch.ts`:
  - `type NeuformMode = 'dark' | 'light'`, `type NeuformModePreference = NeuformMode | 'auto'`.
  - `type EffectDefinition` (the batch definition type, unchanged).
  - `type NeuformBatchEffectProps` (without `className` and `style`), and `type BatchEffectComponentProps = NeuformBatchEffectProps & Omit<HTMLAttributes<HTMLDivElement>, 'title'>`.
  - `NEUFORM_BATCH_DEFAULTS`, `EFFECTS`, `DIAGNOSTICS_PANEL_VARIANTS`, `DIAGNOSTICS_PANEL_DEFAULTS`, `type DiagnosticsPanelVariant`.
  - `clamp(value, minimum, maximum): number`, `resolveMode(mode, fallback): NeuformMode`, `resolveBackground(background, mode): string`.
  - `buildFocusedDocument(definition, knobs): string`, unchanged.
- Produces, from `src/lib/neuform/automaticMode.svelte.ts`: `readAutomaticMode(): NeuformMode` and `class AutomaticMode { get current(): NeuformMode }`.
- Produces, from `src/lib/neuform/gradeFilter.ts`: `gradeFilter(hue: number, saturation: number, brightness: number): string | undefined`.

- [ ] **Step 1: Move the files with git**

All 53 sources move now, because the three modules import from one folder. Tasks 5 and 6 move the other two modules.

```bash
mkdir -p src/lib/neuform
git mv legacy/src/shaders/neuform-isolated/sources src/lib/neuform/sources
git mv legacy/src/shaders/neuform-isolated/NeuformBatchEffects.tsx src/lib/neuform/batch.ts
```

The import paths `./sources/<name>.html?raw` in `batch.ts` stay correct, because the file and the folder moved together.

- [ ] **Step 2: Delete the React parts of `batch.ts`**

Make only these changes in `src/lib/neuform/batch.ts`. Do not change other lines.

1. Replace line 1, the React import, with:

```ts
import type { HTMLAttributes } from 'svelte/elements';
```

2. In `type NeuformBatchEffectProps`, delete the two lines `className?: string;` and `style?: CSSProperties;`. After the closing `};` of that type, add:

```ts

/** Props of a public batch effect: its options and the attributes of its root element. */
export type BatchEffectComponentProps = NeuformBatchEffectProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;
```

3. Delete the functions `readAutomaticMode` and `useAutomaticMode`. They start at `function readAutomaticMode(): NeuformMode {` and end before `function resolveBackground(`. `automaticMode.svelte.ts` holds `readAutomaticMode` from now on.

4. Delete everything from `function NeuformBatchEffect({` to the end of the file. Then add this code at the end of the file. The three objects keep their React values.

```ts
export const DIAGNOSTICS_PANEL_VARIANTS = {
  layers: EFFECTS.diagnosticsLayers,
  nodes: EFFECTS.diagnosticsNodes,
  flow: EFFECTS.diagnosticsFlow,
} as const;

export type DiagnosticsPanelVariant = keyof typeof DIAGNOSTICS_PANEL_VARIANTS;

export const DIAGNOSTICS_PANEL_DEFAULTS = {
  ...NEUFORM_BATCH_DEFAULTS,
  variant: "layers",
} as const;
```

5. Add `export` in front of the types `NeuformMode`, `NeuformModePreference`, and `EffectDefinition`. Add it in front of `const EFFECTS` too. Then add it in front of the functions `clamp`, `resolveMode`, `resolveBackground`, and `buildFocusedDocument`.

Then make sure that the change is a move. Run:

```bash
git add -A -- src/lib/neuform legacy/src/shaders/neuform-isolated
git diff --cached -M --stat
```

Expected: git shows `legacy/src/shaders/neuform-isolated/NeuformBatchEffects.tsx => src/lib/neuform/batch.ts` as a rename, and 53 renames for the sources. Then run `git diff --cached -M -- src/lib/neuform/batch.ts` and read it. Every removed line belongs to the parts in items 1 to 4. Every added line comes from items 1, 2, 4, or 5.

- [ ] **Step 3: Write the failing tests**

Create `src/lib/neuform/gradeFilter.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { gradeFilter } from './gradeFilter.js';

describe('gradeFilter', () => {
	test('returns no filter for the neutral values', () => {
		expect(gradeFilter(0, 1, 1)).toBeUndefined();
	});

	test('builds the filter in the React order', () => {
		expect(gradeFilter(30, 1.5, 0.8)).toBe('hue-rotate(30deg) saturate(1.5) brightness(0.8)');
	});

	test('clamps each value to the React range', () => {
		expect(gradeFilter(400, 3, 0.1)).toBe('hue-rotate(180deg) saturate(2) brightness(0.35)');
		expect(gradeFilter(-400, -1, 9)).toBe('hue-rotate(-180deg) saturate(0) brightness(1.65)');
	});
});
```

Create `src/lib/neuform/automaticMode.svelte.test.ts`:

```ts
import { flushSync } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { AutomaticMode, readAutomaticMode } from './automaticMode.svelte.js';

// jsdom has no matchMedia. This fake is a real EventTarget, because the listener that
// `on()` from svelte/events adds reads the dispatched event.
function stubColorScheme(dark: boolean) {
	const query = Object.assign(new EventTarget(), { matches: dark });
	const added = vi.spyOn(query, 'addEventListener');
	const removed = vi.spyOn(query, 'removeEventListener');
	vi.stubGlobal('matchMedia', () => query);
	return {
		set(next: boolean) {
			query.matches = next;
			query.dispatchEvent(new Event('change'));
		},
		openListeners: () => added.mock.calls.length - removed.mock.calls.length
	};
}

const waitForObservers = () => new Promise((resolve) => setTimeout(resolve));

describe('automatic mode', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		delete document.documentElement.dataset.theme;
		delete document.documentElement.dataset.scheme;
	});

	test('reads data-theme first, then the system setting', () => {
		stubColorScheme(false);
		expect(readAutomaticMode()).toBe('light');
		document.documentElement.dataset.theme = 'dark';
		expect(readAutomaticMode()).toBe('dark');
	});

	test('follows changes of data-theme and of the system setting', async () => {
		const scheme = stubColorScheme(true);
		const mode = new AutomaticMode();
		const seen: string[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				seen.push(mode.current);
			});
		});
		flushSync();

		document.documentElement.dataset.theme = 'light';
		await waitForObservers();
		flushSync();
		delete document.documentElement.dataset.theme;
		await waitForObservers();
		flushSync();
		scheme.set(false);
		flushSync();

		expect(seen).toEqual(['dark', 'light', 'dark', 'light']);
		stop();
		// createSubscriber runs its cleanup after a tick, so that a new reader can keep the listeners.
		await waitForObservers();
		expect(scheme.openListeners()).toBe(0);
	});
});
```

Create `src/lib/neuform/documents.test.ts`. Tasks 5 and 6 add the other two modules to it.

```ts
import { readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import * as batch from './batch.js';

const MODES = ['dark', 'light'] as const;
const KNOBS = { variant: 'cube', size: 1, gap: 2, length: 1, density: 1, strokeWidth: 1, speed: 1, opacity: 1 };

// A source adapter throws if the authored page changed. Building every document finds that.
describe('batch documents', () => {
	const cases = Object.entries(batch.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = batch.buildFocusedDocument(definition, { ...KNOBS, mode });
		expect(html).toContain('<script data-threeui-controls>');
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	test.each(['cube', 'cylinders', 'sphere'])('wireframe forms builds the %s variant', (variant) => {
		const html = batch.buildFocusedDocument(batch.EFFECTS.wireframeForms, {
			...KNOBS,
			variant,
			mode: 'dark'
		});
		expect(html).toContain('<script data-threeui-focus>');
	});

	test('uses 18 distinct source pages', () => {
		const sources = new Set(Object.values(batch.EFFECTS).map((definition) => definition.source));
		expect(sources.size).toBe(18);
	});
});

describe('source folder', () => {
	test('holds the 53 authored pages', () => {
		const files = readdirSync(new URL('./sources', import.meta.url)).filter((file) =>
			file.endsWith('.html')
		);
		expect(files).toHaveLength(53);
	});
});
```

- [ ] **Step 4: Run the tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/neuform`

Expected: `gradeFilter.test.ts` and `automaticMode.svelte.test.ts` fail, because the modules do not exist. `documents.test.ts` passes, because the move is already complete. That is correct: it guards the move, not new code.

- [ ] **Step 5: Write the implementation**

Create `src/lib/neuform/gradeFilter.ts`:

```ts
function clamp(value: number, minimum: number, maximum: number) {
	return Math.min(maximum, Math.max(minimum, value));
}

/**
 * The color grade that all three Neuform hosts put on the iframe.
 * The ranges and the neutral case are the same as in the React hosts.
 */
export function gradeFilter(hue: number, saturation: number, brightness: number): string | undefined {
	const safeHue = clamp(hue, -180, 180);
	const safeSaturation = clamp(saturation, 0, 2);
	const safeBrightness = clamp(brightness, 0.35, 1.65);
	if (safeHue === 0 && safeSaturation === 1 && safeBrightness === 1) return undefined;
	return `hue-rotate(${safeHue}deg) saturate(${safeSaturation}) brightness(${safeBrightness})`;
}
```

Create `src/lib/neuform/automaticMode.svelte.ts`. The body of `readAutomaticMode` is the React function, without changes.

```ts
import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';
import type { NeuformMode } from './batch.js';

/** The page theme from `data-scheme` or `data-theme`, else the system color scheme. */
export function readAutomaticMode(): NeuformMode {
	if (typeof document === 'undefined' || typeof window === 'undefined') return 'dark';
	const root = document.documentElement;
	const declared = root.dataset.scheme ?? root.dataset.theme;
	if (declared === 'light' || declared === 'dark') return declared;
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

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

- [ ] **Step 6: Run the tests and the type check**

Run: `npx vitest run --project jsdom src/lib/neuform && npm run check`

Expected: all tests pass, and `svelte-check` reports 0 errors. If `svelte-check` reports `Cannot find module './sources/....html?raw'`, add the line `/// <reference types="vite/client" />` at the top of `src/app.d.ts` and run it again.

If `svelte-check` reports another error in the moved code, you can make a type-only fix, such as a type annotation or a cast. Do not change a value or a string. List each type-only fix in the commit message, so that the reviewer can compare it with the React code.

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Move the Neuform sources and the batch document builder into the package

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: The batch host, the first effect, and a parity probe

This task ends at a gate. Two pairs must match before Task 4 starts:

- Particle drift is the first pair with an inline (`srcdoc`) page. Its page also patches the clock, and it loads files from CDNs.
- Connectivity graph tests the `?props` path. Its catalog props differ from the host defaults: light mode, `size: 0.35`, and `length: 1.5`. If the props do not reach the port, its page differs.

**Files:**
- Create: `src/lib/neuform/NeuformBatchEffect.svelte`, `src/lib/components/ParticleDrift.svelte`, `src/lib/components/ConnectivityGraph.svelte`
- Create: `src/routes/dev/neuform/effects.ts`, `src/routes/dev/neuform/[name]/+page.ts`, `src/routes/dev/neuform/[name]/+page.svelte`
- Modify: `src/lib/index.ts`, `src/routes/+page.svelte`, `tests/parity/run.mjs`, `tests/parity/pairs.json`
- Test: `src/lib/neuform/NeuformBatchEffect.svelte.test.ts`, `src/lib/components/neuform.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame` props from Task 1. From Task 2: `EFFECTS`, `NEUFORM_BATCH_DEFAULTS`, `buildFocusedDocument`, `clamp`, `resolveMode`, `resolveBackground`, `type EffectDefinition`, `type BatchEffectComponentProps`, `AutomaticMode`, `gradeFilter`.
- Produces:
  - `NeuformBatchEffect.svelte` with props `BatchEffectComponentProps & { definition: EffectDefinition }`. Its root has the class `neuform-frame`.
  - `NEUFORM_DEV_EFFECTS: Record<string, Component<any>>` in `src/routes/dev/neuform/effects.ts`. Later tasks add one entry per effect.
  - The parity pair fields `portSelector`, `props`, and `settle`.

- [ ] **Step 1: Write the failing host tests**

Create `src/lib/neuform/NeuformBatchEffect.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './batch.js';
import NeuformBatchEffect from './NeuformBatchEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test field',
	source: '<!doctype html><html><head></head><body><canvas id="field"></canvas></body></html>',
	background: (mode) => (mode === 'light' ? '#eeeeee' : '#111111'),
	targets: [{ selector: '#field', role: 'background' }]
};

describe('NeuformBatchEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown>) {
		if (!('definition' in props)) props.definition = DEFINITION;
		const component = mount(NeuformBatchEffect, {
			target: document.body,
			props: props as { definition: EffectDefinition }
		});
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });
		return { component, frame, postMessage };
	}

	test('shows the focused page in a sandboxed iframe', () => {
		const { component, frame } = render({ class: 'hero' });
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;

		expect(root.classList.contains('hero')).toBe(true);
		expect(root.style.getPropertyValue('--frame-background')).toBe('#111111');
		expect(frame.title).toBe('Test field');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.getAttribute('srcdoc')).toContain('<script data-threeui-controls>');
		expect(frame.getAttribute('srcdoc')).toContain('"mode":"dark"');
		expect(frame.style.filter).toBe('');
		unmount(component);
	});

	test('grades the iframe with the color filter', () => {
		const { component, frame } = render({ hue: 30 });

		expect(frame.style.filter).toBe('hue-rotate(30deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('posts speed and opacity live, without a rebuild', () => {
		// Each key that the test changes exists from the start.
		const props = $state<Record<string, unknown>>({ speed: 1, opacity: 1 });
		const { component, frame, postMessage } = render(props);
		const before = frame.getAttribute('srcdoc');

		props.speed = 5;
		props.opacity = 0.5;
		flushSync();

		expect(frame.getAttribute('srcdoc')).toBe(before);
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				type: 'threeui-controls',
				controls: expect.objectContaining({ speed: 3, opacity: 0.5, mode: 'dark' })
			},
			'*'
		);
		unmount(component);
	});

	test('posts the live controls again after the page loads', () => {
		const { component, frame, postMessage } = render({ speed: 2 });

		frame.dispatchEvent(new Event('load'));

		expect(postMessage).toHaveBeenLastCalledWith(
			{ type: 'threeui-controls', controls: expect.objectContaining({ speed: 2 }) },
			'*'
		);
		unmount(component);
	});

	test('rebuilds the page when a baked control changes', () => {
		const props = $state<Record<string, unknown>>({ size: 1 });
		const { component, frame } = render(props);
		const before = frame.getAttribute('srcdoc');

		props.size = 2;
		flushSync();

		expect(frame.getAttribute('srcdoc')).not.toBe(before);
		expect(frame.getAttribute('srcdoc')).toContain('"size":2');
		unmount(component);
	});

	test('follows the page theme in automatic mode', () => {
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {}
		}));
		document.documentElement.dataset.theme = 'light';
		const { component, frame } = render({ definition: { ...DEFINITION, defaultMode: 'auto' } });

		expect(frame.getAttribute('srcdoc')).toContain('"mode":"light"');
		expect((document.body.querySelector('.neuform-frame') as HTMLElement).style.getPropertyValue('--frame-background')).toBe('#eeeeee');
		delete document.documentElement.dataset.theme;
		unmount(component);
	});
});
```

Create `src/lib/components/neuform.svelte.test.ts`. Later tasks add one row per effect to `PUBLIC_EFFECTS`.

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as batch from '../neuform/batch.js';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import ConnectivityGraph from './ConnectivityGraph.svelte';
import ParticleDrift from './ParticleDrift.svelte';

// Each public effect, with the definition that it must show.
const PUBLIC_EFFECTS: [string, Component<any>, { title: string }][] = [
	['ParticleDrift', ParticleDrift, batch.EFFECTS.particleDrift],
	['ConnectivityGraph', ConnectivityGraph, batch.EFFECTS.connectivityGraph]
];

describe('public Neuform effects', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		// jsdom has no matchMedia. An effect in automatic mode, such as SkeuomorphicToggle, reads it.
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

	test.each(PUBLIC_EFFECTS)('%s shows its own definition', (_name, Effect, definition) => {
		const component = mount(Effect, { target: document.body, props: { class: 'probe' } });
		flushSync();

		const root = document.body.querySelector('.neuform-frame')!;
		expect(root.classList.contains('probe')).toBe(true);
		expect(document.body.querySelector('iframe')!.title).toBe(definition.title);
		unmount(component);
	});
});
```

- [ ] **Step 2: Run the tests and make sure that they fail**

Run: `npx vitest run --project jsdom src/lib/neuform/NeuformBatchEffect.svelte.test.ts src/lib/components/neuform.svelte.test.ts`

Expected: both files fail, because `NeuformBatchEffect.svelte` and `ParticleDrift.svelte` do not exist.

- [ ] **Step 3: Write the host**

Create `src/lib/neuform/NeuformBatchEffect.svelte`:

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { AutomaticMode } from './automaticMode.svelte.js';
	import {
		NEUFORM_BATCH_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		clamp,
		resolveBackground,
		resolveMode,
		type BatchEffectComponentProps,
		type EffectDefinition
	} from './batch.js';
	import { gradeFilter } from './gradeFilter.js';

	type Props = BatchEffectComponentProps & { definition: EffectDefinition };

	let {
		definition,
		variant = 'cube',
		mode,
		speed = DEFAULTS.speed,
		size = DEFAULTS.size,
		gap = DEFAULTS.gap,
		length = DEFAULTS.length,
		density = DEFAULTS.density,
		strokeWidth = DEFAULTS.strokeWidth,
		opacity = DEFAULTS.opacity,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	const automatic = new AutomaticMode();

	const requestedMode = $derived(mode ?? definition.defaultMode ?? DEFAULTS.mode);
	const resolvedMode = $derived(
		requestedMode === 'auto' ? automatic.current : resolveMode(requestedMode, DEFAULTS.mode)
	);
	const background = $derived(resolveBackground(definition.background, resolvedMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const safeSpeed = $derived(clamp(speed, 0, 3));
	// Size accepts both multipliers (most effects) and absolute pixels (override grid).
	const safeSize = $derived(clamp(size, 0.05, 200));
	const safeGap = $derived(clamp(gap, 0, 64));
	const safeLength = $derived(clamp(length, 0.35, 2.5));
	const safeDensity = $derived(clamp(density, 0.25, 2.5));
	const safeStrokeWidth = $derived(clamp(strokeWidth, 0.25, 8));
	const safeOpacity = $derived(clamp(opacity, 0.05, 1));

	// The page is rebuilt when a baked control changes. Speed and opacity stay live
	// through the message and the time wrap, so the page bakes their defaults.
	const source = $derived(
		buildFocusedDocument(definition, {
			variant,
			mode: resolvedMode,
			speed: DEFAULTS.speed,
			size: safeSize,
			gap: safeGap,
			length: safeLength,
			density: safeDensity,
			strokeWidth: safeStrokeWidth,
			opacity: DEFAULTS.opacity
		})
	);

	const message = $derived({
		type: 'threeui-controls',
		controls: {
			mode: resolvedMode,
			speed: safeSpeed,
			size: safeSize,
			gap: safeGap,
			length: safeLength,
			density: safeDensity,
			strokeWidth: safeStrokeWidth,
			opacity: safeOpacity
		}
	});
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['neuform-frame', className]}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	pauseOffscreen={false}
	fadeIn={false}
/>
```

- [ ] **Step 4: Write the first effect and export it**

Create `src/lib/components/ParticleDrift.svelte`. Every simple batch effect in Task 4 uses this template, with its own key.

```svelte
<script lang="ts">
	import { EFFECTS, type BatchEffectComponentProps } from '../neuform/batch.js';
	import NeuformBatchEffect from '../neuform/NeuformBatchEffect.svelte';

	let props: BatchEffectComponentProps = $props();
</script>

<NeuformBatchEffect {...props} definition={EFFECTS.particleDrift} />
```

Create `src/lib/components/ConnectivityGraph.svelte` from the same template, with `EFFECTS.connectivityGraph`.

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as ParticleDrift } from './components/ParticleDrift.svelte';
export { default as ConnectivityGraph } from './components/ConnectivityGraph.svelte';
```

- [ ] **Step 5: Run the autofixer and the tests**

Run:

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/neuform/NeuformBatchEffect.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/ParticleDrift.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/ConnectivityGraph.svelte --svelte-version 5.61.1
npx vitest run --project jsdom src/lib/neuform src/lib/components/neuform.svelte.test.ts
```

Expected: no autofixer issues, and all tests pass.

- [ ] **Step 6: Add the test route**

Create `src/routes/dev/neuform/effects.ts`:

```ts
import type { Component } from 'svelte';
import { ConnectivityGraph, ParticleDrift } from '#lib';

/** Every Neuform effect, by catalog id. The test route and the parity tool use these ids. */
export const NEUFORM_DEV_EFFECTS: Record<string, Component<any>> = {
	'particle-drift': ParticleDrift,
	'connectivity-graph': ConnectivityGraph
};
```

Create `src/routes/dev/neuform/[name]/+page.ts`:

```ts
import { error } from '@sveltejs/kit';
import { NEUFORM_DEV_EFFECTS } from '../effects.js';
import type { EntryGenerator, PageLoad } from './$types';

// Prerender finds dynamic pages only through links or entries.
export const entries: EntryGenerator = () =>
	Object.keys(NEUFORM_DEV_EFFECTS).map((name) => ({ name }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(NEUFORM_DEV_EFFECTS, params.name)) {
		error(404, `Unknown Neuform effect: ${params.name}`);
	}
	return { name: params.name };
};
```

Create `src/routes/dev/neuform/[name]/+page.svelte`:

```svelte
<script lang="ts">
	import { browser } from '$app/environment';
	import DevStage from '../../DevStage.svelte';
	import { NEUFORM_DEV_EFFECTS } from '../effects.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const Effect = $derived(NEUFORM_DEV_EFFECTS[data.name]);
	// The parity tool passes the catalog control defaults in ?props, as the React detail page
	// passes them to its preview. Prerender forbids reading search parameters, so this runs
	// only in the browser. DevStage renders the effect only in the browser too.
	const props: Record<string, unknown> = browser
		? JSON.parse(new URLSearchParams(window.location.search).get('props') ?? '{}')
		: {};
</script>

<DevStage>
	<Effect {...props} />
</DevStage>
```

Add this item at the end of the list in `src/routes/+page.svelte`:

```svelte
	<li><a href="/dev/neuform/particle-drift">Neuform effects (iframe), first: particle drift</a></li>
```

Run the autofixer on both `.svelte` files, then run `npm run check`. Expected: no issues and 0 errors.

- [ ] **Step 7: Teach the parity tool three new pair fields**

In `tests/parity/run.mjs`, make these changes:

1. Give `settle` a time parameter:

```js
async function settle(page, ms = SETTLE_MS) {
	await page.waitForTimeout(ms);
	await page.evaluate(() => window.__parity.render());
}
```

2. Give `stepAndShoot` a fourth parameter `settleMs`, and pass it to its `settle` call: `async function stepAndShoot(page, selector, frames, settleMs)` and `await settle(page, settleMs);`.

3. In `captureReference`, change the `await settle(page);` call to `await settle(page, pair.settle);`. Change the `stepAndShoot` call to `stepAndShoot(page, `.shader-preview ${pair.selector}`, pair.frames, pair.settle)`.

4. Replace `capturePort` with this function:

```js
async function capturePort(pair, size) {
	// The port root can differ from the React root. A Neuform effect has a <div> around its iframe.
	const selector = pair.portSelector ?? pair.selector;
	const url = new URL(PORT_URL + pair.port);
	url.searchParams.set('w', String(Math.round(size.width)));
	url.searchParams.set('h', String(Math.round(size.height)));
	url.searchParams.set('parity', '1');
	// The React detail page renders its preview with the catalog control defaults.
	if (pair.props) url.searchParams.set('props', JSON.stringify(pair.props));
	const { context, page, errors } = await openPage(url.href, pair.random);
	await page.locator('.dev-stage').waitFor({ state: 'attached', timeout: 30_000 });
	await settle(page, pair.settle);
	await watchMounts(page, selector);
	await page.evaluate(() => {
		window.__parity.reseed();
		window.dispatchEvent(new Event('parity:mount'));
	});
	const result = await stepAndShoot(page, selector, pair.frames, pair.settle);
	await context.close();
	return { ...result, errors };
}
```

Add this pair at the end of `tests/parity/pairs.json`:

```json
	{
		"name": "particle-drift",
		"reference": "/backgrounds/particle-drift",
		"port": "/dev/neuform/particle-drift",
		"selector": "iframe",
		"portSelector": ".neuform-frame",
		"props": { "mode": "dark", "speed": 1, "size": 1, "length": 1, "density": 1, "opacity": 1, "hue": 0, "saturation": 1, "brightness": 1 },
		"settle": 3000,
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	}
```

Add the `connectivity-graph` pair in the same shape. Take its `reference` and `props` from "Parity pairs".

- [ ] **Step 8: Run the parity gate**

Stop any server on ports 5173 and 5174 first. The tool refuses to start next to a server that it did not start. Then run:

```bash
npm run parity -- particle-drift connectivity-graph condensation
```

Expected: all three lines print `match`. `condensation` proves that the tool changes kept the old pairs working. Open `tests/parity/report/index.html` and look at the images. Each pair must show the same field on both sides. The connectivity graph must be light on both sides.

If `particle-drift` or `connectivity-graph` does not print `match`, stop. Do not start Task 4. Use superpowers:systematic-debugging, and report these values from `tests/parity/report/results.json`: the verdict, the foreground ratio, the random calls, and the note. These are the likely causes, in order:

1. The note says `random calls differ`. The two pages ran a different number of frames before the reseed. Compare `window.__parity.randomCalls` in the iframe of each page.
2. The note names a page error from a CDN. Both pages load the same CDN files, so the same error must show on both sides. Report it. Do not hide it.
3. The images differ in content. Compare the two `srcdoc` strings: run `document.querySelector('iframe').srcdoc` in each page and compare the results. They must be equal. If they differ, the move in Task 2 changed the document code.

- [ ] **Step 9: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the Neuform batch host, particle drift, and connectivity graph, with parity pairs

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The other batch effects

**Files:**
- Create: 10 simple files in `src/lib/components/` (the batch rows for Task 4 in "The 53 effects", except `DiagnosticsPanel`), `src/lib/components/DiagnosticsPanel.svelte`, and 5 files in `src/lib/neuform/effects/`
- Modify: `src/lib/index.ts`, `src/lib/components/neuform.svelte.test.ts`, `src/routes/dev/neuform/effects.ts`, `tests/parity/pairs.json`

**Interfaces:**
- Consumes: `NeuformBatchEffect.svelte`, `EFFECTS`, `DIAGNOSTICS_PANEL_VARIANTS`, `DIAGNOSTICS_PANEL_DEFAULTS`, `type DiagnosticsPanelVariant`, `type BatchEffectComponentProps`.
- Produces: 11 public exports and 5 internal components: `NeuformConstellationField`, `PortalField`, `SignalParticles`, `MatrixField`, `OverrideGrid`. Plans 3b to 3e import these internal files by path, for example `'../neuform/effects/MatrixField.svelte'`.

- [ ] **Step 1: Add the failing test rows**

In `src/lib/components/neuform.svelte.test.ts`, import each new public component and add one row per component to `PUBLIC_EFFECTS`. Use the key from "The 53 effects". For example:

```ts
	['ParticleNetwork', ParticleNetwork, batch.EFFECTS.particleNetwork],
	['FluxVortex', FluxVortex, batch.EFFECTS.fluxVortex],
	['DiagnosticsPanel', DiagnosticsPanel, batch.DIAGNOSTICS_PANEL_VARIANTS.layers],
```

Add 11 rows in total. The table in Step 2 lists 10 of them. The eleventh is `DiagnosticsPanel`.

Add these tests at the end of the `describe` block:

```ts
	test.each([
		['layers', batch.EFFECTS.diagnosticsLayers],
		['nodes', batch.EFFECTS.diagnosticsNodes],
		['flow', batch.EFFECTS.diagnosticsFlow]
	] as const)('DiagnosticsPanel shows the %s variant', (variant, definition) => {
		const component = mount(DiagnosticsPanel, { target: document.body, props: { variant } });
		flushSync();

		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).toBe(
			batch.buildFocusedDocument(definition, {
				variant: 'cube',
				mode: 'dark',
				speed: 1,
				size: 1,
				gap: 2,
				length: 1,
				density: 1,
				strokeWidth: 1,
				opacity: 1
			})
		);
		unmount(component);
	});

	test('WireframeForms bakes its variant into the page', () => {
		const component = mount(WireframeForms, { target: document.body, props: { variant: 'sphere' } });
		flushSync();
		const sphere = document.body.querySelector('iframe')!.getAttribute('srcdoc');
		unmount(component);

		const cube = mount(WireframeForms, { target: document.body, props: {} });
		flushSync();
		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).not.toBe(sphere);
		unmount(cube);
	});
```

Create `src/lib/neuform/effects/internal.svelte.test.ts` for the internal effects:

```ts
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../../test-utils/observers.js';
import * as batch from '../batch.js';
import MatrixField from './MatrixField.svelte';
import NeuformConstellationField from './NeuformConstellationField.svelte';
import OverrideGrid from './OverrideGrid.svelte';
import PortalField from './PortalField.svelte';
import SignalParticles from './SignalParticles.svelte';

// Effects that only collections use. Tasks 5 and 6 add rows.
const INTERNAL_EFFECTS: [string, Component<any>, { title: string }][] = [
	['NeuformConstellationField', NeuformConstellationField, batch.EFFECTS.constellationField],
	['PortalField', PortalField, batch.EFFECTS.portalField],
	['SignalParticles', SignalParticles, batch.EFFECTS.signalParticles],
	['MatrixField', MatrixField, batch.EFFECTS.matrixField],
	['OverrideGrid', OverrideGrid, batch.EFFECTS.overrideGrid]
];

describe('internal Neuform effects', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test.each(INTERNAL_EFFECTS)('%s shows its own definition', (_name, Effect, definition) => {
		const component = mount(Effect, { target: document.body, props: {} });
		flushSync();

		expect(document.body.querySelector('iframe')!.title).toBe(definition.title);
		unmount(component);
	});
});
```

Run: `npx vitest run --project jsdom src/lib/components/neuform.svelte.test.ts src/lib/neuform/effects`

Expected: both files fail, because the new components do not exist.

- [ ] **Step 2: Create the 10 simple public effects**

For each of these rows, create `src/lib/components/<Export>.svelte` from the `ParticleDrift.svelte` template in Task 3. Change only `EFFECTS.particleDrift` to `EFFECTS.<Key>`:

| Export | Key |
| --- | --- |
| `ParticleNetwork` | `particleNetwork` |
| `FluxVortex` | `fluxVortex` |
| `FlowField` | `flowField` |
| `AmberHalftone` | `amberHalftone` |
| `SkeuomorphicToggle` | `skeuomorphicToggle` |
| `GatewayFlow` | `gatewayFlow` |
| `InterfaceLines` | `interfaceLines` |
| `WireframeForms` | `wireframeForms` |
| `DefenseLines` | `defenseLines` |
| `TopoField` | `topoField` |

- [ ] **Step 3: Create the diagnostics panel**

Create `src/lib/components/DiagnosticsPanel.svelte`. As in React, the panel variant picks the definition and does not go to the host.

```svelte
<script lang="ts">
	import {
		DIAGNOSTICS_PANEL_DEFAULTS,
		DIAGNOSTICS_PANEL_VARIANTS,
		type BatchEffectComponentProps,
		type DiagnosticsPanelVariant
	} from '../neuform/batch.js';
	import NeuformBatchEffect from '../neuform/NeuformBatchEffect.svelte';

	type Props = Omit<BatchEffectComponentProps, 'variant'> & { variant?: DiagnosticsPanelVariant };

	let { variant = DIAGNOSTICS_PANEL_DEFAULTS.variant, ...props }: Props = $props();

	const definition = $derived(
		DIAGNOSTICS_PANEL_VARIANTS[variant] ?? DIAGNOSTICS_PANEL_VARIANTS.layers
	);
</script>

<NeuformBatchEffect {...props} {definition} />
```

- [ ] **Step 4: Create the 5 internal effects**

For each row, create `src/lib/neuform/effects/<File>.svelte` with this template. Change only the key.

```svelte
<script lang="ts">
	import { EFFECTS, type BatchEffectComponentProps } from '../batch.js';
	import NeuformBatchEffect from '../NeuformBatchEffect.svelte';

	let props: BatchEffectComponentProps = $props();
</script>

<NeuformBatchEffect {...props} definition={EFFECTS.constellationField} />
```

| File | Key |
| --- | --- |
| `NeuformConstellationField` | `constellationField` |
| `PortalField` | `portalField` |
| `SignalParticles` | `signalParticles` |
| `MatrixField` | `matrixField` |
| `OverrideGrid` | `overrideGrid` |

- [ ] **Step 5: Export, register, and run the checks**

Add one line per public effect at the end of `src/lib/index.ts`, in the order of the table in Step 2, then `DiagnosticsPanel`:

```ts
export { default as ParticleNetwork } from './components/ParticleNetwork.svelte';
```

Add the export types after the component lines:

```ts
export type { DiagnosticsPanelVariant } from './neuform/batch.js';
```

In `src/routes/dev/neuform/effects.ts`, import each new component and add one entry per effect. A public effect uses its catalog id. An internal effect, and `SkeuomorphicToggle`, use the kebab-case form of the export name. Internal effects are imported by path:

```ts
import MatrixField from '#lib/neuform/effects/MatrixField.svelte';
```

Add 16 keys in total. "The 53 effects" table lists them in the rows for Task 4. The internal effects use these keys:

- `neuform-constellation-field`
- `portal-field`
- `signal-particles`
- `matrix-field`
- `override-grid`

Run the autofixer on every new `.svelte` file:

```bash
for file in src/lib/components/{ParticleNetwork,FluxVortex,FlowField,AmberHalftone,SkeuomorphicToggle,GatewayFlow,InterfaceLines,WireframeForms,DefenseLines,TopoField,DiagnosticsPanel}.svelte src/lib/neuform/effects/*.svelte; do
	npx @sveltejs/mcp svelte-autofixer "$file" --svelte-version 5.61.1
done
```

Then run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: no autofixer issues, all tests pass, and 0 errors.

- [ ] **Step 6: Add the parity pairs and run them**

Add one pair to `tests/parity/pairs.json` for each batch row in "Parity pairs". Task 3 already added `particle-drift` and `connectivity-graph`. Use the shape of the `particle-drift` pair from Task 3. Then run:

```bash
npm run parity -- particle-network flux-vortex flow-field amber-halftone gateway-flow interface-lines wireframe-forms defense-lines topo-field diagnostics-panel
```

Expected: each pair prints `match`, except possibly `wireframe-forms` (see Step 7).

If any other pair fails, follow the cause list in Task 3, Step 8.

- [ ] **Step 7: Measure decision 4 with wireframe forms**

If `wireframe-forms` prints `match`, the React page received its first message, and decision 4 changes nothing. Record that in the commit message and go to Step 8.

If `wireframe-forms` fails, find out which side drew the catalog values:

1. Start both apps with `npm run parity:serve`.
2. Open `http://localhost:5173/ui-elements/wireframe-forms` in a browser.
3. In the browser console, choose the iframe in the context menu. Then run this line:

```js
JSON.stringify(window.__SF_CONTROLS)
```

4. Do the same for `http://localhost:5174/dev/neuform/wireframe-forms?props=%7B%22speed%22%3A3%2C%22opacity%22%3A0.35%7D`.
5. Stop the servers.

- If the reference shows `"opacity":1` and the port shows `"opacity":0.35`, decision 4 explains the difference. Add `"knownDifference": "React loses its first controls message (plan 3a, decision 4)"` to the `wireframe-forms` pair, and make the tool honor it. In `tests/parity/run.mjs`, in `comparePair`, change the verdict line to:

```js
	const guardFail = Boolean(seedNote || blankNote || mountFail || errorNote);
	const measured = guardFail ? 'fail' : classify(foregroundRatio, pair);
	// A known difference is a reviewed pixel difference that the owner accepted. It still shows
	// in the report. It never hides a failed guard: a blank image, a page error, a seed or mount fault.
	const verdict = !guardFail && measured === 'fail' && pair.knownDifference ? 'known' : measured;
```

  and add `pair.knownDifference` to the `note` list: `const note = [pair.knownDifference ?? '', sizeNote, ...]`. The exit code stays 0 for `known`, because it checks only for `fail`.

- If both sides show the same values, decision 4 is not the cause. Stop, and debug with the cause list in Task 3, Step 8.

- [ ] **Step 8: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the other Neuform batch effects and the diagnostics panel

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The craft host and its effects

**Files:**
- Move: `legacy/src/shaders/neuform-isolated/NeuformCraftEffects.tsx` to `src/lib/neuform/craft.ts`
- Create: `src/lib/neuform/NeuformCraftEffect.svelte`, 6 files in `src/lib/components/`, `src/lib/neuform/effects/NeuformWovenCloth.svelte`
- Modify: `src/lib/neuform/documents.test.ts`, `src/lib/components/neuform.svelte.test.ts`, `src/lib/neuform/effects/internal.svelte.test.ts`, `src/lib/index.ts`, `src/routes/dev/neuform/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/neuform/NeuformCraftEffect.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame`, `gradeFilter`.
- Produces, from `src/lib/neuform/craft.ts`:
  - The types `EffectMode`, `EffectDefinition`, `NeuformCraftEffectProps` (without `className` and `style`), and `CraftEffectComponentProps`.
  - `NEUFORM_CRAFT_DEFAULTS` and `EFFECTS`.
  - `resolveBackground(definition, mode)` and `buildFocusedDocument(definition, mode)`.
- Produces: the host `NeuformCraftEffect.svelte`, and the internal `NeuformWovenCloth.svelte`. Plan 3b uses the internal file for the woven cloth collection.

- [ ] **Step 1: Move the module and delete its React parts**

```bash
git mv legacy/src/shaders/neuform-isolated/NeuformCraftEffects.tsx src/lib/neuform/craft.ts
```

Make only these changes in `src/lib/neuform/craft.ts`:

1. Replace line 1, the React import, with `import type { HTMLAttributes } from 'svelte/elements';`.
2. In `type NeuformCraftEffectProps`, delete `className?: string;` and `style?: CSSProperties;`. After the type, add:

```ts

/** Props of a public craft effect: its options and the attributes of its root element. */
export type CraftEffectComponentProps = NeuformCraftEffectProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;
```

3. Delete the function `clamp`. `gradeFilter` holds the only copy that the host needs.
4. Delete everything from `function NeuformCraftEffect({` to the end of the file.
5. Add `export` in front of `type EffectMode`, `type EffectDefinition`, `const EFFECTS`, `function resolveBackground`, and `function buildFocusedDocument`.

Read `git diff --cached -M -- src/lib/neuform/craft.ts` after `git add -A -- src/lib/neuform`. Git shows a rename, and every changed line belongs to items 1 to 5.

- [ ] **Step 2: Write the failing tests**

Add this block to `src/lib/neuform/documents.test.ts`, with `import * as craft from './craft.js';` at the top:

```ts
describe('craft documents', () => {
	const cases = Object.entries(craft.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = craft.buildFocusedDocument(definition, mode);
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	test('uses 7 distinct source pages', () => {
		const sources = new Set(Object.values(craft.EFFECTS).map((definition) => definition.source));
		expect(sources.size).toBe(7);
	});
});
```

Create `src/lib/neuform/NeuformCraftEffect.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './craft.js';
import NeuformCraftEffect from './NeuformCraftEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test craft',
	source: '<!doctype html><html><head></head><body><canvas id="gl"></canvas></body></html>',
	background: (mode) => (mode === 'light' ? '#f4f4f2' : '#090909'),
	targets: [{ selector: '#gl', role: 'background' }]
};

describe('NeuformCraftEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('shows the focused page and marks the mode', () => {
		const component = mount(NeuformCraftEffect, {
			target: document.body,
			props: { definition: DEFINITION, mode: 'light', brightness: 1.2 }
		});
		flushSync();
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;
		const frame = document.body.querySelector('iframe')!;

		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#f4f4f2');
		expect(frame.title).toBe('Test craft');
		expect(frame.getAttribute('srcdoc')).toContain('<script data-threeui-focus>');
		expect(frame.style.filter).toBe('hue-rotate(0deg) saturate(1) brightness(1.2)');
		unmount(component);
	});

	test('treats an unknown mode as dark', () => {
		const component = mount(NeuformCraftEffect, {
			target: document.body,
			props: { definition: DEFINITION, mode: 'sepia' as 'dark' }
		});
		flushSync();

		expect((document.body.querySelector('.neuform-frame') as HTMLElement).dataset.mode).toBe('dark');
		unmount(component);
	});
});
```

Add the 6 rows to `PUBLIC_EFFECTS` in `src/lib/components/neuform.svelte.test.ts`, with `import * as craft from '../neuform/craft.js';`:

```ts
	['NeonTypography', NeonTypography, craft.EFFECTS.neon],
	['NebulaBackground', NebulaBackground, craft.EFFECTS.julianVanceNebula],
	['FluidFieldBackground', FluidFieldBackground, craft.EFFECTS.fluid],
	['HalftoneFlow', HalftoneFlow, craft.EFFECTS.nexusUnifiedFlow],
	['EmberStorm', EmberStorm, craft.EFFECTS.emberStorm],
	['EngravedCertificate', EngravedCertificate, craft.EFFECTS.engravedCertificate],
```

Add this row to `INTERNAL_EFFECTS` in `src/lib/neuform/effects/internal.svelte.test.ts`, with `import * as craft from '../craft.js';`:

```ts
	['NeuformWovenCloth', NeuformWovenCloth, craft.EFFECTS.luminaWeaversCloth],
```

Run: `npx vitest run --project jsdom src/lib/neuform src/lib/components/neuform.svelte.test.ts`

Expected: the host test and the new rows fail. The craft document tests pass, because they guard the move.

- [ ] **Step 3: Write the host**

Create `src/lib/neuform/NeuformCraftEffect.svelte`:

```svelte
<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		NEUFORM_CRAFT_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		resolveBackground,
		type CraftEffectComponentProps,
		type EffectDefinition,
		type EffectMode
	} from './craft.js';
	import { gradeFilter } from './gradeFilter.js';

	type Props = CraftEffectComponentProps & { definition: EffectDefinition };

	let {
		definition,
		mode = 'dark',
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		class: className,
		...attrs
	}: Props = $props();

	const safeMode = $derived<EffectMode>(mode === 'light' ? 'light' : 'dark');
	const background = $derived(resolveBackground(definition, safeMode));
	const source = $derived(buildFocusedDocument(definition, safeMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['neuform-frame', className]}
	data-mode={safeMode}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	pauseOffscreen={false}
	fadeIn={false}
/>
```

- [ ] **Step 4: Create the effects**

Create each public file in `src/lib/components/` with this template, changing only the key:

```svelte
<script lang="ts">
	import { EFFECTS, type CraftEffectComponentProps } from '../neuform/craft.js';
	import NeuformCraftEffect from '../neuform/NeuformCraftEffect.svelte';

	let props: CraftEffectComponentProps = $props();
</script>

<NeuformCraftEffect {...props} definition={EFFECTS.neon} />
```

| Export | Key |
| --- | --- |
| `NeonTypography` | `neon` |
| `NebulaBackground` | `julianVanceNebula` |
| `FluidFieldBackground` | `fluid` |
| `HalftoneFlow` | `nexusUnifiedFlow` |
| `EmberStorm` | `emberStorm` |
| `EngravedCertificate` | `engravedCertificate` |

Create `src/lib/neuform/effects/NeuformWovenCloth.svelte`:

```svelte
<script lang="ts">
	import { EFFECTS, type CraftEffectComponentProps } from '../craft.js';
	import NeuformCraftEffect from '../NeuformCraftEffect.svelte';

	let props: CraftEffectComponentProps = $props();
</script>

<NeuformCraftEffect {...props} definition={EFFECTS.luminaWeaversCloth} />
```

- [ ] **Step 5: Export, register, and run the checks**

Add one `export { default as <Export> } from './components/<Export>.svelte';` line per public effect at the end of `src/lib/index.ts`. Add the keys `neon-sign`, `nebula`, `fluid-field`, `halftone-flow`, `ember-storm`, `engraved-certificate`, and `neuform-woven-cloth` to `src/routes/dev/neuform/effects.ts`.

Run the autofixer on `NeuformCraftEffect.svelte` and the 7 new effect files. Then run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: no autofixer issues, all tests pass, and 0 errors.

- [ ] **Step 6: Add the parity pairs and run them**

Add the 6 craft pairs from "Parity pairs" to `tests/parity/pairs.json`. Then run:

```bash
npm run parity -- neon-sign nebula fluid-field halftone-flow ember-storm engraved-certificate
```

Expected: each pair prints `match`. If a pair fails, follow the cause list in Task 3, Step 8.

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the Neuform craft host and its effects

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: The isolated host and its simple effects

**Files:**
- Move: `legacy/src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx` to `src/lib/neuform/isolated.ts`
- Create: `src/lib/neuform/NeuformIsolatedEffect.svelte`, 25 files in `src/lib/components/`, `src/lib/neuform/effects/StarPortal.svelte`
- Modify: `src/lib/neuform/documents.test.ts`, `src/lib/components/neuform.svelte.test.ts`, `src/lib/neuform/effects/internal.svelte.test.ts`, `src/lib/index.ts`, `src/routes/dev/neuform/effects.ts`, `tests/parity/pairs.json`
- Test: `src/lib/neuform/NeuformIsolatedEffect.svelte.test.ts`

**Interfaces:**
- Consumes: `HtmlDocumentFrame` with `bind:frame` and `message`, and `gradeFilter`.
- Produces, from `src/lib/neuform/isolated.ts`:
  - The types `EffectMode`, `EffectDefinition`, `GalleryHeadingConfiguration`, `NeuformIsolatedEffectProps` (without `className` and `style`), and `IsolatedEffectComponentProps`.
  - The types `GalleryHeadingVariant`, `GalleryHeadingFont`, `GalleryHeadingWeight`, and `PerformanceGaugesVariant`.
  - The objects `NEUFORM_ISOLATED_DEFAULTS`, `EFFECTS`, `PERFORMANCE_GAUGE_VARIANTS`, and `PERFORMANCE_GAUGES_DEFAULTS`.
  - The gallery objects `GALLERY_HEADING_VARIANTS`, `GALLERY_HEADING_FONTS`, `GALLERY_HEADING_WEIGHTS`, and `GALLERY_HEADING_DEFAULTS`.
  - The functions `clamp`, `effectBackground`, `transformGalleryHeadingSource`, and `buildFocusedDocument(definition, mode)`.
- Produces: `NeuformIsolatedEffect.svelte` with props `IsolatedEffectComponentProps & { definition: EffectDefinition; runtime?: Readonly<Record<string, number | string>>; trackPointerHover?: boolean }`. Task 7 uses `runtime` and `trackPointerHover`. Plan 3b uses the internal `StarPortal.svelte` for the shader buttons collection.

- [ ] **Step 1: Move the module and delete its React parts**

```bash
git mv legacy/src/shaders/neuform-isolated/NeuformIsolatedEffects.tsx src/lib/neuform/isolated.ts
```

Make only these changes in `src/lib/neuform/isolated.ts`:

1. Replace line 1, the React import, with `import type { HTMLAttributes } from 'svelte/elements';`.
2. In `type NeuformIsolatedEffectProps`, delete `className?: string;` and `style?: CSSProperties;`. After the type, add:

```ts

/** Props of a public isolated effect: its options and the attributes of its root element. */
export type IsolatedEffectComponentProps = NeuformIsolatedEffectProps &
  Omit<HTMLAttributes<HTMLDivElement>, "title">;
```

3. Delete the functions `NeuformIsolatedEffect` and `createEffectComponent`, from `function NeuformIsolatedEffect({` to the line before `export const ExpanseField`.
4. Delete every line from `export const ExpanseField` to the end of the file. Then add this code at the end of the file. The two objects keep their React values.

```ts
export const PERFORMANCE_GAUGE_VARIANTS = {
  tachometer: EFFECTS.performanceGaugesTachometer,
  speedometer: EFFECTS.performanceGaugesSpeedometer,
  boost: EFFECTS.performanceGaugesBoost,
  power: EFFECTS.performanceGaugesPower,
} as const;

export type PerformanceGaugesVariant = keyof typeof PERFORMANCE_GAUGE_VARIANTS;

export const PERFORMANCE_GAUGES_DEFAULTS = {
  ...NEUFORM_ISOLATED_DEFAULTS,
  variant: "tachometer",
} as const;
```

5. Add `export` in front of `type EffectMode`, `type EffectDefinition`, `type GalleryHeadingConfiguration`, `function transformGalleryHeadingSource`, `const EFFECTS`, `function clamp`, `function effectBackground`, and `function buildFocusedDocument`.

Read `git diff --cached -M -- src/lib/neuform/isolated.ts` after `git add -A -- src/lib/neuform`. Git shows a rename, and every changed line belongs to items 1 to 5.

- [ ] **Step 2: Write the failing tests**

Add this block to `src/lib/neuform/documents.test.ts`, with `import * as isolated from './isolated.js';` and `import * as craft from './craft.js';` at the top:

```ts
describe('isolated documents', () => {
	const cases = Object.entries(isolated.EFFECTS).flatMap(([key, definition]) =>
		MODES.map((mode) => ({ key, mode, definition }))
	);

	test.each(cases)('$key builds in $mode mode', ({ definition, mode }) => {
		const html = isolated.buildFocusedDocument(definition, mode);
		expect(html).toContain('<style data-threeui-focus>');
		expect(html).toContain('<script data-threeui-focus>');
	});

	const galleries = Object.entries(isolated.GALLERY_HEADING_VARIANTS).flatMap(
		([variant, configuration]) => MODES.map((mode) => ({ variant, mode, configuration }))
	);

	test.each(galleries)('gallery heading builds $variant in $mode mode', ({ configuration, mode }) => {
		const html = isolated.transformGalleryHeadingSource(
			isolated.EFFECTS.galleryHeading.source,
			mode,
			configuration
		);
		expect(html).not.toBe(isolated.EFFECTS.galleryHeading.source);
	});
});

describe('all three modules', () => {
	test('use each of the 53 source pages', () => {
		const sources = new Set(
			[
				...Object.values(batch.EFFECTS),
				...Object.values(craft.EFFECTS),
				...Object.values(isolated.EFFECTS)
			].map((definition) => definition.source)
		);
		expect(sources.size).toBe(53);
	});
});
```

Create `src/lib/neuform/NeuformIsolatedEffect.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import type { EffectDefinition } from './isolated.js';
import NeuformIsolatedEffect from './NeuformIsolatedEffect.svelte';

const DEFINITION: EffectDefinition = {
	title: 'Test button',
	source: '<!doctype html><html><head></head><body><button id="go">Go</button></body></html>',
	background: '#050505',
	theme: { lightBackground: '#fafafa', darkBackground: '#050505' },
	targets: [{ selector: '#go', role: 'button' }]
};

describe('NeuformIsolatedEffect', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown>) {
		if (!('definition' in props)) props.definition = DEFINITION;
		const component = mount(NeuformIsolatedEffect, {
			target: document.body,
			props: props as { definition: EffectDefinition }
		});
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const postMessage = vi.fn();
		const contentWindow = { postMessage };
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: contentWindow });
		return { component, frame, postMessage, contentWindow };
	}

	test('shows the focused page in the theme background', () => {
		const { component, frame } = render({ mode: 'light' });
		const root = document.body.querySelector('.neuform-frame') as HTMLElement;

		expect(root.dataset.mode).toBe('light');
		expect(root.style.getPropertyValue('--frame-background')).toBe('#fafafa');
		expect(frame.title).toBe('Test button');
		expect(frame.getAttribute('srcdoc')).toContain('color-scheme: light');
		unmount(component);
	});

	test('posts runtime values after each load and each change', () => {
		const props = $state<Record<string, unknown>>({ runtime: { weight: '400' } });
		const { component, frame, postMessage } = render(props);

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith({ threeuiRuntime: { weight: '400' } }, '*');

		props.runtime = { weight: '700' };
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith({ threeuiRuntime: { weight: '700' } }, '*');
		unmount(component);
	});

	test('posts nothing without runtime values', () => {
		const { component, frame, postMessage } = render({});

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});

	// jsdom accepts only a real window as the source of a MessageEvent, so set it afterward.
	function announcePointer(source: unknown) {
		const event = new MessageEvent('message', { data: { threeuiPointerOver: true } });
		Object.defineProperty(event, 'source', { value: source });
		window.dispatchEvent(event);
	}

	const BOUNDS = { left: 0, top: 0, right: 100, bottom: 100 } as DOMRect;

	test('ends the hover after the pointer arrived and then left the frame', () => {
		const { component, frame, postMessage, contentWindow } = render({ trackPointerHover: true });
		frame.getBoundingClientRect = () => BOUNDS;

		// The page announces the pointer. Only a message from this frame counts.
		announcePointer(null);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).not.toHaveBeenCalled();

		announcePointer(contentWindow);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 }));
		expect(postMessage).not.toHaveBeenCalled();
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).toHaveBeenCalledExactlyOnceWith({ threeuiRuntime: { hover: 0 } }, '*');

		// A second leave without a new arrival sends nothing.
		window.dispatchEvent(new Event('blur'));
		expect(postMessage).toHaveBeenCalledOnce();
		unmount(component);
	});

	test('ignores the pointer when trackPointerHover is off', () => {
		const { component, frame, postMessage, contentWindow } = render({});
		frame.getBoundingClientRect = () => BOUNDS;

		announcePointer(contentWindow);
		window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }));
		expect(postMessage).not.toHaveBeenCalled();
		unmount(component);
	});
});
```

The project uses jsdom 31, which has `PointerEvent`.

Add the 25 rows to `PUBLIC_EFFECTS` in `src/lib/components/neuform.svelte.test.ts`, with `import * as isolated from '../neuform/isolated.js';`. Use the keys from the table in Step 4, for example `['PlasmaButton', PlasmaButton, isolated.EFFECTS.aetherisLabs]`. Add `['StarPortal', StarPortal, isolated.EFFECTS.starfield]` to `INTERNAL_EFFECTS`.

Run: `npx vitest run --project jsdom src/lib/neuform src/lib/components/neuform.svelte.test.ts`

Expected: the host test and the new rows fail. The document tests pass.

- [ ] **Step 3: Write the host**

Create `src/lib/neuform/NeuformIsolatedEffect.svelte`:

```svelte
<script lang="ts">
	import { on } from 'svelte/events';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import { gradeFilter } from './gradeFilter.js';
	import {
		NEUFORM_ISOLATED_DEFAULTS as DEFAULTS,
		buildFocusedDocument,
		effectBackground,
		type EffectDefinition,
		type EffectMode,
		type IsolatedEffectComponentProps
	} from './isolated.js';

	type Props = IsolatedEffectComponentProps & {
		definition: EffectDefinition;
		/** Continuous values for the page. A rebuilt page restarts its animation, so these go by message. */
		runtime?: Readonly<Record<string, number | string>>;
		/** Tell the page when the pointer leaves it. Only the gallery heading uses this. */
		trackPointerHover?: boolean;
	};

	let {
		definition,
		mode = DEFAULTS.mode,
		hue = DEFAULTS.hue,
		saturation = DEFAULTS.saturation,
		brightness = DEFAULTS.brightness,
		runtime,
		trackPointerHover = false,
		class: className,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	const safeMode = $derived<EffectMode>(mode === 'light' ? 'light' : 'dark');
	const background = $derived(effectBackground(definition, safeMode));
	const source = $derived(buildFocusedDocument(definition, safeMode));
	const filter = $derived(gradeFilter(hue, saturation, brightness));
	const message = $derived(runtime ? { threeuiRuntime: runtime } : undefined);

	// The leave edge is a handshake. The page announces that the pointer arrived, because
	// this document sees no pointer moves while the pointer is over the iframe. Then this
	// document reports the first move outside the iframe, because a sandboxed iframe in
	// another process does not always get a pointerleave event.
	let inside = false;

	function leave() {
		if (!inside) return;
		inside = false;
		frame?.contentWindow?.postMessage({ threeuiRuntime: { hover: 0 } }, '*');
	}

	function onMessage(event: MessageEvent) {
		if (!trackPointerHover || !frame) return;
		if (event.source === frame.contentWindow && event.data?.threeuiPointerOver) inside = true;
	}

	function onPointerMove(event: PointerEvent) {
		if (!inside || !frame) return;
		const bounds = frame.getBoundingClientRect();
		const outside =
			event.clientX < bounds.left ||
			event.clientX > bounds.right ||
			event.clientY < bounds.top ||
			event.clientY > bounds.bottom;
		if (outside) leave();
	}

	// The iframe is outside this component's markup, so its listener goes on here.
	$effect(() => {
		if (!trackPointerHover || !frame) return;
		return on(frame, 'pointerleave', leave);
	});
</script>

<svelte:window onmessage={onMessage} onpointermovecapture={onPointerMove} onblur={leave} />
<svelte:document onmouseleave={leave} />

<HtmlDocumentFrame
	bind:frame
	{...attrs}
	class={['neuform-frame', className]}
	data-mode={safeMode}
	title={definition.title}
	srcdoc={source}
	{background}
	{filter}
	{message}
	pauseOffscreen={false}
	fadeIn={false}
/>
```

- [ ] **Step 4: Create the effects**

Create each public file in `src/lib/components/` with this template, changing only the key:

```svelte
<script lang="ts">
	import { EFFECTS, type IsolatedEffectComponentProps } from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	let props: IsolatedEffectComponentProps = $props();
</script>

<NeuformIsolatedEffect {...props} definition={EFFECTS.expanse} />
```

| Export | Key |
| --- | --- |
| `ExpanseField` | `expanse` |
| `LogicCoreField` | `logicCore` |
| `IgnitionButton` | `ignition` |
| `InductionButton` | `induction` |
| `PlasmaButton` | `aetherisLabs` |
| `TactileButton` | `tactile` |
| `ThinkingButton` | `thinking` |
| `SlidingTextCta` | `slidingTextCta` |
| `FloatingDotsCta` | `floatingDotsCta` |
| `LaunchButton` | `launchButton` |
| `DotBorderButton` | `dotBorderButton` |
| `GradientCta` | `gradientCta` |
| `SpinningBorderButton` | `spinningBorderButton` |
| `GlassmorphismCta` | `glassmorphismCta` |
| `GenerateButton` | `generateButton` |
| `GradientPillButton` | `gradientPillButton` |
| `GradientBeamCta` | `gradientBeamCta` |
| `ThreeUIIntro` | `threeUIIntro` |
| `ParticleWordmark` | `particleWordmark` |
| `AudioWordmark` | `audioWordmark` |
| `DimensionalField` | `dimensional` |
| `CloudField` | `cloud` |
| `DataField` | `vertex9` |
| `TopologyField` | `topology` |
| `VoidField` | `voidField` |

Create `src/lib/neuform/effects/StarPortal.svelte`:

```svelte
<script lang="ts">
	import { EFFECTS, type IsolatedEffectComponentProps } from '../isolated.js';
	import NeuformIsolatedEffect from '../NeuformIsolatedEffect.svelte';

	let props: IsolatedEffectComponentProps = $props();
</script>

<NeuformIsolatedEffect {...props} definition={EFFECTS.starfield} />
```

- [ ] **Step 5: Export, register, and run the checks**

Add one export line per public effect at the end of `src/lib/index.ts`, in the order of the table. Add the 25 catalog ids from "The 53 effects" and the key `star-portal` to `src/routes/dev/neuform/effects.ts`.

Run the autofixer on `NeuformIsolatedEffect.svelte` and the 26 new effect files. Then run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: no autofixer issues, all tests pass, and 0 errors.

- [ ] **Step 6: Add the parity pairs and run them**

Add the 25 pairs for the isolated rows in "Parity pairs", except `performance-gauges` and `gallery-heading`. Then run them by name:

```bash
npm run parity -- expanse-field logic-core ignition-button induction-button plasma-button tactile-button thinking-button sliding-text-cta floating-dots-cta launch-button dot-border-button gradient-cta spinning-border-button glassmorphism-cta generate-button gradient-pill-button gradient-beam-cta threeui-intro particle-wordmark audio-wordmark dimensional-field cloud-field data-field topology-field void-field
```

Expected: each pair prints `match`. If a pair fails, follow the cause list in Task 3, Step 8.

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the Neuform isolated host and its simple effects

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Performance gauges and gallery heading

**Files:**
- Create: `src/lib/components/PerformanceGauges.svelte`, `src/lib/components/GalleryHeading.svelte`
- Modify: `src/lib/components/neuform.svelte.test.ts`, `src/lib/index.ts`, `src/routes/dev/neuform/effects.ts`, `tests/parity/pairs.json`

**Interfaces:**
- Consumes: from `isolated.ts`: `EFFECTS`, `PERFORMANCE_GAUGE_VARIANTS`, `PERFORMANCE_GAUGES_DEFAULTS`, `GALLERY_HEADING_VARIANTS`, `GALLERY_HEADING_FONTS`, `GALLERY_HEADING_WEIGHTS`, `GALLERY_HEADING_DEFAULTS`, `clamp`, `transformGalleryHeadingSource`, and the variant, font, and weight types. `NeuformIsolatedEffect.svelte` with `runtime` and `trackPointerHover`.
- Produces: the public exports `PerformanceGauges` and `GalleryHeading`.

- [ ] **Step 1: Write the failing tests**

Add these imports and tests to `src/lib/components/neuform.svelte.test.ts`. Add `PerformanceGauges` to `PUBLIC_EFFECTS` with `isolated.PERFORMANCE_GAUGE_VARIANTS.tachometer`.

```ts
	test.each(['tachometer', 'speedometer', 'boost', 'power'] as const)(
		'PerformanceGauges shows the %s variant',
		(variant) => {
			const component = mount(PerformanceGauges, { target: document.body, props: { variant } });
			flushSync();

			expect(document.body.querySelector('iframe')!.title).toBe(
				isolated.PERFORMANCE_GAUGE_VARIANTS[variant].title
			);
			unmount(component);
		}
	);

	test('GalleryHeading titles the page after its gallery', () => {
		const component = mount(GalleryHeading, {
			target: document.body,
			props: { variant: 'horizontal-sweep' }
		});
		flushSync();

		expect(document.body.querySelector('iframe')!.title).toBe(
			'Prints from the Flat Files canvas animation'
		);
		unmount(component);
	});

	test('GalleryHeading sends its typography live, with the gallery defaults', () => {
		// Each key that the test changes exists from the start. An undefined prop takes its default.
		const props = $state<Record<string, unknown>>({
			variant: 'rising-diagonal',
			font: undefined,
			weight: undefined,
			headlineSize: undefined
		});
		const component = mount(GalleryHeading, { target: document.body, props });
		flushSync();
		const frame = document.body.querySelector('iframe')!;
		const before = frame.getAttribute('srcdoc');
		const postMessage = vi.fn();
		Object.defineProperty(frame, 'contentWindow', { configurable: true, value: { postMessage } });

		frame.dispatchEvent(new Event('load'));
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				threeuiRuntime: {
					font: isolated.GALLERY_HEADING_FONTS.sans,
					weight: '400',
					headlineSize: 1.15
				}
			},
			'*'
		);

		props.font = 'didone';
		props.weight = '700';
		props.headlineSize = 9;
		flushSync();
		expect(postMessage).toHaveBeenLastCalledWith(
			{
				threeuiRuntime: {
					font: isolated.GALLERY_HEADING_FONTS.didone,
					weight: '700',
					headlineSize: 1.8
				}
			},
			'*'
		);
		expect(frame.getAttribute('srcdoc')).toBe(before);
		unmount(component);
	});
```

Run: `npx vitest run --project jsdom src/lib/components/neuform.svelte.test.ts`

Expected: the new tests fail, because the two components do not exist.

- [ ] **Step 2: Create the performance gauges**

Create `src/lib/components/PerformanceGauges.svelte`:

```svelte
<script lang="ts">
	import {
		PERFORMANCE_GAUGES_DEFAULTS,
		PERFORMANCE_GAUGE_VARIANTS,
		type IsolatedEffectComponentProps,
		type PerformanceGaugesVariant
	} from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	type Props = IsolatedEffectComponentProps & { variant?: PerformanceGaugesVariant };

	let { variant = PERFORMANCE_GAUGES_DEFAULTS.variant, ...props }: Props = $props();

	const definition = $derived(
		PERFORMANCE_GAUGE_VARIANTS[variant] ?? PERFORMANCE_GAUGE_VARIANTS.tachometer
	);
</script>

<NeuformIsolatedEffect {...props} {definition} />
```

- [ ] **Step 3: Create the gallery heading**

Create `src/lib/components/GalleryHeading.svelte`. The logic is the React `GalleryHeading`, with `useMemo` replaced by `$derived`.

```svelte
<script lang="ts">
	import {
		EFFECTS,
		GALLERY_HEADING_DEFAULTS,
		GALLERY_HEADING_FONTS,
		GALLERY_HEADING_VARIANTS,
		GALLERY_HEADING_WEIGHTS,
		clamp,
		transformGalleryHeadingSource,
		type EffectDefinition,
		type GalleryHeadingFont,
		type GalleryHeadingVariant,
		type GalleryHeadingWeight,
		type IsolatedEffectComponentProps
	} from '../neuform/isolated.js';
	import NeuformIsolatedEffect from '../neuform/NeuformIsolatedEffect.svelte';

	type Props = IsolatedEffectComponentProps & {
		variant?: GalleryHeadingVariant;
		font?: GalleryHeadingFont;
		weight?: GalleryHeadingWeight;
		headlineSize?: number;
	};

	let {
		variant = GALLERY_HEADING_DEFAULTS.variant,
		font,
		weight,
		headlineSize,
		...props
	}: Props = $props();

	const configuration = $derived(
		GALLERY_HEADING_VARIANTS[variant] ?? GALLERY_HEADING_VARIANTS[GALLERY_HEADING_DEFAULTS.variant]
	);

	const definition = $derived<EffectDefinition>({
		...EFFECTS.galleryHeading,
		title: `${configuration.title} canvas animation`,
		transformSource: (source, mode) => transformGalleryHeadingSource(source, mode, configuration)
	});

	// Typography goes by message. A rebuilt page would paint every tile again and restart the
	// ring. A prop that is not set keeps the typography of its gallery, not a global default.
	const runtime = $derived.by(() => {
		const type = configuration.type;
		const resolvedWeight =
			weight && GALLERY_HEADING_WEIGHTS.includes(weight) ? weight : type.weight;
		return {
			font: (font && GALLERY_HEADING_FONTS[font]) ?? GALLERY_HEADING_FONTS[type.font],
			weight: resolvedWeight,
			headlineSize: clamp(headlineSize ?? type.headlineSize, 0.6, 1.8)
		};
	});
</script>

<NeuformIsolatedEffect {...props} {definition} {runtime} trackPointerHover />
```

- [ ] **Step 4: Export, register, and run the checks**

Add these lines at the end of `src/lib/index.ts`:

```ts
export { default as PerformanceGauges } from './components/PerformanceGauges.svelte';
export { default as GalleryHeading } from './components/GalleryHeading.svelte';
export type {
	GalleryHeadingFont,
	GalleryHeadingVariant,
	GalleryHeadingWeight,
	PerformanceGaugesVariant
} from './neuform/isolated.js';
```

Add the keys `performance-gauges` and `gallery-heading` to `src/routes/dev/neuform/effects.ts`. Run the autofixer on both new files. Then run: `npx vitest run --project jsdom src/lib && npm run check`

Expected: no autofixer issues, all tests pass, and 0 errors.

- [ ] **Step 5: Add the parity pairs and run them**

Add the `performance-gauges` and `gallery-heading` pairs from "Parity pairs". Then run:

```bash
npm run parity -- performance-gauges gallery-heading
```

Expected: both pairs print `match`. The gallery heading draws its headline in a system font, so both sides use the same font on the same machine. If a pair fails, follow the cause list in Task 3, Step 8.

- [ ] **Step 6: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Port the performance gauges and the gallery heading

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Server render, exports, package, and results

**Files:**
- Create: `src/lib/components/neuform.ssr.test.ts`, `src/lib/index.test.ts`, `docs/superpowers/specs/2026-12-17-stage-3a-results.md`
- Modify: `src/routes/+page.svelte`

**Interfaces:**
- Consumes: all 46 public effects.
- Produces: the results that plan 3b starts from.

- [ ] **Step 1: Write the server render test**

Create `src/lib/components/neuform.ssr.test.ts`. The SSR project runs it in Node, without a window.

```ts
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import * as lib from '../index.js';
import { NEUFORM_EXPORTS } from './neuformExports.js';

describe('Neuform effects on the server', () => {
	test.each(NEUFORM_EXPORTS)('%s renders its root without an iframe', (name) => {
		const Effect = (lib as Record<string, unknown>)[name] as Component;
		const { body } = render(Effect);

		expect(body).toMatch(/<div[^>]*class="[^"]*frame-root[^"]*neuform-frame/);
		expect(body).not.toContain('<iframe');
	});
});
```

Create `src/lib/components/neuformExports.ts`. It is the one list of the 46 public names. The server test and the export test both read it.

```ts
/** The 46 public Neuform effects, in the order of the plan table. */
export const NEUFORM_EXPORTS = [
	'ParticleDrift',
	'ParticleNetwork',
	'FluxVortex',
	'FlowField',
	'AmberHalftone',
	'SkeuomorphicToggle',
	'GatewayFlow',
	'ConnectivityGraph',
	'InterfaceLines',
	'WireframeForms',
	'DefenseLines',
	'TopoField',
	'DiagnosticsPanel',
	'NeonTypography',
	'NebulaBackground',
	'FluidFieldBackground',
	'HalftoneFlow',
	'EmberStorm',
	'EngravedCertificate',
	'ExpanseField',
	'LogicCoreField',
	'IgnitionButton',
	'InductionButton',
	'PlasmaButton',
	'TactileButton',
	'ThinkingButton',
	'SlidingTextCta',
	'FloatingDotsCta',
	'LaunchButton',
	'DotBorderButton',
	'GradientCta',
	'SpinningBorderButton',
	'GlassmorphismCta',
	'GenerateButton',
	'GradientPillButton',
	'GradientBeamCta',
	'ThreeUIIntro',
	'ParticleWordmark',
	'AudioWordmark',
	'DimensionalField',
	'CloudField',
	'DataField',
	'TopologyField',
	'VoidField',
	'PerformanceGauges',
	'GalleryHeading'
] as const;
```

The file is in `src/lib/components/`, but it is a `.ts` file, so the `./components/*` export (which serves `*.svelte`) does not make it public. It ships in `dist`, which is harmless.

Create `src/lib/index.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { NEUFORM_EXPORTS } from './components/neuformExports.js';
import * as lib from './index.js';

describe('package root', () => {
	test('exports every Neuform effect', () => {
		const missing = NEUFORM_EXPORTS.filter((name) => !(name in lib));
		expect(missing).toEqual([]);
	});

	test('exports no internal effect', () => {
		for (const name of ['StarPortal', 'MatrixField', 'PortalField', 'SignalParticles', 'OverrideGrid', 'NeuformWovenCloth', 'NeuformConstellationField']) {
			expect(name in lib).toBe(false);
		}
	});
});
```

- [ ] **Step 2: Run the tests**

Run: `npm test`

Expected: all tests pass in both projects. If a server render test fails, the named component reads `window` or `document` during render. Move that read into an attachment or an effect.

- [ ] **Step 3: Build the package and the site**

Run: `npm run check && npm run build`

Expected: 0 errors. `publint` reports no errors. The prerender builds `/dev/neuform/<name>` for all 53 names. Then run:

```bash
ls dist/neuform/sources | wc -l
ls build/dev/neuform | wc -l
```

Expected: `53` both times. The first number proves that `svelte-package` copied the HTML sources. The second proves that prerender found every entry.

- [ ] **Step 4: Run the full parity set**

Run: `npm run parity`

Expected: every pair prints `match`, or `known` for a difference that Task 4 recorded. Save the console output.

- [ ] **Step 5: Write the results**

Create `docs/superpowers/specs/2026-12-17-stage-3a-results.md` with these sections, filled with the measured values. Do not write a claim without a number or a file that shows it.

- Summary: how many pairs match, how many are `known`, how many fail.
- A table with one row per pair: name, verdict, foreground ratio, random calls on each side, note.
- Decision 4: the wireframe forms result from Task 4, Step 7. If you measured the two `__SF_CONTROLS` values, add them.
- Network: the CDN hosts that the pages loaded during the run. List any error that a CDN caused.
- Bundle: the size of `dist/neuform/sources` (`du -sh dist/neuform/sources`) and the size of the largest page.
- Open items, each with the condition that brings it back.

Write in plain English, with short sentences and no semicolons.

- [ ] **Step 6: Update the test index**

In `src/routes/+page.svelte`, replace the Neuform list item from Task 3 with a list of every effect in `NEUFORM_DEV_EFFECTS`:

```svelte
<script lang="ts">
	import { NEUFORM_DEV_EFFECTS } from './dev/neuform/effects.js';
</script>
```

```svelte
	<li>
		Neuform effects (iframe)
		<ul>
			{#each Object.keys(NEUFORM_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/neuform/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
```

Run the autofixer on `src/routes/+page.svelte`, then `npm run check`.

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena' ':!.superpowers' ':!.impeccable'
git commit -m "Add server render and export tests for the Neuform effects, and record the results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Stop here. Report the results file to the owner. Plan 3b starts after the owner reads it.
