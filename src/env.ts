import { defineEnvVars } from '@sveltejs/kit/env';
import { siteAddress } from './site/siteAddress.js';

// O1: the site address. vite.config.ts reads the same two settings through siteAddress, from the
// same .env files, so paths.base and paths.origin equal these values. Static: the build inlines them.
export const variables = defineEnvVars({
	SITE_ORIGIN: {
		public: true,
		static: true,
		description: 'The origin of the deployed site, such as https://example.test, without a path',
		schema: (value: string | undefined) => siteAddress({ SITE_ORIGIN: value }).origin
	},
	BASE_PATH: {
		public: true,
		static: true,
		description: 'The sub-path that the site is served from, such as /threeui-svelte, or empty',
		schema: (value: string | undefined) => siteAddress({ BASE_PATH: value }).basePath
	}
});
