<script lang="ts">
	import { untrack } from 'svelte';
	import { NOOP_RENDERER, renderLoop } from '../../attachments/renderLoop.js';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		SHADER_TOGGLE_DEFAULTS,
		type ShaderToggleOptions,
		type ShaderToggleProps
	} from './shaderToggle.js';
	import {
		createShaderToggleRenderer,
		type ShaderToggleSceneOptions,
		type SwitchFootprint
	} from './shaderToggleScene.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// ShaderToggle.tsx:38-51. The React default parameters become SHADER_TOGGLE_DEFAULTS and splitProps.
	let { onChange, class: className, style, ...rest }: ShaderToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ShaderToggleOptions = SHADER_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// ShaderToggle.tsx:52. useToggleMode becomes createToggleMode.
	const resolvedMode = createToggleMode(() => options.mode);
	// ShaderToggle.tsx:57-58. defaultOn sets the first value only, as in React.
	let on = $state(untrack(() => options.defaultOn));
	let supported = $state(true);
	// The last pointer position that the host reported, in the range -1 to 1.
	let pointer = $state({ x: 0, y: 0 });
	// ShaderToggle.tsx:68-74. The footprint that the scene reports. It sizes the DOM switch.
	let footprint = $state<SwitchFootprint | undefined>();

	// ShaderToggle.tsx:94-108. The scene reads these on each frame. They replace the effects
	// that called setMode, setSpeed, setSize and setOn, and the setPointer calls of the handlers.
	// The clamps are the ones that React applied at those calls.
	const sceneOptions: ShaderToggleSceneOptions = $derived({
		mode: resolvedMode.current,
		speed: clamp(options.speed, 0, 3),
		size: clamp(options.size, 0.35, 2.5),
		on,
		pointerX: pointer.x,
		pointerY: pointer.y
	});

	// ShaderToggle.tsx:76-92. React built the scene in an effect and called setSupported(false)
	// when that threw. The loop then draws nothing.
	function createRenderer(canvas: HTMLCanvasElement, getOptions: () => ShaderToggleSceneOptions) {
		try {
			return createShaderToggleRenderer(canvas, getOptions, (next) => (footprint = next));
		} catch {
			supported = false;
			return NOOP_RENDERER;
		}
	}

	// ShaderToggle.tsx:60-66. React called onChange inside the state updater. The port calls it once.
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// ShaderToggle.tsx:110-116
	function handlePointerMove(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		const rect = event.currentTarget.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
		pointer = { x: clamp(x, -1, 1), y: clamp(-y, -1, 1) };
	}

	// ShaderToggle.tsx:118-123. The user style comes after the custom properties and the
	// opacity, so it wins, as in React.
	const stageStyle = $derived(
		`--shader-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--shader-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--shader-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}` +
			(style ? `; ${style}` : '')
	);
</script>

<!-- ShaderToggle.tsx:125-178. The stage is clickable as a whole, so the button inside it is the
     keyboard and screen reader path. -->
<div
	{...split.attrs}
	class={['shader-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
	onpointermove={handlePointerMove}
	onpointerleave={() => (pointer = { x: 0, y: 0 })}
	onclick={flip}
	{@attach renderLoop(createRenderer, () => sceneOptions, { renderOnResize: false })}
>
	<canvas class="shader-toggle__canvas"></canvas>
	<button
		type="button"
		class="shader-toggle__switch"
		role="switch"
		aria-checked={on}
		aria-label={options.label}
		style:width={footprint ? `${Math.round(footprint.width)}px` : undefined}
		style:height={footprint ? `${Math.round(footprint.height)}px` : undefined}
		onclick={(event) => {
			/* The whole stage is clickable, so keep the button from toggling twice. */
			event.stopPropagation();
			flip();
		}}
	></button>
	<p class="shader-toggle__caption">
		<span>{options.label}</span>
		<b>{on ? 'On' : 'Off'}</b>
	</p>
	{#if !supported}
		<p class="shader-toggle__fallback">
			This variant needs WebGL, which this browser did not provide.
		</p>
	{/if}
</div>

<style>
.shader-toggle,
.shader-toggle *,
.shader-toggle *::before,
.shader-toggle *::after {
  box-sizing: border-box;
}

.shader-toggle {
  --shader-toggle-hue: 0deg;
  --shader-toggle-saturation: 1;
  --shader-toggle-brightness: 1;
  --shader-toggle-stage: #f4f6fa;
  --shader-toggle-caption: rgba(17, 22, 34, 0.5);
  --shader-toggle-caption-on: rgba(17, 22, 34, 0.78);
  --shader-toggle-focus: rgba(58, 120, 255, 0.45);
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: var(--shader-toggle-stage);
  color-scheme: light;
  filter: hue-rotate(var(--shader-toggle-hue)) saturate(var(--shader-toggle-saturation)) brightness(var(--shader-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.shader-toggle[data-mode="dark"] {
  --shader-toggle-stage: #06070b;
  --shader-toggle-caption: rgba(233, 238, 250, 0.46);
  --shader-toggle-caption-on: rgba(233, 238, 250, 0.82);
  --shader-toggle-focus: rgba(122, 168, 255, 0.5);
  color-scheme: dark;
}

.shader-toggle__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* A real control sitting exactly over the drawn capsule, so the scene stays
   keyboard- and screen-reader-operable. */
.shader-toggle__switch {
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

.shader-toggle__switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--shader-toggle-focus);
}

.shader-toggle__caption {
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
  color: var(--shader-toggle-caption);
  transition: color 0.45s ease;
  pointer-events: none;
}

.shader-toggle[data-state="on"] .shader-toggle__caption {
  color: var(--shader-toggle-caption-on);
}

.shader-toggle__caption b {
  font-weight: 500;
}

.shader-toggle__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
  color: var(--shader-toggle-caption);
}
</style>
