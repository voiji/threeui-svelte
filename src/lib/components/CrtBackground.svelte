<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		CRT_DEFAULTS,
		createCrtRenderer,
		crtStyle,
		resolveCrtVariant,
		type CrtOptions
	} from '../renderers/crt/crtRenderer.js';
	import '../styles/background.css';

	type Props = Partial<CrtOptions> & Omit<HTMLAttributes<HTMLDivElement>, keyof CrtOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, CRT_DEFAULTS));
	const options = $derived({ ...CRT_DEFAULTS, ...split.options });
	const variant = $derived(resolveCrtVariant(options.variant));
	const background = $derived(crtStyle(variant).background);
	const filter = $derived(
		`hue-rotate(${options.hue}deg) saturate(${options.saturation}) brightness(${options.brightness})`
	);
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'crt', `crt-${variant}`, className]}
	style:background
	style:opacity={options.opacity}
	style:filter
	{@attach renderLoop(createCrtRenderer, () => options)}
>
	<canvas></canvas>
</div>
