# Stages 1 and 2: Scaffold and Three.js Spike Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the React build with a SvelteKit 3 library project. Build the shared Svelte parts. Port one canvas, one iframe, and one Threlte component. Measure visual parity against the React original.

**Architecture:** The React code moves to `legacy/` and stays as a reference. One SvelteKit 3 project builds the npm package from `src/lib` with `svelte-package` and a prerendered site from `src/routes`. Shared lifecycle code lives in attachments. A Playwright parity tool compares screenshots of the port with the React app that runs from the `react-reference` tag.

**Tech Stack:**

- Svelte 5.61, SvelteKit 3.5, `@sveltejs/package` 3, `adapter-static` 4, Vite 8, TypeScript 6.
- Threlte 8.7, Three.js 0.187.
- Vitest 5 with jsdom, Playwright 1.66, pixelmatch 8.

**Spec:** `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` (revision 2). Read it before you start.

## Global Constraints

- Package name: `@voiji/threeui-svelte`. Repository: `github.com/voiji/threeui-svelte`.
- TypeScript: `^6.0.3`. SvelteKit 3 does not accept TypeScript 7.0.x.
- The SvelteKit configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- `tsconfig.json` extends `$app/tsconfig`.
- Library alias: `#lib`, from the `imports` field of `package.json`. The `$lib` alias does not exist in SvelteKit 3.
- Inside `src/lib`, use relative imports with full file names and the `.js` extension, for example `'../attachments/renderLoop.js'`. Outside `src/lib`, import package code through `#lib`.
- Svelte code uses runes mode only: `$state`, `$derived`, `$props`. No `export let`, no `$:`, no `use:` actions, no `on:` directives, no `<slot>`.
- Use `class={[...]}` arrays for classes. Use `{@attach}` for code that runs on an element.
- If a value depends on props, it is a `$derived` value.
- An attachment must not read reactive state during setup. Pass options to renderers as a getter function.
- After you write or change a `.svelte` file, run `npx @sveltejs/mcp svelte-autofixer <path> --svelte-version 5.61.1` and fix every issue that it reports. This rule covers route pages in `src/routes` too, such as the test pages under `src/routes/dev/`.
- Each component takes the same props as the React version, with the same names and defaults. The one exception: `className` becomes `class`.
- Each commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not publish to npm. Do not push tags.
- Never commit `.claude/`, `.pi/`, or `.serena/`. They hold the owner's local tool configuration. Each `git add -A` in this plan excludes them with a pathspec.

## File Map

| Path | Responsibility | Task |
| --- | --- | --- |
| `legacy/` | The React app and its configuration, kept as a reference until the port ends | 1 |
| `static/` | The former `public/` folder: iframe pages, fonts, images | 1 |
| `package.json`, `.npmrc`, `.gitignore` | Package identity, entry points, scripts | 2 |
| `vite.config.ts` | SvelteKit, adapter, and Vitest configuration | 2 |
| `tsconfig.json` | TypeScript configuration | 2 |
| `src/app.html`, `src/app.d.ts` | SvelteKit page template and app types | 2 |
| `src/routes/+layout.ts`, `src/routes/+layout.svelte`, `src/routes/+page.svelte` | Prerender setting, layout, index of test pages | 2 |
| `src/routes/dev/DevStage.svelte` | A sized box for test pages, sized by `?w=` and `?h=` | 2 |
| `.github/workflows/ci.yml` | Type check, unit tests, build | 2 |
| `src/lib/test-utils/observers.ts` | Fake observers and a manual frame clock for unit tests. Excluded from the npm package by `files`. | 3 |
| `src/lib/attachments/observeVisibility.ts` | Reports whether an element is on screen and the page is visible | 3 |
| `src/lib/attachments/splitProps.ts` | Splits props into renderer options and HTML attributes | 4 |
| `src/lib/attachments/renderLoop.ts` | Attachment that runs a framework-free canvas renderer | 5 |
| `src/lib/renderers/condensation/condensationRenderer.ts` | Moved renderer, without changes | 6 |
| `src/lib/styles/background.css` | Shared `.threeui-background` rules | 6 |
| `src/lib/components/CondensationBackground.svelte` | First canvas component | 6 |
| `src/lib/frames/HtmlDocumentFrame.svelte` | Shared iframe component that mounts only while visible | 7 |
| `src/lib/components/SparkBadge.svelte` | First iframe component | 7 |
| `src/lib/scenes/legacyColor.ts` | Creates colors the way Three.js r128 did | 8 |
| `src/lib/scenes/orbital-sphere/options.ts` | Orbital sphere option type and defaults | 8 |
| `src/lib/scenes/orbital-sphere/model.ts` | Orbital sphere geometry data, with r128 random order | 8 |
| `src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte` | Declarative Threlte scene | 9 |
| `src/lib/components/OrbitalSphereBackground.svelte` | First Threlte component | 9 |
| `src/lib/index.ts` | Public exports | 6, 7, 9 |
| `tests/parity/` | Parity tool: frame clock, probe, servers, pairs, runner, report | 10 |
| `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md` | Measured results and the decision for stage 3 | 11 |

---

### Task 1: Tag the reference and clean up the tree

**Files:**
- Move: `src/` to `legacy/src/`
- Move: `index.html`, `vite.config.js`, `vite.lib.config.js`, `tsconfig.json`, `tsconfig.lib.json` to `legacy/`
- Move: `public/` to `static/`
- Delete: `legacy/src/package-components/`, `scripts/`, `packages/`, `.github/workflows/*.yml`, `static/source-code.json`, `static/community-sync-report.json`, `package-lock.json`
- Modify: `README.md` (replace all content)

**Interfaces:**
- Consumes: nothing.
- Produces: the tag `react-reference` on commit `68802d5`, and a production build of the React app in the worktree `../threeui-svelte-react-reference`. Task 10 serves that build. The folder `legacy/src/shaders/` holds the renderers that later tasks move.

- [ ] **Step 1: Tag the last React commit**

```bash
git tag react-reference 68802d5
git rev-parse react-reference
```

Expected: `68802d5` followed by the rest of the commit hash.

- [ ] **Step 1b: Build the React reference app in a separate worktree**

```bash
git worktree add ../threeui-svelte-react-reference react-reference
(cd ../threeui-svelte-react-reference && npm ci && npx vite build)
```

Expected: the worktree has a `dist/` folder. The parity tool serves this production build, not the dev server. In dev mode, React `StrictMode` runs each effect twice, so the reference creates each renderer twice and uses up random values.

- [ ] **Step 1c: Patch the spark badge page in the reference worktree and build again**

Upstream `public/spark-badge.html` reads `params`, but never declares it. The page then throws, and the badge does not draw. The port fixes this in `static/spark-badge.html` with one line. Add the same line to the reference worktree, directly after `'use strict';`:

```js
const params = new URLSearchParams(location.search);
```

Do not commit this change. The `react-reference` tag stays at `68802d5`.

```bash
(cd ../threeui-svelte-react-reference \
  && perl -pi -e 's/^\x27use strict\x27;$/\x27use strict\x27;\nconst params = new URLSearchParams(location.search);/' public/spark-badge.html \
  && grep -c 'const params = new URLSearchParams(location.search);' public/spark-badge.html \
  && npx vite build \
  && grep -c 'const params = new URLSearchParams(location.search);' dist/spark-badge.html)
```

Expected: `1` before the build and `1` after it. `git -C ../threeui-svelte-react-reference status --short` shows ` M public/spark-badge.html`.

- [ ] **Step 2: Move the React app to `legacy/` and `public/` to `static/`**

```bash
mkdir -p legacy
git mv src legacy/src
git mv index.html vite.config.js vite.lib.config.js tsconfig.json tsconfig.lib.json legacy/
git rm -r -q legacy/src/package-components
git mv public static
```

- [ ] **Step 3: Delete the upstream-only files**

```bash
git rm -r -q scripts packages .github/workflows static/source-code.json static/community-sync-report.json package-lock.json
```

- [ ] **Step 4: Replace the README**

The upstream README describes the React package, Pro access, and sponsorship. Replace it with this interim text. Stage 5 writes the full README.

````markdown
# threeui-svelte

A Svelte 5 and Threlte port of the ThreeUI Community components. The port is in progress.

This project is an independent fork of [ThreeUI Community](https://github.com/MengTo/threeui) by Meng To. It is ported from React to Svelte and is not affiliated with ThreeUI.

## Run locally

```bash
npm install
npm run dev
```

## License

MIT. See `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md`, and `THIRD_PARTY_NOTICES.md`.
````

- [ ] **Step 5: Make sure that the tree has the expected shape**

```bash
test ! -e src && test -d legacy/src/shaders && test -d static/landing-pages \
  && test ! -e scripts && test ! -e packages && test ! -e .github/workflows \
  && test -f static/spark-badge.html && ! grep -q -i sponsor README.md && echo TREE-OK
```

Expected: `TREE-OK`

- [ ] **Step 6: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena'
git commit -m "Move React app to legacy and remove upstream-only files

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Scaffold the SvelteKit 3 library project

**Files:**
- Modify: `package.json` (replace all content)
- Create: `.npmrc`, `vite.config.ts`, `tsconfig.json`, `src/app.html`, `src/app.d.ts`, `src/lib/index.ts`
- Create: `src/routes/+layout.ts`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/routes/dev/DevStage.svelte`
- Create: `.github/workflows/ci.yml`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: the tree from Task 1.
- Produces: the scripts `npm run dev`, `npm run check`, `npm test`, `npm run build`, `npm run package`. The component `DevStage` with one prop, `children: Snippet`. `DevStage` renders its children only after it reads `?w=` and `?h=`. If the URL has `?parity`, it also waits for a `parity:mount` event on `window`. That way, the parity tool controls the start of the component. Test pages live at `src/routes/dev/<name>/+page.svelte` and are listed in `src/routes/+page.svelte`.

- [ ] **Step 1: Replace `package.json`**

```json
{
  "name": "@voiji/threeui-svelte",
  "version": "0.1.0",
  "description": "Svelte 5 and Threlte port of the ThreeUI Community components: shaders, Three.js scenes, and interactive templates.",
  "license": "MIT",
  "type": "module",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/voiji/threeui-svelte.git"
  },
  "homepage": "https://github.com/voiji/threeui-svelte",
  "bugs": {
    "url": "https://github.com/voiji/threeui-svelte/issues"
  },
  "keywords": ["svelte", "threlte", "three", "webgl", "shaders", "components"],
  "files": [
    "dist",
    "!dist/**/*.test.*",
    "!dist/**/*.spec.*",
    "!dist/test-utils",
    "static",
    "!static/robots.txt",
    "!static/threeui-mark.svg",
    "ASSET-LICENSES.md",
    "FONT-LICENSES.md",
    "THIRD_PARTY_NOTICES.md"
  ],
  "sideEffects": ["**/*.css"],
  "types": "./dist/index.d.ts",
  "svelte": "./dist/index.js",
  "imports": {
    "#lib": "./src/lib/index.js",
    "#lib/*": "./src/lib/*"
  },
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "svelte": "./dist/index.js"
    },
    "./components/*": {
      "types": "./dist/components/*.svelte.d.ts",
      "svelte": "./dist/components/*.svelte"
    },
    "./assets/*": "./static/*"
  },
  "scripts": {
    "dev": "vite dev",
    "build": "vite build && npm run package",
    "package": "svelte-kit sync && svelte-package && publint",
    "prepack": "npm run package",
    "preview": "vite preview",
    "prepare": "svelte-kit sync || echo ''",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
    "test": "vitest run --passWithNoTests",
    "parity:probe": "node tests/parity/probe.mjs",
    "parity": "node tests/parity/run.mjs"
  },
  "peerDependencies": {
    "@threlte/core": "^8.7.0",
    "svelte": "^5.61.0",
    "three": ">=0.172"
  },
  "peerDependenciesMeta": {
    "@threlte/core": { "optional": true },
    "three": { "optional": true }
  }
}
```

- [ ] **Step 2: Install the development dependencies**

```bash
npm install -D @sveltejs/kit@^3.5.3 @sveltejs/adapter-static@^4.0.1 @sveltejs/package@^3.0.3 \
  @sveltejs/vite-plugin-svelte@^7.3.3 svelte@^5.61.1 svelte-check@^4.8.1 typescript@^6.0.3 \
  vite@^8.4.4 vitest@^5.1.2 jsdom@^31.3.0 publint@^0.3.25 \
  @threlte/core@^8.7.0 three@^0.187.0 @types/three@^0.187.0 \
  three128@npm:three@0.128.0 three165@npm:three@0.165.0 \
  @playwright/test@^1.66.0 pixelmatch@^8.0.0 pngjs@^7.0.0 @types/pngjs@^6.0.5
