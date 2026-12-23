<!--
	The "Copy Prompt" button and its menu (React ShaderDocumentation.tsx:549-571). React also had
	"Copy SKILL.md", which the port removes.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import type { ReadyShader, ShaderVariant } from '../catalog/data.js';
	import type { SourceAsset, SourceFile } from '../catalog/sources.js';
	import { shaderRoutePath } from '../routes.js';
	import { arrowKeyTarget } from '../shell/arrowKeys.js';
	import Icon from '../shell/Icon.svelte';
	import { SITE_ROOT } from '../shell/siteUrl.js';
	import type { Toast } from '../shell/toast.svelte.js';
	import { buildCodeBundle, buildCopyPrompt, type LoadedSource } from './copyBundles.js';
	import { isShown, loadSource } from './loadSource.js';

	type Props = {
		shader: ReadyShader;
		variant?: ShaderVariant;
		usage: string;
		sources: { files: readonly SourceFile[]; assets: readonly SourceAsset[] };
		toast: Toast;
		onpromptcopy: () => void;
	};

	const PROMPT_COPIED = 'Prompt copied';

	let { shader, variant, usage, sources, toast, onpromptcopy }: Props = $props();

	const uid = $props.id();
	let open = $state(false);
	let busy = $state(false);
	let control: HTMLElement | undefined;
	let trigger: HTMLButtonElement | undefined;
	// The button says "Copied" for as long as the message shows.
	const promptCopied = $derived(toast.message === PROMPT_COPIED);

	const menuItems = () => [...(control?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

	async function toggleMenu() {
		open = !open;
		if (!open) return;
		await tick();
		menuItems()[0]?.focus();
	}

	function closeMenu() {
		if (!open) return;
		open = false;
		trigger?.focus();
	}

	async function copyPrompt() {
		closeMenu();
		const prompt = buildCopyPrompt({
			shader,
			variant,
			usage,
			files: sources.files,
			assets: sources.assets,
			siteRoot: SITE_ROOT,
			pageUrl: `${SITE_ROOT}${shaderRoutePath(shader, variant?.id)}`
		});
		if (await toast.copy(prompt, PROMPT_COPIED)) onpromptcopy();
	}

	async function copyCode() {
		closeMenu();
		// The page can move to another entry during the load, so the bundle keeps the values of the click.
		const bundle = { shader, variant, usage, assets: sources.assets };
		busy = true;
		try {
			const files = await Promise.all(
				sources.files.map(
					async (file): Promise<LoadedSource> => (isShown(file) ? { ...file, code: await loadSource(file) } : file)
				)
			);
			await toast.copy(buildCodeBundle({ ...bundle, files }), 'Code copied');
		} catch (error) {
			console.error(error);
			toast.notify('Code unavailable');
		} finally {
			busy = false;
		}
	}

	function onpointerdown(event: PointerEvent) {
		if (open && !control?.contains(event.target as Node)) open = false;
	}

	function onkeydown(event: KeyboardEvent) {
		if (!open) return;
		if (event.key === 'Escape') closeMenu();
		// The focus moves on from the menu, as in every menu.
		if (event.key === 'Tab') open = false;
	}

	function onmenukeydown(event: KeyboardEvent) {
		const items = menuItems();
		const target = arrowKeyTarget(event.key, items.indexOf(event.target as HTMLElement), items.length, 'vertical');
		if (target === undefined) return;
		event.preventDefault();
		items[target].focus();
	}
</script>

<svelte:document {onpointerdown} {onkeydown} />

<div class="export-control" bind:this={control}>
	<button class="export-primary" type="button" disabled={busy} onclick={copyPrompt}>
		<Icon name={promptCopied ? 'check' : 'copy'} />{promptCopied ? 'Copied' : 'Copy Prompt'}
	</button>
	<button
		class="export-trigger"
		type="button"
		bind:this={trigger}
		aria-label="More export options"
		aria-haspopup="menu"
		aria-expanded={open}
		aria-controls={open ? `${uid}-menu` : undefined}
		onclick={toggleMenu}
	>
		<Icon name="chevron" />
	</button>
	{#if open}
		<div class="export-menu card" id="{uid}-menu" role="menu" tabindex="-1" aria-label="Export" onkeydown={onmenukeydown}>
			<button type="button" role="menuitem" tabindex="-1" disabled={busy} onclick={copyPrompt}>Copy Prompt</button>
			<button type="button" role="menuitem" tabindex="-1" disabled={busy} onclick={copyCode}>Copy Code</button>
		</div>
	{/if}
</div>
