import { defineConfig } from 'vitest/config';

// Checks of the prerendered site in build/. They need a build, so `npm test` does not run them.
// Run them after `npm run build`, with the same BASE_PATH and SITE_ORIGIN: npm run test:build.
export default defineConfig({
	test: { name: 'build', environment: 'node', include: ['tests/build/**/*.test.ts'] }
});
