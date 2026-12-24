import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { BookshelfCallbacks } from '../scenes/bookshelf/bookshelfRenderer.js';
import { FakeIntersectionObserver, FakeResizeObserver, installFakeObservers } from '../test-utils/observers.js';
import BookshelfScene from './BookshelfScene.svelte';

// jsdom has no WebGL, so a fake factory stands in for the 4,241-line module.
const fake = vi.hoisted(() => ({
	create: vi.fn(),
	resize: vi.fn(),
	setVisible: vi.fn(),
	dispose: vi.fn()
}));

vi.mock('../scenes/bookshelf/bookshelfRenderer.js', () => ({
	createBookshelfRenderer: fake.create
}));

// The 30 elements with an id that the module looks up (React BookshelfScene.tsx lines 75-104).
const SOURCE_IDS = [
	'loading',
	'fallback-status',
	'browse-ui',
	'detail-panel',
	'selection-title',
	'selection-note',
	'counter',
	'palette-label',
	'markers',
	'previous',
	'next',
	'inspect',
	'close-detail',
	'reset-view',
	'toggle-book',
	'previous-page',
	'next-page',
	'page-label',
	'page-counter',
	'detail-eyebrow',
	'detail-title',
	'detail-deck',
	'detail-binding',
	'detail-format',
	'detail-theme',
	'detail-motif',
	'live-region',
	'pointer-label',
	'pointer-label-index',
	'pointer-label-title'
];

/** A renderer whose `ready` promise the test settles. */
function fakeRenderer() {
	let reject!: (reason: unknown) => void;
	const ready = new Promise<void>((_resolve, rejectReady) => {
		reject = rejectReady;
	});
	return { renderer: { ready, resize: fake.resize, setVisible: fake.setVisible, dispose: fake.dispose }, reject };
}

function render(props: Record<string, unknown> = {}) {
	const component = mount(BookshelfScene, { target: document.body, props });
	// mount() does not run attachments. flushSync() runs them.
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('canvas') as HTMLCanvasElement;
	return { component, root, canvas };
}

/** The classes of an element, without the scope class of the Svelte style. */
function classesOf(element: Element) {
	return [...element.classList].filter((name) => !name.startsWith('svelte-')).join(' ');
}

/** The callbacks that the component passed to the factory. */
function callbacks(): Required<BookshelfCallbacks> {
	return fake.create.mock.calls[0][2];
}

/** Lets the rejection handler of `ready` run. */
async function settle() {
	await Promise.resolve();
	await Promise.resolve();
	flushSync();
}

