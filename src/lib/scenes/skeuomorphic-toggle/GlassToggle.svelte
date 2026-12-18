<script lang="ts">
	import { untrack } from 'svelte';
	import { ACESFilmicToneMapping, SRGBColorSpace, WebGLRenderer } from 'three';
	import { splitProps } from '../../attachments/splitProps.js';
	import ThreeCanvas from '../ThreeCanvas.svelte';
	import GlassToggleScene from './GlassToggleScene.svelte';
	import { GLASS_TOGGLE_DEFAULTS, type GlassToggleOptions, type GlassToggleProps } from './glassToggle.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// GlassToggle.tsx:34-48
	let { onChange, class: className, style, ...rest }: GlassToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: GlassToggleOptions = GLASS_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// GlassToggle.tsx:49-55. React read defaultOn once, as the start value of its state.
	const resolvedMode = createToggleMode(() => options.mode);
	let on = $state(untrack(() => options.defaultOn));
	let supported = $state(true);
	// The pointer and the pill size go to the scene. React called setPointer and set the
	// button size from its scene handle.
	let pointer = $state({ x: 0, y: 0 });
	let footprint = $state<{ width: number; height: number } | null>(null);

	// GlassToggle.tsx:57-63
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// GlassToggle.tsx:122-129
	// React read the host from a ref. The handler sits on the host, so currentTarget is the host.
	function handlePointerMove(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		const rect = event.currentTarget.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
		pointer = { x: clamp(x, -1, 1), y: clamp(-y, -1, 1) };
	}

	// GlassToggle.tsx:131-137. The user style comes after the custom properties, so it wins,
	// as in React.
	const stageStyle = $derived.by(() => {
		const custom =
			`--glass-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--glass-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--glass-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}`;
		return style ? `${custom}; ${style}` : custom;
	});

	// GlassToggle.tsx:102-108. React clamped speed and size before it passed them to the scene.
	const sceneSpeed = $derived(clamp(options.speed, 0, 3));
	const sceneSize = $derived(clamp(options.size, 0.35, 2.5));

	// glassToggleScene.ts:352. React drew on an opaque canvas.
	const createRenderer = (canvas: HTMLCanvasElement) =>
		new WebGLRenderer({ canvas, antialias: true, alpha: false });
</script>

<!-- GlassToggle.tsx:139-176. React put the click handler on the stage <div> too, and the
     <button> inside it is the keyboard control. -->
<div
	{...split.attrs}
	class={['glass-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
	onpointermove={handlePointerMove}
	onpointerleave={() => (pointer = { x: 0, y: 0 })}
	onclick={flip}
>
	<!-- GlassToggle.tsx:66-73. React caught a failed scene and showed the fallback text. -->
	<svelte:boundary onerror={() => (supported = false)}>
		<ThreeCanvas
			class="glass-toggle__canvas"
			colorSpace={SRGBColorSpace}
			toneMapping={ACESFilmicToneMapping}
			{createRenderer}
		>
			{#snippet children({ paused })}
				<GlassToggleScene
					mode={resolvedMode.current}
					speed={sceneSpeed}
					size={sceneSize}
					{on}
					{pointer}
					{paused}
					onfootprint={(next) => (footprint = next)}
				/>
			{/snippet}
		</ThreeCanvas>
	</svelte:boundary>
	<button
		type="button"
		class="glass-toggle__switch"
		role="switch"
		aria-checked={on}
		aria-label={options.label}
		style:width={footprint ? `${Math.round(footprint.width)}px` : undefined}
		style:height={footprint ? `${Math.round(footprint.height)}px` : undefined}
		onclick={(event) => {
			// The whole stage is clickable, so keep the button from toggling twice.
			event.stopPropagation();
			flip();
		}}
	></button>
	<p class="glass-toggle__caption">
		<span>{options.label}</span>
		<b>{on ? 'On' : 'Off'}</b>
	</p>
	{#if !supported}
		<p class="glass-toggle__fallback">This variant needs WebGL, which this browser did not provide.</p>
	{/if}
</div>

<style>
.glass-toggle,
.glass-toggle *,
.glass-toggle *::before,
.glass-toggle *::after {
  box-sizing: border-box;
}

.glass-toggle {
  --glass-toggle-hue: 0deg;
  --glass-toggle-saturation: 1;
  --glass-toggle-brightness: 1;
  --glass-toggle-stage: #eef1f6;
  --glass-toggle-caption: rgba(17, 22, 34, 0.5);
  --glass-toggle-caption-on: rgba(17, 22, 34, 0.78);
  --glass-toggle-focus: rgba(58, 120, 255, 0.45);
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: var(--glass-toggle-stage);
  color-scheme: light;
  filter: hue-rotate(var(--glass-toggle-hue)) saturate(var(--glass-toggle-saturation)) brightness(var(--glass-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.glass-toggle[data-mode="dark"] {
  --glass-toggle-stage: #08090d;
  --glass-toggle-caption: rgba(233, 238, 250, 0.46);
  --glass-toggle-caption-on: rgba(233, 238, 250, 0.82);
  --glass-toggle-focus: rgba(122, 168, 255, 0.5);
  color-scheme: dark;
}

.glass-toggle :global(.glass-toggle__canvas) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* A real control sitting exactly over the rendered pill, so the scene stays
   keyboard- and screen-reader-operable. */
.glass-toggle__switch {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 200px;
  height: 112px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  transform: translate(-50%, -50%);
  cursor: pointer;
  appearance: none;
}

.glass-toggle__switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--glass-toggle-focus);
}

.glass-toggle__caption {
  position: absolute;
  left: 50%;
  /* The control keeps 13% of the stage height, so the caption tracks the centre
     rather than the floor — otherwise it drifts away in a tall frame. */
  top: calc(50% + max(52px, 11cqh));
  transform: translateX(-50%);
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  margin: 0;
  font-size: clamp(11px, 1.9cqw, 14px);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--glass-toggle-caption);
  transition: color 0.45s ease;
  pointer-events: none;
}

.glass-toggle[data-state="on"] .glass-toggle__caption {
  color: var(--glass-toggle-caption-on);
}

.glass-toggle__caption b {
  font-weight: 500;
}

.glass-toggle__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
  color: var(--glass-toggle-caption);
}
</style>
