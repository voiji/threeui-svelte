// The source files of each visible catalog entry, for the Code tab and the copy bundles.
// scripts/generate-catalog-sources.mjs writes the result, and src/site/catalog/sources.test.ts compares it.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import { READY_SHADERS } from '#site/catalog/data.ts';
import { STATIC_PAGES } from '#site/catalog/staticPages.ts';

/** @typedef {import('#site/catalog/sources.ts').SourceFile} SourceFile */
/** @typedef {import('#site/catalog/sources.ts').SourceAsset} SourceAsset */
/** @typedef {{ type: string, [key: string]: any }} AstNode */
/** @typedef {{ imported: string, local: string }} ImportedName */
/**
 * One import. `names` holds the value names, without the type names. It is null for an import that
 * takes the whole module or an unknown part of it.
 * @typedef {{ specifier: string, names: ImportedName[] | null }} ModuleImport
 */
/** @typedef {{ imports: ModuleImport[], ast: AstNode | null }} ParsedModule */
/** @typedef {{ files: Omit<SourceFile, 'url'>[], assets: SourceAsset[], entries: Record<string, { files: number[], assets: number[] }> }} CatalogSources */

// Vite rewrites new URL('..', import.meta.url) in a test, so this takes the folder of the file.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The modules that import every HTML page of their group. An entry lists only the pages that it uses. */
export const PAGE_HOSTS = ['src/lib/neuform/batch.ts', 'src/lib/neuform/isolated.ts', 'src/lib/neuform/craft.ts'];

/** @type {Record<string, SourceFile['language']>} */
const LANGUAGES = {
	'.svelte': 'svelte',
	'.ts': 'typescript',
	'.js': 'javascript',
	'.html': 'html',
	'.svg': 'html',
	'.css': 'css'
};

/** @type {Record<string, string>} */
const MIME_TYPES = {
	'.jpg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2'
};

