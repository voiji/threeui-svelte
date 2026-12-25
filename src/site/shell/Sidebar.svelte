<script lang="ts">
	import { page } from '$app/state';
	import { SvelteSet } from 'svelte/reactivity';
	import { READY_SHADER_CATEGORIES, type ReadyShader, type ReadyShaderCategory } from '../catalog/data.js';
	import { COMMUNITY_SHADERS } from '../catalog/newestOrder.js';
	import { resolvePublicMediaUrl } from '../mediaUrls.js';
	import { shaderRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import BrandMark from './BrandMark.svelte';
	import GitHubStars from './GitHubStars.svelte';
	import Icon from './Icon.svelte';
	import ThemeButtons from './ThemeButtons.svelte';
	import { getShell } from './shell.svelte.js';
	import { mediaHref, siteHref } from './siteUrl.js';

	type Preview = { thumbnail: string; top: number; left: number };

	const shell = getShell();
	// Each +page.ts load returns the resolved route (ruling R3). The error page has none.
	const route = $derived(page.data.route);
	const activeShaderId = $derived(route?.page === 'shader' ? route.shader.id : undefined);
	const browseActive = $derived(route?.page === 'browse');
	const installationActive = $derived(route?.page === 'installation');

	const categories = READY_SHADER_CATEGORIES.filter((category) =>
		COMMUNITY_SHADERS.some((shader) => shader.category === category)
	).map((category) => ({
		category,
		shaders: COMMUNITY_SHADERS.filter((shader) => shader.category === category)
	}));

	let expanded = $state(true);
	const openCategories = new SvelteSet<ReadyShaderCategory>(READY_SHADER_CATEGORIES);
	let preview = $state<Preview | null>(null);

	function toggleCategory(category: ReadyShaderCategory) {
		if (openCategories.has(category)) openCategories.delete(category);
		else openCategories.add(category);
	}

	// Sidebar.tsx:156-167: a 240 by 135 thumbnail beside the item, kept 12 px inside the window.
	function showPreview(shader: ReadyShader, target: HTMLElement) {
		const bounds = target.getBoundingClientRect();
		const width = 240;
		const height = 135;
		const padding = 12;
		const top = Math.min(
			window.innerHeight - height - padding,
			Math.max(padding, bounds.top + bounds.height / 2 - height / 2)
		);
		const left = Math.min(window.innerWidth - width - padding, bounds.right + 12);
		preview = { thumbnail: shader.variants?.[0]?.thumbnail ?? shader.thumbnail, top, left };
	}

	function hidePreview() {
		preview = null;
	}
</script>

<aside class={['sidebar', shell.sidebarOpen && 'open']} id="sidebar">
	<div class="sb-head">
		<div class="sb-brand-row">
			<a class="brand-button" href={siteHref(STATIC_ROUTE_PATHS.browse)} aria-label="Browse threeui-svelte">
				<BrandMark />
			</a>
			<GitHubStars />
		</div>
		<button class="search inset-shadow" type="button" onclick={() => shell.openSearch()}>
			<Icon name="search" style="opacity: 0.7" />
			<span class="ph">Search...</span>
			<kbd>⌘ K</kbd>
		</button>
	</div>
	<div class="sb-scroll scroll-area" onscroll={hidePreview}>
		<nav class="sb-nav" aria-label="threeui-svelte documentation">
			<div class="nav-section">
				<h2 class="nav-label">Documentation</h2>
				<div class="nav-list nav-list-root">
					<a
						class={['nav-link', browseActive && 'active']}
						href={siteHref(STATIC_ROUTE_PATHS.browse)}
						aria-current={browseActive ? 'page' : undefined}
					>
						<span>Browse</span>
					</a>
					<a
						class={['nav-link', installationActive && 'active']}
						href={siteHref(STATIC_ROUTE_PATHS.installation)}
						aria-current={installationActive ? 'page' : undefined}
					>
						<span>Installation</span>
					</a>
				</div>
			</div>
			<div class="nav-section">
				<h2 class="nav-label">
					<button
						class="nav-section-toggle"
						type="button"
						aria-expanded={expanded}
						onclick={() => (expanded = !expanded)}
					>
						<span>threeui-svelte</span>
						<Icon name="maximize" class="maximize-icon" />
					</button>
				</h2>
				<div class={['nav-children', expanded && 'is-open']}>
					<div>
						{#each categories as group (group.category)}
							{@const open = openCategories.has(group.category)}
							<div class="nav-block">
								<button
									class="nav-group"
									type="button"
									aria-expanded={open}
									onclick={() => toggleCategory(group.category)}
								>
									{group.category}
									<Icon name="chevron" class="chev" />
								</button>
								<div class={['nav-children', open && 'is-open']}>
									<div>
										<div class="nav-list">
											{#each group.shaders as shader (shader.id)}
												{@const active = shader.id === activeShaderId}
												{@const variantCount = shader.variants?.length ?? 0}
												<a
													class={['nav-link', active && 'active']}
													href={siteHref(shaderRoutePath(shader))}
													aria-current={active ? 'page' : undefined}
													onpointerenter={(event) => showPreview(shader, event.currentTarget)}
													onpointerleave={hidePreview}
													onfocus={(event) => showPreview(shader, event.currentTarget)}
													onblur={hidePreview}
													onclick={hidePreview}
												>
													<span>{shader.label}</span>
													<span class="nav-link-badges">
														{#if variantCount > 1}
															<span
																class="variant-count"
																aria-label="{variantCount} variants"
																title="{variantCount} variants">{variantCount}</span
															>
														{/if}
													</span>
												</a>
											{/each}
										</div>
									</div>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</nav>
	</div>
	<div class="sb-foot">
		<ThemeButtons />
	</div>
	<!-- Outside .sb-scroll, whose mask-image would clip it. position: fixed places it (measurement B4). -->
	{#if preview}
		<div
			class="sidebar-preview-tooltip"
			style:--sidebar-preview-top="{preview.top}px"
			style:--sidebar-preview-left="{preview.left}px"
			aria-hidden="true"
		>
			<img src={mediaHref(resolvePublicMediaUrl(preview.thumbnail))} alt="" />
		</div>
	{/if}
</aside>