```

Expected: npm writes `package-lock.json` and exits with code 0. The `three128` and `three165` aliases stay until the last scene that uses them is ported (spec, "Decisions").

- [ ] **Step 3: Create `.npmrc`**

```
engine-strict=true
```

- [ ] **Step 4: Create `vite.config.ts`**

```ts
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ strict: true })
		})
	],
	// Vitest runs in Node, so it must use the browser entry points of Svelte packages.
	resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.ts', 'tests/**/*.test.mjs']
	}
});
```

- [ ] **Step 5: Create `tsconfig.json`**

```json
{
	"extends": "$app/tsconfig",
	"compilerOptions": {
		"strict": true
	},
	"include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 6: Create `src/app.html` and `src/app.d.ts`**

`src/app.html`:

```html
<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		%sveltekit.head%
	</head>
	<body data-sveltekit-preload-data="hover">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
```

`src/app.d.ts`:

```ts
// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {}
}

export {};
```

- [ ] **Step 7: Create `src/lib/index.ts`**

```ts
// Public exports of @voiji/threeui-svelte. Each component task adds its export here.
export {};
```

- [ ] **Step 8: Create the routes**

`src/routes/+layout.ts`:

```ts
export const prerender = true;
```

`src/routes/+layout.svelte`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

{@render children()}
```

`src/routes/+page.svelte`:

```svelte
<h1>threeui-svelte test pages</h1>
<p>Each page shows one ported component. The site shell replaces this page in stage 4.</p>
<ul>
	<!-- Each component task adds one link here. -->
</ul>
```

`src/routes/dev/DevStage.svelte`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let width = $state(960);
	let height = $state(540);
	let ready = $state(false);

	// Prerender forbids reading search parameters, so this runs only in the browser.
	// The children mount once, at their final size. With ?parity, they mount when the
	// parity tool sends the `parity:mount` event, after it resets the random seed.
	function setup() {
		const params = new URLSearchParams(window.location.search);
		width = Number(params.get('w')) || 960;
		height = Number(params.get('h')) || 540;
		if (!params.has('parity')) {
			ready = true;
			return;
		}
		const mount = () => (ready = true);
		window.addEventListener('parity:mount', mount, { once: true });
		return () => window.removeEventListener('parity:mount', mount);
	}
</script>

<div class="dev-stage" style:width="{width}px" style:height="{height}px" {@attach setup}>
	{#if ready}
		{@render children()}
	{/if}
</div>

<style>
	:global(body) {
		margin: 0;
	}

	.dev-stage {
		position: relative;
		background: #000;
	}
</style>
```

- [ ] **Step 9: Run the Svelte autofixer on the new `.svelte` files**

```bash
for f in src/routes/+layout.svelte src/routes/+page.svelte src/routes/dev/DevStage.svelte; do
  npx @sveltejs/mcp svelte-autofixer "$f" --svelte-version 5.61.1
done
```

Expected: each result shows `issues: []`. If it reports an issue, fix it and run it again.

- [ ] **Step 10: Add the build outputs to `.gitignore`**

Append these lines to `.gitignore`:

```
/.svelte-kit
/build
/dist
tests/parity/report/
vite.config.ts.timestamp-*
```

- [ ] **Step 11: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm test
      - run: npm run build
```

- [ ] **Step 12: Run the checks**

```bash
npm run check && npm test && npm run build
```

Expected: `svelte-check found 0 errors and 0 warnings`, Vitest reports no test files and exits with code 0, the build writes `build/` and `dist/`, and publint exits with code 0. If publint warns that `./components/*` matches no files, that warning is expected until Task 6 adds the first component.

- [ ] **Step 13: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena'
git commit -m "Scaffold SvelteKit 3 library project

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: `observeVisibility` and the test utilities

**Files:**
- Create: `src/lib/test-utils/observers.ts`
- Create: `src/lib/attachments/observeVisibility.ts`
- Test: `src/lib/attachments/observeVisibility.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `observeVisibility(element: Element, onChange: (visible: boolean) => void, options?: { rootMargin?: string }): () => void`. If the element intersects the viewport and `document.visibilityState` is not `'hidden'`, the value is `true`. The first value is `true`, as in the React wrappers. If the value does not change, `onChange` does not run. The returned function stops observing.
  - Test utilities: `FakeIntersectionObserver` (static `instances`, `emit(isIntersecting)`, `options`, `disconnected`), `FakeResizeObserver` (static `instances`, `emit()`, `disconnected`), `installFakeObservers()`, `setDocumentHidden(hidden: boolean)`, `installFakeAnimationFrames(): { pending: number; step(now?: number): void }`.

- [ ] **Step 1: Write the test utilities**

`src/lib/test-utils/observers.ts`:

```ts
import { vi } from 'vitest';

type IntersectionCallback = (
	entries: Array<{ isIntersecting: boolean; target: Element }>
) => void;

export class FakeIntersectionObserver {
	static instances: FakeIntersectionObserver[] = [];
	readonly targets = new Set<Element>();
	disconnected = false;

	constructor(
		readonly callback: IntersectionCallback,
		readonly options?: IntersectionObserverInit
	) {
		FakeIntersectionObserver.instances.push(this);
	}

	observe(target: Element) {
		this.targets.add(target);
	}

	unobserve(target: Element) {
		this.targets.delete(target);
	}

	disconnect() {
		this.disconnected = true;
		this.targets.clear();
	}

	takeRecords() {
		return [];
	}

	/** Test helper: reports an intersection change for every observed target. */
	emit(isIntersecting: boolean) {
		this.callback([...this.targets].map((target) => ({ isIntersecting, target })));
	}
}

export class FakeResizeObserver {
	static instances: FakeResizeObserver[] = [];
	readonly targets = new Set<Element>();
	disconnected = false;

	constructor(readonly callback: () => void) {
		FakeResizeObserver.instances.push(this);
	}

	observe(target: Element) {
		this.targets.add(target);
	}

	unobserve(target: Element) {
		this.targets.delete(target);
	}

	disconnect() {
		this.disconnected = true;
		this.targets.clear();
	}

	/** Test helper: reports a size change. */
	emit() {
		this.callback();
	}
}

export function installFakeObservers() {
	FakeIntersectionObserver.instances = [];
	FakeResizeObserver.instances = [];
	vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
	vi.stubGlobal('ResizeObserver', FakeResizeObserver);
}

export function setDocumentHidden(hidden: boolean) {
	Object.defineProperty(document, 'visibilityState', {
		configurable: true,
		get: () => (hidden ? 'hidden' : 'visible')
	});
	Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
	document.dispatchEvent(new Event('visibilitychange'));
}

/** Manual requestAnimationFrame: queued frames run only when the test calls `step`. */
export function installFakeAnimationFrames() {
	let nextId = 1;
	let queue = new Map<number, FrameRequestCallback>();
	vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
		const id = nextId++;
		queue.set(id, callback);
		return id;
	});
	vi.stubGlobal('cancelAnimationFrame', (id: number) => {
		queue.delete(id);
	});
	return {
		get pending() {
			return queue.size;
		},
		step(now = 16) {
			const callbacks = [...queue.values()];
			queue = new Map();
			callbacks.forEach((callback) => callback(now));
		}
	};
}
```

- [ ] **Step 2: Write the failing tests**

`src/lib/attachments/observeVisibility.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import { observeVisibility } from './observeVisibility.js';

describe('observeVisibility', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('reports false when the element leaves the viewport and true when it returns', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		observer.emit(true);

		expect(onChange.mock.calls).toEqual([[false], [true]]);
	});

	test('does not report a value that did not change', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);

		FakeIntersectionObserver.instances[0].emit(true);
		FakeIntersectionObserver.instances[0].emit(true);

		expect(onChange).not.toHaveBeenCalled();
	});

	test('reports false while the document is hidden', () => {
		const onChange = vi.fn();
		observeVisibility(document.createElement('div'), onChange);

		setDocumentHidden(true);
		setDocumentHidden(false);

		expect(onChange.mock.calls).toEqual([[false], [true]]);
	});

	test('passes the root margin to IntersectionObserver', () => {
		observeVisibility(document.createElement('div'), vi.fn(), { rootMargin: '80px' });

		expect(FakeIntersectionObserver.instances[0].options).toEqual({ rootMargin: '80px' });
	});

	test('stops observing after cleanup', () => {
		const onChange = vi.fn();
		const stop = observeVisibility(document.createElement('div'), onChange);

		stop();
		setDocumentHidden(true);

		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
		expect(onChange).not.toHaveBeenCalled();
	});
});
```

- [ ] **Step 3: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/attachments/observeVisibility.test.ts`

Expected: FAIL, because `./observeVisibility.js` does not exist.

- [ ] **Step 4: Write the implementation**

`src/lib/attachments/observeVisibility.ts`:

```ts
export type VisibilityOptions = { rootMargin?: string };

/**
 * Reports whether `element` is visible: it intersects the viewport, extended by
 * `rootMargin`, and the document is not hidden. The first value is `true`, as in
 * the React wrappers. `onChange` runs only when the value changes.
 */
export function observeVisibility(
	element: Element,
	onChange: (visible: boolean) => void,
	{ rootMargin = '0px' }: VisibilityOptions = {}
): () => void {
	let intersecting = true;
	let visible = true;

	const update = () => {
		const next = intersecting && document.visibilityState !== 'hidden';
		if (next === visible) return;
		visible = next;
		onChange(visible);
	};

	const observer = new IntersectionObserver(
		([entry]) => {
			intersecting = entry?.isIntersecting ?? true;
			update();
		},
		{ rootMargin }
	);
	observer.observe(element);
	document.addEventListener('visibilitychange', update);

	return () => {
		observer.disconnect();
		document.removeEventListener('visibilitychange', update);
	};
}
```

- [ ] **Step 5: Run the tests and make sure that they pass**

Run: `npx vitest run src/lib/attachments/observeVisibility.test.ts`

Expected: 5 tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/lib/test-utils src/lib/attachments/observeVisibility.ts src/lib/attachments/observeVisibility.test.ts
git commit -m "Add observeVisibility and test utilities

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: `splitProps`

