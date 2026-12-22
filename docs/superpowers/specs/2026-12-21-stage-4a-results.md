# Stage 4a results

Stage 4a builds the non-visual base of the site under `src/site/`. This file records the final checks on branch `port/stage-4a`. Plan 4a adds no route file and no UI. Task 1 is commit e490f06 and Task 2 is 7a68a7e. A review fix of Task 2 is 189a2f8. Task 3 is 308d7b4. Task 4 has two commits. The first is 9457374, which moves the files. The second is 27f8abd, which edits them. A controller test is commit 6bf762b. This file is the only change after that commit. If the controller rewrites the commit trailers, these hashes will change.

## What moved

All moves use `git mv`, so `git log --follow` shows the history of each file.

| Old path | New path | Similarity | Commit |
| --- | --- | --- | --- |
| `legacy/src/data/shaders.tsx` | `src/site/catalog/data.ts` | 88% | e490f06 |
| `legacy/src/data/publicShaders.ts` | `src/site/catalog/publicShaders.ts` | 83% | e490f06 |
| `legacy/src/data/catalogResults.ts` | `src/site/catalog/catalogResults.ts` | 94% | e490f06 |
| `legacy/src/data/communityOrder.ts` | `src/site/catalog/communityOrder.ts` | 76% | e490f06 |
| `legacy/src/catalogPresentation.js` | `src/site/catalogPresentation.ts` | 68% | e490f06 |
| `legacy/src/routes.js` | `src/site/routes.ts` | 73% | 308d7b4 |
| `legacy/src/browseTaxonomy.js` | `src/site/browseTaxonomy.ts` | 85% | 308d7b4 |
| `legacy/src/mediaUrls.js` | `src/site/mediaUrls.ts` | 99% | 9457374 |
| `legacy/src/seo.js` | `src/site/seo.ts` | 99% | 9457374 |
| `legacy/src/shaderMetrics.ts` | `src/site/shaderMetrics.ts` | 99% | 9457374 |
| `legacy/src/theme.ts` | `src/site/theme.ts` | 100% | 9457374 |

Task 4 commits the move first because the edit leaves `seo.ts` at 42% similarity. With the move alone, Git still sees a rename.

The command `git log --follow --oneline` lists 8 commits for `src/site/seo.ts` and 6 for `src/site/routes.ts`, at commit 6bf762b.

These files stay in `legacy/`: `legacy/src/data/mainCatalogSummary.ts`, `legacy/src/detailPreviews.ts` and the React importers of the moved modules.

## The catalog split

Task 1 (commit e490f06) splits the old `shaders.tsx` into data and loaders. The split script asserted these counts:

- 102 renderer constants, 104 openers, 104 tails and 429 media URLs.
- 104 entries, of which 43 are visible.
- 43 loaders in `loaders.ts`.

The file `src/site/catalog/data.ts` has 17173 lines and 430912 bytes, at commit 6bf762b.

## Route lists

Task 3 (commit 308d7b4) adds `prerenderRoutes()`. The test `routeEntries.test.ts` pins the counts below. The total is 812 paths.

| Kind | Paths |
| --- | --- |
| Static pages | 2 |
| Browse root | 1 |
| Category pages | 9 |
| Visible shader pages | 43 |
| Variant pages | 163 |
| Tag pages | 475 |
| Legacy redirect pages | 119 |
| Total | 812 |

The 4 legacy candidates `/sections/editorial-intro`, `/sections/newsletter-footer`, `/text-animation/neon-sign` and `/text-animation/neon-sign/article-headings` resolve to no page, so they are not in the list. The path `/sections` lists 0 visible items, as in React.

During review, the controller made sure that the 16 ids in `LEGACY_SHADER_CATEGORY_SEGMENTS` have no catalog entry. Those old URLs resolve to not-found, so no prerender path is lost.

## Removed routes

The nine paths of removed pages give `not-found` in `resolveAppRoute`. The values `?page=mcp`, `?page=pricing` and `?page=sponsorship` give the browse page with `legacy: true`. The test `routes.test.ts` covers both. A planted fault in Task 3 (mcp in the legacy query branch) made 1 test fail, and the restored file passed.

## The contract

Task 2 (commit 7a68a7e) adds `npm run catalog:contract`. It writes `src/site/catalog/contract.generated.ts`, and `npm run check` type-checks that file.

- The generator wrote 176 page states.
- 33 objects need the `Exclude` form. That is one more than the 32 of the measurement, because of a difference that Task 2 Step 4 explains.
- The generated file has 253 lines, 176 objects, 14 unused-key lines and 43 type imports.
- At the first version, `npm run check` found 2 errors with planted faults. After the restore, it found 0 errors.

Commit 189a2f8 changes the 14 unused-key lines. Before, each line was a `@ts-expect-error` pair. That pair passes on any error, so a listed key that became a prop of a different type stays hidden. Now each line is a type-level assertion: `export const uN: '<key>' extends AllKeys<ComponentProps<typeof X>> ? never : true = true;`. Each entry prints its `removeWhen` text as a comment.

The planted fault proof of commit 189a2f8: the key of `u13` became the real SparkBadge prop `sourceUrl`. Then `npm run check` found 1 error: `contract.generated.ts 244:14 Type 'true' is not assignable to type 'never'`. After the regeneration, the check found 0 errors.

## The 14 kept keys

`UNUSED_CONTROL_KEYS` in `src/site/catalog/contract.ts` lists 3 entries. The data holds a control for each key, but the component has no such prop. React ignores these keys too.

