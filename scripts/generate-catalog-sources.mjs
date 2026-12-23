// Writes src/site/catalog/sources.generated.ts. Run it with `npm run catalog:sources`.
import { writeFileSync } from 'node:fs';
import { catalogSources, renderCatalogSources } from './catalog-sources.mjs';

const sources = catalogSources();
writeFileSync(new URL('../src/site/catalog/sources.generated.ts', import.meta.url), renderCatalogSources(sources));
console.log(
	`wrote src/site/catalog/sources.generated.ts: ${Object.keys(sources.entries).length} entries, ` +
		`${sources.files.length} files, ${sources.assets.length} assets`
);
