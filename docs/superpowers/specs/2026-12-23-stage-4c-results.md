# Stage 4c results

Stage 4c builds the live preview, the props panel, the code card, the export control and the installation page. This file records the final checks on branch `port/stage-4c`. The plan is `docs/superpowers/plans/2026-12-23-stage-4c-detail-code-installation.md`. The owner approved its 12 decisions on 2026-12-23. If someone rewrites the commits, the hashes below will change.

## What was built

| Task | Commits | Content |
| --- | --- | --- |
| 1 | 7beaabc | The page state, the list of static pages, the package entry of each component and the usage text. |
| 2 | e2a8447, e020925, 9051f13 | The source lists, the source loader and the copy bundles. |
| 3 | 0d4ce4d | The live preview and the FPS meter. |
| 4 | 3655468, 1f0e68d | The variant picker. |
| 5 | 5a92841, 861d12e | The controls and the props panel. |
| 6 | ebbbf27, 06b746e | The syntax highlighter for Svelte and HTML. |
| 7 | 4171075 | The installation page, the toast and the list "On this page". |
| 8 | 92cfffb | The code card and the export control. |
| 9 | 7f3784d, 3b8df04 | The assembled detail page, its route and the post-build tests. |
| 10 | f96b5ba | The final checks and this file. |
| Final fixes | d1da635 | The fixes after the final review of the whole branch. |

The plan commit before Task 1 is 2e1f4af. The range 2e1f4af..d1da635 changes 76 files, and two of them are documents: this file and the port design. No file under `src/lib` changed.

The reviews changed the plan in ten places:

- Two tests that read all source files have a time limit of 30 seconds.
- The Play Circle tile of Liquid Metal Button shows no video. React shows none there, because this variant has no video of its own.
- A mouse press on a slider does not show the keyboard focus ring. The Tab key still shows it.
- The installation page says that some components appear as a variant of a collection. The code of such a page uses the collection component.
- The usage code gives the parent `position: relative` and a height. Without the position, a component such as Gallery fills the whole page of the user. The prompt and the installation page give the same advice.
- The right column is as tall as its content, so "On this page" stays on the screen at the end of a page.
- An arrow key with Alt, Ctrl, Meta or Shift does nothing in the tabs and in the export menu. So the site does not block Alt+Left, which is Back in some browsers.
- If a preview stops because of an error, its FPS meter goes away.
- Three contract rows say "DOM + scoped CSS" and no longer "React DOM + scoped CSS". One is on the visible page of Rectangle Buttons, and two are in hidden entries.
- The description of the installation page for search engines names only what the page has.

## Checks

All figures come from commit d1da635.

| Check | Result |
| --- | --- |
| `npm test` | `Test Files  160 passed (160)` and `Tests  1892 passed (1892)`. Before plan 4c there were 135 files and 1660 tests. |
| `npm run check` | `0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` in 1447 files. |
| Build with `BASE_PATH=/threeui-svelte` and `SITE_ORIGIN=https://example.test` | `publint` ends with `All good!`. |
| `npm run test:build` on that build | 11 of 11 tests pass. |
| Build without a base path | `publint` ends with `All good!`. |
| `npm run test:build` on that build | 11 of 11 tests pass. |
| `find dist -path '*site*' \| wc -l` | 0 |
| Site names such as `READY_SHADERS` or `entrySources` in `dist` | 0 files |
| `git diff --stat main -- src/lib \| wc -l` | 0 |

The plan expected 1882 tests. The fix rounds of Task 5 and Task 9 added one test each, and the final fixes added 8.

The build without a base path has 949 HTML files, and its `sitemap.xml` lists 237 pages. The folder `build/_app` has 10 MB.

The browser check ran in Chromium against the build without a base path. It gave these results:

- The preview of Spark Badge loads `/spark-badge.html`.
- The Code tab of CRT shows the 340 characters of `src/lib/styles/background.css`.
- "Copy Prompt" copies 8253 characters, and the text has the changed font.
- "Copy Code" copies 992770 characters. After both copies, the copy count is 1.
- A click on a variant tile opens `/backgrounds/predictive-arc/data-pixel`. "Next" then opens `/backgrounds/liquid-form`.
- The console shows no error, and no response has a status of 400 or more.
- At the end of `/installation` and `/backgrounds/predictive-arc`, the whole list "On this page" is on the screen, and its last section is marked. This holds for a window of 1600 by 900 and of 1600 by 600. The installation page has the longest list. Its column is 320 pixels tall.
- Alt+Left on a tab does not change the tab, and the page does not block the key. The test browser has no Back shortcut, so the check did not see the browser go back.

No browser check covers the FPS meter after an error, because no shipped component fails. A unit test covers it.

No check ran in Safari or Firefox.

## Screenshots

