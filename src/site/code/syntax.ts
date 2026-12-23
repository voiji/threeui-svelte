import type { SyntaxLanguage } from "./language.js";

export type TokenKind = "builtin" | "comment" | "function" | "keyword" | "number" | "operator" | "preprocessor" | "property" | "string" | "type";

export type SyntaxToken = {
  kind?: TokenKind;
  text: string;
};

/** A longer source is one plain token, because the page makes an element for each token with a kind. */
export const MAX_HIGHLIGHTED_SOURCE_LENGTH = 100_000;

const JAVASCRIPT_KEYWORDS = new Set([
  "as", "async", "await", "break", "case", "catch", "class", "const", "continue", "debugger", "declare", "default", "delete", "do", "else", "enum", "export", "extends", "finally", "for", "from", "function", "get", "if", "implements", "import", "in", "instanceof", "interface", "keyof", "let", "new", "of", "package", "private", "protected", "public", "readonly", "return", "satisfies", "set", "static", "super", "switch", "this", "throw", "try", "type", "typeof", "var", "void", "while", "with", "yield",
]);

const GLSL_KEYWORDS = new Set([
  "attribute", "bool", "break", "bvec2", "bvec3", "bvec4", "const", "continue", "discard", "do", "else", "false", "float", "for", "highp", "if", "in", "inout", "int", "invariant", "ivec2", "ivec3", "ivec4", "layout", "lowp", "mat2", "mat3", "mat4", "mediump", "out", "precision", "return", "sampler2D", "samplerCube", "struct", "true", "uniform", "varying", "vec2", "vec3", "vec4", "void", "while",
]);

const BUILTINS = new Set([
  "document", "false", "gl_FragColor", "gl_FragCoord", "gl_Position", "Infinity", "Math", "NaN", "navigator", "null", "performance", "true", "undefined", "window",
]);

