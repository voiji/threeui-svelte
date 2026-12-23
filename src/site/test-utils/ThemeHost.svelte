<script lang="ts">
	import { Theme, setTheme } from '../theme.svelte.js';
	import ThemeButtons from '../shell/ThemeButtons.svelte';

	// The test host does what the (site) layout does: set the context, load the storage, apply.
	let { compact = false, load = true }: { compact?: boolean; load?: boolean } = $props();

	const theme = setTheme(new Theme());
	// svelte-ignore state_referenced_locally
	if (load) theme.load();
	$effect(() => theme.apply());
</script>

<ThemeButtons {compact} />
<output>{theme.scheme} {theme.paletteLabel}</output>
