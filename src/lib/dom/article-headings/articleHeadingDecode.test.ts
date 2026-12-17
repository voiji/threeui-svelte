import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installFakeAnimationFrames } from '../../test-utils/observers.js';
import {
	ARTICLE_HEADING_DECODE_POOL,
	startArticleHeadingDecode,
	type ArticleHeadingDecodeOptions
} from './articleHeadingDecode.js';

const OPTIONS: ArticleHeadingDecodeOptions = {
	duration: 560,
	stagger: 140,
	scrambleLength: 10,
	preserveChance: 0.3,
	tailChance: 0.18
};

const FIRST = 'Context Is Infrastructure, Not a Prompt';
const SECOND = 'The Last Mile Is Verification';

let frames: ReturnType<typeof installFakeAnimationFrames>;
let reducedMotion: boolean;
let root: HTMLDivElement;

function heading(index: number) {
	return root.querySelectorAll('h2')[index];
}

beforeEach(() => {
	frames = installFakeAnimationFrames();
	reducedMotion = false;
	// jsdom has no matchMedia. The decode reads prefers-reduced-motion once, at its start.
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reducedMotion, media: query }));
	// The decode adds the stagger to performance.now(). Frame times below count from 0.
	vi.spyOn(performance, 'now').mockReturnValue(0);
	root = document.createElement('div');
	root.innerHTML = `<span>FIELD NOTES</span><h2 data-article-heading="true">${FIRST}</h2><h2 data-article-heading="true">${SECOND}</h2>`;
	document.body.append(root);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

describe('startArticleHeadingDecode', () => {
	test('asks for no frame and keeps the text under reduced motion', () => {
		reducedMotion = true;
		const random = vi.spyOn(Math, 'random');

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(frames.pending).toBe(0);
		expect(heading(0).textContent).toBe(FIRST);
		expect(random).not.toHaveBeenCalled();
	});

	test('scrambles the first characters with the pool and keeps the spaces', () => {
		// 0.99 is not below preserveChance or tailChance, so the scramble window gets the last
		// pool character and the tail stays as it is.
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(ARTICLE_HEADING_DECODE_POOL.at(-1)).toBe('9');
		expect(heading(0).textContent).toBe('9999999 99 Infrastructure, Not a Prompt');
	});

	test('keeps scramble characters by preserveChance and adds tail noise by tailChance', () => {
		// 0 is below both chances: the window keeps its characters, and each tail character
		// that is not a space becomes the first pool character.
		vi.spyOn(Math, 'random').mockReturnValue(0);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		expect(heading(0).textContent).toBe('Context Is ############### ### # ######');
	});

	test('takes every random value from Math.random', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);

		// The window "Context Is" has 9 characters that are not spaces. Each takes two calls: one
		// for the preserve test and one for the pool index. The space takes none. The 25 tail
		// characters that are not spaces take one call each, for the tail test.
		expect(random).toHaveBeenCalledTimes(9 * 2 + 25);
	});

	test('starts each heading one stagger after the one before', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		expect(heading(1).textContent).toBe(SECOND);

		frames.step(140);
		expect(heading(1).textContent).toBe('999 9999 9ile Is Verification');
	});

	test('reveals the whole text at the end and stops asking for frames', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		frames.step(700);

		expect(heading(0).textContent).toBe(FIRST);
		expect(heading(1).textContent).toBe(SECOND);
		expect(root.querySelector('span')!.textContent).toBe('FIELD NOTES');
		expect(frames.pending).toBe(0);
	});

	test('the cleanup cancels the frames and puts the text back', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.99);

		const stop = startArticleHeadingDecode(root, OPTIONS);
		frames.step(0);
		expect(heading(0).textContent).not.toBe(FIRST);

		stop();

		expect(frames.pending).toBe(0);
		expect(heading(0).textContent).toBe(FIRST);
	});
});
