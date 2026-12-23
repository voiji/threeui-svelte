<!--
	The tabs of a code card, with the keys of the ARIA tabs pattern. The arrow keys select the next tab.
	The caller gives its panel role="tabpanel", id="{baseId}-panel" and aria-labelledby="{baseId}-{selected}".
-->
<script lang="ts" generics="Id extends string">
	import { arrowKeyTarget } from './arrowKeys.js';

	type Props = {
		tabs: readonly { id: Id; label: string }[];
		selected: Id;
		label: string;
		baseId: string;
		onselect: (id: Id) => void;
	};

	let { tabs, selected, label, baseId, onselect }: Props = $props();

	function onkeydown(event: KeyboardEvent & { currentTarget: HTMLElement }, index: number) {
		const target = arrowKeyTarget(event.key, index, tabs.length, 'horizontal');
		if (target === undefined) return;
		event.preventDefault();
		onselect(tabs[target].id);
		const tab = event.currentTarget.parentElement?.children[target];
		if (tab instanceof HTMLElement) tab.focus();
	}
</script>

<div class="tabs" role="tablist" aria-label={label}>
	{#each tabs as tab, index (tab.id)}
		<button
			class="tab"
			type="button"
			role="tab"
			id="{baseId}-{tab.id}"
			aria-selected={tab.id === selected}
			aria-controls="{baseId}-panel"
			tabindex={tab.id === selected ? 0 : -1}
			onclick={() => onselect(tab.id)}
			onkeydown={(event) => onkeydown(event, index)}>{tab.label}</button
		>
	{/each}
</div>
