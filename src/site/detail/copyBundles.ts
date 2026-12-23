import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
import { installCommand, needsThree, PACKAGE_NAME, packageEntry } from '../catalog/packageEntry.js';
import type { SourceAsset, SourceFile } from '../catalog/sources.js';
import { STATIC_PAGES, staticCopyCommands } from '../catalog/staticPages.js';
import { isShown, MAX_SHOWN_SOURCE_BYTES } from './loadSource.js';

export type LoadedSource = SourceFile & { code?: string };

type BundleOptions = {
	shader: ReadyShader;
	variant: ShaderVariant | undefined;
	/** The text of the Usage tab. */
	usage: string;
	assets: readonly SourceAsset[];
};

export type CodeBundleOptions = BundleOptions & { files: readonly LoadedSource[] };
export type CopyPromptOptions = BundleOptions & {
	files: readonly SourceFile[];
	/** The absolute site root with the base path and no "/" at the end. */
	siteRoot: string;
	/** The absolute URL of the detail page. */
	pageUrl: string;
};

/** Each of these modules imports every page of its group. scripts/catalog-sources.mjs lists only the used ones. */
const PAGE_HOST = /^src\/lib\/neuform\/(?:batch|isolated|craft)\.ts$/;

const FENCE_LANGUAGES: Readonly<Partial<Record<SourceFile['language'], string>>> = {
	'shader-javascript': 'typescript'
};

/** A fence that is longer than each run of backticks in the code. */
function fenced(code: string, language: string): string[] {
	const longestRun = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
	const fence = '`'.repeat(Math.max(3, longestRun + 1));
	return [`${fence}${language}`, code.endsWith('\n') ? `${code}${fence}` : `${code}\n${fence}`, ''];
}

/** The path of a repository file in the installed package. The package ships TypeScript as JavaScript. */
function packagePath(path: string): string {
	const shipped = path.replace(/^src\/lib\//, 'dist/').replace(/(?<!\.d)\.ts$/, '.js');
	return `node_modules/${PACKAGE_NAME}/${shipped}`;
}

function sizeText(file: { bytes: number }): string {
	return `${file.bytes.toLocaleString('en-US')} bytes`;
}

function headLines({ shader, variant }: BundleOptions): string[] {
	return [
		`Component: \`${shader.importName}\``,
		...(variant ? [`Variant: **${variant.label}** (\`${variant.id}\`)`] : []),
		`Runtime: ${shader.runtime}`
	];
}

function titleOf({ shader, variant }: BundleOptions): string {
	return variant ? `${shader.label} — ${variant.label}` : shader.label;
}

function assetTable(assets: readonly SourceAsset[]): string[] {
	return [
		'| Repository path | Path in the package | Type | Bytes | SHA-256 |',
		'| --- | --- | --- | ---: | --- |',
		...assets.map(
			({ path, mimeType, bytes, sha256 }) =>
				`| \`${path}\` | \`${packagePath(path)}\` | ${mimeType} | ${bytes} | \`${sha256}\` |`
		),
		''
	];
}

/** The text of "Copy Code": the usage and the code of every file that the page can show. */
export function buildCodeBundle(options: CodeBundleOptions): string {
	const { usage, files, assets } = options;
	const shown = files.filter(isShown);
	const large = files.filter((file) => !isShown(file));
	const sections = shown.flatMap((file) => {
		if (file.code === undefined) throw new Error(`${file.path}: the code is not loaded`);
		return [
			`### \`${file.path}\``,
			'',
			`Role: ${file.role} · ${file.lines} lines · ${sizeText(file)} · SHA-256 \`${file.sha256}\``,
			'',
			...fenced(file.code, FENCE_LANGUAGES[file.language] ?? file.language)
		];
	});
	return [
		`# ${titleOf(options)}: source code`,
		'',
		...headLines(options),
		`Package: \`${PACKAGE_NAME}\``,
		'',
		'## Usage',
		'',
		...fenced(usage, 'svelte'),
		...(large.length > 0
			? [
					'## Files without code in this text',
					'',
					`These files have more than ${MAX_SHOWN_SOURCE_BYTES.toLocaleString('en-US')} bytes. Copy them from the installed package:`,
					'',
					...large.map(
						(file) => `- \`${file.path}\` · ${sizeText(file)} · in the package at \`${packagePath(file.path)}\``
					),
					''
				]
			: []),
		...(assets.length > 0
			? ['## Binary files', '', 'Copy these files from the installed package:', '', ...assetTable(assets)]
			: []),
		'## Source files',
		'',
		`Number of files: ${shown.length}. The paths are those of the repository.`,
		...(files.some((file) => PAGE_HOST.test(file.path))
			? [
					'',
					'The modules `batch.ts`, `isolated.ts` and `craft.ts` in `src/lib/neuform/` import the pages of other components too. This list holds only the pages that this component uses. If you copy the source, remove the other imports and their effects.'
				]
			: []),
		'',
		...sections
	].join('\n');
}

/** The text of "Copy Prompt": how to install the package and use the component with the current settings. */
export function buildCopyPrompt(options: CopyPromptOptions): string {
	const { shader, variant, usage, files, assets, siteRoot, pageUrl } = options;
	const name = shader.importName;
	const page = STATIC_PAGES[shader.id];
	return [
		`# Add <${name} /> from ThreeUI Svelte to this app`,
		'',
		`You work in an existing Svelte 5 app. Install the npm package and import the component from it. Do not write the component again from its description.`,
		'',
		...headLines(options),
		`Page: ${pageUrl}`,
		'',
		variant?.description || shader.description,
		'',
		'## Install',
		'',
		...fenced(installCommand('npm', name), 'sh'),
		`If the app uses pnpm, bun or yarn, use its command. Import the component from \`${packageEntry(name)}\`.`,
		...(needsThree(name)
			? ['This component needs Three.js, so the command also adds `three` and `@threlte/core`.']
			: []),
		'The package needs Vite, because it imports text files with `?raw`.',
		'',
		'## Usage',
		'',
		'This file shows the component with the variant and the props that are set on the page:',
		'',
		...fenced(usage, 'svelte'),
		...(page
			? [
					'## Files for the public folder',
					'',
					'The component loads these files by URL. Copy them into the public folder of the app, which is `static/` in SvelteKit:',
					'',
					...fenced(staticCopyCommands(page).join('\n'), 'sh'),
					`If the app has a base path or serves the files from another place, set \`${page.prop}\` to the URL.`,
					''
				]
			: []),
		'## Source files',
		'',
		'The package holds the code of these files. The paths and the hashes are those of the repository. The package ships TypeScript as JavaScript, so a hash can differ there.',
		'',
		...files.map(
			(file) =>
				`- \`${file.path}\` — ${file.role} · ${sizeText(file)} · SHA-256 \`${file.sha256}\`` +
				(file.url ? ` · ${siteRoot}${file.url}` : '')
		),
		'',
		...(assets.length > 0 ? ['Binary files:', '', ...assetTable(assets)] : []),
		'## Rules',
		'',
		`- Use \`<${name} />\` with the props of the usage above.`,
		'- Give the parent element a height and `position: relative`, because the component fills its parent.',
		'- If the install fails, stop and report the error.',
		'- After the change, open the page in a browser. Check that the component renders and that the console shows no error.',
		''
	].join('\n');
}