**Files:**
- Create: `src/lib/attachments/splitProps.ts`
- Test: `src/lib/attachments/splitProps.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `splitProps<D extends object, R extends object>(rest: R, defaults: D): { options: Partial<D>; attrs: Omit<R, keyof D> }`. A string key that is an own property of `defaults` is a renderer option. Every other key, symbol keys included, is an HTML attribute. An option with the value `undefined` is left out, so the default applies.

Symbol keys matter: when a parent writes `<Component {@attach fn} />`, Svelte passes the attachment as a prop with a symbol key. If `splitProps` drops symbol keys, attachments never reach the root element.

> **Owner contribution (optional).** The rule for `undefined` options is a design choice. The React wrappers spread `{ ...DEFAULTS, ...props }`, so an explicit `undefined` replaced the default and the renderer got `undefined`. This plan leaves `undefined` out, so the default applies. If the owner wants a different rule, the owner writes the loop body in Step 3 and changes the third test to match. If the owner does not write it, use the code below.

- [ ] **Step 1: Write the failing tests**

`src/lib/attachments/splitProps.test.ts`:

```ts
import { createAttachmentKey } from 'svelte/attachments';
import { describe, expect, test } from 'vitest';
import { splitProps } from './splitProps.js';

const DEFAULTS = { speed: 1, opacity: 1 };

describe('splitProps', () => {
	test('puts keys of the defaults in options and other keys in attrs', () => {
		const result = splitProps({ speed: 2, id: 'bg', 'aria-label': 'Rain' }, DEFAULTS);

		expect(result.options).toEqual({ speed: 2 });
		expect(result.attrs).toEqual({ id: 'bg', 'aria-label': 'Rain' });
	});

	test('keeps attachment keys in attrs', () => {
		const key = createAttachmentKey();
		const attachment = () => {};

		const result = splitProps({ speed: 2, [key]: attachment }, DEFAULTS);

		expect((result.attrs as Record<symbol, unknown>)[key]).toBe(attachment);
	});

	test('leaves out options with the value undefined', () => {
		const result = splitProps({ speed: undefined, opacity: 0.5 }, DEFAULTS);

		expect(result.options).toEqual({ opacity: 0.5 });
		expect(Object.hasOwn(result.options, 'speed')).toBe(false);
	});

	test('does not treat inherited keys of the defaults as options', () => {
		const defaults = Object.assign(Object.create({ inherited: 1 }), DEFAULTS);

		const result = splitProps({ inherited: 2 }, defaults);

		expect(result.attrs).toEqual({ inherited: 2 });
	});
});
```

- [ ] **Step 2: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/attachments/splitProps.test.ts`

Expected: FAIL, because `./splitProps.js` does not exist.

- [ ] **Step 3: Write the implementation**

`src/lib/attachments/splitProps.ts`:

```ts
/**
 * Splits component props into renderer options and HTML attributes.
 * A string key that is an own property of `defaults` is a renderer option.
 * Every other key, symbol keys from `{@attach}` included, is an HTML attribute.
 * An option with the value `undefined` is left out, so the default applies.
 */
export function splitProps<D extends object, R extends object>(
	rest: R,
	defaults: D
): { options: Partial<D>; attrs: Omit<R, keyof D> } {
	const source = rest as Record<PropertyKey, unknown>;
	const options: Record<string, unknown> = {};
	const attrs: Record<PropertyKey, unknown> = {};

	for (const key of Reflect.ownKeys(source)) {
		const value = source[key];
		if (typeof key === 'string' && Object.hasOwn(defaults, key)) {
			if (value !== undefined) options[key] = value;
		} else {
			attrs[key] = value;
		}
	}

	return { options: options as Partial<D>, attrs: attrs as Omit<R, keyof D> };
}
```

- [ ] **Step 4: Run the tests and make sure that they pass**

Run: `npx vitest run src/lib/attachments/splitProps.test.ts`

Expected: 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/attachments/splitProps.ts src/lib/attachments/splitProps.test.ts
git commit -m "Add splitProps

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: `renderLoop` attachment

**Files:**
- Create: `src/lib/attachments/renderLoop.ts`
- Test: `src/lib/attachments/renderLoop.svelte.test.ts`

The test file name contains `.svelte` so that the test can use runes.

**Interfaces:**
- Consumes: `observeVisibility` from Task 3.
- Produces:

```ts
export type FrameRenderer = {
	resize(width: number, height: number): void;
	render(now: number): void;
	dispose(): void;
};
export type RendererFactory<O> = (canvas: HTMLCanvasElement, getOptions: () => O) => FrameRenderer;
export function renderLoop<O>(create: RendererFactory<O>, getOptions: () => O): Attachment<HTMLElement>;
```

The host element must contain a `<canvas>`. The attachment does these steps, in the same order as the React wrappers: create the renderer, observe size and visibility, resize once (which also renders once), and request the first frame. On each frame it calls `render(now)` and requests the next frame while the host is visible. On cleanup it cancels the frame, stops both observers, and calls `dispose()`.

The whole setup runs inside `untrack`. Renderers call `getOptions()` during creation and resize. If that read happens inside the attachment's effect, Svelte tracks the options. Then each prop change destroys and rebuilds the renderer. The last test proves that this does not happen.

- [ ] **Step 1: Write the failing tests**

`src/lib/attachments/renderLoop.svelte.test.ts`:

```ts
import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	FakeResizeObserver,
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import { renderLoop, type FrameRenderer } from './renderLoop.js';

function makeHost(width = 300, height = 150) {
	const host = document.createElement('div');
	host.append(document.createElement('canvas'));
	host.getBoundingClientRect = () =>
		({ width, height, top: 0, left: 0, right: width, bottom: height, x: 0, y: 0, toJSON() {} }) as DOMRect;
	document.body.append(host);
	return host;
}

function fakeRenderer() {
	return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() } satisfies FrameRenderer;
}

describe('renderLoop', () => {
	let frames: ReturnType<typeof installFakeAnimationFrames>;

	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
		frames = installFakeAnimationFrames();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('creates the renderer with the canvas, sizes it, and renders once', () => {
		const renderer = fakeRenderer();
		const create = vi.fn(() => renderer);
		const getOptions = () => ({ speed: 1 });
		const host = makeHost(300, 150);

		renderLoop(create, getOptions)(host);

		expect(create).toHaveBeenCalledWith(host.querySelector('canvas'), getOptions);
		expect(renderer.resize).toHaveBeenCalledWith(300, 150);
		expect(renderer.render).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(1);
	});

	test('renders on each animation frame', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());

		frames.step(16);
		frames.step(32);

		expect(renderer.render).toHaveBeenLastCalledWith(32);
		expect(renderer.render).toHaveBeenCalledTimes(3);
	});

	test('pauses while the host is off screen and resumes when it returns', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		expect(frames.pending).toBe(0);

		observer.emit(true);
		expect(frames.pending).toBe(1);
	});

	test('resizes when the host size changes', () => {
		const renderer = fakeRenderer();
		renderLoop(() => renderer, () => ({}))(makeHost());

		FakeResizeObserver.instances[0].emit();

		expect(renderer.resize).toHaveBeenCalledTimes(2);
	});

	test('disposes the renderer and stops observing on cleanup', () => {
		const renderer = fakeRenderer();
		const cleanup = renderLoop(() => renderer, () => ({}))(makeHost()) as () => void;

		cleanup();

		expect(renderer.dispose).toHaveBeenCalledTimes(1);
		expect(frames.pending).toBe(0);
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		expect(FakeIntersectionObserver.instances[0].disconnected).toBe(true);
	});

	test('throws when the host has no canvas', () => {
		const host = document.createElement('div');

		expect(() => renderLoop(() => fakeRenderer(), () => ({}))(host)).toThrow(/canvas/);
	});

	test('does not track state that the renderer reads during setup', () => {
		const create = vi.fn((_canvas: HTMLCanvasElement, getOptions: () => { speed: number }) => {
			getOptions();
			return fakeRenderer();
		});
		let speed = $state(1);
		const host = makeHost();

		const destroy = $effect.root(() => {
			$effect(() => renderLoop(create, () => ({ speed }))(host) ?? undefined);
		});
		flushSync();
		speed = 2;
		flushSync();

		expect(create).toHaveBeenCalledTimes(1);
		destroy();
	});
});
```

- [ ] **Step 2: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/attachments/renderLoop.svelte.test.ts`

Expected: FAIL, because `./renderLoop.js` does not exist.

- [ ] **Step 3: Write the implementation**

`src/lib/attachments/renderLoop.ts`:

```ts
import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { observeVisibility } from './observeVisibility.js';

export type FrameRenderer = {
	resize(width: number, height: number): void;
	render(now: number): void;
	dispose(): void;
};

export type RendererFactory<O> = (
	canvas: HTMLCanvasElement,
	getOptions: () => O
) => FrameRenderer;

/**
 * Runs a framework-free renderer on the first <canvas> inside the host element.
 * Pass options as a getter: the renderer reads the current value on each frame.
 * Setup runs untracked, so the attachment runs once per mount even when the
 * renderer reads options while it is created or resized.
 */
export function renderLoop<O>(
	create: RendererFactory<O>,
	getOptions: () => O
): Attachment<HTMLElement> {
	return (host) =>
		untrack(() => {
			const canvas = host.querySelector('canvas');
			if (!canvas) throw new Error('renderLoop needs a <canvas> inside the host element');

			const renderer = create(canvas, getOptions);
			let frame = 0;
			let visible = true;

			const tick = (now: number) => {
				renderer.render(now);
				frame = visible ? requestAnimationFrame(tick) : 0;
			};

			const resize = () => {
				const bounds = host.getBoundingClientRect();
				renderer.resize(bounds.width, bounds.height);
				renderer.render(performance.now());
			};

			const resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);
			const stopVisibility = observeVisibility(host, (next) => {
				visible = next;
				if (visible && !frame) frame = requestAnimationFrame(tick);
				if (!visible && frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				}
			});

			resize();
			frame = requestAnimationFrame(tick);

			return () => {
				if (frame) cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				stopVisibility();
				renderer.dispose();
			};
		});
}
```

- [ ] **Step 4: Run the tests and make sure that they pass**

Run: `npx vitest run src/lib/attachments/renderLoop.svelte.test.ts`

Expected: 7 tests pass.

- [ ] **Step 5: Make sure that the last test catches a missing `untrack`**

Remove the `untrack(() => { ... })` wrapper in `renderLoop.ts` for a moment, so the factory returns the inner function body directly. Run the same command.

Expected: the test `does not track state that the renderer reads during setup` fails with `expected "spy" to be called 1 times, but got 2 times`. Put `untrack` back and run the tests again. All 7 tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/lib/attachments/renderLoop.ts src/lib/attachments/renderLoop.svelte.test.ts
git commit -m "Add renderLoop attachment

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Port `CondensationBackground`

**Files:**
- Move: `legacy/src/shaders/condensation/condensationRenderer.ts` to `src/lib/renderers/condensation/condensationRenderer.ts` (no content changes)
- Create: `src/lib/styles/background.css`
- Create: `src/lib/components/CondensationBackground.svelte`
- Test: `src/lib/components/CondensationBackground.svelte.test.ts`
- Create: `src/routes/dev/condensation/+page.svelte`
- Modify: `src/lib/index.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: `renderLoop` (Task 5), `splitProps` (Task 4), `DevStage` (Task 2). From the moved renderer: `createCondensationRenderer(canvas, getOptions)`, `CONDENSATION_DEFAULTS = { speed: 1, dropAmount: 1, opacity: 1 }`, type `CondensationOptions`.
- Produces: the component `CondensationBackground` with props `Partial<CondensationOptions>`, `class`, and any `<div>` attribute. The root element is `<div class="threeui-background condensation ...">` with one `<canvas>`. The file `src/lib/styles/background.css`, which later background components import.

- [ ] **Step 1: Move the renderer**