The screenshots show commit 3b8df04, before the final fixes. The image files are temporary: they are in the scratchpad of one session, and a cleanup can delete them.

The script took 144 screenshots of 6 pages, which give 72 pairs. The pages are:

- `/installation`
- `/backgrounds/predictive-arc`
- `/backgrounds/predictive-arc/data-pixel`
- `/landing-pages/kage-landing-page`
- `/backgrounds/crt`
- `/buttons/liquid-metal-button`

Each page has a desktop size of 1600 by 900 and a mobile size of 390 by 844. Each size has the dark and the light theme. Each combination has 3 images, one for each scroll position from the top. The React reference ran on port 6174 and the Svelte site on port 6173. The files are in the folder `t10/shots`.

All 72 pairs were compared by eye. The layout, the colors, the controls and their default values match, apart from the points below. The live previews have the same size, and they show the same scene at another moment.

The 3 images do not reach the end of the detail pages. So a second script took 6 images of the page end, on desktop and in the dark theme. The pages are `/installation`, `/backgrounds/predictive-arc` and `/landing-pages/kage-landing-page`. The files are in `t10/ends`. The FPS meter, the open export menu and the Code tab are in no image. The tests of the components cover these parts.

These differences are accepted by the plan, the spec or the stage 4b results:

- React shows "Get Pro", the sponsor box and "MCP". Svelte does not.
- In the mobile top bar, React shows an empty box before the theme buttons.
- The GitHub link shows 7.9K stars in React and 0 in Svelte.
- The detail page shows the category as a link above the title. So the content below it starts 20 pixels lower on desktop and on mobile.
- The code card has no "Skill.md" tab.
- The usage code is Svelte code, and it imports from `@voiji/threeui-svelte`. For Kage it also has the `sourceUrl` prop.
- The install steps have new text. The installation page has no stylesheet step and no Pro parts. It has "Usage example", "Three.js components" and "Static files".
- The footer has no links to "MCP", "Pricing", "Affiliates", "Privacy" and "Terms".

No plan decision names these differences:

- The "Assets" line gives another code size, because it counts the Svelte source files. For Predictive Arc, React shows 264 KB and Svelte shows 235 KB. Compare `backgrounds_predictive-arc-desktop-dark-react-2.png` with `backgrounds_predictive-arc-desktop-dark-svelte-2.png`.
- For an entry without images, React writes "0 image" and Svelte writes "0 images". The same two files show it.
- On the installation page, "On this page" follows the scroll in Svelte. In React it always marks "Install package". Compare `installation-desktop-dark-react-2.png` with `installation-desktop-dark-svelte-2.png`.
- In the third image of Predictive Arc and Liquid Metal Button, React marks "Renderer contract" and Svelte still marks "Usage". Both apps use the same line, 40 pixels below the top. The Svelte heading is 20 pixels lower, so it has not reached the line. Compare `backgrounds_predictive-arc-desktop-dark-react-3.png` with `backgrounds_predictive-arc-desktop-dark-svelte-3.png`.

It is the judgement of this run that these four need no fix. The owner can decide otherwise.

The screenshots also showed a defect, which is fixed now. At the end of a page, the list "On this page" was off the screen in Svelte. The column was as tall as the screen, so the footer pushed it up by 273 pixels. Now the column is only as tall as its content, and it stays in place above the footer. On the installation page, the two actions "Copy install command" and "Browse components" now sit below the list. In React they are at the bottom of the screen.

## Differences from React

- The Code tab downloads a page of `static/` only after a visitor selects it, by decision 1.
- A file over 1 MB shows its size and not its text, by decision 2. "Copy Code" names it without its content.
- "Copy Prompt" tells an AI tool to install the npm package with the props that the visitor set, by decision 4.
- 14 controls on 3 pages have no effect, as in React. The usage code leaves them out, by decision 5.
- The pages of 10 components show a third install step with the copy commands, by decision 6.
- 9 entries say "Three.js" without an old version number, by decision 8.
- The variant tiles, "Previous" and "Next" are real links, by decision 9.
- The still image stays until the live preview is ready, by decision 10. If a component fails, the page shows a message and keeps working.
- "Source integrity" says only what a test shows, by decision 11.
- The copy count rises only after a successful copy. A refused copy says "Copy failed".
- A slider gives clean steps, without results such as 0.30000000000000004.
- The tabs and the export menu have arrow keys.
- A variant video loads only on hover or focus.
- At the end of a page, "On this page" marks the last section, and the list stays on the screen.
- On the installation page, the two actions of the right column sit below the list.

## What stage 5 consumes

- The finished site: every route under `src/routes/(site)/` has its final content.
- The whole `legacy/` folder, 92 files. No import in `src/`, `scripts/` or `tests/` points into it. Some comments still name its files.
- The test pages in `src/routes/dev/`. Stage 5 moves the parity pairs to site routes and then deletes this folder.
- The post-build test, run by `npm run test:build`.
- The source lists, written by `npm run catalog:sources`. After a change in `src/lib`, run it again. If the lists are old, a test fails and names the command.

