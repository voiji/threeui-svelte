<script lang="ts">
	import HtmlDocumentFrame from '../../frames/HtmlDocumentFrame.svelte';
	import { applyPageCustomization, type LandingPageCustomization } from './pageTypography.js';
	import type { LandingPageProps } from './props.js';

	// LandingPages.tsx:7, unchanged. The only sandbox in the package with allow-same-origin.
	// With allow-scripts as well, a page from this origin runs with the rights of the host page,
	// so the sandbox is not a security boundary for it. The typography needs allow-same-origin,
	// because it writes into contentDocument. Do not widen or narrow this string.
	const FRAME_SANDBOX =
		'allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts';
	const ISOLATED_SANDBOX = 'allow-downloads allow-forms allow-modals allow-popups allow-scripts';

	type Props = LandingPageProps & {
		title: string;
		sourceUrl: string;
		customization?: LandingPageCustomization;
	};

	let {
		title,
		sourceUrl,
		srcDoc,
		isolated = false,
		customization,
		class: className,
		style,
		...attrs
	}: Props = $props();

	let frame = $state<HTMLIFrameElement | null>(null);

	// React passed srcDoc if it was not empty, and src otherwise (LandingPages.tsx:14).
	const src = $derived(srcDoc ? undefined : sourceUrl);
	const srcdoc = $derived(srcDoc ? srcDoc : undefined);
	// React put pointer-events: auto before the user style (LandingPages.tsx:13), so a user
	// style wins. The frame root already sets the position, the size and the overflow.
	const rootStyle = $derived(style ? `pointer-events: auto; ${style}` : 'pointer-events: auto;');

	// React applied the customization after each change (LandingPages.tsx:12). A change of
	// frame or customization runs this again. A new page load does not, so onframeload covers it.
	$effect(() => {
		applyPageCustomization(frame, customization);
	});
</script>

<!-- A sandbox applies only to a page that loads after it is set, so a change mounts a new frame. -->
{#key isolated}
	<HtmlDocumentFrame
		bind:frame
		{...attrs}
		class={['threeui-background', 'landing-page-frame', className]}
		style={rootStyle}
		{title}
		{src}
		{srcdoc}
		sandbox={isolated ? ISOLATED_SANDBOX : FRAME_SANDBOX}
		background="#080808"
		pauseOffscreen={false}
		fadeIn={false}
		onframeload={(loaded) => applyPageCustomization(loaded, customization)}
	/>
{/key}