| Entry | Keys | Condition to remove the entry |
| --- | --- | --- |
| `sylva-hero` | `variant` | SylvaHero gains a variant prop, or the data drops the variant control of living-green. |
| `meng-to-sketchbook-landing-page` | `headingFont`, `bodyFont`, `headingWeight`, `bodyWeight`, `primaryColor`, `headingSize`, `bodySize`, `headingLetterSpacing` | The component gains the typography props, or the data drops these controls. |
| `spark-badge` | `speed`, `particleAmount`, `rainAmount`, `turbulence`, `spread` | SparkBadge gains these props, or the data drops these controls. |

The owner chooses between keeping the 14 keys and deleting the 14 controls from `data.ts`.

## Media

The data holds paths that start with `/thumbnails/` or `/previews/`. The one setting is `VITE_MEDIA_BASE_URL`, and its default is `https://threeui.com`. React had no default and returned the local path. The test `mediaUrls.test.ts` covers the default. The dry run did not fetch `https://threeui.com/thumbnails/threeui-intro.jpg`, the default SEO image.

## Other checks

All checks ran at commit 6bf762b, with the working tree clean except for the two spec files of this task.

- Step 1, `npm test`: `Test Files  104 passed (104)` and `Tests  1508 passed (1508)`. Before plan 4a, at commit 23db992, there were 93 files and 1385 tests. The 1508 count is 1 more than the 1507 of Task 4, because commit 6bf762b adds a test in `seo.test.ts`. That test pins the indexable prerendered tag pages at 20.
- Step 2, `npm run check`: `COMPLETED 1296 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. Before plan 4a the check read 1270 files.
- Step 3, `npm run build` and `npx publint`: both ended with `All good!`.
- Step 4, the package does not ship `src/site`. The folder `dist` holds the 18 entries of `src/lib`, from `attachments` to `three.test.js`, with no `site` and no `catalog` folder. The count of `site` paths in `dist` is 0. The count of `dist` files with a site export name is 0. The command `npm pack --dry-run` lists 620 files, and 0 of them start with `src/`.
- Step 5, the tag count. The output was `indexable 27, on a visible entry 20`, then `without a page: gsap, isometric, physics, point cloud, postprocessing, scrolltrigger, tailwind`. The tags `isometric` and `physics` are only on hidden entries. The other 5 are on no entry.

The tag row of the spec "Routes" table in `docs/superpowers/specs/2026-12-17-svelte5-threlte-port-design.md` now says 475 pages and 20 indexable tag pages. Before, it said "about 475" and 22 tags.

## What plan 4b consumes

- `src/site/catalog/data.ts`: `READY_SHADERS` (raw), `READY_SHADER_CATEGORIES`, and the types `ReadyShader`, `ShaderVariant` and `ShaderControl` with the control kinds.
- `src/site/catalog/publicShaders.ts`: `READY_SHADERS`, `VISIBLE_READY_SHADERS`, `READY_SHADER_COLLECTION_COUNT` and `getReadyShader`. The function `getReadyShader` falls back to the first entry for an unknown id. So a `+page.ts` must call `error(404)` itself (spec Section 3).
- `src/site/catalog/loaders.ts`: `COMPONENT_LOADERS`, for the `{#await}` block of plan 4c.
- `src/site/catalog/catalogResults.ts` and `src/site/catalog/communityOrder.ts`: the browse results, the search match and the "Recent" order.
- `src/site/routes.ts`: `AppRoute`, `resolveAppRoute`, the path builders and the legacy tables.
- `src/site/routeEntries.ts`: `prerenderRoutes()`. It is one list for each `entries` function of a route file and for the legacy redirect pages.
- `src/site/seo.ts`: `SeoRoute`, `RouteSeo`, `buildRouteSeo`, `SITE_TITLE` and `SITE_DESCRIPTION`, for `<svelte:head>`. The caller adds the variant object to a shader route.
- `src/site/browseTaxonomy.ts`: the browse headings, the FAQs, the tag labels and `isIndexableBrowseTag`.
- `src/site/mediaUrls.ts`: `resolvePublicMediaUrl`, for every catalog thumbnail and preview, because the data holds paths now.
- `src/site/shaderMetrics.ts` and `src/site/theme.ts`: the same as in React, with the same storage keys.

## Differences from React

- The removed routes and the `?page=` values of removed pages. Test: `routes.test.ts`.
- The React text that names React, `@designcodeio/threeui`, `MengTo/threeui` or Pro access. Tests: `browseTaxonomy.test.ts` and `seo.test.ts`.
- No `applyRouteSeo`, no capture page and no `navigationUrl`.
- The default media base URL. Test: `mediaUrls.test.ts`.
- The two eager React imports are lazy loaders now (Task 1, commit e490f06).

## Open items

- The 14 kept keys. Condition: the component gains the prop, or the owner chooses to delete the controls.
- The local media fallback of `mediaUrls.ts` points at `/previews/` and `/thumbnails/`, which have no local files. Condition: this project hosts its own media.
- The new FAQ, installation and SEO texts wait for the owner to approve them. Condition: the owner asks for other words.
- `legacy/src/data/mainCatalogSummary.ts`, `legacy/src/detailPreviews.ts` and the React importers of the moved modules stay. Condition: the port deletes `legacy/`.
- The spec "Other checks" row says "a key in that component's defaults". Measurement M1 reads it as "a key of the component's props type". Condition: the owner wants the spec row changed.
