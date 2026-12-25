/**
 * Runs in every frame before any page script. After __film.freeze(), the time of the page moves only
 * with __film.step(ms), so a slow scene still gives a smooth video.
 */
export function filmClock() {
	const nativeNow = performance.now.bind(performance);
	const nativeDate = Date.now;
	const nativeFrame = requestAnimationFrame.bind(window);
	const nativeSet = window.setTimeout.bind(window);
	const nativeClear = window.clearTimeout.bind(window);
	let frozen = false;
	let now = 0;
	let dateBase = 0;
	let next = 1;
	const frames = new Map();
	const timers = new Map();
	const run = (callback, ...args) => {
		try {
			callback(...args);
		} catch (error) {
			console.error(error);
		}
	};
	performance.now = () => (frozen ? now : nativeNow());
	Date.now = () => (frozen ? dateBase + now : nativeDate());
	window.requestAnimationFrame = (callback) => {
		const id = next++;
		frames.set(id, callback);
		if (!frozen) nativeFrame((time) => !frozen && frames.delete(id) && run(callback, time));
		return id;
	};
	window.cancelAnimationFrame = (id) => void frames.delete(id);
	const arm = (id, timer, delay) => {
		if (!frozen) timer.native = nativeSet(() => !frozen && fire(id), delay);
	};
	const fire = (id) => {
		const timer = timers.get(id);
		if (!timer) return;
		if (timer.every === null) timers.delete(id);
		else {
			timer.due += Math.max(timer.every, 4);
			arm(id, timer, timer.every);
		}
		if (typeof timer.callback === 'function') run(timer.callback, ...timer.args);
	};
	const add = (callback, delay, every, args) => {
		const id = next++;
		const wait = Number(delay) || 0;
		const timer = { callback, args, every: every ? wait : null, due: performance.now() + wait };
		timers.set(id, timer);
		arm(id, timer, wait);
		return id;
	};
	window.setTimeout = (callback, delay, ...args) => add(callback, delay, false, args);
	window.setInterval = (callback, delay, ...args) => add(callback, delay, true, args);
	window.clearTimeout = window.clearInterval = (id) => {
		const timer = timers.get(id);
		if (timer?.native) nativeClear(timer.native);
		timers.delete(id);
	};
	window.__film = {
		freeze() {
			now = nativeNow();
			dateBase = nativeDate() - now;
			frozen = true;
			for (const animation of document.getAnimations()) animation.pause();
		},
		step(ms) {
			now += ms;
			for (const [id, timer] of [...timers].sort((a, b) => a[1].due - b[1].due)) if (timer.due <= now) fire(id);
			const callbacks = [...frames.values()];
			frames.clear();
			for (const callback of callbacks) run(callback, now);
			for (const animation of document.getAnimations()) {
				if (animation.playState === 'running') animation.pause();
				const time = Number(animation.currentTime ?? 0) + ms;
				const end = animation.effect?.getComputedTiming().endTime ?? Infinity;
				if (time >= end) animation.finish();
				else animation.currentTime = time;
			}
		}
	};
}
