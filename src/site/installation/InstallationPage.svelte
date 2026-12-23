<!-- The installation page (React InstallationDocumentation.tsx), without the parts about Pro. -->
<script lang="ts">
	import type { ReadyShader } from '../catalog/data.js';
	import { installCommand, needsThree, PACKAGE_NAME } from '../catalog/packageEntry.js';
	import { controlsOf, defaultSettings } from '../catalog/pageState.js';
	import { getReadyShader, READY_SHADERS } from '../catalog/publicShaders.js';
	import { STATIC_PAGES } from '../catalog/staticPages.js';
	import HighlightedCode from '../code/HighlightedCode.svelte';
	import Toc from '../detail/Toc.svelte';
	import { usageText } from '../detail/usage.js';
	import { resolveAppRoute, shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import Icon from '../shell/Icon.svelte';
	import { siteHref } from '../shell/siteUrl.js';
	import { Toast } from '../shell/toast.svelte.js';
	import ToastMessage from '../shell/ToastMessage.svelte';
	import InstallationSteps from './InstallationSteps.svelte';
	import { REQUIREMENTS } from './requirements.js';

	const TOC_ITEMS = [
		{ id: 'package', label: 'Install package' },
		{ id: 'example', label: 'Usage example' },
		{ id: 'requirements', label: 'Requirements' },
		{ id: 'three', label: 'Three.js components' },
		{ id: 'static-files', label: 'Static files' }
	];

	// React used the same entry for the import step and for the link to the next page.
	const example = getReadyShader('predictive-arc');
	const exampleHref = siteHref(shaderRoutePath(example));
	const exampleVariant = example.variants?.[0];
	const exampleCode = usageText(example, exampleVariant, defaultSettings(controlsOf(example, exampleVariant)));

	// All entries, because three components of the Three.js entry show only as a variant of another page.
	const threeShaders = READY_SHADERS.filter((shader) => needsThree(shader.importName));
	const staticShaders = READY_SHADERS.filter((shader) => shader.id in STATIC_PAGES);

	/** The page of an entry. A hidden entry gives the page of its variant. */
	function pageHref(shader: ReadyShader): string {
		return siteHref(resolveAppRoute({ pathname: shaderRoutePath(shader) }, READY_SHADERS).canonicalPath);
	}

	const toast = new Toast();
</script>

{#snippet links(shaders: readonly ReadyShader[])}
	<div class="tagrow">
		{#each shaders as shader (shader.id)}
			<a class="tag tag-link" href={pageHref(shader)}>{shader.importName}</a>
		{/each}
	</div>
{/snippet}

<div class="pane-inner">
	<main class="doc" id="doc">
		<div class="crumb">Getting started</div>
		<h1>Installation</h1>
		<p class="lede">Install the components from npm and import them in your Svelte app.</p>
		<div class="tagrow"><span class="tag">{PACKAGE_NAME}</span></div>

		<h2 id="package">Install the package</h2>
		<InstallationSteps importName={example.importName} {toast} />

		<h2 id="example">Usage example</h2>
		<p class="lede">
			Most components fill their parent element, so give the parent a height and
			<span class="mono-chip">position: relative</span>. The page of a component shows its usage code with the props that
			you set there. Some components appear as a variant of a collection, and the code of that page uses the collection
			component.
		</p>
		<div class="code-card padded card code-inline">
			<button
				class="icon-btn inset-shadow copy-corner"
				type="button"
				aria-label="Copy usage example"
				onclick={() => toast.copy(exampleCode, 'Copied')}
			>
				<Icon name="copy" />
			</button>
			<pre class="code"><HighlightedCode code={exampleCode} language="svelte" /></pre>
		</div>

		<h2 id="requirements">Requirements</h2>
		<p class="lede">
			Your app needs Vite, as every SvelteKit app has. Some components import their HTML pages with the
			<span class="mono-chip">?raw</span> suffix of Vite.
		</p>
		<div class="table-wrap card">
			<table>
				<thead><tr><th>Dependency</th><th>Type</th><th class="col-default">Version</th></tr></thead>
				<tbody>
					{#each REQUIREMENTS as row (row.name)}
						<tr>
							<td><span class="mono-chip">{row.name}</span></td>
							<td><span class="mono-chip">{row.type}</span></td>
							<td class="col-default">{row.value}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<h2 id="three">Three.js components</h2>
		<p class="lede">
			These components need <span class="mono-chip">three</span> and <span class="mono-chip">@threlte/core</span>. Import
			them from <span class="mono-chip">{PACKAGE_NAME}/three</span>. The other components work without both packages.
		</p>
		{@render links(threeShaders)}

		<h2 id="static-files">Static files</h2>
		<p class="lede">
			These components load files from the <span class="mono-chip">static</span> folder of your app. The page of each one
			shows the commands that copy the files.
		</p>
		{@render links(staticShaders)}

		<nav class="pager" aria-label="Installation pagination">
			<span></span>
			<a class="card next" href={exampleHref}>
				<span class="k">Next</span><span class="v">{example.label}</span>
			</a>
		</nav>
	</main>

	<aside class="rail">
		<Toc items={TOC_ITEMS} />
		<div class="actions">
			<button type="button" onclick={() => toast.copy(installCommand('npm'), 'Copied')}>
				<Icon name="copy" />Copy install command
			</button>
			<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>
				<span class="action-check" aria-hidden="true">→</span>Browse components
			</a>
		</div>
	</aside>
</div>
<ToastMessage {toast} />
