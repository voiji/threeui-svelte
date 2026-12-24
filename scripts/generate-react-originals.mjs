// Writes src/site/catalog/reactOriginals.json: the SHA-256 of each HTML page, image and font that the
// port took from React, read from the Git tag react-reference. originals.test.ts compares the files with it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 28 });
const tree = (ref, ...paths) =>
	git('ls-tree', '-r', ref, ...paths).toString().trim().split('\n').map((line) => {
		const [meta, path] = line.split('\t');
		return { path, blob: meta.split(' ')[2] };
	});
const FILE = /\.(html|webp|png|jpe?g|svg|woff2)$/;
const originals = new Set(tree('react-reference', 'public', 'src').map((file) => file.blob));
const hashes = {};
for (const { path, blob } of tree('HEAD', 'static', 'src/lib')) {
	if (!FILE.test(path) || !originals.has(blob)) continue;
	hashes[path] = createHash('sha256').update(git('cat-file', 'blob', blob)).digest('hex');
}
writeFileSync('src/site/catalog/reactOriginals.json', JSON.stringify(hashes, null, '\t') + '\n');
console.log(`${Object.keys(hashes).length} files`);
