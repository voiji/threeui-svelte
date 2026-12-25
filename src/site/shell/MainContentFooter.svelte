<script lang="ts">
	import { browseCategoryRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
	import BrandMark from './BrandMark.svelte';
	import { GITHUB_REPOSITORY_URL } from './github.js';
	import { siteHref } from './siteUrl.js';

	// React also linked MCP, Pricing, Affiliates, Privacy and Terms. The spec removes those pages.
	const PRODUCT_LINKS = [
		{ href: siteHref(STATIC_ROUTE_PATHS.browse), label: 'Browse' },
		{ href: siteHref(STATIC_ROUTE_PATHS.installation), label: 'Installation' }
	];
	const EXPLORE_LINKS = [
		{ href: siteHref(browseCategoryRoutePath('Three.js')), label: 'Three.js Components' },
		{ href: siteHref(browseCategoryRoutePath('Landing Pages')), label: 'Landing Page Templates' },
		{ href: siteHref(browseCategoryRoutePath('Hero')), label: 'Hero Sections' },
		{ href: siteHref(browseCategoryRoutePath('Backgrounds')), label: 'WebGL Backgrounds' }
	];
</script>

<footer class="main-content-footer" data-main-content-footer aria-label="threeui-svelte footer">
	<div class="main-content-footer__grid">
		<div class="main-content-footer__identity">
			<a href={siteHref(STATIC_ROUTE_PATHS.browse)} aria-label="Browse threeui-svelte">
				<BrandMark />
			</a>
			<p>Procedural Three.js components, templates, and shaders for interactive websites.</p>
			<p>
				Built by <a href="https://mengto.com/" target="_blank" rel="noreferrer">Meng To</a>. Ported to Svelte by
				<a href="https://voiji.dev" target="_blank" rel="noreferrer">voiji</a>.
			</p>
		</div>

		<nav class="main-content-footer__nav" aria-label="Product">
			<h2>Product</h2>
			{#each PRODUCT_LINKS as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>

		<nav class="main-content-footer__nav" aria-label="Explore">
			<h2>Explore</h2>
			{#each EXPLORE_LINKS as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>

		<nav class="main-content-footer__nav" aria-label="More">
			<h2>More</h2>
			<a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer">GitHub</a>
		</nav>
	</div>

	<div class="main-content-footer__meta">
		<span>© {new Date().getFullYear()} threeui-svelte</span>
		<span>Three.js · WebGL · GLSL</span>
	</div>
</footer>