const MULTI_OPERATORS = ["===", "!==", ">>>", "**=", "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "**", "<<", ">>", "&=", "|=", "^="];

function pushToken(tokens: SyntaxToken[], text: string, kind?: TokenKind) {
  if (!text) return;
  const previous = tokens[tokens.length - 1];
  if (previous && previous.kind === kind) previous.text += text;
  else tokens.push({ text, kind });
}

function nextNonSpace(code: string, index: number) {
  for (let cursor = index; cursor < code.length; cursor += 1) {
    if (!/\s/.test(code[cursor])) return code[cursor];
  }
  return "";
}

/** The index after the string that opens at `start`. A quoted string also ends at a line break. */
function stringEnd(code: string, start: number): number {
  const quote = code[start];
  let cursor = start + 1;
  while (cursor < code.length) {
    if (code[cursor] === "\\") cursor += 2;
    else if (code[cursor] === quote) return cursor + 1;
    else if (quote === "`" && code.startsWith("${", cursor)) cursor = expressionEnd(code, cursor + 1);
    else if (quote !== "`" && code[cursor] === "\n") return cursor;
    else cursor += 1;
  }
  return code.length;
}

/** The index after the brace that closes the expression. `start` is the index of its opening brace. */
function expressionEnd(code: string, start: number): number {
  let depth = 0;
  let cursor = start;
  while (cursor < code.length) {
    const character = code[cursor];
    if (character === "\"" || character === "'" || character === "`") {
      cursor = stringEnd(code, cursor);
      continue;
    }
    if (code.startsWith("/*", cursor)) {
      const end = code.indexOf("*/", cursor + 2);
      cursor = end === -1 ? code.length : end + 2;
      continue;
    }
    if (code.startsWith("//", cursor)) {
      const end = code.indexOf("\n", cursor);
      cursor = end === -1 ? code.length : end;
      continue;
    }
    cursor += 1;
    if (character === "{") depth += 1;
    else if (character === "}") {
      depth -= 1;
      if (depth === 0) return cursor;
    }
  }
  return code.length;
}

/** Splits the code into tokens. The texts of the tokens, joined, are the code. */
export function tokenizeSyntax(code: string, language: SyntaxLanguage): SyntaxToken[] {
  if (language === "text") return code ? [{ text: code }] : [];
  if (language === "html" || language === "svelte") return tokenizeMarkup(code, language);
  const tokens: SyntaxToken[] = [];
  const isJavaScript = language !== "css" && language !== "glsl";
  let cursor = 0;

  while (cursor < code.length) {
    const character = code[cursor];
    const next = code[cursor + 1] ?? "";

    if (/\s/.test(character)) {
      const start = cursor;
      while (cursor < code.length && /\s/.test(code[cursor])) cursor += 1;
      pushToken(tokens, code.slice(start, cursor));
      continue;
    }

    if (character === "/" && next === "/" && language !== "css") {
      const start = cursor;
      cursor = code.indexOf("\n", cursor);
      if (cursor === -1) cursor = code.length;
      pushToken(tokens, code.slice(start, cursor), "comment");
      continue;
    }

    if (character === "/" && next === "*") {
      const start = cursor;
      const end = code.indexOf("*/", cursor + 2);
      cursor = end === -1 ? code.length : end + 2;
      pushToken(tokens, code.slice(start, cursor), "comment");
      continue;
    }

    if (character === "`" && language === "shader-javascript") {
      const contentStart = cursor + 1;
      let contentEnd = contentStart;
      while (contentEnd < code.length) {
        if (code[contentEnd] === "\\") contentEnd += 2;
        else if (code[contentEnd] === "`") break;
        else contentEnd += 1;
      }
      pushToken(tokens, "`", "string");
      for (const token of tokenizeSyntax(code.slice(contentStart, contentEnd), "glsl")) {
        pushToken(tokens, token.text, token.kind);
      }
      if (code[contentEnd] === "`") {
        pushToken(tokens, "`", "string");
        cursor = contentEnd + 1;
      } else cursor = code.length;
      continue;
    }

    if (character === "\"" || character === "'" || character === "`") {
      const start = cursor;
      cursor = stringEnd(code, cursor);
      pushToken(tokens, code.slice(start, cursor), "string");
      continue;
    }

    if (language === "glsl" && character === "#") {
      const start = cursor;
      cursor = code.indexOf("\n", cursor);
      if (cursor === -1) cursor = code.length;
      pushToken(tokens, code.slice(start, cursor), "preprocessor");
      continue;
    }

    if (language === "css" && character === "#" && /[\da-f]/i.test(next)) {
      const start = cursor;
      cursor += 1;
      while (cursor < code.length && /[\da-f]/i.test(code[cursor])) cursor += 1;
      pushToken(tokens, code.slice(start, cursor), "number");
      continue;
    }

    if (/\d/.test(character) || (character === "." && /\d/.test(next))) {
      const number = code.slice(cursor).match(/^(?:0x[\da-f]+|\d*\.?\d+(?:e[+-]?\d+)?)/i)?.[0] ?? character;
      pushToken(tokens, number, "number");
      cursor += number.length;
      continue;
    }

    if (/[A-Za-z_$]/.test(character)) {
      const start = cursor;
      cursor += 1;
      const wordCharacter = language === "css" ? /[\w$-]/ : /[\w$]/;
      while (cursor < code.length && wordCharacter.test(code[cursor])) cursor += 1;
      const word = code.slice(start, cursor);
      const following = nextNonSpace(code, cursor);
      let kind: TokenKind | undefined;

      if ((isJavaScript && JAVASCRIPT_KEYWORDS.has(word)) || (language === "glsl" && GLSL_KEYWORDS.has(word))) kind = "keyword";
      else if (BUILTINS.has(word)) kind = "builtin";
      else if (language === "css" && following === ":") kind = "property";
      else if (isJavaScript && /^[A-Z]/.test(word)) kind = "type";
      else if (following === "(") kind = "function";

      pushToken(tokens, word, kind);
      continue;
    }

    const operator = MULTI_OPERATORS.find((candidate) => code.startsWith(candidate, cursor));
    if (operator) {
      pushToken(tokens, operator, "operator");
      cursor += operator.length;
      continue;
    }

    if (/[+\-*/%=<>!&|^~?:]/.test(character)) {
      pushToken(tokens, character, "operator");
      cursor += 1;
      continue;
    }

    pushToken(tokens, character);
    cursor += 1;
  }

  return tokens;
}

type MarkupLanguage = "html" | "svelte";

function append(tokens: SyntaxToken[], added: readonly SyntaxToken[]) {
  for (const token of added) pushToken(tokens, token.text, token.kind);
}

/** The text that the sticky pattern matches at `index`, or "". */
function matchAt(code: string, index: number, pattern: RegExp): string {
  pattern.lastIndex = index;
  return pattern.exec(code)?.[0] ?? "";
}

/** Adds the Svelte expression or block tag that opens at `start`, and gives the index after it. */
function pushExpression(tokens: SyntaxToken[], code: string, start: number): number {
  const end = expressionEnd(code, start);
  const closed = end > start + 1 && code[end - 1] === "}";
  const inner = code.slice(start + 1, closed ? end - 1 : end);
  const sigil = /^[#:@/][a-z]+/.exec(inner)?.[0] ?? "";
  pushToken(tokens, "{", "operator");
  pushToken(tokens, sigil, "keyword");
  append(tokens, tokenizeSyntax(inner.slice(sigil.length), "typescript"));
  if (closed) pushToken(tokens, "}", "operator");
  return end;
}

/** Adds the quoted attribute value that opens at `start`, and gives the index after it. */
function pushAttributeValue(tokens: SyntaxToken[], code: string, start: number, language: MarkupLanguage): number {
  const quote = code[start];
  let textStart = start;
  let cursor = start + 1;
  while (cursor < code.length && code[cursor] !== quote) {
    if (language === "svelte" && code[cursor] === "{") {
      pushToken(tokens, code.slice(textStart, cursor), "string");
      cursor = pushExpression(tokens, code, cursor);
      textStart = cursor;
    } else cursor += 1;
  }
  const end = Math.min(cursor + 1, code.length);
  pushToken(tokens, code.slice(textStart, end), "string");
  return end;
}

/** Adds the tag that opens at `start`, and gives the index after it. */
function pushTag(tokens: SyntaxToken[], code: string, start: number, language: MarkupLanguage): number {
  const opening = code[start + 1] === "/" ? "</" : "<";
  const name = matchAt(code, start + opening.length, /[A-Za-z][\w.:-]*/y);
  pushToken(tokens, opening, "operator");
  pushToken(tokens, name, "type");
  let cursor = start + opening.length + name.length;
  let isValue = false;

  while (cursor < code.length) {
    const character = code[cursor];
    if (character === ">" || code.startsWith("/>", cursor)) {
      const closing = character === ">" ? ">" : "/>";
      pushToken(tokens, closing, "operator");
      return cursor + closing.length;
    }
    if (/\s/.test(character)) {
      const space = matchAt(code, cursor, /\s+/y);
      pushToken(tokens, space);
      cursor += space.length;
    } else if (character === "=") {
      pushToken(tokens, character, "operator");
      cursor += 1;
      isValue = true;
    } else {
      if (language === "svelte" && character === "{") cursor = pushExpression(tokens, code, cursor);
      else if (character === "\"" || character === "'") cursor = pushAttributeValue(tokens, code, cursor, language);
      else {
        const word = matchAt(code, cursor, isValue ? /[^\s>"'{]+/y : /[^\s=>"'{/]+/y) || character;
        pushToken(tokens, word, isValue ? "string" : "property");
        cursor += word.length;
      }
      isValue = false;
    }
  }
  return cursor;
}

/** The language of the text inside a <script> or <style> element. */
function embeddedLanguage(tag: string, language: MarkupLanguage): SyntaxLanguage {
  if (/^<style/i.test(tag)) return "css";
  if (language === "svelte") return "typescript";
  const type = /\stype\s*=\s*["']?([^"'\s>]*)/i.exec(tag)?.[1] ?? "";
  if (!type || /javascript|module|json|importmap/i.test(type)) return "javascript";
  return /shader|glsl/i.test(type) ? "glsl" : "text";
}

function tokenizeMarkup(code: string, language: MarkupLanguage): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let cursor = 0;

  while (cursor < code.length) {
    if (code.startsWith("<!--", cursor)) {
      const close = code.indexOf("-->", cursor + 4);
      const end = close === -1 ? code.length : close + 3;
      pushToken(tokens, code.slice(cursor, end), "comment");
      cursor = end;
    } else if (matchAt(code, cursor, /<![A-Za-z]/y)) {
      const close = code.indexOf(">", cursor);
      const end = close === -1 ? code.length : close + 1;
      pushToken(tokens, code.slice(cursor, end), "preprocessor");
      cursor = end;
    } else if (matchAt(code, cursor, /<\/?[A-Za-z]/y)) {
      const end = pushTag(tokens, code, cursor, language);
      const tag = code.slice(cursor, end);
      const element = /^<(script|style)(?![\w.:-])/i.exec(tag)?.[1];
      cursor = end;
      if (!element || tag.endsWith("/>")) continue;
      const closing = new RegExp(`</${element}`, "gi");
      closing.lastIndex = end;
      const contentEnd = closing.exec(code)?.index ?? code.length;
      append(tokens, tokenizeSyntax(code.slice(end, contentEnd), embeddedLanguage(tag, language)));
      cursor = contentEnd;
    } else if (language === "svelte" && code[cursor] === "{") {
      cursor = pushExpression(tokens, code, cursor);
    } else {
      const text = matchAt(code, cursor + 1, language === "svelte" ? /[^<{]+/y : /[^<]+/y);
      pushToken(tokens, code[cursor] + text);
      cursor += 1 + text.length;
    }
  }

  return tokens;
}

/** The tokens that the page shows. */
export function highlightTokens(code: string, language: SyntaxLanguage): SyntaxToken[] {
  return code.length > MAX_HIGHLIGHTED_SOURCE_LENGTH ? [{ text: code }] : tokenizeSyntax(code, language);
}
