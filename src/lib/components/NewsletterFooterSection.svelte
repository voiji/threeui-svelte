<script lang="ts">
	import type { NewsletterFooterSectionProps } from '../dom/section-elements/types.js';

	// SectionElements.tsx:74-105, with the SectionButton markup of :27-34 and the EnvelopeIcon
	// markup of :65-72 inline.
	let { class: className, ...rest }: NewsletterFooterSectionProps = $props();

	let subscribed = $state(false);

	// SectionElements.tsx:77-80. The browser checks the required email field before it sends
	// the submit event, as in React.
	function submit(event: SubmitEvent) {
		event.preventDefault();
		subscribed = true;
	}
</script>

<footer {...rest} class={['section-element', 'section-element--newsletter-footer', className]}>
	<div class="newsletter-footer__row">
		<div class="newsletter-footer__brand">
			<span class="newsletter-footer__mark" aria-label="Section marker"><span>01</span></span>
			<p>A monthly edit of thoughtful interfaces,<br />practical patterns, and new experiments.</p>
		</div>
		<form
			class={['newsletter-footer__form', subscribed && 'is-success']}
			aria-label="Join the monthly design notes"
			onsubmit={submit}
		>
			<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M20.5 9.55v4.9c0 1.56 0 2.34-.3 2.94a2.75 2.75 0 0 1-1.21 1.21c-.6.3-1.38.3-2.94.3h-8.1c-1.56 0-2.34 0-2.94-.3a2.75 2.75 0 0 1-1.21-1.21c-.3-.6-.3-1.38-.3-2.94v-4.9c0-1.56 0-2.34.3-2.94A2.75 2.75 0 0 1 5.01 5.4c.6-.3 1.38-.3 2.94-.3h8.1c1.56 0 2.34 0 2.94.3a2.75 2.75 0 0 1 1.21 1.21c.3.6.3 1.38.3 2.94Z" />
				<path d="m3.55 6 6.61 5.14a3 3 0 0 0 3.68 0L20.45 6" fill="none" />
			</svg>
			<input aria-label="Email address" type="email" placeholder="Email for monthly notes" required />
			<button class={['section-button', 'newsletter-footer__button']} type="submit">
				<span class="section-button__title">{subscribed ? "You're subscribed" : 'Join the list'}</span>
				<span class="section-button__circle" aria-hidden="true"></span>
			</button>
			<span class="newsletter-footer__ring" aria-hidden="true"></span>
		</form>
	</div>
	<div class="newsletter-footer__wordmark" aria-label="Stay curious">STAY CURIOUS</div>
	<div class="newsletter-footer__legal">
		<span>© 2026. Built for thoughtful work.</span>
		<a href="#privacy">Privacy</a>
		<a href="#terms">Terms</a>
		<a href="#contact">Contact</a>
	</div>
</footer>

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

.section-element button,
.section-element input {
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

.section-element--newsletter-footer {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 0 clamp(24px, 4.5cqw, 90px) clamp(12px, 2cqh, 24px);
}

.newsletter-footer__row {
  display: flex;
  align-items: center;
  gap: 40px;
  margin-bottom: clamp(18px, 4.5cqh, 32px);
}

.newsletter-footer__brand {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-right: auto;
}

.newsletter-footer__mark {
  display: grid;
  flex: none;
  width: clamp(32px, 4.4cqw, 56px);
  height: clamp(32px, 4.4cqw, 56px);
  margin-right: clamp(16px, 2.5cqw, 32px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24%;
  place-items: center;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.13), rgba(255, 255, 255, 0.025));
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.08), 0 14px 28px rgba(0, 0, 0, 0.28);
}

.newsletter-footer__mark span {
  color: rgba(255, 255, 255, 0.82);
  font-size: clamp(9px, 1.1cqw, 14px);
  font-weight: 600;
  letter-spacing: -0.04em;
}

