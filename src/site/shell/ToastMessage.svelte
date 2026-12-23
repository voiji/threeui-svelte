<script lang="ts">
	import type { Toast } from './toast.svelte.js';

	let { toast }: { toast: Toast } = $props();
</script>

<!-- The element stays on the page, because a screen reader announces only a change of its text. -->
<div class={['toast', toast.message && 'show']} role="status" aria-live="polite">{toast.message}</div>
