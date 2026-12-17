import { vi } from 'vitest';

type IntersectionCallback = (
	entries: Array<{ isIntersecting: boolean; target: Element }>
) => void;

export class FakeIntersectionObserver {
	static instances: FakeIntersectionObserver[] = [];
	readonly targets = new Set<Element>();
	disconnected = false;

	constructor(
		readonly callback: IntersectionCallback,
		readonly options?: IntersectionObserverInit
	) {
		FakeIntersectionObserver.instances.push(this);
	}

	observe(target: Element) {
		this.targets.add(target);
	}

	unobserve(target: Element) {
		this.targets.delete(target);
	}

	disconnect() {
		this.disconnected = true;
		this.targets.clear();
	}

	takeRecords() {
		return [];
	}

	/** Test helper: reports an intersection change for every observed target. */
	emit(isIntersecting: boolean) {
		this.callback([...this.targets].map((target) => ({ isIntersecting, target })));
	}
}

export class FakeResizeObserver {
	static instances: FakeResizeObserver[] = [];
	readonly targets = new Set<Element>();
	disconnected = false;

	constructor(readonly callback: () => void) {
		FakeResizeObserver.instances.push(this);
	}

	observe(target: Element) {
		this.targets.add(target);
	}

	unobserve(target: Element) {
		this.targets.delete(target);
	}

	disconnect() {
		this.disconnected = true;
		this.targets.clear();
	}

	/** Test helper: reports a size change. */
	emit() {
		this.callback();
	}
}

export function installFakeObservers() {
	FakeIntersectionObserver.instances = [];
	FakeResizeObserver.instances = [];
	vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
	vi.stubGlobal('ResizeObserver', FakeResizeObserver);
}

export function setDocumentHidden(hidden: boolean) {
	Object.defineProperty(document, 'visibilityState', {
		configurable: true,
		get: () => (hidden ? 'hidden' : 'visible')
	});
	Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
	document.dispatchEvent(new Event('visibilitychange'));
}

/** Manual requestAnimationFrame: queued frames run only when the test calls `step`. */
export function installFakeAnimationFrames() {
	let nextId = 1;
	let queue = new Map<number, FrameRequestCallback>();
	vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
		const id = nextId++;
		queue.set(id, callback);
		return id;
	});
	vi.stubGlobal('cancelAnimationFrame', (id: number) => {
		queue.delete(id);
	});
	return {
		get pending() {
			return queue.size;
		},
		step(now = 16) {
			const callbacks = [...queue.values()];
			queue = new Map();
			callbacks.forEach((callback) => callback(now));
		}
	};
}
