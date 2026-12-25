import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { siteAddress } from './src/site/siteAddress.js';

// The site previews some landing pages in an isolated frame, whose origin is "null". Their fonts need
// this header. Vercel sends it for every file, and the dev server sends it for this folder only.
const landingPageCors: Plugin = {
	name: 'landing-page-cors',
	configureServer(server) {
		server.middlewares.use((request, response, next) => {
			if (request.url?.includes('/landing-pages/')) response.setHeader('Access-Control-Allow-Origin', '*');
			next();
		});
	}
};

export default defineConfig(({ mode }) => {
	// O1: the site address. SvelteKit reads src/env.ts from the same files (loadEnv with no prefix),
	// and src/env.ts reads the values through the same siteAddress function.
	const address = siteAddress(loadEnv(mode, process.cwd(), ''));

	return {
		plugins: [
			landingPageCors,
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in Svelte 6.
					runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
				},
				// An unknown path in the browser gets 404.html, and the client router renders (site)/+error.svelte.
				adapter: adapter({ fallback: '404.html', strict: true }),
				paths: { base: address.basePath, origin: address.origin }
			})
		],
		test: {
			projects: [
				{
					extends: true,
					// The jsdom tests mount components, so they need the browser build of Svelte packages.
					resolve: { conditions: ['browser'] },
					test: {
						name: 'jsdom',
						environment: 'jsdom',
						include: ['src/**/*.test.ts', 'tests/**/*.test.mjs'],
						exclude: ['src/**/*.ssr.test.ts']
					}
				},
				{
					extends: true,
					// The SSR tests render components with svelte/server, as prerender does.
					test: {
						name: 'ssr',
						environment: 'node',
						include: ['src/**/*.ssr.test.ts']
					}
				}
			]
		}
	};
});
