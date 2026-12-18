<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { splitProps } from '../../attachments/splitProps.js';
	import {
		MODERN_TOGGLE_DEFAULTS,
		type ModernToggleOptions,
		type ModernToggleProps
	} from './modernToggle.js';
	import { clamp, createToggleMode } from './toggleMode.svelte.js';

	// ModernToggle.tsx:35-48. The React default parameters become MODERN_TOGGLE_DEFAULTS and splitProps.
	let { onChange, class: className, style, ...rest }: ModernToggleProps = $props();

	// React typed the defaults `as const`. This widens each literal to its option type.
	const DEFAULTS: ModernToggleOptions = MODERN_TOGGLE_DEFAULTS;

	const split = $derived(splitProps(rest, DEFAULTS));
	const options = $derived({ ...DEFAULTS, ...split.options });

	// ModernToggle.tsx:49. useToggleMode becomes createToggleMode.
	const resolvedMode = createToggleMode(() => options.mode);
	// ModernToggle.tsx:50. defaultOn sets the first value only, as in React.
	let on = $state(untrack(() => options.defaultOn));

	/* A light spring rather than an eased transition: the knob leans into the
	   travel, trails a little squash behind it, and settles with one small
	   overshoot. Damping ratio ~0.67 — enough to read as a spring, well short
	   of bouncy. */
	// ModernToggle.tsx:56-117. The effect that depends on [on] becomes an attachment factory.
	// The markup calls `spring(on)`, so Svelte builds a new attachment each time `on` changes. It runs
	// the cleanup of the old one first. The body reads only its argument, never reactive state.
	const spring = (on: boolean): Attachment<HTMLSpanElement> => (thumb) => {
		const control = thumb.parentElement as HTMLButtonElement;

		const reduceMotion = typeof window !== 'undefined'
			&& window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const target = on ? 1 : 0;
		let value = Number(thumb.dataset.progress ?? (on ? 1 : 0));
		let velocity = Number(thumb.dataset.velocity ?? 0);
		let handle = 0;
		let last = performance.now();

		const apply = (progress: number, speed: number) => {
			const travel = Math.max(0, control.clientWidth - thumb.offsetLeft * 2 - thumb.offsetWidth);
			/* Squash scales with how fast it is actually moving, and trails the
			   direction of travel. */
			const lean = Math.min(1, Math.abs(speed) / 6);
			const scaleX = 1 + lean * 0.16;
			const scaleY = 1 - lean * 0.1;
			thumb.style.transformOrigin = speed >= 0 ? 'right center' : 'left center';
			thumb.style.transform =
				`translate3d(${(progress * travel).toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
		};

		if (reduceMotion) {
			thumb.dataset.progress = String(target);
			thumb.dataset.velocity = '0';
			apply(target, 0);
			return;
		}

		const step = (now: number) => {
			const delta = Math.min(0.032, (now - last) / 1000);
			last = now;
			const stiffness = 210;
			const damping = 19.5;
			velocity += ((target - value) * stiffness - velocity * damping) * delta;
			value += velocity * delta;
			thumb.dataset.progress = String(value);
			thumb.dataset.velocity = String(velocity);
			apply(value, velocity);
			if (Math.abs(target - value) < 0.0006 && Math.abs(velocity) < 0.006) {
				value = target;
				velocity = 0;
				thumb.dataset.progress = String(target);
				thumb.dataset.velocity = '0';
				apply(target, 0);
				return;
			}
			handle = window.requestAnimationFrame(step);
		};

		handle = window.requestAnimationFrame(step);
		return () => window.cancelAnimationFrame(handle);
	};

	// ModernToggle.tsx:119-125. React called onChange inside the state updater. The port calls it once.
	function flip() {
		on = !on;
		onChange?.(on);
	}

	// ModernToggle.tsx:127-134. The user style comes after the custom properties and the opacity,
	// so it wins, as in React.
	const stageStyle = $derived(
		`--modern-toggle-scale: ${clamp(options.size, 0.35, 2.5)}; ` +
			`--modern-toggle-hue: ${clamp(options.hue, -180, 180)}deg; ` +
			`--modern-toggle-saturation: ${clamp(options.saturation, 0, 2)}; ` +
			`--modern-toggle-brightness: ${clamp(options.brightness, 0.35, 1.65)}; ` +
			`opacity: ${clamp(options.opacity, 0.05, 1)}` +
			(style ? `; ${style}` : '')
	);
</script>

<!-- ModernToggle.tsx:136-164 -->
<div
	{...split.attrs}
	class={['modern-toggle', className]}
	data-mode={resolvedMode.current}
	data-state={on ? 'on' : 'off'}
	style={stageStyle}
>
	<div class="modern-toggle__halo" aria-hidden="true"></div>
	<div class="modern-toggle__stack">
		<button
			type="button"
			class="modern-toggle__switch"
			role="switch"
			aria-checked={on}
			aria-label={options.label}
			onclick={flip}
		>
			<span class="modern-toggle__track" aria-hidden="true"></span>
			<span class="modern-toggle__thumb" aria-hidden="true" {@attach spring(on)}>
				<span class="modern-toggle__mark">
					<svg viewBox="0 0 24 24" data-mark="check" aria-hidden="true">
						<path d="M5 12.8 9.6 17.4 19 8" />
					</svg>
					<svg viewBox="0 0 24 24" data-mark="dash" aria-hidden="true">
						<path d="M6.5 12h11" />
					</svg>
				</span>
			</span>
		</button>
		<p class="modern-toggle__caption">
			<span>{options.label}</span>
			<b>{on ? 'On' : 'Off'}</b>
		</p>
	</div>
</div>

<style>
.modern-toggle,
.modern-toggle *,
.modern-toggle *::before,
.modern-toggle *::after {
  box-sizing: border-box;
}

.modern-toggle {
  --modern-toggle-scale: 1;
  --modern-toggle-hue: 0deg;
  --modern-toggle-saturation: 1;
  --modern-toggle-brightness: 1;
  --modern-toggle-track: #e6e8ec;
  --modern-toggle-track-on: #2f6bff;
  --modern-toggle-edge: rgba(9, 12, 20, 0.09);
  --modern-toggle-edge-on: rgba(9, 12, 20, 0.06);
  --modern-toggle-thumb: #ffffff;
  --modern-toggle-thumb-shadow: 0 1px 1px rgba(9, 12, 20, 0.1), 0 6px 14px -4px rgba(9, 12, 20, 0.28);
  --modern-toggle-mark: #2f6bff;
  --modern-toggle-caption: rgba(15, 20, 32, 0.42);
  --modern-toggle-caption-on: rgba(15, 20, 32, 0.7);
  --modern-toggle-focus: rgba(47, 107, 255, 0.32);
  --modern-toggle-stage: #f7f8fa;
  --modern-toggle-stage-top: #ffffff;
  --modern-toggle-stage-bottom: #eceff4;
  --modern-toggle-halo: rgba(47, 107, 255, 0.1);
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  container-type: size;
  background: linear-gradient(180deg, var(--modern-toggle-stage-top) 0%, var(--modern-toggle-stage) 62%, var(--modern-toggle-stage-bottom) 100%);
  color-scheme: light;
  filter: hue-rotate(var(--modern-toggle-hue)) saturate(var(--modern-toggle-saturation)) brightness(var(--modern-toggle-brightness));
  font-family: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.modern-toggle[data-mode="dark"] {
  --modern-toggle-track: #22262f;
  --modern-toggle-track-on: #3b7bff;
  --modern-toggle-edge: rgba(255, 255, 255, 0.1);
  --modern-toggle-edge-on: rgba(255, 255, 255, 0.16);
  --modern-toggle-thumb: #f2f4f8;
  --modern-toggle-thumb-shadow: 0 1px 1px rgba(0, 0, 0, 0.5), 0 8px 18px -6px rgba(0, 0, 0, 0.7);
  --modern-toggle-mark: #1f5cf0;
  --modern-toggle-caption: rgba(232, 237, 247, 0.4);
  --modern-toggle-caption-on: rgba(232, 237, 247, 0.74);
  --modern-toggle-focus: rgba(94, 145, 255, 0.4);
  --modern-toggle-stage: #0c0e13;
  --modern-toggle-stage-top: #14171f;
  --modern-toggle-stage-bottom: #06070a;
  --modern-toggle-halo: rgba(59, 123, 255, 0.16);
  color-scheme: dark;
}

/* One soft pool of accent light, so the switch is not floating on a flat fill. */
.modern-toggle__halo {
  position: absolute;
  width: min(72cqw, 620px);
  height: min(72cqh, 380px);
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--modern-toggle-halo), transparent 72%);
  opacity: 0;
  transform: scale(0.86);
  transition: opacity 0.5s ease, transform 0.6s cubic-bezier(0.32, 0.72, 0, 1);
  pointer-events: none;
}

.modern-toggle[data-state="on"] .modern-toggle__halo {
  opacity: 1;
  transform: scale(1);
}

.modern-toggle__stack {
  position: relative;
  display: grid;
  gap: clamp(12px, 2.4cqh, 24px);
  justify-items: center;
  transform: scale(var(--modern-toggle-scale));
}

/* Every measurement below is a share of the switch's own width, so the control
   keeps its proportions at any stage size. */
.modern-toggle__switch {
  position: relative;
  display: block;
  width: clamp(104px, min(18cqw, 33cqh), 330px);
  aspect-ratio: 44 / 25;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  container-type: inline-size;
  -webkit-tap-highlight-color: transparent;
  appearance: none;
}

.modern-toggle__switch:focus-visible {
  outline: none;
}

.modern-toggle__track {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--modern-toggle-track);
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge);
  transition: background 0.46s cubic-bezier(0.32, 0.72, 0, 1), box-shadow 0.46s ease;
}

.modern-toggle[data-state="on"] .modern-toggle__track {
  background: var(--modern-toggle-track-on);
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge-on);
}

.modern-toggle__switch:focus-visible .modern-toggle__track {
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge), 0 0 0 4px var(--modern-toggle-focus);
}

.modern-toggle[data-state="on"] .modern-toggle__switch:focus-visible .modern-toggle__track {
  box-shadow: inset 0 0 0 1px var(--modern-toggle-edge-on), 0 0 0 4px var(--modern-toggle-focus);
}

/* The knob's transform is driven by a spring in JS, not by a transition —
   a CSS transition cannot squash on the way and settle on arrival, so the
   stretch had to be an :active snap that fought the travel. */
.modern-toggle__thumb {
  position: absolute;
  top: 4.6cqw;
  left: 4.6cqw;
  width: 47.6cqw;
  height: 47.6cqw;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: var(--modern-toggle-thumb);
  box-shadow: var(--modern-toggle-thumb-shadow);
  transform: translate3d(0, 0, 0);
  transform-origin: center;
  will-change: transform;
}

.modern-toggle__mark {
  position: relative;
  width: 36%;
  height: 36%;
  color: var(--modern-toggle-mark);
}

.modern-toggle__mark svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: opacity 0.28s ease, transform 0.34s cubic-bezier(0.32, 0.72, 0, 1);
}

.modern-toggle__mark svg[data-mark="check"] {
  opacity: 0;
  transform: scale(0.6) rotate(-18deg);
}

.modern-toggle__mark svg[data-mark="dash"] {
  opacity: 0.34;
  transform: scale(1);
}

.modern-toggle[data-state="on"] .modern-toggle__mark svg[data-mark="check"] {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

.modern-toggle[data-state="on"] .modern-toggle__mark svg[data-mark="dash"] {
  opacity: 0;
  transform: scale(0.6);
}

.modern-toggle__caption {
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  font-size: clamp(11px, 0.85cqw, 16px);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--modern-toggle-caption);
  transition: color 0.4s ease;
}

.modern-toggle[data-state="on"] .modern-toggle__caption {
  color: var(--modern-toggle-caption-on);
}

.modern-toggle__caption b {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .modern-toggle__halo,
  .modern-toggle__track,
  .modern-toggle__mark svg,
  .modern-toggle__caption {
    transition-duration: 0.01ms;
  }
}
</style>
