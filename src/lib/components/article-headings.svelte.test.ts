import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as lib from '../index.js';
import * as craft from '../neuform/craft.js';
import * as isolated from '../neuform/isolated.js';
import ArticleHeadings from '../dom/article-headings/ArticleHeadings.svelte';
import { startArticleHeadingDecode } from '../dom/article-headings/articleHeadingDecode.js';
import { ARTICLE_HEADINGS_DEFAULTS } from '../dom/article-headings/articleHeadings.js';
import type { TextAnimationVariant } from '../dom/article-headings/collection.js';
import { installFakeAnimationFrames, installFakeObservers } from '../test-utils/observers.js';
import TextAnimationCollection from './TextAnimationCollection.svelte';

// The real decode runs. The spy records each start, so the tests can count restarts.
vi.mock('../dom/article-headings/articleHeadingDecode.js', async (importOriginal) => {
	const actual =
		await importOriginal<typeof import('../dom/article-headings/articleHeadingDecode.js')>();
	return { ...actual, startArticleHeadingDecode: vi.fn(actual.startArticleHeadingDecode) };
});

const FIRST = 'Context Is Infrastructure, Not a Prompt';

// ArticleHeadings.tsx:34-55, as React renders it with no props. Svelte adds a scoped class to
// each styled element and a space between elements, so `markup()` takes both out.
const REACT_MARKUP =
	'<div class="article-headings-component article-headings-component--dark" data-mode="dark">' +
	'<div class="article-headings-component__header"><span>FIELD NOTES</span><span>02 ENTRIES</span></div>' +
	'<article class="article-headings-component__entry">' +
	'<span class="article-headings-component__index">01</span>' +
	`<h2 data-article-heading="true">${FIRST}</h2>` +
	'<span class="article-headings-component__meta">SYSTEMS NOTE · 8 MIN</span></article>' +
	'<article class="article-headings-component__entry">' +
	'<span class="article-headings-component__index">02</span>' +
	'<h2 data-article-heading="true">The Last Mile Is Verification</h2>' +
	'<span class="article-headings-component__meta">FIELD GUIDE · 11 MIN</span></article></div>';

let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion: boolean;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function render(Effect: Component<any>, props: Record<string, unknown> = {}) {
	const component = mount(Effect, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	return { component, root: document.body.firstElementChild as HTMLElement };
}

function markup(root: Element) {
	return root.outerHTML
		.replace(/ class="svelte-[\w-]+"/g, '')
		.replace(/ svelte-[\w-]+/g, '')
		.replace(/>\s+</g, '><');
}

beforeEach(() => {
	vi.mocked(startArticleHeadingDecode).mockClear();
	installFakeObservers();
	frames = installFakeAnimationFrames();
	reducedMotion = false;
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: reducedMotion,
			media: query,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}))
	);
	vi.spyOn(performance, 'now').mockReturnValue(0);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('ArticleHeadings', () => {
	test('renders the React markup with no props', () => {
		const { component, root } = render(ArticleHeadings);

		expect(markup(root)).toBe(REACT_MARKUP);
		unmount(component);
	});

	test('mode light sets the light class and data-mode', () => {
		const { component, root } = render(ArticleHeadings, { mode: 'light' });

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['article-headings-component', 'article-headings-component--light'])
		);
		expect(root.dataset.mode).toBe('light');
		unmount(component);
	});

	test.each(['toString', 'blue'])('mode %s falls back to dark', (mode) => {
		const { component, root } = render(ArticleHeadings, { mode });

		expect(root.classList.contains('article-headings-component--dark')).toBe(true);
		expect(root.dataset.mode).toBe('dark');
		unmount(component);
	});

	test('puts class and HTML attributes on the root and keeps the options off it', () => {
		const { component, root } = render(ArticleHeadings, {
			class: 'probe',
			id: 'headings',
			'aria-label': 'Notes',
			duration: 300
		});

		expect(root.classList.contains('probe')).toBe(true);
		expect(root.id).toBe('headings');
		expect(root.getAttribute('aria-label')).toBe('Notes');
		expect(root.hasAttribute('duration')).toBe(false);
		unmount(component);
	});

	test('starts the decode on the root with the defaults merged with the props', () => {
		const { component, root } = render(ArticleHeadings, { duration: 300, tailChance: 0 });

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(1);
		expect(startArticleHeadingDecode).toHaveBeenCalledWith(root, {
			duration: 300,
			stagger: ARTICLE_HEADINGS_DEFAULTS.stagger,
			scrambleLength: ARTICLE_HEADINGS_DEFAULTS.scrambleLength,
			preserveChance: ARTICLE_HEADINGS_DEFAULTS.preserveChance,
			tailChance: 0
		});
		unmount(component);
	});

	test('an option set to undefined takes its default', () => {
		const { component } = render(ArticleHeadings, { duration: undefined });

		expect(vi.mocked(startArticleHeadingDecode).mock.calls[0][1].duration).toBe(560);
		unmount(component);
	});

	test('a change to a decode option restarts the decode from the original text', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);
		const props = $state<Record<string, unknown>>({ duration: 560 });
		const component = mount(ArticleHeadings, { target: document.body, props });
		flushSync();
		frames.step(0);
		const heading = document.body.querySelector('h2')!;
		expect(heading.textContent).not.toBe(FIRST);

		props.duration = 900;
		flushSync();

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(2);
		expect(vi.mocked(startArticleHeadingDecode).mock.calls[1][1].duration).toBe(900);
		// The old cleanup put the text back, and the new decode has not drawn a frame yet.
		expect(heading.textContent).toBe(FIRST);
		unmount(component);
	});

	test('a change to mode, class or an attribute does not restart the decode', () => {
		const props = $state<Record<string, unknown>>({ mode: 'dark', id: 'a' });
		const component = mount(ArticleHeadings, { target: document.body, props });
		flushSync();

		props.mode = 'light';
		props.id = 'b';
		props.class = 'probe';
		flushSync();

		expect(startArticleHeadingDecode).toHaveBeenCalledTimes(1);
		expect(document.body.firstElementChild!.classList.contains('article-headings-component--light')).toBe(true);
		unmount(component);
	});

	test('unmount cancels the frames and puts the text back', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);
		const { component } = render(ArticleHeadings);
		frames.step(0);
		const heading = document.body.querySelector('h2')!;
		expect(heading.textContent).not.toBe(FIRST);

		unmount(component);

		expect(frames.pending).toBe(0);
		expect(heading.textContent).toBe(FIRST);
	});

	test('under reduced motion, the text never changes', () => {
		reducedMotion = true;
		const { component } = render(ArticleHeadings);
		frames.step(0);

		expect(frames.pending).toBe(0);
		expect(document.body.querySelector('h2')!.textContent).toBe(FIRST);
		unmount(component);
	});
});

