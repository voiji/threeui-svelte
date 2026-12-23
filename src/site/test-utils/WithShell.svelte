<!-- Test harness: sets the shell context, as the (site) layout does, and renders one component. -->
<script lang="ts">
	import { untrack, type Component } from 'svelte';
	import { setShell, type Shell } from '../shell/shell.svelte.js';

	// The harness takes any component. mount() cannot infer a generic harness, so the props stay loose.
	type AnyComponent = Component<any>;

	let {
		shell,
		component: Inner,
		props = {}
	}: { shell: Shell; component: AnyComponent; props?: Record<string, unknown> } = $props();

	// The context holds one shell for the life of the harness, as in the layout.
	setShell(untrack(() => shell));
</script>

<Inner {...props} />