```bash
mkdir -p src/lib/renderers/condensation
git mv legacy/src/shaders/condensation/condensationRenderer.ts src/lib/renderers/condensation/condensationRenderer.ts
```

The React wrapper `legacy/src/shaders/condensation/CondensationBackground.tsx` stays in `legacy/` as the reference.

- [ ] **Step 2: Create the shared background styles**

`src/lib/styles/background.css` (rules from `legacy/src/shaders/community.css`, lines 2 to 18, 131 to 135, and 154 to 160):

```css
/* Shared root rules for full-size background components. */
.threeui-background {
	position: relative;
	width: 100%;
	height: 100%;
	min-width: 0;
	min-height: 0;
	overflow: hidden;
	isolation: isolate;
	background: #030304;
}

.threeui-background > canvas {
	position: absolute;
	inset: 0;
	display: block;
	width: 100%;
	height: 100%;
}
```

- [ ] **Step 3: Write the failing component tests**

`src/lib/components/CondensationBackground.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	installFakeAnimationFrames,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';

const { created } = vi.hoisted(() => ({
	created: [] as Array<{ getOptions: () => Record<string, unknown> }>
}));

vi.mock('../renderers/condensation/condensationRenderer.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../renderers/condensation/condensationRenderer.js')>();
	return {
		...actual,
		createCondensationRenderer: vi.fn(
			(_canvas: HTMLCanvasElement, getOptions: () => Record<string, unknown>) => {
				created.push({ getOptions });
				// Read the options during creation, like the real renderer does.
				getOptions();
				return { resize: vi.fn(), render: vi.fn(), dispose: vi.fn() };
			}
		)
	};
});

import CondensationBackground from './CondensationBackground.svelte';

describe('CondensationBackground', () => {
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

	test('passes the defaults merged with the props to the renderer', () => {
		const component = mount(CondensationBackground, { target: document.body, props: { speed: 2 } });
		// mount() does not run attachments. flushSync() runs them.
		flushSync();

		expect(created[0].getOptions()).toEqual({ speed: 2, dropAmount: 1, opacity: 1 });
		unmount(component);
	});

	test('updates the options without creating a new renderer', () => {
		const props = $state({ speed: 2 });
		const component = mount(CondensationBackground, { target: document.body, props });
		flushSync();

		props.speed = 3;
		flushSync();

		expect(created).toHaveLength(1);
		expect(created[0].getOptions().speed).toBe(3);
		unmount(component);
	});

	test('puts HTML attributes on the root and keeps renderer options off it', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { id: 'bg', 'aria-label': 'Rain', speed: 2 }
		});
		const root = document.body.querySelector('div')!;

		expect(root.id).toBe('bg');
		expect(root.getAttribute('aria-label')).toBe('Rain');
		expect(root.hasAttribute('speed')).toBe(false);
		unmount(component);
	});

	test('merges the class prop with the root classes', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { class: 'hero' }
		});
		const root = document.body.querySelector('div')!;

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['threeui-background', 'condensation', 'hero'])
		);
		unmount(component);
	});

	test('applies the opacity option to the root style', () => {
		const component = mount(CondensationBackground, {
			target: document.body,
			props: { opacity: 0.5 }
		});

		expect(document.body.querySelector('div')!.style.opacity).toBe('0.5');
		unmount(component);
	});
});
```

- [ ] **Step 4: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/components/CondensationBackground.svelte.test.ts`

Expected: FAIL, because `./CondensationBackground.svelte` does not exist.

- [ ] **Step 5: Write the component**

`src/lib/components/CondensationBackground.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		CONDENSATION_DEFAULTS,
		createCondensationRenderer,
		type CondensationOptions
	} from '../renderers/condensation/condensationRenderer.js';
	import '../styles/background.css';

	type Props = Partial<CondensationOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof CondensationOptions>;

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

<style>
	.condensation {
		background: transparent;
	}
</style>
```

- [ ] **Step 6: Run the autofixer and the tests**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/CondensationBackground.svelte --svelte-version 5.61.1
npx vitest run src/lib/components/CondensationBackground.svelte.test.ts
```

Expected: the autofixer shows `issues: []`, and 5 tests pass.

- [ ] **Step 7: Export the component and add the test page**

Replace the content of `src/lib/index.ts` with:

```ts
// Public exports of @voiji/threeui-svelte. Each component task adds its export here.
export { default as CondensationBackground } from './components/CondensationBackground.svelte';
export type { CondensationOptions } from './renderers/condensation/condensationRenderer.js';
```

`src/routes/dev/condensation/+page.svelte`:

```svelte
<script lang="ts">
	import { CondensationBackground } from '#lib';
	import DevStage from '../DevStage.svelte';
</script>

<DevStage>
	<CondensationBackground />
</DevStage>
```

In `src/routes/+page.svelte`, replace the comment line inside `<ul>` with:

```svelte
	<li><a href="/dev/condensation">Condensation (canvas 2D)</a></li>
```

- [ ] **Step 8: Run all checks**

```bash
npm run check && npm test && npm run build
```

Expected: 0 errors and 0 warnings, all tests pass, the build prerenders `/dev/condensation`, and publint exits with code 0.

Then make sure that the package contents are correct:

```bash
test -f dist/components/CondensationBackground.svelte && test -f dist/index.d.ts && echo DIST-OK
npm pack --dry-run 2>&1 | grep -c -E "test-utils|\.test\." || true
```

Expected: `DIST-OK`, then `0`. If the count is not `0`, test files reach the package. Fix the `files` field before you continue.

- [ ] **Step 9: Look at the component in the browser**

Run `npm run dev`, open `http://localhost:5173/dev/condensation`, and make sure that drops appear and grow. Stop the server.

- [ ] **Step 10: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena'
git commit -m "Port CondensationBackground

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: `HtmlDocumentFrame` and `SparkBadge`

**Files:**
- Create: `src/lib/frames/HtmlDocumentFrame.svelte`
- Test: `src/lib/frames/HtmlDocumentFrame.svelte.test.ts`
- Create: `src/lib/components/SparkBadge.svelte`
- Test: `src/lib/components/SparkBadge.svelte.test.ts`
- Create: `src/routes/dev/spark-badge/+page.svelte`
- Modify: `src/lib/index.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: `observeVisibility` (Task 3). The page `static/spark-badge.html`, served at `/spark-badge.html`.
- Produces: `HtmlDocumentFrame`. Its props are `title: string`, `src?: string`, `srcdoc?: string`, `frameClass?: string`, and `background?: string` (default `'#000'`). It also takes `sandbox?: string` (default `'allow-scripts'`), `rootMargin?: string` (default `'80px'`), `class`, and any `<div>` attribute. It renders `<div data-state="loading|ready|paused">` and an `<iframe>` only while the root is visible. The iframe gets the class `is-ready` after its `load` event. It also produces `SparkBadge`. Its props are `sourceUrl?: string` (default `'/spark-badge.html'`), `variant?: 'badge'`, `class`, and any `<div>` attribute.

This matches the React `SparkBadge`: the iframe mounts while the root is within 80 pixels of the viewport and the page is visible, and it unmounts otherwise. Messaging to the page (`postMessage` for controls) is not part of this task. The stage 3 plan adds it with the first component that needs it.

- [ ] **Step 1: Write the failing tests for `HtmlDocumentFrame`**

`src/lib/frames/HtmlDocumentFrame.svelte.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
	FakeIntersectionObserver,
	installFakeObservers,
	setDocumentHidden
} from '../test-utils/observers.js';
import HtmlDocumentFrame from './HtmlDocumentFrame.svelte';

describe('HtmlDocumentFrame', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	function render(props: Record<string, unknown> = {}) {
		const component = mount(HtmlDocumentFrame, {
			target: document.body,
			props: { title: 'Demo', src: '/demo.html', frameClass: 'demo__frame', ...props }
		});
		// mount() does not run attachments. flushSync() runs them.
		flushSync();
		return component;
	}

	test('renders a sandboxed iframe in the loading state', () => {
		const component = render();
		const root = document.body.querySelector('div')!;
		const frame = document.body.querySelector('iframe')!;

		expect(root.dataset.state).toBe('loading');
		expect(frame.getAttribute('src')).toBe('/demo.html');
		expect(frame.title).toBe('Demo');
		expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
		expect(frame.classList.contains('demo__frame')).toBe(true);
		unmount(component);
	});

	test('switches to the ready state after the iframe loads', () => {
		const component = render();
		const frame = document.body.querySelector('iframe')!;

		frame.dispatchEvent(new Event('load'));
		flushSync();

		expect(document.body.querySelector('div')!.dataset.state).toBe('ready');
		expect(frame.classList.contains('is-ready')).toBe(true);
		unmount(component);
	});

	test('removes the iframe while hidden and loads it again when visible', () => {
		const component = render();
		document.body.querySelector('iframe')!.dispatchEvent(new Event('load'));
		const observer = FakeIntersectionObserver.instances[0];

		observer.emit(false);
		flushSync();
		expect(document.body.querySelector('iframe')).toBeNull();
		expect(document.body.querySelector('div')!.dataset.state).toBe('paused');

		observer.emit(true);
		flushSync();
		expect(document.body.querySelector('iframe')).not.toBeNull();
		expect(document.body.querySelector('div')!.dataset.state).toBe('loading');
		unmount(component);
	});

	test('observes with an 80 pixel root margin', () => {
		const component = render();

		expect(FakeIntersectionObserver.instances[0].options).toEqual({ rootMargin: '80px' });
		unmount(component);
	});

	test('passes srcdoc instead of src', () => {
		const component = render({ src: undefined, srcdoc: '<p>inline</p>' });

		expect(document.body.querySelector('iframe')!.getAttribute('srcdoc')).toBe('<p>inline</p>');
		unmount(component);
	});
});
```

- [ ] **Step 2: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/frames/HtmlDocumentFrame.svelte.test.ts`

Expected: FAIL, because `./HtmlDocumentFrame.svelte` does not exist.

- [ ] **Step 3: Write `HtmlDocumentFrame`**

`src/lib/frames/HtmlDocumentFrame.svelte` (styles from `legacy/src/shaders/community.css`, lines 90 to 109, made generic with a background prop):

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
	};

	let {
		title,
		src,
		srcdoc,
		frameClass,
		background = '#000',
		sandbox = 'allow-scripts',
		rootMargin = '80px',
		class: className,
		...attrs
	}: Props = $props();

	let mounted = $state(true);
	let ready = $state(false);

	const frameState = $derived(!mounted ? 'paused' : ready ? 'ready' : 'loading');

	function trackVisibility(host: HTMLElement) {
		return observeVisibility(
			host,
			(visible) => {
				mounted = visible;
				if (!visible) ready = false;
			},
			// rootMargin is read once per mount, so a change does not re-run the attachment.
			{ rootMargin: untrack(() => rootMargin) }
		);
	}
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
			class={[frameClass, ready && 'is-ready']}
			{title}
			{src}
			{srcdoc}
			{sandbox}
			loading="eager"
			onload={() => (ready = true)}
		></iframe>
	{/if}
</div>

<style>
	.frame-root {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		isolation: isolate;
		background: var(--frame-background);
	}

	iframe {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		background: var(--frame-background);
		opacity: 0;
		transition: opacity 180ms ease-out;
	}

	iframe.is-ready {
		opacity: 1;
	}
</style>
```

- [ ] **Step 4: Run the autofixer and the tests**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/frames/HtmlDocumentFrame.svelte --svelte-version 5.61.1
npx vitest run src/lib/frames/HtmlDocumentFrame.svelte.test.ts
```