describe('BookshelfScene', () => {
	let control: ReturnType<typeof fakeRenderer>;

	beforeEach(() => {
		installFakeObservers();
		control = fakeRenderer();
		fake.create.mockReset();
		fake.create.mockReturnValue(control.renderer);
		fake.resize.mockReset();
		fake.setVisible.mockReset();
		fake.dispose.mockReset();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
	});

	test('renders the React markup in the loading state', () => {
		const { component, root, canvas } = render();
		expect(classesOf(root)).toBe('bookshelf');
		expect(root.dataset.state).toBe('loading');
		expect(root.getAttribute('tabindex')).toBe('0');
		expect(classesOf(canvas)).toBe('bookshelf__canvas');
		expect(canvas.getAttribute('aria-label')).toBe('Interactive Bookshelf collection');
		expect(root.firstElementChild).toBe(canvas);
		const controls = root.querySelector(':scope > .bookshelf__source-controls') as HTMLDivElement;
		expect(controls.getAttribute('aria-hidden')).toBe('true');
		expect([...controls.querySelectorAll('[id]')].map((element) => element.id)).toEqual(SOURCE_IDS);
		expect((controls.querySelector('#loading') as HTMLDivElement).hidden).toBe(true);
		expect(controls.querySelector('#detail-panel .detail-controls > p.microcopy')).not.toBeNull();
		expect(controls.querySelectorAll('button[type="button"]')).toHaveLength(8);
		expect(root.querySelector('.bookshelf__unavailable')).toBeNull();
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but keeps data-state and tabindex', () => {
		const { component, root } = render({ class: 'hero', id: 'shelf', 'data-state': 'x', tabindex: -1 });
		expect(classesOf(root)).toBe('bookshelf hero');
		expect(root.id).toBe('shelf');
		expect(root.dataset.state).toBe('loading');
		expect(root.getAttribute('tabindex')).toBe('0');
		unmount(component);
	});

	test('creates the renderer once with the host, the canvas and two callbacks', () => {
		const { component, root, canvas } = render();
		expect(fake.create).toHaveBeenCalledTimes(1);
		const [host, target, given] = fake.create.mock.calls[0];
		expect(host).toBe(root);
		expect(target).toBe(canvas);
		expect(Object.keys(given).sort()).toEqual(['onError', 'onReady']);
		unmount(component);
	});

	test('pauses the renderer while the host is out of view', () => {
		const { component, root } = render();
		const [observer] = FakeIntersectionObserver.instances;
		expect([...observer.targets]).toEqual([root]);
		expect(observer.options?.rootMargin).toBe('80px');
		observer.emit(false);
		expect(fake.setVisible.mock.calls).toEqual([[false]]);
		observer.emit(true);
		expect(fake.setVisible.mock.calls).toEqual([[false], [true]]);
		unmount(component);
		expect(observer.disconnected).toBe(true);
	});

	test('observes the host and resizes the renderer on each report', () => {
		const { component, root } = render();
		expect(FakeResizeObserver.instances).toHaveLength(1);
		const [observer] = FakeResizeObserver.instances;
		expect([...observer.targets]).toEqual([root]);
		observer.emit();
		observer.emit();
		expect(fake.resize).toHaveBeenCalledTimes(2);
		unmount(component);
	});

	test('onReady sets the ready state and shows the canvas', () => {
		const { component, root, canvas } = render();
		callbacks().onReady();
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(canvas)).toBe('bookshelf__canvas is-ready');
		expect(root.querySelector('.bookshelf__unavailable')).toBeNull();
		unmount(component);
	});

	test('a state change rewrites the canvas classes, as the React className did', () => {
		const { component, canvas } = render();
		// The module adds hover classes to the canvas (React bookshelfRenderer.js lines 3055 to 3073).
		canvas.classList.add('has-book-hover');
		callbacks().onReady();
		flushSync();
		expect(classesOf(canvas)).toBe('bookshelf__canvas is-ready');
		unmount(component);
	});

	test('a state change keeps the classes that the module adds to the host', () => {
		const { component, root } = render();
		// The module adds webgl-ready to the host just before onReady (React bookshelfRenderer.js line 4197).
		root.classList.add('webgl-ready');
		callbacks().onReady();
		flushSync();
		expect(root.dataset.state).toBe('ready');
		expect(classesOf(root)).toBe('bookshelf webgl-ready');
		unmount(component);
	});

	test('a state change does not create the renderer again', () => {
		const { component } = render();
		callbacks().onReady();
		flushSync();
		callbacks().onError('lost');
		flushSync();
		expect(fake.create).toHaveBeenCalledTimes(1);
		expect(fake.dispose).not.toHaveBeenCalled();
		expect(FakeResizeObserver.instances).toHaveLength(1);
		unmount(component);
	});

	test('onError shows the message and hides the canvas again', () => {
		const { component, root, canvas } = render();
		callbacks().onReady();
		flushSync();
		callbacks().onError('The 3D view paused.');
		flushSync();
		expect(root.dataset.state).toBe('unavailable');
		expect(classesOf(canvas)).toBe('bookshelf__canvas');
		const status = root.querySelector(':scope > p.bookshelf__unavailable') as HTMLParagraphElement;
		expect(status.getAttribute('role')).toBe('status');
		expect(status.textContent?.trim()).toBe('WebGL is unavailable: The 3D view paused..');
		unmount(component);
	});

	test('an empty message reads unsupported context', () => {
		const { component, root } = render();
		callbacks().onError('');
		flushSync();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: unsupported context.'
		);
		unmount(component);
	});

	test('a rejected ready promise replaces the message with the error message', async () => {
		const { component, root } = render();
		callbacks().onError('The interactive Bookshelf collection could not be prepared.');
		control.reject(new Error('shader compile failed'));
		await settle();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: shader compile failed.'
		);
		unmount(component);
	});

	test('a rejection that is not an Error reads Unknown renderer error', async () => {
		const { component, root } = render();
		control.reject('lost');
		await settle();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('a factory that throws shows the error and starts no observer', () => {
		fake.create.mockImplementation(() => {
			throw new TypeError("Cannot set properties of null (setting 'hidden')");
		});
		const { component, root } = render();
		expect(root.dataset.state).toBe('unavailable');
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			"WebGL is unavailable: Cannot set properties of null (setting 'hidden')."
		);
		expect(FakeResizeObserver.instances).toHaveLength(0);
		unmount(component);
		expect(fake.dispose).not.toHaveBeenCalled();
	});

	test('a thrown value that is not an Error reads Unknown renderer error', () => {
		fake.create.mockImplementation(() => {
			throw 'no context';
		});
		const { component, root } = render();
		expect(root.querySelector('.bookshelf__unavailable')?.textContent?.trim()).toBe(
			'WebGL is unavailable: Unknown renderer error.'
		);
		unmount(component);
	});

	test('unmount disconnects the observer and disposes the renderer once', () => {
		const { component } = render();
		const [observer] = FakeResizeObserver.instances;
		unmount(component);
		expect(observer.disconnected).toBe(true);
		expect(fake.dispose).toHaveBeenCalledTimes(1);
	});

	test('drops the callbacks and the rejection that come after unmount', async () => {
		const { component } = render();
		const given = callbacks();
		unmount(component);
		expect(() => {
			given.onReady();
			given.onError('late');
		}).not.toThrow();
		control.reject(new Error('late'));
		await settle();
		expect(document.body.innerHTML).toBe('');
	});
});
