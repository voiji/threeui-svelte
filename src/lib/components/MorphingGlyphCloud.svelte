<script lang="ts">
	import { STUDIES, type TextPathStudyComponentProps } from '../iframes/text-path-studies/studies.js';
	import TextPathStudy from '../iframes/text-path-studies/TextPathStudy.svelte';

	let props: TextPathStudyComponentProps = $props();
</script>

<TextPathStudy {...props} definition={STUDIES.morphingGlyphCloud} />
