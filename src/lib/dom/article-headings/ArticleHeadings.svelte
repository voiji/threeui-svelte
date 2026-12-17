<script lang="ts">
	import { splitProps } from '../../attachments/splitProps.js';
	import { startArticleHeadingDecode } from './articleHeadingDecode.js';
	import {
		ARTICLE_HEADINGS_DEFAULTS,
		type ArticleHeadingsOptions,
		type ArticleHeadingsProps
	} from './articleHeadings.js';
	import '../../styles/fragment-mono.css';

	let { class: className, ...rest }: ArticleHeadingsProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ArticleHeadingsOptions = ARTICLE_HEADINGS_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	// ArticleHeadings.tsx:26
	const options = $derived({ ...DEFAULTS, ...split.options });
	// ArticleHeadings.tsx:25
	const safeMode = $derived(options.mode === 'light' ? 'light' : 'dark');

	// ArticleHeadings.tsx:32 lists these five numbers as the effect dependencies. Each one is a
	// primitive $derived, so a change to another prop does not reach the decode below.
	const duration = $derived(options.duration);
	const stagger = $derived(options.stagger);
	const scrambleLength = $derived(options.scrambleLength);
	const preserveChance = $derived(options.preserveChance);
	const tailChance = $derived(options.tailChance);

	// ArticleHeadings.tsx:28-32. When one of the five numbers changes, this is a new function.
	// Svelte then runs the cleanup of the old decode, which puts the text back, and starts a new one.
	const decode = $derived.by(() => {
		const decodeOptions = { duration, stagger, scrambleLength, preserveChance, tailChance };
		return (root: HTMLDivElement) => startArticleHeadingDecode(root, decodeOptions);
	});
</script>

<!-- ArticleHeadings.tsx:34-55 -->
<div
	{...split.attrs}
	class={['article-headings-component', `article-headings-component--${safeMode}`, className]}
	data-mode={safeMode}
	{@attach decode}
>
	<div class="article-headings-component__header">
		<span>FIELD NOTES</span>
		<span>02 ENTRIES</span>
	</div>
	<article class="article-headings-component__entry">
		<span class="article-headings-component__index">01</span>
		<h2 data-article-heading="true">Context Is Infrastructure, Not a Prompt</h2>
		<span class="article-headings-component__meta">SYSTEMS NOTE · 8 MIN</span>
	</article>
	<article class="article-headings-component__entry">
		<span class="article-headings-component__index">02</span>
		<h2 data-article-heading="true">The Last Mile Is Verification</h2>
		<span class="article-headings-component__meta">FIELD GUIDE · 11 MIN</span>
	</article>
</div>

<style>
.article-headings-component {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.article-headings-component {
  container-type: inline-size;
  color: #ecece8;
  background: #0b0b0b;
  font-family: "Geist", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.article-headings-component {
  display: grid;
  grid-template-rows: auto 1fr 1fr;
  padding: clamp(20px, 5.4cqw, 74px) clamp(20px, 6.2cqw, 86px);
  isolation: isolate;
}

.article-headings-component::after {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  content: "";
  opacity: 0.12;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
  mix-blend-mode: soft-light;
}

.article-headings-component__header {
  display: flex;
  justify-content: space-between;
  padding-bottom: clamp(14px, 2.6cqw, 30px);
  color: #62625e;
  font: 400 clamp(8px, 0.85cqw, 10px) / 1 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.12em;
}

.article-headings-component__entry {
  display: grid;
  grid-template-columns: clamp(28px, 4cqw, 56px) minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(10px, 2.2cqw, 30px);
  border-top: 1px solid #2a2a28;
}

.article-headings-component__entry h2 {
  margin: 0;
  color: #e9e9e5;
  font-size: clamp(18px, 3.2cqw, 44px);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.02em;
}

.article-headings-component__index,
.article-headings-component__meta {
  color: #60605c;
  font: 400 clamp(8px, 0.85cqw, 10px) / 1.3 "ThreeUI Fragment Mono", ui-monospace, monospace;
  letter-spacing: 0.06em;
}

.article-headings-component__meta {
  text-align: right;
}

.article-headings-component--light {
  color: #202128;
  background: #f3f5f8;
}

.article-headings-component--light .article-headings-component__header,
.article-headings-component--light .article-headings-component__index,
.article-headings-component--light .article-headings-component__meta {
  color: #71737b;
}

.article-headings-component--light .article-headings-component__entry {
  border-color: #d9dce3;
}

.article-headings-component--light .article-headings-component__entry h2 {
  color: #1d1f26;
}

@media (max-width: 600px) {
  .article-headings-component {
    padding: 18px;
  }

  .article-headings-component__entry {
    grid-template-columns: 24px minmax(0, 1fr);
  }

  .article-headings-component__entry h2 {
    font-size: clamp(17px, 5.5vw, 26px);
  }

  .article-headings-component__meta {
    display: none;
  }
}
</style>