Expected: the autofixer shows `issues: []`, and 5 tests pass.

- [ ] **Step 5: Write the failing tests for `SparkBadge`**

`src/lib/components/SparkBadge.svelte.test.ts`:

```ts
import { mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeObservers, setDocumentHidden } from '../test-utils/observers.js';
import SparkBadge from './SparkBadge.svelte';

describe('SparkBadge', () => {
	beforeEach(() => {
		installFakeObservers();
		setDocumentHidden(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('loads the badge page with the same classes as the React version', () => {
		const component = mount(SparkBadge, { target: document.body, props: { class: 'hero' } });
		const root = document.body.querySelector('div')!;
		const frame = document.body.querySelector('iframe')!;

		expect(root.classList.contains('spark-badge')).toBe(true);
		expect(root.classList.contains('hero')).toBe(true);
		expect(root.dataset.variant).toBe('badge');
		expect(frame.getAttribute('src')).toBe('/spark-badge.html');
		expect(frame.title).toBe('Animated credential badge in rain');
		expect(frame.classList.contains('spark-badge__frame')).toBe(true);
		unmount(component);
	});

	test('uses a custom source URL', () => {
		const component = mount(SparkBadge, {
			target: document.body,
			props: { sourceUrl: '/assets/spark-badge.html' }
		});

		expect(document.body.querySelector('iframe')!.getAttribute('src')).toBe(
			'/assets/spark-badge.html'
		);
		unmount(component);
	});
});
```

- [ ] **Step 6: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/components/SparkBadge.svelte.test.ts`

Expected: FAIL, because `./SparkBadge.svelte` does not exist.

- [ ] **Step 7: Write `SparkBadge`**

`src/lib/components/SparkBadge.svelte`:

```svelte
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/**
		 * URL of spark-badge.html. Copy the file from
		 * `@voiji/threeui-svelte/assets/spark-badge.html` into your public folder,
		 * or set this prop to the URL of your copy.
		 */
		sourceUrl?: string;
		/** The only variant. Kept for parity with the catalog. */
		variant?: 'badge';
	};

	let { sourceUrl = '/spark-badge.html', variant: _variant = 'badge', class: className, ...attrs }: Props =
		$props();
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['spark-badge', className]}
	data-variant="badge"
	title="Animated credential badge in rain"
	src={sourceUrl}
	frameClass="spark-badge__frame"
	background="#000"
/>
```

- [ ] **Step 8: Run the autofixer and the tests**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/components/SparkBadge.svelte --svelte-version 5.61.1
npx vitest run src/lib/components/SparkBadge.svelte.test.ts
```

Expected: the autofixer shows `issues: []`, and 2 tests pass. If the autofixer reports `_variant` as unused, keep it: the prop exists so that catalog code can pass `variant` without a type error.

- [ ] **Step 9: Export the component and add the test page**

Add this line to `src/lib/index.ts`:

```ts
export { default as SparkBadge } from './components/SparkBadge.svelte';
```

`src/routes/dev/spark-badge/+page.svelte`:

```svelte
<script lang="ts">
	import { SparkBadge } from '#lib';
	import DevStage from '../DevStage.svelte';
</script>

<DevStage>
	<SparkBadge />
</DevStage>
```

Add this item to the list in `src/routes/+page.svelte`:

```svelte
	<li><a href="/dev/spark-badge">Spark badge (iframe)</a></li>
```

- [ ] **Step 10: Run all checks**

```bash
npm run check && npm test && npm run build
```

Expected: 0 errors and 0 warnings, all tests pass, and the build prerenders `/dev/spark-badge`.

- [ ] **Step 11: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena'
git commit -m "Add HtmlDocumentFrame and port SparkBadge

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: `legacyColor` and the orbital sphere model

**Files:**
- Create: `src/lib/scenes/legacyColor.ts`
- Test: `src/lib/scenes/legacyColor.test.ts`
- Create: `src/lib/scenes/orbital-sphere/options.ts`
- Create: `src/lib/scenes/orbital-sphere/model.ts`
- Test: `src/lib/scenes/orbital-sphere/model.test.ts`

**Interfaces:**
- Consumes: `three` 0.187. The reference code in `legacy/src/shaders/orbital-sphere/orbitalSphereRenderer.ts`.
- Produces:
  - `legacyColor(hex: number): Color`. The hex value is read as linear RGB, as in Three.js r128.
  - `type OrbitalSphereOptions = { speed: number; particleSize: number; particleOpacity: number; orbitOpacity: number; scale: number; haloOpacity: number; hue: number }` and `ORBITAL_SPHERE_DEFAULTS`, copied from the r128 renderer.
  - `createOrbitalSphereModel(random?: () => number): OrbitalSphereModel`, where `OrbitalSphereModel = { positions: Float32Array; colors: Float32Array; orbits: OrbitModel[] }` and `OrbitModel = { points: Float32Array; rotationX: number; rotationY: number; node?: { x: number; y: number } }`.

The model calls `random()` in the same order as the r128 renderer: for each of the 6 orbits, the radius, then rotation X, then rotation Y, then, for odd orbits only, the node angle. That is 21 calls. The particle sphere uses no random values.

- [ ] **Step 1: Write the failing test for `legacyColor`**

`src/lib/scenes/legacyColor.test.ts`:

```ts
import { Color } from 'three';
import { describe, expect, test } from 'vitest';
import { legacyColor } from './legacyColor.js';

describe('legacyColor', () => {
	test('reads the hex value as linear RGB, as Three.js r128 did', () => {
		const color = legacyColor(0xa78bfa);

		expect(color.r).toBeCloseTo(0xa7 / 255, 6);
		expect(color.g).toBeCloseTo(0x8b / 255, 6);
		expect(color.b).toBeCloseTo(0xfa / 255, 6);
	});

	test('differs from new Color(hex), which converts from sRGB', () => {
		expect(new Color(0xa78bfa).r).not.toBeCloseTo(legacyColor(0xa78bfa).r, 3);
	});
});
```

- [ ] **Step 2: Run the test and make sure that it fails**

Run: `npx vitest run src/lib/scenes/legacyColor.test.ts`

Expected: FAIL, because `./legacyColor.js` does not exist.

- [ ] **Step 3: Write `legacyColor`**

`src/lib/scenes/legacyColor.ts`:

```ts
import { Color, LinearSRGBColorSpace } from 'three';

/**
 * Creates a color the way Three.js r128 did: the hex value is used as linear RGB,
 * with no sRGB conversion. Use it in scenes ported from r128, on a canvas whose
 * colorSpace is LinearSRGBColorSpace. It does not change the global
 * ColorManagement setting, so other scenes on the page are not affected.
 */
export function legacyColor(hex: number): Color {
	return new Color().setHex(hex, LinearSRGBColorSpace);
}
```

- [ ] **Step 4: Run the test and make sure that it passes**

Run: `npx vitest run src/lib/scenes/legacyColor.test.ts`

Expected: 2 tests pass.

- [ ] **Step 5: Write the options file**

`src/lib/scenes/orbital-sphere/options.ts`:

```ts
export type OrbitalSphereOptions = {
	speed: number;
	particleSize: number;
	particleOpacity: number;
	orbitOpacity: number;
	scale: number;
	haloOpacity: number;
	hue: number;
};

export const ORBITAL_SPHERE_DEFAULTS: OrbitalSphereOptions = {
	speed: 1,
	particleSize: 0.015,
	particleOpacity: 0.8,
	orbitOpacity: 0.25,
	scale: 1,
	haloOpacity: 0.2,
	hue: 0
};
```

- [ ] **Step 6: Write the failing model tests**

`src/lib/scenes/orbital-sphere/model.test.ts`:

```ts
import { describe, expect, test } from 'vitest';
import { createOrbitalSphereModel, ORBITAL_RADIUS } from './model.js';

function sequence() {
	let calls = 0;
	const random = () => {
		calls += 1;
		return calls / 100;
	};
	return { random, count: () => calls };
}

describe('createOrbitalSphereModel', () => {
	test('calls random 21 times, in the order of the r128 renderer', () => {
		const { random, count } = sequence();

		const model = createOrbitalSphereModel(random);

		expect(count()).toBe(21);
		expect(model.orbits).toHaveLength(6);
		// Orbit 0 uses values 1 to 3: radius, rotation X, rotation Y. It has no node.
		expect(model.orbits[0].rotationX).toBeCloseTo(0.02 * Math.PI * 2, 10);
		expect(model.orbits[0].rotationY).toBeCloseTo(0.03 * Math.PI * 2, 10);
		expect(model.orbits[0].node).toBeUndefined();
		// Orbit 1 uses values 4 to 7: radius, rotation X, rotation Y, node angle.
		const orbitRadius = ORBITAL_RADIUS * (1.08 + 0.04 * 0.2);
		expect(model.orbits[1].node?.x).toBeCloseTo(Math.cos(0.07 * Math.PI * 2) * orbitRadius, 5);
		expect(model.orbits[1].node?.y).toBeCloseTo(Math.sin(0.07 * Math.PI * 2) * orbitRadius, 5);
	});

	test('builds the same particle sphere for any random source', () => {
		const first = createOrbitalSphereModel(() => 0.1);
		const second = createOrbitalSphereModel(() => 0.9);

		expect(first.positions.length).toBeGreaterThan(0);
		expect(first.positions.length % 3).toBe(0);
		expect(first.colors.length).toBe(first.positions.length);
		expect(first.positions).toEqual(second.positions);
		expect(first.colors).toEqual(second.colors);
	});

	test('uses legacy color values for the particles', () => {
		const { colors } = createOrbitalSphereModel(() => 0.5);
		let max = 0;
		for (const value of colors) max = Math.max(max, value);

		// The brightest channel is the blue of 0xa78bfa, read as linear.
		expect(max).toBeCloseTo(0xfa / 255, 5);
	});
});
```

- [ ] **Step 7: Run the tests and make sure that they fail**

Run: `npx vitest run src/lib/scenes/orbital-sphere/model.test.ts`

Expected: FAIL, because `./model.js` does not exist.

- [ ] **Step 8: Write the model**

`src/lib/scenes/orbital-sphere/model.ts` (logic copied from `legacy/src/shaders/orbital-sphere/orbitalSphereRenderer.ts`):

