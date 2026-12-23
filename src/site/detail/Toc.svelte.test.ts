import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toc from './Toc.svelte';

const ITEMS = [
	{ id: 'usage', label: 'Usage' },
	{ id: 'contract', label: 'Renderer contract' },
	{ id: 'installation', label: 'Installation' }
];
const PANE_TOP = 10;

let frames: (() => void)[] = [];
let tops: Record<string, number> = {};

function render(items = ITEMS, paneClass = 'pane-scroll') {
	document.body.innerHTML = `<div class="${paneClass}">${ITEMS.map((item) => `<h2 id="${item.id}"></h2>`).join('')}<aside></aside></div>`;
	const pane = document.body.firstElementChild as HTMLElement;
	pane.getBoundingClientRect = () => ({ top: PANE_TOP }) as DOMRect;
	Object.defineProperties(pane, { clientHeight: { value: 600 }, scrollHeight: { value: 2000 } });
	for (const { id } of ITEMS) {
		document.getElementById(id)!.getBoundingClientRect = () => ({ top: tops[id] }) as DOMRect;
	}
	const props = $state({ items });
	const app = mount(Toc, { target: pane.querySelector('aside')!, props });
	flushSync();
	return { app, pane, props };
}

function runFrames() {
	for (const run of frames.splice(0)) run();
	flushSync();
}

function scrollTo(pane: HTMLElement, scrollTop: number, next: Record<string, number>) {
	tops = next;
	pane.scrollTop = scrollTop;
	pane.dispatchEvent(new Event('scroll'));
	runFrames();
}

const active = () => [...document.querySelectorAll('.toc-item.on a')].map((link) => link.textContent);
const activeIndex = () => document.querySelector<HTMLElement>('nav.toc')!.style.getPropertyValue('--toc-active-index');

describe('Toc', () => {
	beforeEach(() => {
		frames = [];
		tops = { usage: 100, contract: 500, installation: 900 };
		vi.stubGlobal('requestAnimationFrame', (run: () => void) => frames.push(run));
		vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.splice(id - 1, 1));
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		history.replaceState(null, '', location.pathname);
		document.body.innerHTML = '';
	});

	it('links to each section and starts at the first one', () => {
		const { app } = render();
		const links = [...document.querySelectorAll('nav[aria-label="On this page"] a')];
		expect(links.map((link) => link.getAttribute('href'))).toEqual(['#usage', '#contract', '#installation']);
		expect(document.querySelector('.toc-head')?.textContent).toBe('On this page');
		expect(active()).toEqual(['Usage']);
		expect(links[0].getAttribute('aria-current')).toBe('location');
		expect(activeIndex()).toBe('0');
		unmount(app);
	});

	it('follows the scroll of the pane', () => {
		const { app, pane } = render();
		// The line is 40px below the top of the pane.
		scrollTo(pane, 450, { usage: -350, contract: 51, installation: 451 });
		expect(active()).toEqual(['Usage']);
		scrollTo(pane, 451, { usage: -351, contract: 50, installation: 450 });
		expect(active()).toEqual(['Renderer contract']);
		expect(activeIndex()).toBe('1');
		scrollTo(pane, 900, { usage: -800, contract: -400, installation: 0 });
		expect(active()).toEqual(['Installation']);
		scrollTo(pane, 0, { usage: 0, contract: 20, installation: 30 });
		expect(active()).toEqual(['Usage']);
		unmount(app);
	});

	it('marks the last section at the end of the page, or the linked one that cannot reach the line', () => {
		const { app, pane } = render();
		const end = { usage: -1300, contract: 300, installation: 500 };
		scrollTo(pane, 1398, end);
		expect(active()).toEqual(['Usage']);
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Installation']);
		history.replaceState(null, '', '#contract');
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Renderer contract']);
		history.replaceState(null, '', '#usage');
		scrollTo(pane, 1400, end);
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('reads the positions once for many scroll events of one frame', () => {
		const { app, pane } = render();
		runFrames();
		for (let count = 0; count < 5; count += 1) pane.dispatchEvent(new Event('scroll'));
		expect(frames).toHaveLength(1);
		unmount(app);
	});

	it('marks a clicked section at once', () => {
		const { app } = render();
		document.querySelectorAll<HTMLElement>('.toc-item a')[2].click();
		flushSync();
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('uses the new list after a change of the items', () => {
		const { app, pane, props } = render();
		props.items = ITEMS.slice(1);
		flushSync();
		expect(active()).toEqual(['Renderer contract']);
		scrollTo(pane, 900, { usage: -800, contract: -400, installation: 0 });
		expect(active()).toEqual(['Installation']);
		unmount(app);
	});

	it('stops after it leaves the page', () => {
		const { app, pane } = render();
		runFrames();
		pane.dispatchEvent(new Event('scroll'));
		unmount(app);
		expect(frames).toHaveLength(0);
		pane.dispatchEvent(new Event('scroll'));
		window.dispatchEvent(new Event('hashchange'));
		expect(frames).toHaveLength(0);
	});

	it('shows the list without a scroll pane', () => {
		const { app } = render(ITEMS, 'other');
		expect(active()).toEqual(['Usage']);
		expect(frames).toHaveLength(0);
		unmount(app);
	});
});
