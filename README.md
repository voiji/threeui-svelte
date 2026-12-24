# threeui-svelte

Shaders, Three.js scenes and interactive pages as Svelte 5 components. The package has 103 components. The site in this repository shows most of them, with their source code and live controls.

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

`npm run parity:pages` writes its pictures to `tests/parity/report-pages/index.html`.

### Release

The first version is published by hand, because you set the trusted publisher in the settings of a package, so the package must exist first.

1. Make the repository public. The workflow publishes with provenance, and npm supports that only from a public repository.

2. Publish `0.1.0-beta.0`. Set the version, commit it, run the checks, and publish with a tag, because npm refuses a pre-release without one:

   ```bash
   npm version 0.1.0-beta.0 --no-git-tag-version
   git commit -am "Set the version to 0.1.0-beta.0"
   npm ci
   npm run check && npm test && npm run package && npm run smoke
   npm login
   npm publish --access public --tag next
   ```

3. On npmjs.com, open the settings of the package and add a trusted publisher for GitHub Actions with these values:
   - Organization or user: `voiji`
   - Repository: `threeui-svelte`
   - Workflow filename: `release.yml`
   - Environment name: `npm`
   - Allowed actions: also allow `npm publish`. A configuration made now allows only `npm stage publish` by default, and the workflow runs `npm publish`.

4. On GitHub, create the environment `npm` in the settings of the repository, best with a required reviewer.

npm does not check these values when you save them, so a mistake shows only at the first release.

The workflow releases every later version. The first one is `0.1.0`, after the beta. For each version:

1. Change the version in `package.json` and `package-lock.json` with `npm version <version> --no-git-tag-version`, commit it and push it.
2. Publish a GitHub release with the tag `v<version>`. The workflow `release.yml` tests the package in one job, and publishes the tested file with provenance in a second job. It refuses a pre-release version.

## License

MIT. See `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md` and `THIRD_PARTY_NOTICES.md`. The thumbnails and videos of the catalog load from `https://threeui.com` and are not part of this repository.
