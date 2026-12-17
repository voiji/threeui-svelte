<script lang="ts">
	import {
		TEXT_PATH_VARIANTS,
		type TextPathStudiesVariant,
		type TextPathStudyComponentProps
	} from '../iframes/text-path-studies/studies.js';
	import TextPathStudy from '../iframes/text-path-studies/TextPathStudy.svelte';

	type Props = TextPathStudyComponentProps & { variant?: TextPathStudiesVariant };

	let { variant = 'globe-study', ...props }: Props = $props();

	// React has no fallback: an unknown variant throws there. The port shows the default study
	// (plan decision 3). Object.hasOwn makes a name such as `toString` count as unknown.
	const definition = $derived(
		Object.hasOwn(TEXT_PATH_VARIANTS, variant) ? TEXT_PATH_VARIANTS[variant] : TEXT_PATH_VARIANTS['globe-study']
	);
</script>

<TextPathStudy {...props} {definition} />