const GLSL = /\bgl_(?:FragColor|FragCoord|Position)\b|\bvoid\s+main\s*\(/;

/** @param {string} path */
const read = (path) => readFileSync(join(ROOT, path));
/** @param {string} path */
const readText = (path) => read(path).toString('utf8');
/** @param {string} path */
const isFile = (path) => existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile();

/**
 * Calls `visit` for each node below `value`. A visitor that returns false skips the children.
 * @param {unknown} value
 * @param {(node: AstNode) => boolean | void} visit
 */
function walk(value, visit) {
	if (Array.isArray(value)) {
		for (const item of value) walk(item, visit);
	} else if (value && typeof value === 'object') {
		const node = /** @type {AstNode} */ (value);
		if (typeof node.type === 'string' && visit(node) === false) return;
		for (const child of Object.values(node)) walk(child, visit);
	}
}

/**
 * The files that a stylesheet names with `@import` and `url()`.
 * @param {string} css
 * @returns {ModuleImport[]}
 */
export function styleImports(css) {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const found = text.matchAll(/@import\s+(["'])(.*?)\1|\burl\(\s*(?:(["'])(.*?)\3|([^"')\s]+))\s*\)/g);
	return [...found]
		.map((match) => match[2] ?? match[4] ?? match[5])
		.filter((path) => !/^(?:[a-z]+:|\/|#|%23)/i.test(path))
		.map((path) => ({ specifier: path.startsWith('.') ? path : `./${path}`, names: null }));
}

/**
 * The imports of a file. A page in src/lib is one self-contained HTML text, so it has none.
 * @param {string} path
 * @param {string} text
 * @returns {ParsedModule}
 */
export function parseModule(path, text) {
	const extension = extname(path);
	if (extension === '.css') return { imports: styleImports(text), ast: null };
	if (!['.svelte', '.ts', '.js'].includes(extension)) return { imports: [], ast: null };

	if (path.endsWith('.d.ts')) {
		// The parser does not read a declaration file. The ones in src/lib import nothing.
		if (/^\s*(?:import|export)\b.*\bfrom\b|\bimport\(/m.test(text))
			throw new Error(`${path}: imports are not followed here`);
		return { imports: [], ast: null };
	}

	// The Svelte parser reads a TypeScript module as the script of a component, so one parser serves all files.
	const component =
		extension === '.svelte' ? text : `<script lang="ts">\n${text.replaceAll('</script', '<\\/script')}\n</script>`;
	const ast = /** @type {AstNode} */ (/** @type {unknown} */ (parse(component, { modern: true, filename: path })));
	/** @type {ModuleImport[]} */
	const imports = ast.css ? styleImports(ast.css.content.styles) : [];

	walk([ast.module, ast.instance, ast.fragment], (node) => {
		if (node.type === 'ImportDeclaration') {
			const values = node.specifiers.filter(
				(/** @type {AstNode} */ item) => node.importKind !== 'type' && item.importKind !== 'type'
			);
			const whole = values.some((/** @type {AstNode} */ item) => item.type === 'ImportNamespaceSpecifier');
			imports.push({
				specifier: node.source.value,
				names: whole
					? null
					: values.map((/** @type {AstNode} */ item) => ({
							imported: item.imported?.name ?? 'default',
							local: item.local.name
						}))
			});
		} else if ((node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') && node.source) {
			imports.push({ specifier: node.source.value, names: node.exportKind === 'type' ? [] : null });
		} else if (node.type === 'ImportExpression') {
			if (typeof node.source.value !== 'string') throw new Error(`${path}: an import() without a fixed path`);
			imports.push({ specifier: node.source.value, names: null });
		} else if (node.type === 'TSImportType') {
			imports.push({ specifier: node.argument.value ?? node.argument.literal?.value, names: [] });
		} else if (
			node.type === 'NewExpression' &&
			node.callee.name === 'URL' &&
			node.arguments[1]?.object?.type === 'MetaProperty'
		) {
			if (typeof node.arguments[0].value !== 'string') throw new Error(`${path}: a new URL() without a fixed path`);
			imports.push({ specifier: node.arguments[0].value, names: null });
		}
	});
	return { imports, ast };
}

/**
 * The repository path of an import, or null for an import from an npm package.
 * @param {string} from
 * @param {string} specifier
 * @param {(path: string) => boolean} [exists]
 * @returns {string | null}
 */
export function resolveImport(from, specifier, exists = isFile) {
	const [path] = specifier.split('?');
	let target;
	if (path.startsWith('#lib/')) target = `src/lib/${path.slice('#lib/'.length)}`;
	else if (path.startsWith('.')) target = posix.join(posix.dirname(from), path);
	else return null;
	const found = [target, target.replace(/\.js$/, '.ts')].find(exists);
	if (!found) throw new Error(`${from}: cannot find ${specifier}`);
	return found;
}

/**
 * The names that a file takes from the EFFECTS object, such as `wireframeForms` of `EFFECTS.wireframeForms`.
 * @param {string} path
 * @param {AstNode} ast
 * @param {string} local
 * @returns {string[]}
 */
function effectNames(path, ast, local) {
	/** @type {string[]} */
	const names = [];
	walk(ast, (node) => {
		if (node.type === 'ImportDeclaration') return false;
		if (node.type === 'MemberExpression' && node.object.name === local && !node.computed) {
			names.push(node.property.name);
			return false;
		}
		if (node.type === 'Identifier' && node.name === local) {
			throw new Error(`${path}: ${local} is used without a fixed effect name`);
		}
	});
	return names;
}

/**
 * Finds the pages of a host module by the names that its importers use.
 * @param {string} host
 * @param {string} text
 * @returns {(name: string) => Set<string>} Gives the pages of an export, or of an effect as `EFFECTS.name`.
 */
export function pageIndex(host, text) {
	const { ast } = parseModule(host, text);
	/** @type {Map<string, string>} The page of each imported identifier. */
	const pages = new Map();
	/** @type {Map<string, AstNode>} */
	const declarations = new Map();
	for (const node of ast?.instance.content.body ?? []) {
		if (node.type === 'ImportDeclaration' && /\.html\?raw$/.test(node.source.value)) {
			const page = resolveImport(host, node.source.value);
			if (page) pages.set(node.specifiers[0].local.name, page);
		}
		const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
		if (declaration?.type === 'VariableDeclaration') {
			for (const item of declaration.declarations) declarations.set(item.id.name, item.init);
		} else if (declaration?.id?.name) declarations.set(declaration.id.name, declaration);
	}
	let effects = declarations.get('EFFECTS');
	while (effects && effects.type !== 'ObjectExpression') effects = effects.expression;
	for (const property of effects?.properties ?? []) {
		if (property.type !== 'Property') throw new Error(`${host}: EFFECTS holds a part without a fixed name`);
		declarations.set(`EFFECTS.${property.key.name}`, property.value);
	}

	return (name) => {
		/** @type {Set<string>} */
		const found = new Set();
		const seen = new Set();
		/** @param {string} current */
		const follow = (current) => {
			if (seen.has(current)) return;
			seen.add(current);
			const declaration = declarations.get(current);
			if (!declaration) throw new Error(`${host}: no declaration of ${current}`);
			walk(declaration, (node) => {
				if (node.type === 'MemberExpression' && node.object.name === 'EFFECTS' && !node.computed) {
					follow(`EFFECTS.${node.property.name}`);
					return false;
				}
				if (node.type !== 'Identifier') return;
				if (node.name === 'EFFECTS') throw new Error(`${host}: ${current} uses all of EFFECTS`);
				const page = pages.get(node.name);
				if (page) found.add(page);
				else if (declarations.has(node.name)) follow(node.name);
			});
		};
		follow(name);
		return found;
	};
}

/** @type {Map<string, ParsedModule>} */
const parsedModules = new Map();
/** @param {string} path */
function parsedModule(path) {
	let parsed = parsedModules.get(path);
	if (!parsed) parsedModules.set(path, (parsed = parseModule(path, LANGUAGES[extname(path)] ? readText(path) : '')));
	return parsed;
}

/** @type {Map<string, (name: string) => Set<string>>} */
const pageIndexes = new Map();
/** @param {string} host */
function pagesOf(host) {
	let index = pageIndexes.get(host);
	if (!index) pageIndexes.set(host, (index = pageIndex(host, readText(host))));
	return index;
}

/**
 * The files that a component needs, by its imports. The component is first.
 * @param {string} component
 * @returns {string[]}
 */
export function sourcePaths(component) {
	const found = new Set([component]);
	// A Set gives the paths that the loop adds, so this is a breadth-first walk.
	for (const path of found) {
		const { imports, ast } = parsedModule(path);
		for (const { specifier, names } of imports) {
			const target = resolveImport(path, specifier);
			if (!target) continue;
			if (PAGE_HOSTS.includes(path) && target.endsWith('.html')) continue;
			found.add(target);
			const types = target.replace(/\.js$/, '.d.ts');
			if (types !== target && isFile(types)) found.add(types);
			if (!PAGE_HOSTS.includes(target)) continue;
			if (!names || !ast) throw new Error(`${path}: imports ${target} without a list of names`);
			for (const { imported, local } of names) {
				const keys =
					imported === 'EFFECTS' ? effectNames(path, ast, local).map((name) => `EFFECTS.${name}`) : [imported];
				for (const key of keys) for (const page of pagesOf(target)(key)) found.add(page);
			}
		}
	}
	return [...found];
}

/**
 * The files below a path of `static/`, as repository paths.
 * @param {string} path
 * @returns {string[]}
 */
function staticFiles(path) {
	if (isFile(path)) return [path];
	return readdirSync(join(ROOT, path))
		.filter((name) => name !== '.DS_Store')
		.sort()
		.flatMap((name) => staticFiles(`${path}/${name}`));
}

/**
 * @param {string} path
 * @returns {SourceFile['role']}
 */
export function roleOf(path) {
	if (path.endsWith('.html')) return 'page';
	if (path.endsWith('.css')) return 'style';
	if (path.startsWith('src/lib/components/')) return 'component';
	return /^src\/lib\/(?:dom|iframes|neuform|renderers|scenes)\//.test(path) ? 'renderer' : 'support';
}

/**
 * @param {string} path
 * @param {string} text
 * @returns {SourceFile['language']}
 */
export function languageOf(path, text) {
	const language = LANGUAGES[extname(path)] ?? 'text';
	const script = path.startsWith('src/lib/') && (language === 'typescript' || language === 'javascript');
	return script && GLSL.test(text) ? 'shader-javascript' : language;
}

/** @param {Buffer} content */
const facts = (content) => ({
	bytes: content.length,
	sha256: createHash('sha256').update(content).digest('hex')
});

/**
 * @param {string} path
 * @returns {Omit<SourceFile, 'url'>}
 */
function sourceFile(path) {
	const content = read(path);
	const text = content.toString('utf8');
	const { bytes, sha256 } = facts(content);
	const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
	return { path, language: languageOf(path, text), role: roleOf(path), bytes, lines, sha256 };
}

/**
 * @param {string} path
 * @returns {SourceAsset}
 */
function sourceAsset(path) {
	const mimeType = MIME_TYPES[extname(path)];
	if (!mimeType) throw new Error(`${path}: no language and no MIME type for this extension`);
	return { path, mimeType, ...facts(read(path)) };
}

/**
 * The files and the assets of all visible entries. Entries share files, so an entry holds indexes.
 * @returns {CatalogSources}
 */
export function catalogSources() {
	/** @type {Map<string, number>} */
	const fileIndexes = new Map();
	/** @type {Map<string, number>} */
	const assetIndexes = new Map();
	/** @type {CatalogSources['entries']} */
	const entries = {};
	for (const shader of READY_SHADERS.filter((item) => !item.variantOf)) {
		const copies = STATIC_PAGES[shader.id]?.copies ?? [];
		const paths = [
			...sourcePaths(`src/lib/components/${shader.importName}.svelte`),
			...copies.flatMap((path) => staticFiles(`static/${path}`))
		];
		/** @type {{ files: number[], assets: number[] }} */
		const entry = { files: [], assets: [] };
		for (const path of paths) {
			const isText = extname(path) in LANGUAGES;
			const indexes = isText ? fileIndexes : assetIndexes;
			if (!indexes.has(path)) indexes.set(path, indexes.size);
			(isText ? entry.files : entry.assets).push(/** @type {number} */ (indexes.get(path)));
		}
		entries[shader.id] = entry;
	}
	return { files: [...fileIndexes.keys()].map(sourceFile), assets: [...assetIndexes.keys()].map(sourceAsset), entries };
}

/**
 * The text of src/site/catalog/sources.generated.ts.
 * @param {CatalogSources} sources
 * @returns {string}
 */
export function renderCatalogSources({ files, assets, entries }) {
	/** @param {unknown[]} items */
	const list = (items) => items.map((item) => `\t${JSON.stringify(item)}`).join(',\n');
	return [
		'// Generated by `npm run catalog:sources` from the imports of each component. Do not edit by hand.',
		"import type { SourceAsset, SourceFile } from './sources.js';",
		'',
		"export const SOURCE_FILES: readonly Omit<SourceFile, 'url'>[] = [",
		list(files),
		'];',
		'',
		'export const SOURCE_ASSETS: readonly SourceAsset[] = [',
		list(assets),
		'];',
		'',
		'/** The indexes of the files and the assets of each visible entry. The component file is first. */',
		'export const ENTRY_SOURCES: Readonly<Record<string, { files: readonly number[]; assets: readonly number[] }>> = {',
		Object.entries(entries)
			.map(([id, entry]) => `\t${JSON.stringify(id)}: ${JSON.stringify(entry)}`)
			.join(',\n'),
		'};',
		''
	].join('\n');
}
