<script lang="ts">
	import { Shell, setShell } from '../shell/shell.svelte.js';
	import Sidebar from '../shell/Sidebar.svelte';
	import { Theme, setTheme } from '../theme.svelte.js';

	// The contexts that the (site) layout sets. The test reads and changes the shell through the prop.
	let { shell = new Shell() }: { shell?: Shell } = $props();

	// svelte-ignore state_referenced_locally
	setShell(shell);
	setTheme(new Theme());
</script>

<Sidebar />
