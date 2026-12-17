<script lang="ts">
	import ArticleHeadings from '../dom/article-headings/ArticleHeadings.svelte';
	import {
		TEXT_ANIMATION_VARIANTS,
		type TextAnimationCollectionProps
	} from '../dom/article-headings/collection.js';

	let { variant = 'article-headings', ...rest }: TextAnimationCollectionProps = $props();

	// TextAnimationCollection.tsx:53-95. React sent every name that it did not test to
	// ArticleHeadings. Object.hasOwn makes a name such as toString count as unknown too.
	const Variant = $derived(
		Object.hasOwn(TEXT_ANIMATION_VARIANTS, variant)
			? TEXT_ANIMATION_VARIANTS[variant]
			: ArticleHeadings
	);
</script>

<!-- Each variant gets every prop except `variant`, as in React. -->
<Variant {...rest} />
