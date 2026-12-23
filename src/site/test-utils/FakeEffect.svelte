<!-- A stand-in for a catalog component. It shows its props, logs its mounts and can throw. -->
<script lang="ts" module>
	export const lifecycle: string[] = [];
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	let { fail = false, ...props }: { fail?: boolean; [key: string]: unknown } = $props();

	function text() {
		if (fail) throw new Error('render failed');
		return JSON.stringify(props);
	}

	onMount(() => {
		lifecycle.push('mount');
		return () => lifecycle.push('unmount');
	});
</script>

<div class="fake-effect">{text()}</div>
