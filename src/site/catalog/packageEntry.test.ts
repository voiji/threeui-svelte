import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { installCommand, needsThree, PACKAGE_NAME, packageEntry, THREE_COMPONENTS } from './packageEntry.js';
import { READY_SHADERS, VISIBLE_READY_SHADERS } from './publicShaders.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const componentsOf = (path: string) =>
	[...read(path).matchAll(/^export \{ default as (\w+) \} from '\.\/components\//gm)].map((match) => match[1]);
const manifest = JSON.parse(read('package.json')) as {
	name: string;
	exports: Record<string, unknown>;
	peerDependencies: Record<string, string>;
};

describe('the package entry', () => {
	it('has the name of package.json and its two entries', () => {
		expect(PACKAGE_NAME).toBe(manifest.name);
		expect(Object.keys(manifest.exports)).toEqual(expect.arrayContaining(['.', './three']));
	});

	it('lists the components that src/lib/three.ts exports', () => {
		expect([...THREE_COMPONENTS].sort()).toEqual(componentsOf('src/lib/three.ts').sort());
	});

	it('names the entry that exports the component, for each of the 43 visible entries', () => {
		const exported: Record<string, string[]> = {
			[PACKAGE_NAME]: componentsOf('src/lib/index.ts'),
			[`${PACKAGE_NAME}/three`]: componentsOf('src/lib/three.ts')
		};
		expect(VISIBLE_READY_SHADERS).toHaveLength(43);
		for (const { importName } of VISIBLE_READY_SHADERS) {
			expect(exported[packageEntry(importName)], importName).toContain(importName);
		}
		expect(VISIBLE_READY_SHADERS.filter(({ importName }) => needsThree(importName))).toHaveLength(7);
	});

	it('leaves the old Three.js version out of the catalog text, because the ports use the installed package', () => {
		const texts = READY_SHADERS.filter(({ importName }) => needsThree(importName)).flatMap((shader) => [
			shader.runtime,
			...shader.contract.map((row) => row.value)
		]);
		expect(texts.filter((text) => /Three\.js r\d/.test(text))).toEqual([]);
	});
});

describe('installCommand', () => {
	it('gives the command of each package manager', () => {
		expect(installCommand('npm')).toBe('npm install @voiji/threeui-svelte');
		expect(installCommand('pnpm')).toBe('pnpm add @voiji/threeui-svelte');
		expect(installCommand('bun')).toBe('bun add @voiji/threeui-svelte');
		expect(installCommand('yarn')).toBe('yarn add @voiji/threeui-svelte');
	});

	it('adds the peer packages only for a component that needs Three.js', () => {
		expect(installCommand('npm', 'CrtBackground')).toBe('npm install @voiji/threeui-svelte');
		expect(installCommand('pnpm', 'Gallery')).toBe('pnpm add @voiji/threeui-svelte three @threlte/core');
		expect(Object.keys(manifest.peerDependencies)).toEqual(expect.arrayContaining(['three', '@threlte/core']));
	});
});