describe('TextAnimationCollection', () => {
	test('shows ArticleHeadings by default, with every prop except the variant', () => {
		const { component, root } = render(TextAnimationCollection, {
			mode: 'light',
			stagger: 0,
			class: 'probe'
		});

		expect([...root.classList]).toEqual(
			expect.arrayContaining(['article-headings-component', 'article-headings-component--light', 'probe'])
		);
		expect(vi.mocked(startArticleHeadingDecode).mock.calls[0][1].stagger).toBe(0);
		expect(document.body.querySelector('iframe')).toBeNull();
		unmount(component);
	});

	test('the variant article-headings shows ArticleHeadings with no variant attribute', () => {
		const { component, root } = render(TextAnimationCollection, { variant: 'article-headings' });

		expect(root.classList.contains('article-headings-component')).toBe(true);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});

	test.each([
		['neon-sign', craft.EFFECTS.neon.title],
		['threeui-intro', isolated.EFFECTS.threeUIIntro.title],
		['particle-wordmark', isolated.EFFECTS.particleWordmark.title],
		['audio-wordmark', isolated.EFFECTS.audioWordmark.title]
	])('the variant %s shows its Neuform effect with the other props', (variant, title) => {
		const { component, root } = render(TextAnimationCollection, {
			variant,
			hue: 20,
			class: 'probe'
		});
		const frame = root.querySelector('iframe')!;

		expect(frame.title).toBe(title);
		expect(frame.style.filter).toBe('hue-rotate(20deg) saturate(1) brightness(1)');
		expect([...root.classList]).toEqual(expect.arrayContaining(['neuform-frame', 'probe']));
		expect(root.hasAttribute('variant')).toBe(false);
		expect(document.body.querySelector('.article-headings-component')).toBeNull();
		expect(startArticleHeadingDecode).not.toHaveBeenCalled();
		unmount(component);
	});

	// React sent every name that it did not test to ArticleHeadings. Object.hasOwn keeps that
	// true for a name that Object.prototype has.
	test.each(['ice', 'toString', 'constructor', '__proto__'])(
		'shows ArticleHeadings for the unknown name %s',
		(variant) => {
			const { component, root } = render(TextAnimationCollection, { variant });

			expect(root.classList.contains('article-headings-component')).toBe(true);
			expect(document.body.querySelector('iframe')).toBeNull();
			unmount(component);
		}
	);

	test('swaps ArticleHeadings for a Neuform variant and stops the decode', () => {
		const props = $state<{ variant: TextAnimationVariant }>({ variant: 'article-headings' });
		const component = mount(TextAnimationCollection, { target: document.body, props });
		flushSync();
		expect(frames.pending).toBeGreaterThan(0);

		props.variant = 'threeui-intro';
		flushSync();

		expect(document.body.querySelector('.article-headings-component')).toBeNull();
		expect(document.body.querySelector('iframe')!.title).toBe(isolated.EFFECTS.threeUIIntro.title);
		expect(frames.pending).toBe(0);
		unmount(component);
	});
});

describe('package root', () => {
	test('exports TextAnimationCollection and not the internal ArticleHeadings', () => {
		expect('TextAnimationCollection' in lib).toBe(true);
		expect('ArticleHeadings' in lib).toBe(false);
	});
});
