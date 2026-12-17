import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import dotsUrl from '../dom/section-elements/assets/testimonials-dots.svg?url';
import illustrationUrl from '../dom/section-elements/assets/testimonials-illustration.svg?url';
import keyboardUrl from '../dom/section-elements/assets/testimonials-keyboard.svg?url';
import DarkGlassButton from '../dom/section-elements/DarkGlassButton.svelte';
import EditorialIntroSection from './EditorialIntroSection.svelte';
import NewsletterFooterSection from './NewsletterFooterSection.svelte';

/** The classes of an element, without the class that scoped styles add. */
function ownClasses(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-'));
}

/** The text of an element, with the whitespace between Svelte nodes made single spaces. */
function text(element: Element | null) {
	return element?.textContent?.replace(/\s+/g, ' ').trim();
}

afterEach(() => {
	document.body.innerHTML = '';
});

describe('DarkGlassButton', () => {
	test('renders the React markup in dark mode with no props', () => {
		const component = mount(DarkGlassButton, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--glass-button']);
		expect(root.getAttribute('data-mode')).toBe('dark');
		expect(root.hasAttribute('style')).toBe(false);

		const button = root.querySelector(':scope > button')!;
		expect(ownClasses(button)).toEqual(['section-button']);
		expect(button.getAttribute('type')).toBe('button');
		const parts = [...button.children];
		expect(parts.map((part) => [part.tagName, ownClasses(part)[0], part.getAttribute('aria-hidden')])).toEqual([
			['SPAN', 'section-button__title', null],
			['SPAN', 'section-button__circle', 'true']
		]);
		expect(parts[0].textContent).toBe('Sign up');
		expect(parts[1].childNodes).toHaveLength(0);

		unmount(component);
	});

	test('writes the mode to data-mode, the light ground and any other value', () => {
		const light = mount(DarkGlassButton, { target: document.body, props: { mode: 'light' } });
		flushSync();
		expect(document.body.querySelector('.section-element')!.getAttribute('data-mode')).toBe('light');
		unmount(light);

		const other = mount(DarkGlassButton, { target: document.body, props: { mode: 'sepia' as never } });
		flushSync();
		expect(document.body.querySelector('.section-element')!.getAttribute('data-mode')).toBe('sepia');
		unmount(other);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const component = mount(DarkGlassButton, {
			target: document.body,
			props: { class: 'extra', style: 'width: 200px;', id: 'cta', 'aria-label': 'Call to action' }
		});
		flushSync();

		const root = document.body.querySelector(':scope > div')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--glass-button', 'extra']);
		expect(root.getAttribute('style')).toBe('width: 200px;');
		expect(root.id).toBe('cta');
		expect(root.getAttribute('aria-label')).toBe('Call to action');
		expect(root.querySelector('button')!.hasAttribute('id')).toBe(false);

		unmount(component);
	});
});

describe('EditorialIntroSection', () => {
	test('renders the React markup with no props', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const root = document.body.querySelector(':scope > section')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--testimonial-intro']);
		expect(root.getAttribute('aria-labelledby')).toBe('section-testimonial-title');
		expect([...root.children].map((child) => ownClasses(child)[0])).toEqual([
			'editorial-intro__graphic',
			'editorial-intro__copy'
		]);

		const graphic = root.querySelector('.editorial-intro__graphic')!;
		expect(graphic.getAttribute('aria-hidden')).toBe('true');
		const heading = root.querySelector('h2')!;
		expect(heading.id).toBe('section-testimonial-title');
		expect(heading.textContent).toBe('Ideas, in motion.');
		expect(root.querySelector('.editorial-intro__copy > p')!.textContent).toBe(
			'A focused interface keeps every action clear and every handoff moving.'
		);

		unmount(component);
	});

	test('loads the three SVG layers from the package assets, with the React sizes', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const graphic = document.body.querySelector('.editorial-intro__graphic')!;
		const images = [...graphic.querySelectorAll('img')].map((image) => ({
			class: ownClasses(image)[0] ?? null,
			parent: ownClasses(image.parentElement!)[0],
			src: image.getAttribute('src'),
			alt: image.getAttribute('alt'),
			width: image.getAttribute('width'),
			height: image.getAttribute('height')
		}));
		expect(images).toEqual([
			{ class: 'editorial-intro__dots', parent: 'editorial-intro__graphic', src: dotsUrl, alt: '', width: '368', height: '368' },
			{ class: null, parent: 'editorial-intro__device', src: illustrationUrl, alt: '', width: '368', height: '368' },
			{ class: 'editorial-intro__keyboard', parent: 'editorial-intro__device', src: keyboardUrl, alt: '', width: '148', height: '17' }
		]);
		// Vite inlines a file under 4 KB as a data URL, so only the two larger files keep a name.
		expect(dotsUrl).toMatch(/testimonials-dots/);
		expect(illustrationUrl).toMatch(/testimonials-illustration/);

		unmount(component);
	});

	test('renders the glass pill label before the heading', () => {
		const component = mount(EditorialIntroSection, { target: document.body, props: {} });
		flushSync();

		const copy = document.body.querySelector('.editorial-intro__copy')!;
		expect([...copy.children].map((child) => child.tagName)).toEqual(['SPAN', 'H2', 'P']);
		const label = copy.children[0];
		expect(ownClasses(label)).toEqual(['section-label']);
		expect([...label.children].map((part) => [ownClasses(part)[0], part.getAttribute('aria-hidden')])).toEqual([
			['section-label__title', null],
			['section-label__circle', 'true']
		]);
		expect(label.children[0].textContent).toBe('Made for momentum');

		unmount(component);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const component = mount(EditorialIntroSection, {
			target: document.body,
			props: { class: 'extra', style: 'height: 400px;', id: 'intro' }
		});
		flushSync();

		const root = document.body.querySelector(':scope > section')!;
		expect(ownClasses(root)).toEqual(['section-element', 'section-element--testimonial-intro', 'extra']);
		expect(root.getAttribute('style')).toBe('height: 400px;');
		expect(root.id).toBe('intro');

		unmount(component);
	});
});

