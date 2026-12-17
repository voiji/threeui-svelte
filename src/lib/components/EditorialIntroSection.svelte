<script lang="ts">
	import dotsUrl from '../dom/section-elements/assets/testimonials-dots.svg?url';
	import illustrationUrl from '../dom/section-elements/assets/testimonials-illustration.svg?url';
	import keyboardUrl from '../dom/section-elements/assets/testimonials-keyboard.svg?url';
	import type { EditorialIntroSectionProps } from '../dom/section-elements/types.js';

	// SectionElements.tsx:46-63, with the GlassPill markup of :18-25 inline. React loaded the
	// three layers with new URL(..., import.meta.url) at :5-7. The port imports them with ?url,
	// so that server rendering and prerender give the same URL as the browser build.
	let { class: className, ...rest }: EditorialIntroSectionProps = $props();
</script>

<section
	{...rest}
	class={['section-element', 'section-element--testimonial-intro', className]}
	aria-labelledby="section-testimonial-title"
>
	<div class="editorial-intro__graphic" aria-hidden="true">
		<img class="editorial-intro__dots" src={dotsUrl} alt="" width="368" height="368" />
		<div class="editorial-intro__device">
			<img src={illustrationUrl} alt="" width="368" height="368" />
			<img class="editorial-intro__keyboard" src={keyboardUrl} alt="" width="148" height="17" />
		</div>
	</div>
	<div class="editorial-intro__copy">
		<span class="section-label">
			<span class="section-label__title">Made for momentum</span>
			<span class="section-label__circle" aria-hidden="true"></span>
		</span>
		<h2 id="section-testimonial-title">Ideas, in motion.</h2>
		<p>A focused interface keeps every action clear and every handoff moving.</p>
	</div>
</section>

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

@keyframes section-button-circle {
  0% { transform: translate(0) rotate(0); }
  25% { transform: translateX(-30px) rotate(90deg); }
  50% { transform: translate(0) rotate(180deg); }
  75% { transform: translateX(30px) rotate(270deg); }
  100% { transform: translate(0) rotate(360deg); }
}

.section-label {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 2px 16px 0;
  overflow: hidden;
  border-radius: 16px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.65;
  text-transform: uppercase;
}

.section-label::before,
.section-label::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: "";
}

.section-label::before {
  z-index: 3;
  inset: 1.5px;
  background: #0a0a0a;
}

.section-label::after {
  z-index: 2;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  opacity: 0.25;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(170deg, #000, transparent 50%);
  mask-image: linear-gradient(170deg, #000, transparent 50%);
}

.section-label__title {
  position: relative;
  z-index: 4;
  opacity: 0.8;
}

.section-label__circle {
  position: absolute;
  z-index: 1;
  top: calc(50% - 100px);
  left: calc(50% - 100px);
  width: 200px;
  height: 200px;
}

.section-label__circle::before {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(from 180deg at 50% 51%, rgba(255, 255, 255, 0.012) 330deg, #fff 360deg);
  filter: blur(15px);
  animation: section-button-circle 3.6s linear infinite;
  content: "";
}

.section-element--testimonial-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: clamp(20px, 6cqh, 56px) 24px clamp(26px, 7cqh, 64px);
  text-align: center;
}

.editorial-intro__graphic {
  position: relative;
  width: min(58cqh, 38cqw, 420px);
  aspect-ratio: 1;
  flex: 0 0 auto;
}

.editorial-intro__graphic::before,
.editorial-intro__graphic::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 20%;
  background: rgba(255, 255, 255, 0.13);
  content: "";
  transform: translate(-50%, -50%);
}

.editorial-intro__graphic::before { top: -3%; }
.editorial-intro__graphic::after { top: 103%; }

.editorial-intro__dots,
.editorial-intro__device,
.editorial-intro__device > img:first-child {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.editorial-intro__dots {
  animation: section-dots-drift 8s ease-in-out infinite alternate;
}

.editorial-intro__device {
  animation: section-device-float 6s ease-in-out infinite;
}

.editorial-intro__keyboard {
  position: absolute;
  top: 59.6%;
  left: 50%;
  width: 40.2%;
  transform: translateX(-50%);
}

.editorial-intro__copy {
  position: relative;
  z-index: 2;
}

.editorial-intro__copy .section-label {
  margin-bottom: clamp(8px, 2cqh, 16px);
}

.editorial-intro__copy h2 {
  font-size: clamp(23px, 6.6cqw, 84px);
  line-height: 1;
}

.editorial-intro__copy p {
  margin: clamp(8px, 3.6cqh, 32px) 0 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: clamp(10px, 2.5cqw, 32px);
  font-weight: 300;
  line-height: 1.4;
}

@keyframes section-device-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

@keyframes section-dots-drift {
  from { transform: rotate(-0.4deg) scale(0.995); }
  to { transform: rotate(0.5deg) scale(1.008); }
}

@container (max-height: 360px) {
  .section-element--testimonial-intro {
    padding-block: 14px 18px;
  }

  .editorial-intro__copy p {
    margin-top: 8px;
  }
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
