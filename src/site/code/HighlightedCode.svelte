<!-- The colored source text (React SyntaxHighlightedCode.tsx). The caller puts it into a <pre>. -->
<script lang="ts">
	import type { SyntaxLanguage } from './language.js';
	import { highlightTokens } from './syntax.js';

	let { code, language }: { code: string; language: SyntaxLanguage } = $props();

	const tokens = $derived.by(() => {
		let start = 0;
		return highlightTokens(code, language).map((token) => {
			const placed = { ...token, start };
			start += token.text.length;
			return placed;
		});
	});
</script>

<!-- One line, because a <pre> shows each space between the tags. -->
<code class="syntax-highlighted" data-language={language}
	>{#each tokens as token (token.start)}{#if token.kind}<span class="syntax-{token.kind}">{token.text}</span
			>{:else}{token.text}{/if}{/each}</code
>
