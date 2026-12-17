<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		LASER_VARIANT_DEFAULTS,
		clamp,
		createLaserVariantsRenderer,
		type LaserVariantsOptions
	} from './laserVariantsRenderer.js';
	import '../../styles/background.css';

	type Props = Partial<LaserVariantsOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof LaserVariantsOptions>;

	let { class: className, style, ...rest }: Props = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: LaserVariantsOptions = LASER_VARIANT_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });
	// LaserVariants.tsx:240
	const opacity = $derived(clamp(options.opacity, 0.05, 1));
	// LaserVariants.tsx:245. The user style comes after the background, so it wins, as in React.
	const rootStyle = $derived(style ? `background: #020305; ${style}` : 'background: #020305');
</script>

<div
	{...split.attrs}
	class={['threeui-background', 'laser-variant', className]}
	style={rootStyle}
	{@attach renderLoop(createLaserVariantsRenderer, () => options, { renderOnResize: false })}
>
	<canvas aria-hidden="true" style:opacity style:pointer-events="none"></canvas>
</div>
