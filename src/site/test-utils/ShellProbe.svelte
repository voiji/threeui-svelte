<script lang="ts">
	import { getShell } from '../shell/shell.svelte.js';

	const shell = getShell();
</script>

<output data-shell-probe>{shell.searchOpen ? `search:${shell.searchQuery}` : 'closed'}</output>
