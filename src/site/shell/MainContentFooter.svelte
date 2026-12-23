<script lang="ts">
	import { browseCategoryRoutePath, STATIC_ROUTE_PATHS } from '../routes.js';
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

<footer class="main-content-footer" data-main-content-footer aria-label="ThreeUI footer">
	<div class="main-content-footer__grid">
		<div class="main-content-footer__identity">
			<a href={siteHref(STATIC_ROUTE_PATHS.browse)}>
				<span class="main-content-footer__brand" aria-label="ThreeUI">
					<svg viewBox="0 0 32 32" aria-hidden="true">
						<circle cx="16" cy="16" r="14" />
						<path d="M5 12.2c4.3 4.2 8.2 4.8 12.4.9 4.1-3.7 7.7-4.5 9.6-2.9" />
						<path d="M5 19.7c4.3 4.2 8.2 4.8 12.4.9 4.1-3.7 7.7-4.5 9.6-2.9" />
					</svg>
					<strong>threeui</strong>
				</span>
			</a>
			<p>Procedural Three.js components, templates, and shaders for interactive websites.</p>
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
		<span>© {new Date().getFullYear()} ThreeUI</span>
		<span>Three.js · WebGL · GLSL</span>
	</div>
</footer>
