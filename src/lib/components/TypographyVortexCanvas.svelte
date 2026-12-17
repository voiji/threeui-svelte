<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { renderLoop } from '../attachments/renderLoop.js';
	import { splitProps } from '../attachments/splitProps.js';
	import {
		TYPOGRAPHY_VORTEX_DEFAULTS,
		createTypographyVortexRenderer,
		type TypographyVortexOptions
	} from '../renderers/typography-vortex/typographyVortexRenderer.js';
	import '../styles/fragment-mono.css';

	type Props = Partial<TypographyVortexOptions> &
		Omit<HTMLAttributes<HTMLDivElement>, keyof TypographyVortexOptions>;

	let { class: className, ...rest }: Props = $props();

	const split = $derived(splitProps(rest, TYPOGRAPHY_VORTEX_DEFAULTS));
	const options: TypographyVortexOptions = $derived({
		...TYPOGRAPHY_VORTEX_DEFAULTS,
		...split.options
	});
</script>

<div
	{...split.attrs}
	class={[
		'typography-vortex-component',
		`typography-vortex-component--${options.mode}`,
		className
	]}
	data-mode={options.mode}
	data-dissolve-state="ambient"
	data-suction-state="idle"
	data-particles="0"
	data-dissolve-strength="0.00"
	{@attach renderLoop(createTypographyVortexRenderer, () => options, { renderOnResize: false })}
>
	<canvas aria-label="Interactive typography vortex"></canvas>
	<span class="typography-vortex-component__hint">MOVE / DISSOLVE · CLICK / SUCTION</span>
</div>

<style>
	.typography-vortex-component {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
	}

	.typography-vortex-component.typography-vortex-component--light {
		background: #eef1f6;
	}

	.typography-vortex-component--light .typography-vortex-component__hint {
		color: rgba(28, 30, 38, 0.55);
	}

	.typography-vortex-component {
		container-type: inline-size;
		color: #ecece8;
		background: #0b0b0b;
		font-family: 'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
	}

	.typography-vortex-component::after {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
		content: '';
		opacity: 0.12;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
		mix-blend-mode: soft-light;
	}

	.typography-vortex-component {
		position: relative;
		isolation: isolate;
		touch-action: none;
		cursor: crosshair;
	}

	.typography-vortex-component canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}

	.typography-vortex-component__hint {
		position: absolute;
		z-index: 6;
		color: #62625e;
		font: 400 9px/1 'ThreeUI Fragment Mono', ui-monospace, monospace;
		letter-spacing: 0.1em;
	}

	.typography-vortex-component__hint {
		right: 18px;
		bottom: 16px;
	}
</style>
