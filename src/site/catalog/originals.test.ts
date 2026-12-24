import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VISIBLE_READY_SHADERS } from './publicShaders.js';
import originals from './reactOriginals.json';
import { entrySources } from './sources.js';

const hashes: Record<string, string> = originals;
const CLAIM = /\bexact\b|byte-for-byte/i;

it('keeps each file that came from React without a change', () => {
	const changed = Object.keys(hashes).filter(
		(path) => createHash('sha256').update(readFileSync(path)).digest('hex') !== hashes[path]
	);
	expect(changed).toEqual([]);
});

it('says "exact" only where the page, image and font files of the entry are the React files', () => {
	const unproven = VISIBLE_READY_SHADERS.filter((shader) => {
		const texts = [
			shader.description,
			...(shader.variants ?? []).map((variant) => variant.description),
			...shader.contract.map((row) => row.value)
		];
		if (!texts.some((text) => CLAIM.test(text))) return false;
		const { files, assets } = entrySources(shader.id);
		const media = [...files, ...assets].map((file) => file.path).filter((path) => /\.(html|webp|png|jpe?g|svg|woff2)$/.test(path));
		return media.length === 0 || media.some((path) => !(path in hashes));
	});
	expect(unproven.map((shader) => shader.id)).toEqual([]);
});
