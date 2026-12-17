<script lang="ts">
	import type { DarkGlassButtonProps } from './types.js';

	// SectionElements.tsx:38-44, with the SectionButton markup of :27-34 inline.
	let { class: className, mode = 'dark', ...rest }: DarkGlassButtonProps = $props();
</script>

<div {...rest} class={['section-element', 'section-element--glass-button', className]} data-mode={mode}>
	<button class="section-button" type="button">
		<span class="section-button__title">Sign up</span>
		<span class="section-button__circle" aria-hidden="true"></span>
	</button>
</div>

<style>
.section-element,
.section-element *,
.section-element *::before,
.section-element *::after {
  box-sizing: border-box;
}

.section-element {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.95);
  background: #0a0a0a;
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  container-type: size;
  isolation: isolate;
}

.section-element button {
  font: inherit;
}

.section-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0 32px;
  overflow: hidden;
  border: 0;
  border-radius: 32px;
  color: rgba(255, 255, 255, 0.7);
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}

.section-button::before,
.section-button::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}

.section-button::before {
  background: rgba(23, 23, 23, 0.7);
  box-shadow: inset 2px 4px 16px rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(50px);
  backdrop-filter: blur(50px);
}

.section-button::after {
  z-index: 2;
  border: 1px solid rgba(255, 255, 255, 0.25);
  opacity: 0.25;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.section-button__title {
  position: relative;
  z-index: 4;
}

.section-button__circle {
  position: absolute;
  z-index: 3;
  top: calc(50% - 100px);
  left: calc(50% - 100px);
  width: 200px;
  height: 200px;
}

.section-button__circle::before,
.section-button__circle::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  content: "";
}

.section-button__circle::before {
  background: conic-gradient(from 180deg, rgba(255, 255, 255, 0.012) 180deg, rgba(255, 255, 255, 0.05) 360deg);
  filter: blur(15px);
  animation: section-button-circle 3.6s linear infinite;
  transition: opacity 0.5s;
}

.section-button__circle::after {
  inset: 30px;
  background: rgba(255, 255, 255, 0.12);
  opacity: 0;
  filter: blur(5px);
  transform: scale(0.5);
  transition: opacity 0.5s, transform 0.7s;
  -webkit-mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
  mask-image: radial-gradient(50% 50%, #000, rgba(23, 23, 23, 0));
}

.section-button:hover .section-button__circle::before {
  opacity: 0;
}

.section-button:hover .section-button__circle::after {
  opacity: 1;
  transform: scale(1);
}

.section-button:active {
  transform: scale(0.98);
}

@keyframes section-button-circle {
  0% { transform: translate(0) rotate(0); }
  25% { transform: translateX(-30px) rotate(90deg); }
  50% { transform: translate(0) rotate(180deg); }
  75% { transform: translateX(30px) rotate(270deg); }
  100% { transform: translate(0) rotate(360deg); }
}

.section-element--glass-button {
  display: grid;
  place-items: center;
}

.section-element--glass-button::before {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(62cqw, 440px);
  height: min(50cqh, 240px);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.02);
  filter: blur(54px);
  transform: translate(-50%, -50%);
  content: "";
}

.section-element--glass-button .section-button {
  width: clamp(144px, 23cqw, 288px);
  height: clamp(52px, 8.3cqw, 104px);
  border-radius: 999px;
  font-size: clamp(14px, 2.25cqw, 28px);
}

/* ---------------------------------------------------------------- *
   Dark Glass on paper

   The same material read on the other ground, and scoped to this one
   composition so every other section keeps the dark stage it was drawn
   on. Each authored layer keeps its geometry, mask, and timing; only its
   direction flips — the body goes from smoked to frosted, and the two
   white highlights (the revolving conic and the hover pool) become the
   shade that white cast on charcoal, since white on paper is nothing.
 * ---------------------------------------------------------------- */
.section-element--glass-button[data-mode="light"] {
  background: #eeedeb;
  color: rgba(17, 17, 17, 0.95);
}

.section-element--glass-button[data-mode="light"]::before {
  background: rgba(17, 17, 17, 0.06);
}

.section-element--glass-button[data-mode="light"] .section-button {
  color: rgba(17, 17, 17, 0.72);
}

.section-element--glass-button[data-mode="light"] .section-button::before {
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 2px 4px 16px rgba(17, 17, 17, 0.05), 0 10px 26px -12px rgba(17, 17, 17, 0.4);
}

/* the hairline is masked to a quarter of its own opacity, which reads on
   charcoal but not on paper, so the ink is both darker and less faded */
.section-element--glass-button[data-mode="light"] .section-button::after {
  border-color: rgba(17, 17, 17, 0.34);
  opacity: 0.45;
}

.section-element--glass-button[data-mode="light"] .section-button__circle::before {
  background: conic-gradient(from 180deg, rgba(17, 17, 17, 0.012) 180deg, rgba(17, 17, 17, 0.07) 360deg);
}

.section-element--glass-button[data-mode="light"] .section-button__circle::after {
  background: rgba(17, 17, 17, 0.12);
}

@media (prefers-reduced-motion: reduce) {
  .section-element *,
  .section-element *::before,
  .section-element *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
