<script lang="ts">
	import HtmlDocumentFrame from '../frames/HtmlDocumentFrame.svelte';
	import {
		BRAND_ORBS_DEFAULTS as DEFAULTS,
		BRAND_ORB_SIZES,
		BRAND_ORB_VARIANTS,
		VARIANT_LABELS,
		buildFocusedDocument,
		clamp,
		readAutomaticMode,
		type BrandOrbsComponentProps
	} from '../iframes/brand-orbs/document.js';
	import { AutomaticMode } from '../neuform/automaticMode.svelte.js';

	let {
		variant = DEFAULTS.variant,
		size = DEFAULTS.size,
		mode = DEFAULTS.mode,
		speed = DEFAULTS.speed,
		paused = DEFAULTS.paused,
		'aria-label': ariaLabel,
		class: className,
		...attrs
	}: BrandOrbsComponentProps = $props();

	// React read data-theme before data-scheme, read the light and dark classes,
	// and watched the class attribute. BrandOrbs.tsx:91-118.
	const automatic = new AutomaticMode({
		read: readAutomaticMode,
		attributes: ['class', 'data-scheme', 'data-theme']
	});

	const resolvedMode = $derived(mode === 'auto' ? automatic.current : mode);
	const safeVariant = $derived(BRAND_ORB_VARIANTS.includes(variant) ? variant : DEFAULTS.variant);
	const safeSize = $derived(BRAND_ORB_SIZES.includes(size) ? size : DEFAULTS.size);
	const safeSpeed = $derived(clamp(speed, 0.1, 3));
	const source = $derived(buildFocusedDocument(safeVariant, safeSize, resolvedMode));
	const background = $derived(resolvedMode === 'light' ? '#dad7cc' : '#050608');
	// React used aria-label only as the iframe title.
	const title = $derived(ariaLabel ?? `${VARIANT_LABELS[safeVariant]} animated brand orb`);
	// React also paused while the iframe was off screen or the tab was hidden.
	// The frame removes the iframe then, so only the paused prop is left.
	const message = $derived({
		type: 'brand-orbs-controls',
		controls: { speed: safeSpeed, paused }
	});
</script>

<HtmlDocumentFrame
	{...attrs}
	class={['brand-orbs', className]}
	{title}
	srcdoc={source}
	{background}
	{message}
	fadeIn={false}
/>
