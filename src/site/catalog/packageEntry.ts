/** The npm package, as in package.json. */
export const PACKAGE_NAME = '@voiji/threeui-svelte';

/** The components that src/lib/three.ts exports. The root entry leaves them out, because they need Three.js. */
export const THREE_COMPONENTS: readonly string[] = [
	'OrbitalSphereBackground',
	'DotMatrixBackground',
	'EmeraldHorizonBackground',
	'WarpFieldBackground',
	'Gallery',
	'AnimatedTopDock',
	'StructureFlowCollection',
	'SkeuomorphicToggleCollection',
	'BookshelfScene',
	'TempleNightScene'
];

export type PackageManager = 'npm' | 'pnpm' | 'bun' | 'yarn';

const ADD_COMMANDS: Readonly<Record<PackageManager, string>> = {
	npm: 'npm install',
	pnpm: 'pnpm add',
	bun: 'bun add',
	yarn: 'yarn add'
};

export function needsThree(importName: string): boolean {
	return THREE_COMPONENTS.includes(importName);
}

/** The module that exports a component. */
export function packageEntry(importName: string): string {
	return needsThree(importName) ? `${PACKAGE_NAME}/three` : PACKAGE_NAME;
}

/** The install command. With the name of a component that needs Three.js, it adds the two optional peer packages. */
export function installCommand(manager: PackageManager, importName?: string): string {
	const peers = importName && needsThree(importName) ? ' three @threlte/core' : '';
	return `${ADD_COMMANDS[manager]} ${PACKAGE_NAME}${peers}`;
}
