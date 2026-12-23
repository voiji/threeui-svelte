# Stage 4b results

Stage 4b builds the site shell, every route file and the browse pages. This file records the final checks on branch `port/stage-4b`. The plan is `docs/superpowers/plans/2026-12-22-stage-4b-shell-routes-browse.md`. The owner approved its decisions on 2026-12-22. If the controller rewrites the commit trailers, the hashes below will change.

## What was built

| Task | Commit | Content |
| --- | --- | --- |
| 1 | 64fc807 | The settings `SITE_ORIGIN` and `BASE_PATH` and the route group `src/routes/(site)/`. Also SEO in the head, the legacy redirect pages, `sitemap.xml`, `robots.txt`, the 404 route and the post-build test. |
| 2 | 511052b | The site stylesheets, without the rules of the removed parts. |
| 3 | 922f833 | The site theme and the document head. |
| 4 | 50ff4fa | The shell state, the brand mark, the GitHub link and the footer. |
| 5 | 1a650b0 | The layout, the sidebar, the keyboard shortcuts and the scroll. |
| 6 | f49f15b | The search dialog and the shader tags. |
| 7 | 571a5cf | The browse, category and tag pages. |
| 8 | 50773d8 | The detail header, the thumbnail and the not-found page. |

The plan commits before Task 1 are a326dc6, 53c2fbe and f216b69. The range e56289c..50773d8 changes 97 files.

## Checks

All figures come from commit 50773d8 plus the spec notes of this task.

| Check | Result |
| --- | --- |
| `npm test` | `Test Files  135 passed (135)` and `Tests  1660 passed (1660)`. Before plan 4b there were 104 files and 1512 tests. |
| `npm run check` | `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` in 1391 files. |
| Build with `BASE_PATH=/threeui-svelte` and `SITE_ORIGIN=https://example.test` | `publint` ends with `All good!`. |
| `npm run test:build` on that build | 8 of 8 tests pass. |
| Build without a base path | `publint` ends with `All good!`. |
| `npm run test:build` on that build | 8 of 8 tests pass. |
| `find dist -path '*site*' \| wc -l` | 0 |
| Site names such as `READY_SHADERS` or `prerenderRoutes` in `dist` | 0 files |

The build without a base path has 949 HTML files. Its `sitemap.xml` lists 237 pages. The build also writes `404.html` and `robots.txt`.

After the whole-branch review, CI runs `npm run test:build` on a build with `BASE_PATH=/threeui-svelte` and `SITE_ORIGIN=https://example.test`. The test resolves each `href` and `src` of the 812 pages against the URL of its page.

## Screenshots

The script took 40 screenshots of 5 pages. The pages are `/browse`, `/buttons`, `/browse/tag/webgl`, `/buttons/liquid-metal-button` and `/no-such-page`. Each page has a desktop size of 1440 by 900 and a mobile size of 390 by 844. Each size has a dark and a light color scheme. The React reference ran on port 6174 and the Svelte site on port 6173. The files are in the session scratchpad, in the folder `shots`.

Each app gives the same image for the dark and the light scheme. Both apps start in the dark theme, whatever the system scheme is. So that run gives 10 dark pairs.

A second run sets the stored theme `threeui-theme` to `light` before each page loads. It took 20 more screenshots of the same 5 pages and 2 sizes. Each page reported `data-scheme="light"` in both apps. The files are in the scratchpad folder `shots-light`. So the comparison covers 10 dark pairs and 10 light pairs.

In the light theme, the background, sidebar and text colors are the same pixel values in both apps. On the desktop 404 page, the main area is identical. On the desktop browse, category and tag pages, about 130 pixels of the main area differ. These pixels are the "Motion Design" button.

These differences are accepted by the plan or the spec:

- React shows "Motion Design" as a category button. Svelte does not, by decision 2.
- React shows "MCP" and "Get Pro" in the sidebar. The spec removes both.
- In the mobile top bar, React shows an empty box before the theme buttons. The box is the compact `UpgradeLink`, which the spec removes.
- The GitHub link shows 7.9K stars in React and 0 in Svelte. Svelte reads `voiji/threeui-svelte`, as the spec says. That repository is public and has 0 stars. `gh repo view` showed this on 2026-12-23.
- The detail page shows a still image where React shows the live preview. Plan 4c adds the preview, the variant picker and the panels.
- The detail page has no "Copy Prompt" control. Plan 4c gives the export control to the `actions` snippet of `DetailHeader.svelte`.
- The detail page has no "Get Pro" or sponsor box. The spec removes both.
- The detail page shows the category "Buttons" as a link above the title, by decision 4.

The "System" icon of the theme buttons in the sidebar footer is much smaller than the other two icons. The icon has the same size in both apps. Compare `browse-desktop-dark-react.png` with `browse-desktop-dark-svelte.png`. So this is React parity, not a defect.

One difference is not named by a plan decision:

- On `/no-such-page`, React highlights the sidebar item "Kage". Svelte highlights no item. React falls back to the first visible entry as the active entry on any page without one. The Svelte result is the better one, so no fix follows. The files are `no-such-page-desktop-dark-react.png` and `no-such-page-desktop-dark-svelte.png`. The light files show the same difference.

The light theme shows no difference beyond the points above. Apart from these points, the layout, the text, the grid and the sidebar match on all 20 pairs.

## Differences from React

- The sidebar items and the logo are real links, by decision 3.
- `app.html` has a `theme-color` tag, and the footer column "Company and legal" is now "More", by decision 5.
- Each page with FAQ search data also shows the FAQ list, by decision 1.
- If the user moves between different kinds of browse page, the search text and the sort reset.
- The error page says "Page not found" for every error.
- With JavaScript off, an unknown address shows an empty page.
- The menu button toggles the sidebar. React only opens it.
- The 404 page highlights no sidebar item, as the section "Screenshots" says.

## What plan 4c consumes

- The detail route `src/routes/(site)/[category]/[slug]/[[variant]]/`.
- `src/site/detail/DetailHeader.svelte` with its `actions` snippet for the export control.
- `src/site/detail/ShaderDetail.svelte`, where the live preview replaces the thumbnail in `.shader-preview`.
- The shell state in `src/site/shell/shell.svelte.ts`.
- The post-build test, run by `npm run test:build`.
- The installation route, where plan 4c replaces the heading line.

## Open items

- If a later plan changes `.github/workflows/ci.yml`, keep `BASE_PATH` on the build and on `npm run test:build`. Without it, the check that each link stays inside the base proves nothing.
- If the site is deployed, the build must set `SITE_ORIGIN`. Without it, `robots.txt` and the canonical links point at `http://localhost:4173`.
- If `scripts/static-host.mjs` serves a path with a bad percent-encoding, `decodeURIComponent` throws and the host stops. If the host serves more than local tests, fix it.
- If a later plan handles light mode in the head, `theme-color` must follow the theme. It is fixed dark now.
- If a later plan touches the search dialog, remove the extra tab in its `HoverPreview` import line.
- If a later plan touches `browseResults.test.ts`, it must check all 12 newest entries, as the test name says.
- If profiling shows the browse grid as slow, compute `catalogResultId` once for each tile.
- If a later plan touches `siteStyles.test.ts`, list all 17 removed classes in `DEAD_CLASSES`. It lists 5 now.
- If a later plan touches the footer or the detail header, move each `aria-label` off its plain `span`.
- If a later plan touches `GitHubStars.svelte`, add a test for a rejected fetch.
- If `LegacyQuery` must react to a change of the query after mount, it must read `location.search` again. It reads it on mount only.
