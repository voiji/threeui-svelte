<!--
	The steps that install one component (React InstallationSteps.tsx). React had a stylesheet step.
	The npm package has no global stylesheet, so that step is gone.
-->
<script lang="ts">
	import { installCommand, needsThree, packageEntry, type PackageManager } from '../catalog/packageEntry.js';
	import { staticCopyCommands, type StaticPage } from '../catalog/staticPages.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import type { SyntaxLanguage } from '../code/language.js';
	import Icon from '../shell/Icon.svelte';
	import TabList from '../shell/TabList.svelte';
	import type { Toast } from '../shell/toast.svelte.js';

	const MANAGERS = (['npm', 'pnpm', 'bun', 'yarn'] as const).map((id) => ({ id, label: id }));

	let { importName, staticPage, toast }: { importName: string; staticPage?: StaticPage; toast: Toast } = $props();

	const uid = $props.id();
	let manager = $state<PackageManager>('npm');
	const command = $derived(installCommand(manager, importName));
	const three = $derived(needsThree(importName));
</script>

{#snippet codeBlock(code: string, language: SyntaxLanguage, copyLabel: string)}
	<div class="code-card padded card code-inline">
		<button
			class="icon-btn inset-shadow copy-corner"
			type="button"
			aria-label={copyLabel}
			onclick={() => toast.copy(code, 'Copied')}
		>
			<Icon name="copy" />
		</button>
		<pre class="code"><HighlightedCode {code} {language} /></pre>
	</div>
{/snippet}

<div class="steps">
	<div class="step">
		<div class="num card">1</div>
		<div class="h3row"><h3>Install the package</h3></div>
		<p>
			{three
				? 'This component needs Three.js and Threlte, so the command also installs them:'
				: 'Add the package to your Svelte project:'}
		</p>
		<div class="code-card card">
			<div class="tabbar">
				<TabList
					tabs={MANAGERS}
					selected={manager}
					label="Package manager"
					baseId={uid}
					onselect={(id) => (manager = id)}
				/>
				<button
					class="icon-btn inset-shadow"
					type="button"
					aria-label="Copy install command"
					onclick={() => toast.copy(command, 'Copied')}
				>
					<Icon name="copy" />
				</button>
			</div>
			<div role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-{manager}" tabindex="0">
				<pre class="code"><HighlightedCode code={command} language="text" /></pre>
			</div>
		</div>
	</div>

	<div class="step">
		<div class="num card">2</div>
		<div class="h3row"><h3>Import the component</h3></div>
		<p class="gap32">
			{three
				? 'The components that need Three.js have their own entry in the package:'
				: 'Import it from the root of the package:'}
		</p>
		{@render codeBlock(`import { ${importName} } from '${packageEntry(importName)}';`, 'typescript', 'Copy import')}
	</div>

	{#if staticPage}
		<div class="step">
			<div class="num card">3</div>
			<div class="h3row"><h3>Copy the static files</h3></div>
			<p class="gap32">
				The component loads files from the <span class="mono-chip">static</span> folder of your app. Copy them from the
				installed package. If your app does not serve them at <span class="mono-chip">{staticPage.path}</span>, set the
				prop <span class="mono-chip">{staticPage.prop}</span>.
			</p>
			{@render codeBlock(staticCopyCommands(staticPage).join('\n'), 'text', 'Copy file commands')}
		</div>
	{/if}
</div>
