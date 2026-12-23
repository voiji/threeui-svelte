import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SyntaxLanguage } from './language.js';
import { highlightTokens, MAX_HIGHLIGHTED_SOURCE_LENGTH, tokenizeSyntax } from './syntax.js';

const joined = (code: string, language: SyntaxLanguage) =>
	tokenizeSyntax(code, language)
		.map((token) => token.text)
		.join('');

/** The texts of one kind, in order. */
const texts = (code: string, language: SyntaxLanguage, kind: string | undefined) =>
	tokenizeSyntax(code, language)
		.filter((token) => token.kind === kind)
		.map((token) => token.text);

const LANGUAGES: Record<string, SyntaxLanguage> = {
	'.svelte': 'svelte',
	'.ts': 'typescript',
	'.js': 'javascript',
	'.html': 'html',
	'.svg': 'html',
	'.css': 'css'
};

// The package ships src/lib without its tests, and static/.
const sources = ['src/lib', 'static'].flatMap((root) =>
	readdirSync(root, { recursive: true, encoding: 'utf8' })
		.map((name) => join(root, name))
		.filter((path) => extname(path) in LANGUAGES && !path.includes('.test.') && !path.includes('test-utils'))
);

describe('tokenizeSyntax', () => {
	it('finds the shipped sources of each language', () => {
		const extensions = new Set(sources.map((path) => extname(path)));
		expect([...extensions].sort()).toEqual(['.css', '.html', '.js', '.svelte', '.svg', '.ts']);
		expect(sources.length).toBeGreaterThan(300);
	});

	it('keeps every character of every shipped source', { timeout: 60_000 }, () => {
		for (const path of sources) {
			const code = readFileSync(path, 'utf8');
			// Not toBe(code), because a failure would print the whole file.
			expect(joined(code, LANGUAGES[extname(path)]) === code, path).toBe(true);
		}
	});

	it('keeps every character of a source that stops in the middle', () => {
		const code =
			'<script lang="ts">\n\tlet a = `x${b + "c"}`;\n</script>\n<!-- c -->\n<p class="a {b}" {...c}>{#if a}\\{/if}</p>';
		for (let length = 0; length <= code.length; length += 1) {
			for (const language of ['svelte', 'html', 'typescript', 'shader-javascript', 'css', 'glsl', 'text'] as const) {
				expect(joined(code.slice(0, length), language), `${language} ${length}`).toBe(code.slice(0, length));
			}
		}
	});

	it('gives no token for an empty source', () => {
		for (const language of ['svelte', 'html', 'typescript', 'text'] as const) {
			expect(tokenizeSyntax('', language)).toEqual([]);
		}
	});

	it('leaves plain text plain', () => {
		expect(tokenizeSyntax('npm install "a" // b', 'text')).toEqual([{ text: 'npm install "a" // b' }]);
	});

	it('reads TypeScript', () => {
		const code = "import { Mesh } from 'three'; // scene\nconst size = count-1;\nrun(size, true);";
		expect(texts(code, 'typescript', 'keyword')).toEqual(['import', 'from', 'const']);
		expect(texts(code, 'typescript', 'type')).toEqual(['Mesh']);
		expect(texts(code, 'typescript', 'string')).toEqual(["'three'"]);
		expect(texts(code, 'typescript', 'comment')).toEqual(['// scene']);
		// The hyphen is an operator, not a part of the name.
		expect(texts(code, 'typescript', 'number')).toEqual(['1']);
		expect(texts(code, 'typescript', 'function')).toEqual(['run']);
		expect(texts(code, 'typescript', 'builtin')).toEqual(['true']);
	});

	it('reads a template string with a nested template string as one string', () => {
		const code = 'const a = `x ${b ? `y ${c}` : "}"} z`;';
		expect(texts(code, 'typescript', 'string')).toEqual(['`x ${b ? `y ${c}` : "}"} z`']);
	});

	it('ends a quoted string at the line break, so one quote does not color the rest', () => {
		expect(texts('const a = /[\'"]/;\nconst b = 1;', 'typescript', 'keyword')).toEqual(['const', 'const']);
	});

	it('reads the GLSL inside the template strings of a shader module', () => {
		const code = 'const f = `#version 300 es\nuniform float t;`;';
		expect(texts(code, 'shader-javascript', 'preprocessor')).toEqual(['#version 300 es']);
		expect(texts(code, 'shader-javascript', 'keyword')).toEqual(['const', 'uniform', 'float']);
	});

	it('reads CSS', () => {
		const code = '.card { background-color: #ff0; margin: -4px; } /* end */';
		expect(texts(code, 'css', 'property')).toEqual(['background-color', 'margin']);
		expect(texts(code, 'css', 'number')).toEqual(['#ff0', '4']);
		expect(texts(code, 'css', 'comment')).toEqual(['/* end */']);
	});

	describe('markup', () => {
		it('reads the tags, attributes, comments and doctype of an HTML page', () => {
			const code = `<!doctype html>\n<!-- a > b -->\n<div class="a {b}" hidden data-n=4>don't</div>`;
			expect(texts(code, 'html', 'preprocessor')).toEqual(['<!doctype html>']);
			expect(texts(code, 'html', 'comment')).toEqual(['<!-- a > b -->']);
			expect(texts(code, 'html', 'type')).toEqual(['div', 'div']);
			expect(texts(code, 'html', 'property')).toEqual(['class', 'hidden', 'data-n']);
			expect(texts(code, 'html', 'string')).toEqual(['"a {b}"', '4']);
			expect(texts(code, 'html', undefined)).toContain("don't");
		});

		it('reads a script as JavaScript, a style as CSS and a shader script as GLSL', () => {
			const code =
				'<style>a { top: 0; }</style><script>const a = "</p>";</script>' +
				'<script type="x-shader/x-fragment">uniform vec2 u;</script><p>const</p>';
			expect(texts(code, 'html', 'keyword')).toEqual(['const', 'uniform', 'vec2']);
			expect(texts(code, 'html', 'property')).toEqual(['top', 'type']);
			expect(texts(code, 'html', 'string')).toEqual(['"</p>"', '"x-shader/x-fragment"']);
		});

		it('leaves the text of a script of another type plain', () => {
			expect(texts('<script type="text/template">const a</script>', 'html', 'keyword')).toEqual([]);
		});

		it('reads the script, the blocks and the expressions of a Svelte file', () => {
			const code = [
				'<script lang="ts">',
				'\tlet { size = 4 }: Props = $props();',
				'</script>',
				'{#each items as item (item.id)}',
				'\t<Card title="No {item.id}" onclick={() => open({ id: "}" })} {...rest} />',
				'{:else}{@render empty()}{/each}'
			].join('\n');
			expect(texts(code, 'svelte', 'keyword')).toEqual(['let', '#each', 'as', ':else', '@render', '/each']);
			expect(texts(code, 'svelte', 'type')).toEqual(['script', 'Props', 'script', 'Card']);
			expect(texts(code, 'svelte', 'property')).toEqual(['lang', 'title', 'onclick']);
			expect(texts(code, 'svelte', 'string')).toEqual(['"ts"', '"No ', '"', '"}"']);
			// The rule takes each name before a parenthesis, so the key of the each block counts too.
			expect(texts(code, 'svelte', 'function')).toEqual(['$props', 'item', 'open', 'empty']);
		});

		it('leaves a brace and a comparison sign in the text of an HTML page plain', () => {
			expect(tokenizeSyntax('a < b {c}', 'html')).toEqual([{ text: 'a < b {c}' }]);
		});
	});
});

describe('highlightTokens', () => {
	it('gives one plain token for a source over the limit', () => {
		const long = 'let a;'.padEnd(MAX_HIGHLIGHTED_SOURCE_LENGTH + 1);
		expect(highlightTokens(long, 'typescript')).toEqual([{ text: long }]);
		expect(highlightTokens(long.slice(0, -1), 'typescript')[0]).toEqual({ text: 'let', kind: 'keyword' });
	});
});
