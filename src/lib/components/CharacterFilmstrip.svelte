<script lang="ts">
	import type { CharacterCarouselComponentProps } from '../iframes/character-carousel/document.js';
	import CharacterCarousel from './CharacterCarousel.svelte';

	let props: Omit<CharacterCarouselComponentProps, 'variant'> = $props();
</script>

<CharacterCarousel {...props} variant="filmstrip" />