```ts
import { legacyColor } from '../legacyColor.js';

export const ORBITAL_RADIUS = 2.2;
const PARTICLE_COUNT = 15000;
const ORBIT_COUNT = 6;
const ORBIT_POINTS = 90;

export type OrbitModel = {
	points: Float32Array;
	rotationX: number;
	rotationY: number;
	/** Present on odd orbits: the position of the node on the orbit. */
	node?: { x: number; y: number };
};

export type OrbitalSphereModel = {
	positions: Float32Array;
	colors: Float32Array;
	orbits: OrbitModel[];
};

/**
 * Builds the orbital sphere data. The calls to `random` happen in the same order
 * as in the r128 renderer: radius, rotation X, rotation Y, and node angle on odd
 * orbits. The default reads `Math.random` at call time.
 */
export function createOrbitalSphereModel(random: () => number = Math.random): OrbitalSphereModel {
	const radius = ORBITAL_RADIUS;
	const positions = new Float32Array(PARTICLE_COUNT * 3);
	const colors = new Float32Array(PARTICLE_COUNT * 3);
	const colorBright = legacyColor(0xa78bfa);
	const colorDim = legacyColor(0x701a75);
	let validIndex = 0;

	for (let index = 0; index < PARTICLE_COUNT; index += 1) {
		const phi = Math.acos(-1 + (2 * index) / PARTICLE_COUNT);
		const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
		const x = radius * Math.cos(theta) * Math.sin(phi);
		const y = radius * Math.sin(theta) * Math.sin(phi);
		const z = radius * Math.cos(phi);
		const noise =
			Math.sin(x * 3.5) * Math.cos(y * 3.5) * Math.sin(z * 3.5) + Math.cos(x * 6) * 0.4;
		if (noise <= -0.1) continue;
		const distortion = 1 + noise * 0.1;
		positions[validIndex * 3] = x * distortion;
		positions[validIndex * 3 + 1] = y * distortion;
		positions[validIndex * 3 + 2] = z * distortion;
		const mixed = colorDim.clone().lerp(colorBright, noise > 0.5 ? 1 : 0.3);
		colors[validIndex * 3] = mixed.r;
		colors[validIndex * 3 + 1] = mixed.g;
		colors[validIndex * 3 + 2] = mixed.b;
		validIndex += 1;
	}

	const orbits: OrbitModel[] = [];
	for (let index = 0; index < ORBIT_COUNT; index += 1) {
		const orbitRadius = radius * (1.08 + random() * 0.2);
		const points = new Float32Array((ORBIT_POINTS + 1) * 3);
		for (let point = 0; point <= ORBIT_POINTS; point += 1) {
			const angle = (point / ORBIT_POINTS) * Math.PI * 2;
			points[point * 3] = Math.cos(angle) * orbitRadius;
			points[point * 3 + 1] = Math.sin(angle) * orbitRadius;
			points[point * 3 + 2] = Math.sin(angle * 4) * 0.1;
		}
		const rotationX = random() * Math.PI * 2;
		const rotationY = random() * Math.PI * 2;
		let node: OrbitModel['node'];
		if (index % 2 !== 0) {
			const angle = random() * Math.PI * 2;
			node = { x: Math.cos(angle) * orbitRadius, y: Math.sin(angle) * orbitRadius };
		}
		orbits.push({ points, rotationX, rotationY, node });
	}

	return {
		positions: positions.slice(0, validIndex * 3),
		colors: colors.slice(0, validIndex * 3),
		orbits
	};
}
```

- [ ] **Step 9: Run the tests and make sure that they pass**

Run: `npx vitest run src/lib/scenes`

Expected: 5 tests pass.

- [ ] **Step 10: Commit**

```bash
git add src/lib/scenes
git commit -m "Add legacyColor and orbital sphere model

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Port `OrbitalSphereBackground` to Threlte

**Files:**
- Create: `src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`
- Create: `src/lib/components/OrbitalSphereBackground.svelte`
- Create: `src/routes/dev/orbital-sphere/+page.svelte`
- Modify: `src/lib/index.ts`, `src/routes/+page.svelte`

**Interfaces:**
- Consumes: `createOrbitalSphereModel`, `legacyColor`, `ORBITAL_SPHERE_DEFAULTS`, `OrbitalSphereOptions` (Task 8). `observeVisibility` (Task 3). `splitProps` (Task 4). `background.css` (Task 6).
- Produces: `OrbitalSphereBackground` with props `Partial<OrbitalSphereOptions>`, `class`, and any `<div>` attribute. The root element is `<div class="threeui-background orbital-sphere ...">`. `OrbitalSphereScene` with props `options: OrbitalSphereOptions` and `paused: boolean`. It must be a child of a Threlte `<Canvas>`.

These details from the r128 renderer must stay the same:

| Detail | r128 code | Threlte version |
| --- | --- | --- |
| Renderer | `WebGLRenderer({ canvas, alpha: true, antialias: true })`, pixel ratio `min(dpr, 2)` | `createRenderer` with the same options, `dpr={[1, 2]}` |
| Tone mapping and color | none, colors read as linear | `toneMapping={NoToneMapping}`, `colorSpace={LinearSRGBColorSpace}`, `legacyColor` |
| Layout at width 1024 or more | group at `(2.5, 0, -2)`, scale 1.15, camera z 5.5 | the same, from the Threlte `size` store |
| Layout below width 1024 | group at `(0, -1, -3)`, scale 1, camera z 6.5 | the same |
| Motion per frame, not per second | group `rotation.y += 0.0008 * speed`, `rotation.x += 0.0003 * speed` | the same, in `useTask` |
| Orbit spin | `child.rotation.z += 0.0004 * speed * (childIndex % 2 === 0 ? 1 : -1)`, where child 0 is the particle cloud | orbit `i` is child `i + 1`, so the sign is `(i + 1) % 2 === 0 ? 1 : -1` |
| Hue | CSS `filter: hue-rotate(<hue>deg)` on the canvas | the same filter on the element around the canvas |

- [ ] **Step 1: Write the scene**

`src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte`:

```svelte
<script lang="ts">
	import { T, useTask, useThrelte } from '@threlte/core';
	import { onDestroy } from 'svelte';
	import { AdditiveBlending, BufferAttribute, BufferGeometry, type Group, type Line } from 'three';
	import { legacyColor } from '../legacyColor.js';
	import { createOrbitalSphereModel } from './model.js';
	import type { OrbitalSphereOptions } from './options.js';

	let { options, paused }: { options: OrbitalSphereOptions; paused: boolean } = $props();

	const { size } = useThrelte();

	const model = createOrbitalSphereModel();
	const particleGeometry = new BufferGeometry();
	particleGeometry.setAttribute('position', new BufferAttribute(model.positions, 3));
	particleGeometry.setAttribute('color', new BufferAttribute(model.colors, 3));
	const orbitGeometries = model.orbits.map((orbit) => {
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new BufferAttribute(orbit.points, 3));
		return geometry;
	});
	const orbitColor = legacyColor(0x8b5cf6);
	const nodeColor = legacyColor(0xd946ef);
	const haloColor = legacyColor(0xc084fc);

	const wide = $derived($size.width >= 1024);
	const responsiveScale = $derived(wide ? 1.15 : 1);

	// Three.js objects that the frame task moves. Plain variables: no reactivity needed.
	let group: Group | undefined;
	const lines: Line[] = [];

	const { start, stop } = useTask(() => {
		if (!group) return;
		group.rotation.y += 0.0008 * options.speed;
		group.rotation.x += 0.0003 * options.speed;
		lines.forEach((line, index) => {
			line.rotation.z += 0.0004 * options.speed * ((index + 1) % 2 === 0 ? 1 : -1);
		});
	});

	$effect(() => {
		if (paused) stop();
		else start();
	});

	onDestroy(() => {
		particleGeometry.dispose();
		orbitGeometries.forEach((geometry) => geometry.dispose());
	});
</script>

<T.PerspectiveCamera makeDefault fov={45} near={0.1} far={1000} position.z={wide ? 5.5 : 6.5} />

<T.Group
	oncreate={(ref) => {
		group = ref;
	}}
	position={wide ? [2.5, 0, -2] : [0, -1, -3]}
	scale={responsiveScale * options.scale}
>
	<T.Points geometry={particleGeometry}>
		<T.PointsMaterial
			size={options.particleSize}
			vertexColors
			transparent
			opacity={options.particleOpacity}
			blending={AdditiveBlending}
			depthWrite={false}
		/>
	</T.Points>

	{#each model.orbits as orbit, index (orbit)}
		<T.Line
			geometry={orbitGeometries[index]}
			rotation.x={orbit.rotationX}
			rotation.y={orbit.rotationY}
			oncreate={(ref) => {
				lines[index] = ref;
			}}
		>
			<T.LineBasicMaterial
				color={orbitColor}
				transparent
				opacity={options.orbitOpacity}
				blending={AdditiveBlending}
			/>
			{#if orbit.node}
				<T.Mesh position={[orbit.node.x, orbit.node.y, 0]}>
					<T.SphereGeometry args={[0.025, 16, 16]} />
					<T.MeshBasicMaterial color={nodeColor} />
					<T.Mesh>
						<T.SphereGeometry args={[0.08, 16, 16]} />
						<T.MeshBasicMaterial
							color={haloColor}
							transparent
							opacity={options.haloOpacity}
							blending={AdditiveBlending}
						/>
					</T.Mesh>
				</T.Mesh>
			{/if}
		</T.Line>
	{/each}
</T.Group>
```

- [ ] **Step 2: Write the component**

`src/lib/components/OrbitalSphereBackground.svelte`:

```svelte
<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { HTMLAttributes } from 'svelte/elements';
	import { LinearSRGBColorSpace, NoToneMapping, WebGLRenderer } from 'three';
	import { observeVisibility } from '../attachments/observeVisibility.js';
	import { splitProps } from '../attachments/splitProps.js';
	import OrbitalSphereScene from '../scenes/orbital-sphere/OrbitalSphereScene.svelte';
	import {
		ORBITAL_SPHERE_DEFAULTS,
		type OrbitalSphereOptions
	} from '../scenes/orbital-sphere/options.js';
	import '../styles/background.css';

	type Props = Partial<OrbitalSphereOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof OrbitalSphereOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, ORBITAL_SPHERE_DEFAULTS));
	const options = $derived({ ...ORBITAL_SPHERE_DEFAULTS, ...split.options });

	// The canvas mounts only in the browser, so prerender never runs WebGL code.
	let mounted = $state(false);
	let visible = $state(true);

	function track(host: HTMLElement) {
		mounted = true;
		return observeVisibility(host, (next) => (visible = next));
	}

	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, alpha: true, antialias: true });
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'orbital-sphere', className]}
	{@attach track}