describe('NewsletterFooterSection', () => {
	function mountFooter(props: Record<string, unknown> = {}) {
		const component = mount(NewsletterFooterSection, { target: document.body, props });
		flushSync();
		const root = document.body.querySelector(':scope > footer')!;
		return {
			component,
			root,
			form: root.querySelector('form')!,
			input: root.querySelector('input')!,
			button: root.querySelector('button')!
		};
	}

	test('renders the React markup with no props', () => {
		const { component, root, form, input, button } = mountFooter();

		expect(ownClasses(root)).toEqual(['section-element', 'section-element--newsletter-footer']);
		expect([...root.children].map((child) => ownClasses(child)[0])).toEqual([
			'newsletter-footer__row',
			'newsletter-footer__wordmark',
			'newsletter-footer__legal'
		]);

		const mark = root.querySelector('.newsletter-footer__mark')!;
		expect(mark.getAttribute('aria-label')).toBe('Section marker');
		expect([...mark.children].map((child) => [child.tagName, child.textContent])).toEqual([['SPAN', '01']]);
		const intro = root.querySelector('.newsletter-footer__brand > p')!;
		expect(intro.querySelectorAll('br')).toHaveLength(1);
		expect(text(intro)).toBe('A monthly edit of thoughtful interfaces,practical patterns, and new experiments.');

		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);
		expect(form.getAttribute('aria-label')).toBe('Join the monthly design notes');
		expect([...form.children].map((child) => child.tagName.toLowerCase())).toEqual(['svg', 'input', 'button', 'span']);
		const icon = form.querySelector('svg')!;
		expect([icon.getAttribute('viewBox'), icon.getAttribute('aria-hidden')]).toEqual(['0 0 24 24', 'true']);
		expect([...icon.querySelectorAll('path')].map((path) => path.getAttribute('fill'))).toEqual([null, 'none']);

		expect(input.getAttribute('aria-label')).toBe('Email address');
		expect(input.type).toBe('email');
		expect(input.placeholder).toBe('Email for monthly notes');
		expect(input.required).toBe(true);

		expect(ownClasses(button)).toEqual(['section-button', 'newsletter-footer__button']);
		expect(button.getAttribute('type')).toBe('submit');
		expect(button.querySelector('.section-button__title')!.textContent).toBe('Join the list');
		expect(button.querySelector('.section-button__circle')!.getAttribute('aria-hidden')).toBe('true');
		expect(form.querySelector('.newsletter-footer__ring')!.getAttribute('aria-hidden')).toBe('true');

		const wordmark = root.querySelector('.newsletter-footer__wordmark')!;
		expect(wordmark.getAttribute('aria-label')).toBe('Stay curious');
		expect(wordmark.textContent).toBe('STAY CURIOUS');

		const legal = root.querySelector('.newsletter-footer__legal')!;
		expect(legal.querySelector('span')!.textContent).toBe('© 2026. Built for thoughtful work.');
		expect([...legal.querySelectorAll('a')].map((link) => [link.getAttribute('href'), link.textContent])).toEqual([
			['#privacy', 'Privacy'],
			['#terms', 'Terms'],
			['#contact', 'Contact']
		]);

		unmount(component);
	});

	test('a submit event is cancelled and shows the success state', () => {
		const { component, form, button } = mountFooter();

		const event = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: button });
		form.dispatchEvent(event);
		flushSync();

		expect(event.defaultPrevented).toBe(true);
		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('the browser checks the email first: an empty or bad address does not submit', () => {
		const { component, form, input, button } = mountFooter();

		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);

		input.value = 'not an email';
		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe('Join the list');

		input.value = 'reader@example.com';
		form.requestSubmit(button);
		flushSync();
		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('the success state stays after a second submit, as in React', () => {
		const { component, form, input, button } = mountFooter();

		input.value = 'reader@example.com';
		form.requestSubmit(button);
		form.requestSubmit(button);
		flushSync();

		expect(ownClasses(form)).toEqual(['newsletter-footer__form', 'is-success']);
		expect(button.querySelector('.section-button__title')!.textContent).toBe("You're subscribed");

		unmount(component);
	});

	test('each footer keeps its own state', () => {
		const first = mountFooter();
		const second = mount(NewsletterFooterSection, { target: document.body, props: {} });
		flushSync();
		const forms = document.body.querySelectorAll('form');

		first.input.value = 'reader@example.com';
		first.form.requestSubmit(first.button);
		flushSync();

		expect(forms[0].classList.contains('is-success')).toBe(true);
		expect(forms[1].classList.contains('is-success')).toBe(false);

		unmount(first.component);
		unmount(second);
	});

	test('adds class after its own classes, and puts style and other attributes on the root', () => {
		const { component, root, form } = mountFooter({ class: 'extra', style: 'height: 300px;', id: 'footer' });

		expect(ownClasses(root)).toEqual(['section-element', 'section-element--newsletter-footer', 'extra']);
		expect(root.getAttribute('style')).toBe('height: 300px;');
		expect(root.id).toBe('footer');
		expect(form.hasAttribute('id')).toBe(false);

		unmount(component);
	});
});
