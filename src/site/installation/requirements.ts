/** The rows of the requirements table. A test compares them with the peer dependencies of package.json. */
export const REQUIREMENTS = [
	{ name: 'svelte', type: 'peer', value: '^5.61.0' },
	{ name: 'three', type: 'optional peer', value: '>=0.172' },
	{ name: '@threlte/core', type: 'optional peer', value: '^8.7.0' },
	{ name: 'WebGL', type: 'browser', value: 'WebGL or WebGL 2' }
] as const;
