import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import HighlightedCode from './HighlightedCode.svelte';
import type { SyntaxLanguage } from './language.js';
import { MAX_HIGHLIGHTED_SOURCE_LENGTH } from './syntax.js';

function render(initial: { code: string; language: SyntaxLanguage }) {
	const props = $state(initial);
	const app = mount(HighlightedCode, { target: document.body, props });
	flushSync();
	return { app, props };
}

const code = () => document.querySelector('code.syntax-highlighted')!;

describe('HighlightedCode', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the text unchanged, with a class for each kind', () => {
		const text = '\n  const size = 4;\n\n  run(size);\n';
		const { app } = render({ code: text, language: 'typescript' });
		expect(code().textContent).toBe(text);
		expect(code().getAttribute('data-language')).toBe('typescript');
		expect(code().querySelector('.syntax-keyword')?.textContent).toBe('const');
		expect(code().querySelector('.syntax-number')?.textContent).toBe('4');
		expect(code().querySelector('.syntax-function')?.textContent).toBe('run');
		unmount(app);
	});

	it('shows markup as text, not as elements', () => {
		const text = '<img src="x" onerror="alert(1)">';
		const { app } = render({ code: text, language: 'html' });
		expect(code().textContent).toBe(text);
		expect(code().querySelector('img')).toBeNull();
		unmount(app);
	});

	it('follows a change of the code and of the language', () => {
		const { app, props } = render({ code: 'let a = 1;', language: 'typescript' });
		props.code = '.a { color: red; }';
		props.language = 'css';
		flushSync();
		expect(code().textContent).toBe('.a { color: red; }');
		expect(code().getAttribute('data-language')).toBe('css');
		expect(code().querySelector('.syntax-property')?.textContent).toBe('color');
		unmount(app);
	});

	it('makes no element for the tokens of a source over the limit', () => {
		const text = 'let a;'.padEnd(MAX_HIGHLIGHTED_SOURCE_LENGTH + 1, '\n');
		const { app } = render({ code: text, language: 'typescript' });
		expect(code().childElementCount).toBe(0);
		expect(code().textContent).toBe(text);
		unmount(app);
	});
});
