import { describe, expect, it, vi } from 'vitest';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

import { getReadyShader, VISIBLE_READY_SHADERS } from '../catalog/publicShaders.js';
import { entrySources, type SourceFile } from '../catalog/sources.js';
import { buildCodeBundle, buildCopyPrompt, type LoadedSource } from './copyBundles.js';
import { isShown } from './loadSource.js';
import { usageText } from './usage.js';

const FENCE = '`'.repeat(3);

const withCode = (files: readonly SourceFile[], code = (file: SourceFile) => `code of ${file.path}`): LoadedSource[] =>
	files.map((file) => (isShown(file) ? { ...file, code: code(file) } : file));

function optionsOf(id: string, variantIndex = 0) {
	const shader = getReadyShader(id);
	const variant = shader.variants?.[variantIndex];
	return { shader, variant, usage: usageText(shader, variant, {}), ...entrySources(id) };
}

const site = { siteRoot: 'https://example.test/threeui-svelte', pageUrl: 'https://example.test/threeui-svelte/page' };
const promptOf = (id: string, variantIndex = 0) => buildCopyPrompt({ ...optionsOf(id, variantIndex), ...site });

describe('buildCodeBundle', () => {
	it('holds the usage and the code of every file', () => {
		const options = optionsOf('crt');
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(text.startsWith(`# ${options.shader.label} — ${options.variant!.label}: source code\n`)).toBe(true);
		expect(text).toContain(`${FENCE}svelte\n${options.usage}${FENCE}\n`);
		for (const file of options.files) expect(text).toContain(`\ncode of ${file.path}\n${FENCE}\n`);
		expect(text).toContain(`Number of files: ${options.files.length}.`);
		expect(text).not.toContain('## Files without code in this text');
		expect(text).not.toContain('## Binary files');
	});

	it('uses a longer fence for code that holds backticks', () => {
		const options = optionsOf('crt');
		const text = buildCodeBundle({
			...options,
			files: withCode(options.files.slice(0, 1), () => `a\n${FENCE}\`\nb\n`)
		});
		expect(text).toContain(`${FENCE}\`\`svelte\na\n${FENCE}\`\nb\n${FENCE}\`\`\n`);
	});

	it('lists a file over the limit with its size and its path in the package', () => {
		const options = optionsOf('koi-studies');
		const large = options.files.find((file) => !isShown(file))!;
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(text).toContain(
			`- \`static/synthralos-halftone.html\` · ${large.bytes.toLocaleString('en-US')} bytes · in the package at ` +
				'`node_modules/@voiji/threeui-svelte/static/synthralos-halftone.html`'
		);
		expect(text).not.toContain('### `static/synthralos-halftone.html`');
		expect(text).toContain(`Number of files: ${options.files.length - 1}.`);
	});

	it('lists each binary file with its path in the package', () => {
		const options = optionsOf('gallery');
		const text = buildCodeBundle({ ...options, files: withCode(options.files) });
		expect(options.assets).toHaveLength(5);
		for (const asset of options.assets) {
			const shipped = asset.path.replace('src/lib/', 'node_modules/@voiji/threeui-svelte/dist/');
			expect(text).toContain(
				`| \`${asset.path}\` | \`${shipped}\` | image/webp | ${asset.bytes} | \`${asset.sha256}\` |`
			);
		}
	});

	it('names the unused imports of a host module only where the list holds one', () => {
		const note = 'remove the other imports and their effects';
		const wireframe = optionsOf('wireframe-forms');
		expect(buildCodeBundle({ ...wireframe, files: withCode(wireframe.files) })).toContain(note);
		const crt = optionsOf('crt');
		expect(buildCodeBundle({ ...crt, files: withCode(crt.files) })).not.toContain(note);
	});

	it('throws if the code of a shown file is missing', () => {
		expect(() => buildCodeBundle(optionsOf('crt'))).toThrow(
			'src/lib/components/CrtBackground.svelte: the code is not loaded'
		);
	});
});

describe('buildCopyPrompt', () => {
	it('gives the install command, the entry, the usage, the page and the manifest', () => {
		const options = optionsOf('crt');
		const text = promptOf('crt');
		expect(text).toContain(`${FENCE}sh\nnpm install @voiji/threeui-svelte\n${FENCE}`);
		expect(text).toContain('Import the component from `@voiji/threeui-svelte`.');
		expect(text).toContain(`${FENCE}svelte\n${options.usage}${FENCE}\n`);
		expect(text).toContain(`Page: ${site.pageUrl}\n`);
		for (const file of options.files) {
			expect(text).toContain(`- \`${file.path}\` — ${file.role} · `);
			expect(text).toContain(`SHA-256 \`${file.sha256}\``);
		}
		expect(text).not.toContain('## Files for the public folder');
		expect(text).not.toContain('Three.js, so the command');
	});

	it('tells the reader to position and size the parent, as the usage does', () => {
		const text = promptOf('gallery');
		expect(text).toContain('- Give the parent element a height and `position: relative`');
		expect(text).toContain('<div style="position: relative; height: 480px">');
	});

	it('adds the peer packages and the entry of a Three.js component', () => {
		const text = promptOf('gallery');
		expect(text).toContain('npm install @voiji/threeui-svelte three @threlte/core\n');
		expect(text).toContain('Import the component from `@voiji/threeui-svelte/three`.');
		expect(text).toContain('This component needs Three.js');
	});

	it('gives the copy commands, the prop and the links of a static entry', () => {
		const text = promptOf('kage-landing-page');
		expect(text).toContain(
			'cp -R node_modules/@voiji/threeui-svelte/static/landing-pages/kage.html static/landing-pages/\n'
		);
		expect(text).toContain('set `sourceUrl` to the URL');
		expect(text).toContain(' · https://example.test/threeui-svelte/landing-pages/kage.html\n');
		expect(promptOf('sketchbook')).toContain('set `assetBaseUrl` to the URL');
	});

	it('names no React, no login and no protected source, on all 176 pages', () => {
		let count = 0;
		for (const shader of VISIBLE_READY_SHADERS) {
			(shader.variants?.length ? shader.variants : [undefined]).forEach((variant, index) => {
				count += 1;
				const options = optionsOf(shader.id, index);
				const texts = [promptOf(shader.id, index), buildCodeBundle({ ...options, files: withCode(options.files) })].map(
					(text) =>
						// Brand orbs has a variant that shows the React logo.
						variant?.label === 'React' ? text.replaceAll(/react(?: nucleus|\b)/gi, '') : text
				);
				for (const text of texts) {
					expect(text, shader.id).not.toMatch(/\breact\b|authenticated|protected|designcodeio|undefined/i);
				}
			});
		}
		expect(count).toBe(176);
	});
});
