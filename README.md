# threeui-svelte

Shaders, Three.js scenes and interactive pages as Svelte 5 components. The package has 103 components, and the site in this repository shows each one with live controls and its source code.

This project is an independent port of [ThreeUI Community](https://github.com/MengTo/threeui) by Meng To, from React to Svelte. It is not affiliated with ThreeUI.

## Install

```bash
npm install @voiji/threeui-svelte
```

Your app needs Svelte 5.61 or later and Vite, as every SvelteKit app has.

```svelte
<script lang="ts">
	import { CondensationBackground } from '@voiji/threeui-svelte';
</script>

<div style="position: relative; height: 480px">
	<CondensationBackground speed={1} />
</div>
```

Most components fill their parent element. Give the parent a height and `position: relative`.

To load only one component, import its file:

```ts
import CondensationBackground from '@voiji/threeui-svelte/components/CondensationBackground';
```

### Three.js components

Ten components need Three.js. Install the two extra packages, and import from `/three`:

```bash
npm install three @threlte/core
```

```ts
import { BookshelfScene } from '@voiji/threeui-svelte/three';
```

These are `AnimatedTopDock`, `BookshelfScene`, `DotMatrixBackground`, `EmeraldHorizonBackground`, `Gallery`, `OrbitalSphereBackground`, `SkeuomorphicToggleCollection`, `StructureFlowCollection`, `TempleNightScene` and `WarpFieldBackground`. The other components work without both packages.

### Components with static files

Ten components load a page or images from the `static` folder of your app. Copy the files of the component that you use. For example, for `SparkBadge`:

```bash
mkdir -p static/
cp -R node_modules/@voiji/threeui-svelte/static/spark-badge.html static/
```

If the files are at another address, set the `sourceUrl` prop. For `Sketchbook`, set `assetBaseUrl`. The page of each component on the site shows its commands.

Some of these pages load libraries, fonts or images from other servers, so they need a network connection.

## Work on this repository

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run check` | Checks the types. |
| `npm test` | Runs the unit and server-render tests. |
| `npm run build` | Builds the site into `build/` and the package into `dist/`. |
| `npm run test:build` | Checks the built site. |
| `npm run smoke` | Installs the built package in a new SvelteKit app and builds it. |
| `npm run catalog:sources` | Updates the source lists of the Code tab. Run it after a change in `src/lib`. |
| `npm run parity` | Compares each component with the React version. It needs the setup below. |
| `npm run parity:pages` | Takes pictures of whole pages in both versions, for you to compare. It needs the same setup. |

To deploy the site, set `SITE_ORIGIN` to its address and `BASE_PATH` to its folder, if it has one. Without `SITE_ORIGIN`, the links for search engines point at `http://localhost:4173`.

### Compare with React

The Git tag `react-reference` holds the React version. Build it once in a folder next to this one:

```bash
git worktree add ../threeui-svelte-react-reference react-reference
cd ../threeui-svelte-react-reference
npm install
npx vite build
```

In that build, `spark-badge.html` stops with an error. Copy `static/spark-badge.html` of this repository over `dist/spark-badge.html` to compare it.

`npm run parity` opens each component in both versions, stops the clock, and compares the pictures. The report is `tests/parity/report/index.html`. Add names to compare only some, for example `npm run parity -- crt gallery`. The browser draws with Metal, so on a machine that is not a Mac, set `PARITY_RENDERER=software`, which is much slower for the heavy scenes.

`npm run parity:pages` writes its pictures to `tests/parity/report/pages/index.html`.

### Release

1. Change the version in `package.json` and `package-lock.json` with `npm version <version> --no-git-tag-version`, and commit it.
2. Publish a GitHub release with the tag `v<version>`. The workflow `release.yml` tests the package and publishes it with provenance.

npm accepts the workflow only for a package that exists. So publish the first version by hand, and then add `release.yml` as the trusted publisher in the settings of the package on npmjs.com.

## License

MIT. See `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md` and `THIRD_PARTY_NOTICES.md`. The thumbnails and videos of the catalog load from `https://threeui.com` and are not part of this repository.