>
	{#if mounted}
		<div class="orbital-sphere__canvas" style:filter="hue-rotate({options.hue}deg)">
			<Canvas
				{createRenderer}
				toneMapping={NoToneMapping}
				colorSpace={LinearSRGBColorSpace}
				dpr={[1, 2]}
			>
				<OrbitalSphereScene {options} paused={!visible} />
			</Canvas>
		</div>
	{/if}
</div>

<style>
	.orbital-sphere__canvas {
		position: absolute;
		inset: 0;
	}
</style>
```

- [ ] **Step 3: Run the autofixer on both files**

```bash
npx @sveltejs/mcp svelte-autofixer src/lib/scenes/orbital-sphere/OrbitalSphereScene.svelte --svelte-version 5.61.1
npx @sveltejs/mcp svelte-autofixer src/lib/components/OrbitalSphereBackground.svelte --svelte-version 5.61.1
```

Expected: `issues: []` for both. If the autofixer suggests replacing the `$effect` that starts and stops the task, keep the `$effect`: it syncs Svelte state to an external scheduler, which is the use case that the Svelte docs give for effects.

- [ ] **Step 4: Export the component and add the test page**

Add these lines to `src/lib/index.ts`:

```ts
export { default as OrbitalSphereBackground } from './components/OrbitalSphereBackground.svelte';
export type { OrbitalSphereOptions } from './scenes/orbital-sphere/options.js';
```

`src/routes/dev/orbital-sphere/+page.svelte`:

```svelte
<script lang="ts">
	import { OrbitalSphereBackground } from '#lib';
	import DevStage from '../DevStage.svelte';
</script>

<DevStage>
	<OrbitalSphereBackground />
</DevStage>
```

Add this item to the list in `src/routes/+page.svelte`:

```svelte
	<li><a href="/dev/orbital-sphere">Orbital sphere (Threlte)</a></li>
```

- [ ] **Step 5: Run all checks**

```bash
npm run check && npm test && npm run build
```

Expected: 0 errors and 0 warnings, all tests pass, and the build prerenders `/dev/orbital-sphere`. If prerender fails inside Threlte, the `{#if mounted}` guard is missing or wrong. Fix the guard. Do not turn off prerender.

- [ ] **Step 6: Look at the scene in the browser**

Run `npm run dev` and open `http://localhost:5173/dev/orbital-sphere` in a window that is 1024 pixels wide or more. Make sure that the sphere sits on the right and the orbits spin. Task 10 compares it with the original.

- [ ] **Step 7: Commit**

```bash
git add -A -- . ':!.claude' ':!.pi' ':!.serena'
git commit -m "Port OrbitalSphereBackground to Threlte

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Parity tool

**Files:**
- Create: `tests/parity/frame-clock.js`
- Create: `tests/parity/probe.mjs`
- Create: `tests/parity/classify.mjs`
- Test: `tests/parity/classify.test.mjs`
- Create: `tests/parity/servers.mjs`, `tests/parity/serve.mjs`
- Create: `tests/parity/pairs.json`
- Create: `tests/parity/run.mjs`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: the test pages from Tasks 6, 7, and 9, and `DevStage` with its `?parity` mode (Task 2). The React production build in `../threeui-svelte-react-reference/dist` (Task 1).
- Produces:
  - `npm run parity:probe`, `npm run parity:serve`, and `npm run parity -- [name ...]`.
  - The report in `tests/parity/report/`: `index.html`, `results.json`, and three PNG files for each pair.
  - `classify(mismatchRatio: number, pair: { tolerance: number }): 'match' | 'review' | 'fail'`.
  - `startServers(): Promise<() => void>`, with `REFERENCE_URL = 'http://localhost:5174'` and `PORT_URL = 'http://localhost:5173'`.

The parity tool makes the two apps produce the same frame in these ways:

- Both apps run as production builds with `vite preview`. The React dev server runs effects twice under `StrictMode`, which uses up random values.
- The init script `frame-clock.js` runs in every frame of the page before any page script. It replaces `requestAnimationFrame`, `cancelAnimationFrame`, `performance.now`, and `Date.now` with a manual clock. Time moves only after a call to `window.__parity.step(frames)`.
- It also replaces `Math.random`. The pair setting `random` chooses how:
  - `"seeded"`: the same seeded sequence in both apps. Use it for canvas components.
  - a number, such as `0.37`: `Math.random` always returns that number. Use it for Three.js scenes. Three.js r128 and r187 both call `Math.random()` four times for the UUID of each object. The original and the port create objects in a different order, so they use up a seeded sequence in a different order.
- The seed is reset right before the component mounts, so random calls by the app shell do not shift the sequence:
  - In the reference, the parity tool calls `__parity.reseed()` and then clicks the "Restart animation" button, which mounts the component again.
  - In the port, the parity tool calls `__parity.reseed()` and then sends the `parity:mount` event to `DevStage`.
- Both apps get the same black backdrop and the dark color scheme, because some components, such as condensation, have a transparent background.
- The report records `randomCalls`, the number of `Math.random` calls between the reseed and the first frame step. For a seeded pair, the two numbers must be equal. If they differ, the two apps did not use the same random values, and the result is not valid.
- Playwright runs Chrome with SwiftShader, so WebGL works without a GPU.

> **Owner contribution (optional).** `classify` turns a mismatch ratio into a result. The policy decides how strict the port is, so the owner can write it. The default below gives `match` up to the pair tolerance, `review` up to three times the tolerance, and `fail` above that. If the owner writes a different policy, the owner also changes the tests in Step 3.

- [ ] **Step 1: Install the Playwright browser**

```bash
npx playwright install chromium
```

- [ ] **Step 2: Write the frame clock**

`tests/parity/frame-clock.js`:

```js
// Parity init script. It runs in every frame before any page script.
// The parity tool puts `window.__parityRandom = <mode>;` in front of this file.
(() => {
	const mode = window.__parityRandom ?? 'seeded';
	const SEED = 0x5eed;
	let seed = SEED;
	let randomCalls = 0;

	Math.random =
		typeof mode === 'number'
			? () => {
					randomCalls += 1;
					return mode;
				}
			: () => {
					// mulberry32: the same seed gives the same sequence in both apps.
					randomCalls += 1;
					seed = (seed + 0x6d2b79f5) | 0;
					let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
					t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
					return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
				};

	const FRAME_MS = 1000 / 60;
	const START = 1000;
	const EPOCH = Date.UTC(2026, 0, 1);
	let now = START;
	let nextId = 1;
	let queue = new Map();

	window.requestAnimationFrame = (callback) => {
		const id = nextId++;
		queue.set(id, callback);
		return id;
	};
	window.cancelAnimationFrame = (id) => {
		queue.delete(id);
	};
	performance.now = () => now;
	Date.now = () => EPOCH + (now - START);

	window.__parity = {
		/** Starts the random sequence again and sets the call counter to 0. */
		reseed() {
			seed = SEED;
			randomCalls = 0;
		},
		get randomCalls() {
			return randomCalls;
		},
		step(frames = 1) {
			for (let index = 0; index < frames; index += 1) {
				now += FRAME_MS;
				const callbacks = [...queue.values()];
				queue = new Map();
				for (const callback of callbacks) {
					try {
						callback(now);
					} catch (error) {
						console.error(error);
					}
				}
			}
			return now;
		},
		get pending() {
			return queue.size;
		}
	};
})();
```

- [ ] **Step 3: Write the failing tests for `classify`**

`tests/parity/classify.test.mjs`:

```js
import { describe, expect, test } from 'vitest';
import { classify } from './classify.mjs';

describe('classify', () => {
	const pair = { tolerance: 0.02 };

	test('gives match at or below the tolerance', () => {
		expect(classify(0, pair)).toBe('match');
		expect(classify(0.02, pair)).toBe('match');
	});

	test('gives review above the tolerance and up to three times the tolerance', () => {
		expect(classify(0.03, pair)).toBe('review');
		expect(classify(0.06, pair)).toBe('review');
	});

	test('gives fail above three times the tolerance', () => {
		expect(classify(0.061, pair)).toBe('fail');
		expect(classify(1, pair)).toBe('fail');
	});
});
```

Run: `npx vitest run tests/parity/classify.test.mjs`

Expected: FAIL, because `./classify.mjs` does not exist.

- [ ] **Step 4: Write `classify`**

`tests/parity/classify.mjs`:

```js
/**
 * Turns the share of different pixels into a parity result.
 * @param {number} mismatchRatio share of pixels that differ, from 0 to 1
 * @param {{ tolerance: number }} pair
 * @returns {'match' | 'review' | 'fail'}
 */
export function classify(mismatchRatio, pair) {
	if (mismatchRatio <= pair.tolerance) return 'match';
	if (mismatchRatio <= pair.tolerance * 3) return 'review';
	return 'fail';
}
```

Run: `npx vitest run tests/parity/classify.test.mjs`

Expected: 3 tests pass.

- [ ] **Step 5: Write the probe and run it**

The spec requires this check before the parity tool depends on the clock. The probe makes sure that the init script controls the main page and a sandboxed iframe, and that `reseed()` works.

`tests/parity/probe.mjs`:

```js
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const clockScript = await readFile(join(here, 'frame-clock.js'), 'utf8');

// The first value of the seeded sequence, computed the same way as in frame-clock.js.
// This copy is on purpose: it checks the clock against an independent value.
// If you change the seed or the generator in frame-clock.js, change it here too.
function firstSeeded() {
	let seed = 0x5eed;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addInitScript({ content: `window.__parityRandom = "seeded";\n${clockScript}` });
const page = await context.newPage();
await page.route('http://parity.test/**', (route) =>
	route.fulfill({
		contentType: 'text/html',
		body: `<!doctype html><body>
<script>window.addEventListener('message', (event) => { window.__frameMsg = event.data; }, { once: true });</script>
<iframe sandbox="allow-scripts" srcdoc="<script>parent.postMessage({ random: Math.random(), now: performance.now(), parity: typeof window.__parity }, '*')</script>"></iframe>
</body>`
	})
);

await page.goto('http://parity.test/');
await page.waitForFunction(() => window.__frameMsg);
const main = await page.evaluate(() => {
	let count = 0;
	const tick = () => {
		count += 1;
		requestAnimationFrame(tick);
	};
	const random = Math.random();
	Math.random();
	window.__parity.reseed();
	const afterReseed = Math.random();
	requestAnimationFrame(tick);
	const after = window.__parity.step(3);
	return { random, afterReseed, calls: window.__parity.randomCalls, count, after, parity: typeof window.__parity };
});
const frame = await page.evaluate(() => window.__frameMsg);
await browser.close();

const expected = firstSeeded();
const checks = [
	['main page has the frame clock', main.parity === 'object'],
	['main page uses the seeded sequence', main.random === expected],
	['reseed() starts the sequence again', main.afterReseed === expected],
	['reseed() sets the call counter to 0', main.calls === 1],
	['step(3) runs three frames', main.count === 3],
	['step(3) moves time by three frames', Math.abs(main.after - (1000 + 3000 / 60)) < 1e-9],
	['sandboxed iframe has the frame clock', frame.parity === 'object'],
	['sandboxed iframe uses the seeded sequence', frame.random === expected],
	['sandboxed iframe starts at the frozen time', frame.now === 1000]
];
for (const [name, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
process.exitCode = checks.every(([, passed]) => passed) ? 0 : 1;
```

Add these scripts to `package.json`, in place of the two `parity` scripts from Task 2:

```json
    "parity:probe": "node tests/parity/probe.mjs",
    "parity:serve": "npm run build && node tests/parity/serve.mjs",
    "parity": "npm run build && node tests/parity/run.mjs"
```

Run: `npm run parity:probe`

Expected: nine `PASS` lines. Write the output down for Task 11. If an iframe check fails, the parity tool cannot control pages in sandboxed iframes. In that case, record the failure in Task 11. Keep the `spark-badge` pair and raise its tolerance to `0.1`, because the badge page then animates with real time.

- [ ] **Step 6: Write the server helpers**

`tests/parity/servers.mjs`:

```js
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

export const REFERENCE_URL = 'http://localhost:5174';
export const PORT_URL = 'http://localhost:5173';
const REFERENCE_DIR =
	process.env.PARITY_REFERENCE_DIR ?? resolve(process.cwd(), '../threeui-svelte-react-reference');

async function reachable(url) {
	try {
		return (await fetch(url)).ok;
	} catch {
		return false;
	}
}

async function start(name, url, port, cwd) {
	if (await reachable(url)) return null;
	const child = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
		cwd,
		stdio: 'ignore'
	});
	for (let attempt = 0; attempt < 60; attempt += 1) {
		if (await reachable(url)) return child;
		await new Promise((done) => setTimeout(done, 500));
	}
	child.kill();
	throw new Error(`The ${name} server did not start at ${url}`);
}

/** Starts both preview servers, unless they already run. Returns a function that stops them. */
export async function startServers() {
	const reference = await start('reference', REFERENCE_URL, 5174, REFERENCE_DIR);
	const port = await start('port', PORT_URL, 5173, process.cwd());
	return () => [reference, port].forEach((child) => child?.kill());
}
```

`tests/parity/serve.mjs`:

```js
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const stop = await startServers();
console.log(`React reference: ${REFERENCE_URL}\nSvelte port:     ${PORT_URL}\nPress Ctrl+C to stop.`);
process.on('SIGINT', () => {
	stop();
	process.exit(0);
});
```

- [ ] **Step 7: Look at the orbital sphere next to the original**

Run `npm run parity:serve`. Open `http://localhost:5174/three-js/orbital-sphere` and `http://localhost:5173/dev/orbital-sphere` side by side, each in a window that is 1024 pixels wide or more. Make sure that the sphere sits on the right, the orbits spin, and the purple tones look the same. Write down each visible difference for Task 11, and name its kind: color, brightness, point size, line width, or layout. Stop the servers with Ctrl+C.

- [ ] **Step 8: Write the pairs**

`tests/parity/pairs.json`:

```json
[
	{
		"name": "condensation",
		"reference": "/backgrounds/condensation",
		"port": "/dev/condensation",
		"selector": ".threeui-background.condensation",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "spark-badge",
		"reference": "/backgrounds/spark-badge",
		"port": "/dev/spark-badge",
		"selector": ".spark-badge",
		"frames": 120,
		"random": "seeded",
		"tolerance": 0.02
	},
	{
		"name": "orbital-sphere",
		"reference": "/three-js/orbital-sphere",
		"port": "/dev/orbital-sphere",
		"selector": ".threeui-background.orbital-sphere",
		"frames": 120,
		"random": 0.37,
		"tolerance": 0.05
	}
]
```

With a constant random value, all six orbits of the orbital sphere get the same radius and tilt. This pair therefore tests color, brightness, and the particle sphere, but not errors that affect one orbit only.

- [ ] **Step 9: Write the runner**

`tests/parity/run.mjs`:

```js
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { classify } from './classify.mjs';
import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'report');
const viewport = { width: 1440, height: 900 };
const SETTLE_MS = 1000;

const pairs = JSON.parse(await readFile(join(here, 'pairs.json'), 'utf8'));
const clockScript = await readFile(join(here, 'frame-clock.js'), 'utf8');
const selected = process.argv.slice(2);
const runPairs = selected.length ? pairs.filter((pair) => selected.includes(pair.name)) : pairs;

// Hide the FPS meter and tool buttons on top of the reference preview.
// Opacity keeps the Restart button clickable. Visibility hidden does not.
// and give both apps the same black backdrop behind transparent components.
const REFERENCE_CSS = `
.shader-preview { background: #000 !important; }
.shader-preview > :not(:first-child) { opacity: 0 !important; transition: none !important; }`;

const stopServers = await startServers();
const browser = await chromium.launch({
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});

async function openPage(url, random) {
	const context = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: 'dark' });
	await context.addInitScript({
		content: `window.__parityRandom = ${JSON.stringify(random)};\n${clockScript}`
	});
	const page = await context.newPage();
	await page.goto(url, { waitUntil: 'load' });
	return { context, page };
}

async function stepAndShoot(page, selector, frames) {
	const element = page.locator(selector).first();
	await element.waitFor({ state: 'visible', timeout: 30_000 });
	// Real time passes here so that lazy chunks and iframe pages load. Frame time stays frozen.
	await page.waitForTimeout(SETTLE_MS);
	const randomCalls = await page.evaluate(() => window.__parity.randomCalls);
	// The main page must have the clock. If it does not, this throws and the pair fails.
	await page.evaluate((count) => window.__parity.step(count), frames);
	// A sub-frame without the clock, such as a cross-origin page, is skipped and counted.
	let skippedFrames = 0;
	for (const frame of page.frames()) {
		if (frame === page.mainFrame()) continue;
		await frame.evaluate((count) => window.__parity.step(count), frames).catch(() => {
			skippedFrames += 1;
		});
	}
	return { box: await element.boundingBox(), png: await element.screenshot(), randomCalls, skippedFrames };
}

async function captureReference(pair) {
	const { context, page } = await openPage(REFERENCE_URL + pair.reference, pair.random);
	await page.addStyleTag({ content: REFERENCE_CSS });
	await page.locator(`.shader-preview ${pair.selector}`).first().waitFor({ state: 'visible', timeout: 30_000 });
	await page.waitForTimeout(SETTLE_MS);
	// Mount the component again after the reseed, so that shell code does not shift the sequence.
	await page.evaluate(() => window.__parity.reseed());
	await page.locator('.shader-preview button[aria-label="Restart animation"]').click();
	const result = await stepAndShoot(page, `.shader-preview ${pair.selector}`, pair.frames);
	await context.close();
	return result;
}

async function capturePort(pair, size) {
	const url = new URL(PORT_URL + pair.port);
	url.searchParams.set('w', String(Math.round(size.width)));
	url.searchParams.set('h', String(Math.round(size.height)));
	url.searchParams.set('parity', '1');
	const { context, page } = await openPage(url.href, pair.random);
	await page.locator('.dev-stage').waitFor({ state: 'attached', timeout: 30_000 });
	await page.waitForTimeout(SETTLE_MS);
	await page.evaluate(() => {
		window.__parity.reseed();
		window.dispatchEvent(new Event('parity:mount'));
	});
	const result = await stepAndShoot(page, pair.selector, pair.frames);
	await context.close();
	return result;
}

// A blank image compared with a blank image scores 0%. Treat it as a failed render.
function isBlank(png) {
	const { data } = PNG.sync.read(png);
	for (let i = 4; i < data.length; i += 4) {
		if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2] || data[i + 3] !== data[3]) return false;
	}
	return true;
}

function compare(referencePng, portPng) {
	const a = PNG.sync.read(referencePng);
	const b = PNG.sync.read(portPng);
	if (a.width !== b.width || a.height !== b.height) {
		return { ratio: 1, diff: null, note: `size ${a.width}x${a.height} vs ${b.width}x${b.height}` };
	}
	const diff = new PNG({ width: a.width, height: a.height });
	const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
	return { ratio: changed / (a.width * a.height), diff: PNG.sync.write(diff), note: '' };
}

function renderReport(results) {
	const rows = results
		.map(
			(result) => `<tr>
  <td>${result.name}<br><strong>${result.verdict}</strong><br>${(result.ratio * 100).toFixed(2)}%<br>random calls: ${result.randomCalls.reference} / ${result.randomCalls.port}<br>${result.note}</td>
  <td><img src="${result.name}-reference.png"></td>
  <td><img src="${result.name}-port.png"></td>
  <td>${result.diff ? `<img src="${result.name}-diff.png">` : ''}</td>
</tr>`
		)
		.join('\n');
	return `<!doctype html><meta charset="utf-8"><title>Parity report</title>
<style>body{font:14px system-ui;margin:16px}img{max-width:420px;display:block}td{vertical-align:top;padding:6px}</style>
<table><tr><th>Pair</th><th>React reference</th><th>Svelte port</th><th>Difference</th></tr>
${rows}
</table>`;
}

await mkdir(outDir, { recursive: true });
const results = [];
try {
	for (const pair of runPairs) {
		const reference = await captureReference(pair);
		const port = await capturePort(pair, reference.box);
		const { ratio, diff, note: sizeNote } = compare(reference.png, port.png);
		const randomCalls = { reference: reference.randomCalls, port: port.randomCalls };
		const seedNote =
			pair.random === 'seeded' && randomCalls.reference !== randomCalls.port
				? 'random calls differ: result not valid'
				: '';
		const blankNote = [
			isBlank(reference.png) ? 'reference image is blank' : '',
			isBlank(port.png) ? 'port image is blank' : ''
		]
			.filter(Boolean)
			.join('; ');
		const frameNote =
			reference.skippedFrames || port.skippedFrames
				? `sub-frames without clock: ${reference.skippedFrames} / ${port.skippedFrames}`
				: '';
		const note = [sizeNote, seedNote, blankNote, frameNote].filter(Boolean).join('; ');
		const verdict = seedNote || blankNote ? 'fail' : classify(ratio, pair);
		await writeFile(join(outDir, `${pair.name}-reference.png`), reference.png);
		await writeFile(join(outDir, `${pair.name}-port.png`), port.png);
		if (diff) await writeFile(join(outDir, `${pair.name}-diff.png`), diff);
		results.push({ name: pair.name, ratio, verdict, randomCalls, diff: Boolean(diff), note });
		console.log(`${verdict.padEnd(6)} ${pair.name} ${(ratio * 100).toFixed(2)}% ${note}`);
	}
} finally {
	await browser.close();
	stopServers();
}
await writeFile(join(outDir, 'index.html'), renderReport(results));
await writeFile(join(outDir, 'results.json'), JSON.stringify(results, null, 2));
process.exitCode = results.some((result) => result.verdict === 'fail') ? 1 : 0;
```

- [ ] **Step 10: Run the parity tool**

```bash
npm run parity
```

Expected: one line for each pair, such as `match  condensation 0.41%`. The run writes `tests/parity/report/index.html`. Open it and look at each row:

- If a row says `image is blank`, the component did not render in that app, and the tool marks the pair `fail`. Find the cause before Task 11.
- If a seeded pair shows `random calls differ`, the two apps used different random values. Find the extra calls before Task 11.

If the constant random value breaks the orbital sphere in either app, change two values of that pair. Set `random` to `"seeded"` and `tolerance` to `0.15`. Run it again, and record the change in Task 11. The two apps then use different random values, so that result shows only large differences.

- [ ] **Step 11: Commit**

```bash
git add tests/parity package.json
git commit -m "Add visual parity tool

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Record the spike results and stop for a decision

**Files:**
- Create: `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md`

**Interfaces:**
- Consumes: the probe output (Task 10, Step 5), the notes from Task 10, Step 7, `tests/parity/report/results.json`, and the build output.
- Produces: the measured facts that the stage 3 plan depends on.

- [ ] **Step 1: Measure the bundle cost of Threlte**

```bash
npm run build
du -k build/_app/immutable/chunks/*.js | sort -n | tail -5
```

Write down the size of the largest chunk, which holds Three.js and Threlte. Then run `npm run parity:serve` and open `http://localhost:5173/dev/condensation` with the browser network panel open. Make sure that no Three.js chunk loads on that page. Use the preview server for this check, not `npm run dev`, because the dev server does not remove unused code. Stop the servers with Ctrl+C.

- [ ] **Step 2: Write the results file**

Create `docs/superpowers/specs/2026-12-17-stage-2-spike-results.md` with these sections, filled with the measured values:

```markdown
# Stage 2 spike results

Date: <date of the run>. Commit: <short hash>.

## Probe

<the nine PASS or FAIL lines from npm run parity:probe>

## Parity

| Pair | Random mode | Random calls (reference / port) | Mismatch | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| condensation | seeded | <a / b> | <ratio> | <match, review, or fail> | <what the diff image shows> |
| spark-badge | seeded | <a / b> | <ratio> | <result> | <notes> |
| orbital-sphere | 0.37 | <a / b> | <ratio> | <result> | <notes> |

The orbital sphere pair uses a constant random value, so all six orbits have the same radius and tilt. It does not test errors that affect one orbit only.

## Color handling for r128 scenes

<Does legacyColor with LinearSRGBColorSpace and NoToneMapping match the r128 colors?
List each visible difference from Task 10, Step 7, with its kind: color, brightness,
point size, line width, or layout.>

## Rotation offset

<The r128 renderer moves the rotation inside render(), and resize() also calls render().
So the original can be a few frames ahead of the port. Say whether the diff image shows
an offset in geometry, and keep it apart from the color result.>

## Bundle cost

<Largest chunk size in kB. Confirmation that /dev/condensation loads no Three.js chunk.>

## Recommendation for stage 3

<One of these, with the reason:
- Keep the approach: legacyColor and declarative Threlte for the other r128 scenes.
- Change the approach for r128 scenes: say what to change.
- Keep a version alias for a named scene: say which scene and why.>
```

- [ ] **Step 3: Commit**

```bash
git add docs/superpowers/specs/2026-12-17-stage-2-spike-results.md
git commit -m "Record stage 2 spike results

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 4: Stop and report to the owner**

Do not start stage 3. Report the results file to the owner. The owner decides the approach for stage 3, and the stage 3 plan starts from that decision.
