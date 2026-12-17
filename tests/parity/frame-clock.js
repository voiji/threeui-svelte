// Parity init script. It runs in every frame before any page script.
// The parity tool puts `window.__parityRandom = <mode>;` in front of this file.
(() => {
	const mode = window.__parityRandom ?? 'seeded';
	const SEED = 0x5eed;
	let seed = SEED;
	let randomCalls = 0;

	Math.random =
		typeof mode === 'number'
			? () => {
					randomCalls += 1;
					return mode;
				}
			: () => {
					// mulberry32: the same seed gives the same sequence in both apps.
					randomCalls += 1;
					seed = (seed + 0x6d2b79f5) | 0;
					let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
					t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
					return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
				};

	const FRAME_MS = 1000 / 60;
	const START = 1000;
	const EPOCH = Date.UTC(2026, 0, 1);
	let now = START;
	let nextId = 1;
	let queue = new Map();
	// The browser runs ResizeObserver callbacks only when it renders a frame. With the page's
	// requestAnimationFrame replaced, nothing asks for one, so `render()` keeps the real one.
	const nativeFrame = window.requestAnimationFrame.bind(window);

	window.requestAnimationFrame = (callback) => {
		const id = nextId++;
		queue.set(id, callback);
		return id;
	};
	window.cancelAnimationFrame = (id) => {
		queue.delete(id);
	};
	performance.now = () => now;
	Date.now = () => EPOCH + (now - START);

	window.__parity = {
		/** Starts the random sequence again and sets the call counter to 0. */
		reseed() {
			seed = SEED;
			randomCalls = 0;
		},
		get randomCalls() {
			return randomCalls;
		},
		step(frames = 1) {
			for (let index = 0; index < frames; index += 1) {
				now += FRAME_MS;
				const callbacks = [...queue.values()];
				queue = new Map();
				for (const callback of callbacks) {
					try {
						callback(now);
					} catch (error) {
						console.error(error);
					}
				}
			}
			return now;
		},
		get pending() {
			return queue.size;
		},
		/**
		 * Waits for real rendered frames, so that pending ResizeObserver callbacks run now.
		 * Frame time does not move and the page's frame callbacks do not run.
		 */
		render(frames = 2) {
			return new Promise((done) => {
				let left = frames;
				const tick = () => (--left > 0 ? nativeFrame(tick) : done());
				nativeFrame(tick);
			});
		}
	};
})();
