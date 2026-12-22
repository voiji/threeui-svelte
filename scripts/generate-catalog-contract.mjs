// Writes src/site/catalog/contract.generated.ts from the catalog. Run it with `npm run catalog:contract`.
import { writeFileSync } from 'node:fs';
import { READY_SHADERS } from '#site/catalog/data.ts';
import { pageStates, renderCatalogContract } from '#site/catalog/contract.ts';

const file = new URL('../src/site/catalog/contract.generated.ts', import.meta.url);
writeFileSync(file, renderCatalogContract(READY_SHADERS));
console.log(`wrote src/site/catalog/contract.generated.ts: ${pageStates(READY_SHADERS).length} page states`);
