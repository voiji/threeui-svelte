import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ strict: true })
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
});