.newsletter-footer__brand p {
  margin: 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: clamp(10px, 1.55cqw, 20px);
  font-weight: 300;
  line-height: 1.6;
}

.newsletter-footer__form {
  position: relative;
  flex: 0 1 400px;
  height: 60px;
  overflow: hidden;
  border-radius: 30px;
  background: rgba(23, 23, 23, 0.3);
}

.newsletter-footer__form::before {
  position: absolute;
  inset: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.02);
  border-radius: inherit;
  content: "";
  pointer-events: none;
  -webkit-mask-image: linear-gradient(175deg, #000, transparent 50%);
  mask-image: linear-gradient(175deg, #000, transparent 50%);
}

.newsletter-footer__form > svg {
  position: absolute;
  z-index: 1;
  top: 18px;
  left: 22px;
  fill: rgba(255, 255, 255, 0.62);
  stroke: rgba(255, 255, 255, 0.62);
  stroke-width: 1.5;
  pointer-events: none;
  transition: opacity 0.25s;
}

.newsletter-footer__form input {
  width: 100%;
  height: 60px;
  padding: 0 164px 0 60px;
  border: 0;
  outline: 0;
  border-radius: 30px;
  color: rgba(255, 255, 255, 0.95);
  background: transparent;
  font-size: 14px;
  line-height: 1.4;
  transition: opacity 0.25s;
}

.newsletter-footer__form input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.newsletter-footer__button {
  position: absolute;
  z-index: 2;
  top: 4px;
  right: 4px;
  width: 148px;
  padding: 0 12px;
  transition: width 0.45s cubic-bezier(0.32, 0.72, 0, 1), padding 0.45s cubic-bezier(0.32, 0.72, 0, 1);
}

.newsletter-footer__ring {
  position: absolute;
  inset: -1px;
  border: 1px solid transparent;
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s 0.25s;
}

.newsletter-footer__form.is-success > svg,
.newsletter-footer__form.is-success input {
  opacity: 0;
}

.newsletter-footer__form.is-success .newsletter-footer__button {
  width: calc(100% - 8px);
  padding: 0 20px;
}

.newsletter-footer__form.is-success .newsletter-footer__ring {
  border-color: rgba(255, 194, 61, 0.5);
  opacity: 1;
}

.newsletter-footer__wordmark {
  width: 100%;
  color: rgba(248, 248, 248, 0.055);
  font-size: clamp(50px, 12.7cqw, 164px);
  font-weight: 700;
  letter-spacing: -0.075em;
  line-height: 0.9;
  text-align: center;
  white-space: nowrap;
}

.newsletter-footer__legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px clamp(12px, 1.8cqw, 24px);
  margin-top: clamp(14px, 3.9cqh, 28px);
  color: rgba(255, 255, 255, 0.5);
  font-size: clamp(8px, 1.1cqw, 14px);
  line-height: 1.4;
  text-align: center;
}

.newsletter-footer__legal a {
  color: rgba(255, 255, 255, 0.64);
  text-decoration: none;
  transition: color 0.2s;
}

.newsletter-footer__legal a:hover {
  color: #fff;
}

@container (max-width: 720px) {
  .section-element--newsletter-footer {
    padding-inline: 18px;
  }

  .newsletter-footer__row {
    gap: 18px;
  }

  .newsletter-footer__form {
    flex-basis: 42%;
    height: 44px;
  }

  .newsletter-footer__form > svg {
    top: 13px;
    left: 14px;
    width: 18px;
    height: 18px;
  }

  .newsletter-footer__form input {
    height: 44px;
    padding: 0 92px 0 42px;
    font-size: 10px;
  }

  .newsletter-footer__button {
    top: 3px;
    right: 3px;
    width: 84px;
    height: 38px;
    padding: 0 8px;
    font-size: 10px;
  }
}

@container (max-height: 360px) {
  .newsletter-footer__row {
    margin-bottom: 12px;
  }

  .newsletter-footer__legal {
    margin-top: 10px;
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
