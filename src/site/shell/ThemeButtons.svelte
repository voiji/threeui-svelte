<script lang="ts">
	import { getTheme } from '../theme.svelte.js';
	import type { ThemeMode } from '../theme.js';
	import Icon, { type IconName } from './Icon.svelte';

	let { compact = false }: { compact?: boolean } = $props();

	const theme = getTheme();
	const BUTTONS: readonly { mode: ThemeMode; icon: IconName; label: string }[] = [
		{ mode: 'light', icon: 'sun', label: 'Light' },
		{ mode: 'dark', icon: 'moon', label: 'Dark' },
		{ mode: 'system', icon: 'system', label: 'System' }
	];

	// The active light or dark button names its palette, and a click on it cycles the palette.
	function ariaLabel(mode: ThemeMode, label: string) {
		if (mode === 'system') return 'Follow system appearance';
		return theme.mode === mode
			? `${label} mode, ${theme.paletteLabel}. Click to cycle palette`
			: `Use ${mode} mode`;
	}

	function title(mode: ThemeMode, label: string) {
		return mode !== 'system' && theme.mode === mode ? `${label} · ${theme.paletteLabel}` : label;
	}
</script>

<div class={['theme-buttons', compact && 'compact']} role="group" aria-label="Appearance">
	{#each BUTTONS as button (button.mode)}
		<button
			class={['theme-button', theme.mode === button.mode && 'active']}
			type="button"
			aria-label={ariaLabel(button.mode, button.label)}
			aria-pressed={theme.mode === button.mode}
			title={title(button.mode, button.label)}
			onclick={() => theme.select(button.mode)}
		>
			<Icon name={button.icon} />
			<span>{button.label}</span>
		</button>
	{/each}
</div>
