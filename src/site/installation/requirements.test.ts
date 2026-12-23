import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REQUIREMENTS } from './requirements.js';

type PackageJson = {
	peerDependencies: Record<string, string>;
	peerDependenciesMeta: Record<string, { optional?: boolean }>;
};

const { peerDependencies, peerDependenciesMeta } = JSON.parse(readFileSync('package.json', 'utf8')) as PackageJson;

describe('REQUIREMENTS', () => {
	it('list each peer dependency of the package with its range', () => {
		const expected = Object.entries(peerDependencies).map(([name, value]) => ({
			name,
			type: peerDependenciesMeta[name]?.optional ? 'optional peer' : 'peer',
			value
		}));
		const packages = REQUIREMENTS.filter((row) => row.type !== 'browser');
		expect(packages).toHaveLength(expected.length);
		expect(packages).toEqual(expect.arrayContaining(expected));
	});
});