## Open items

These items come from the stage 4b results and still hold:

- If a later plan changes `.github/workflows/ci.yml`, keep `BASE_PATH` on the build and on `npm run test:build`. Without it, the check that each link stays inside the base proves nothing.
- If `scripts/static-host.mjs` serves a path with a bad percent-encoding, `decodeURIComponent` throws and the host stops. If the host serves more than local tests, fix it.
- If a later plan handles light mode in the head, `theme-color` must follow the theme. It is fixed dark now.
- If a later plan touches the search dialog, remove the extra tab in its `HoverPreview` import line.
- If a later plan touches `browseResults.test.ts`, it must check all 12 newest entries, as the test name says.
- If profiling shows the browse grid as slow, compute `catalogResultId` once for each tile.
- If a later plan touches `siteStyles.test.ts`, list all 17 removed classes in `DEAD_CLASSES`. It lists 5 now.
- If a later plan touches the footer, move the `aria-label` off the plain `span` of the brand.
- If a later plan touches `GitHubStars.svelte`, add a test for a rejected fetch.
- If `LegacyQuery` must react to a change of the query after mount, it must read `location.search` again. It reads it on mount only.

Plan 4c adds these items:

- If a visitor must see the font of Sylva Living World, fix its address in `src/lib`. The component asks for `inner-green-assets/lexend-latin.woff2` relative to the current page.
- If the host does not send `Access-Control-Allow-Origin` for fonts, Sketchbook shows a fallback font.
- If Safari refuses "Copy Code", load the files before the click or give the clipboard a promise.
- If the site is deployed, the build must set `SITE_ORIGIN`. Without it, `robots.txt`, the canonical links and the link in "Copy Prompt" point at `http://localhost:4173`.
- Before the site goes public, publish the npm package. Without it, the install commands fail. On 2026-12-23, `npm view @voiji/threeui-svelte` gave a 404 error.
- If a component gains the props of its unused controls, remove its keys from `UNUSED_CONTROL_KEYS`.
- If a later plan touches the catalog data, remove `sourceFiles` and `sourceCommit`. They name React files, and no page shows them.
- Before the site goes public, decide about the words "Exact" and "byte-for-byte" in the contract table of 18 visible entries. The text rule of the plan bans such a claim where no check shows it. Examples are in `src/site/catalog/data.ts`, lines 431, 655 and 1150.
- If a visitor must return to a section with Back, restore the scroll position. Back to an address with a hash lands at the top of the page now.
- If a visitor restarts one preview about 25 times in a short time, the page uses up the WebGL contexts of the browser. The fix belongs in `src/lib`.
- If a later plan touches the route of the detail page, add a test for its `{#key}`. The key resets the tab, the menu, the toast and the package manager for another entry, and no test fails without it.
- If a visitor asks about the "Assets" line, compare `assetCount` with the source lists. For 8 entries the numbers differ, because the React count holds media inside an HTML page.

The reviews of the tasks left these small points:

- Tests that check too little:
  - `pageState.test.ts` uses the list of unused keys that it tests.
  - `staticPages.test.ts` says "each local file", but it skips names without a folder and some file types.
  - `usage.test.ts` compares the names of the props in all page states, and not their values.
  - `VariantPicker.svelte.test.ts` tests only the Meta key for a modified click, and not `data-sveltekit-reset`.
  - `ExportControl.svelte.test.ts` checks only the files of the code bundle.
  - No test clicks "Copy usage example", and no unit test loads `background.css` or `fragment-mono.css`.
  - No test covers a comment in a Svelte expression, or a `script` or `style` element that closes itself.
  - Some component tests unmount only at the end, so a failed test leaves its component on the page.
  - The full test run prints "Not implemented: navigation to another Document". Its source is not known.
- The highlighter in `src/site/code/syntax.ts` reads a regular expression in a Svelte expression wrong, and it takes `</scripts>` as the end of a script. Very deep nested templates can overflow the stack. No shipped file shows these faults.
- An old load error of an entry can show for a moment. To see it, a visitor must leave the entry and come back.
- After a change of entry, the variant picker can keep the old edge mask for a moment.
- If the visitor changes the entry before "Copy Code" ends, no message shows.
- A screen reader probably does not read the same toast twice within 1.6 seconds.
- The export menu can open during a copy, and both items are then disabled. No browser check shows where the focus goes after Tab in this menu.
- On the installation page, "Install the package" is a heading twice in a row. The code card with the copy button is written twice in the source.
- No check supports the sentence "Most components fill their parent element".
- `legacy/src/components/ShaderDocumentation.tsx` imports a module that moved. No build uses `legacy/`.
