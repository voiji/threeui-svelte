import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { NOOP_RENDERER } from '../../attachments/renderLoop.js';
import {
	callsTo,
	installRecordingContexts,
	type RecordingContext
} from '../../test-utils/contexts.js';
import {
	TYPOGRAPHY_VORTEX_DEFAULTS,
	createTypographyVortexRenderer,
	type TypographyVortexOptions
} from './typographyVortexRenderer.js';

let contexts: RecordingContext[];

beforeEach(() => {
	contexts = installRecordingContexts();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
});

function stubMotion(reduced: boolean) {
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced, media: query }));
}

/** A host of 300 by 150 pixels at the page origin, with a canvas, and a renderer on it. */
function mountRenderer(options: Partial<TypographyVortexOptions> = {}, reduced = false) {
	stubMotion(reduced);
	const host = document.createElement('div');
	const canvas = document.createElement('canvas');
	host.append(canvas);
	host.getBoundingClientRect = () =>
		({ width: 300, height: 150, top: 0, left: 0, right: 300, bottom: 150, x: 0, y: 0, toJSON() {} }) as DOMRect;
	document.body.append(host);

	let current: TypographyVortexOptions = { ...TYPOGRAPHY_VORTEX_DEFAULTS, ...options };
	const renderer = createTypographyVortexRenderer(canvas, () => current);
	renderer.resize(300, 150);

	return {
		host,
		canvas,
		renderer,
		setOptions(next: Partial<TypographyVortexOptions>) {
			current = { ...current, ...next };
		},
		main: () => contexts.find((context) => context.canvas === canvas)!,
		layer: () =>
			contexts.find((context) => (context.attributes as { willReadFrequently?: boolean } | undefined)?.willReadFrequently)!
	};
}

function pointer(host: HTMLElement, type: string, x: number, y: number) {
	host.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
}

function renderFrames(renderer: { render(now: number): void }, from: number, count: number) {
	for (let index = 0; index < count; index += 1) renderer.render(from + index * 16);
}

describe('createTypographyVortexRenderer', () => {
	test('opens the main context and a layer context that is read often', () => {
		const { main, layer } = mountRenderer();

		expect(main().kind).toBe('2d');
		expect(layer().kind).toBe('2d');
		expect(layer().attributes).toEqual({ willReadFrequently: true });
		expect(layer().canvas).not.toBe(main().canvas);
	});

	test('returns the no-op renderer, and does not throw, when there is no 2d context', () => {
		vi.restoreAllMocks();
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
		stubMotion(false);
		const host = document.createElement('div');
		const canvas = document.createElement('canvas');
		host.append(canvas);

		const renderer = createTypographyVortexRenderer(canvas, () => TYPOGRAPHY_VORTEX_DEFAULTS);

		expect(renderer).toBe(NOOP_RENDERER);
		expect(() => {
			renderer.resize(300, 150);
			renderer.render(0);
			renderer.dispose();
		}).not.toThrow();
	});

	describe('resize', () => {
		test('sizes both canvases by the device pixel ratio and sets the context transform', () => {
			vi.stubGlobal('devicePixelRatio', 1.5);
			const { canvas, renderer, main, layer } = mountRenderer();

			renderer.resize(300, 150);

			expect(canvas.width).toBe(450);
			expect(canvas.height).toBe(225);
			expect(layer().canvas.width).toBe(450);
			expect(layer().canvas.height).toBe(225);
			expect(callsTo(main(), 'setTransform').at(-1)).toEqual([1.5, 0, 0, 1.5, 0, 0]);
			expect(callsTo(layer(), 'setTransform').at(-1)).toEqual([1.5, 0, 0, 1.5, 0, 0]);
		});

		test('caps the device pixel ratio at 2', () => {
			vi.stubGlobal('devicePixelRatio', 3);
			const { canvas, renderer } = mountRenderer();

			renderer.resize(300, 150);

			expect(canvas.width).toBe(600);
			expect(canvas.height).toBe(300);
		});

		test('keeps a size of at least one pixel', () => {
			vi.stubGlobal('devicePixelRatio', 1);
			const { canvas, renderer } = mountRenderer();

			renderer.resize(0, 0);

			expect(canvas.width).toBe(1);
			expect(canvas.height).toBe(1);
		});
	});

	describe('render', () => {
		test('fills the background by mode', () => {
			const dark = mountRenderer({ mode: 'dark' });
			dark.renderer.render(0);
			expect(dark.main().sets).toContainEqual({ name: 'fillStyle', value: '#151515' });
			expect(dark.main().sets).not.toContainEqual({ name: 'fillStyle', value: '#eef1f6' });

			const light = mountRenderer({ mode: 'light' });
			light.renderer.render(0);
			expect(light.main().sets).toContainEqual({ name: 'fillStyle', value: '#eef1f6' });
			expect(light.main().sets).not.toContainEqual({ name: 'fillStyle', value: '#151515' });
		});

		test('treats an unknown mode as dark', () => {
			const { renderer, main } = mountRenderer({ mode: 'sepia' as never });

			renderer.render(0);

			expect(main().sets).toContainEqual({ name: 'fillStyle', value: '#151515' });
		});

		test('draws the ring text in the ink of the mode', () => {
			const dark = mountRenderer({ mode: 'dark' });
			dark.renderer.render(0);
			const darkInk = contexts.some((context) =>
				context.sets.some(
					(set) => set.name === 'fillStyle' && String(set.value).startsWith('rgba(211,211,206,')
				)
			);
			expect(darkInk).toBe(true);

			contexts.length = 0;
			const light = mountRenderer({ mode: 'light' });
			light.renderer.render(0);
			const lightInk = contexts.some((context) =>
				context.sets.some(
					(set) => set.name === 'fillStyle' && String(set.value).startsWith('rgba(42,44,52,')
				)
			);
			expect(lightInk).toBe(true);
		});

		test('turns the rings by speed: one more unit of speed adds the first ring speed per second', () => {
			// The first ring has radius 26 on a 300 pixel host, so its speed is (0.05 + 40 / 86) * 0.35.
			const ringSpeed = (0.05 + 40 / (26 + 60)) * 0.35;
			const rotationAt = (speed: number) => {
				contexts.length = 0;
				const { renderer, layer } = mountRenderer({ speed });
				renderer.render(1000);
				return callsTo(layer(), 'rotate')[0][0] as number;
			};

			expect(rotationAt(2) - rotationAt(1)).toBeCloseTo(ringSpeed, 2);
		});

		test('builds the rings once, and again when the phrase changes', () => {
			const { renderer, setOptions } = mountRenderer();

			renderer.render(0);
			const afterFirst = contexts.length;
			renderer.render(16);
			expect(contexts.length).toBe(afterFirst);

			setOptions({ speed: 2 });
			renderer.render(32);
			expect(contexts.length).toBe(afterFirst);

			setOptions({ phrase: 'ORBIT ' });
			renderer.render(48);
			expect(contexts.length).toBeGreaterThan(afterFirst);
		});

		test('builds the rings again after a resize', () => {
			const { renderer } = mountRenderer();
			renderer.render(0);
			const afterFirst = contexts.length;

			renderer.resize(400, 200);
			renderer.render(16);

			expect(contexts.length).toBeGreaterThan(afterFirst);
		});

		test('masks the left edge for ambient dust unless motion is reduced', () => {
			const motion = mountRenderer();
			motion.renderer.render(0);
			expect(callsTo(motion.layer(), 'createLinearGradient')).toHaveLength(1);

			contexts.length = 0;
			const reduced = mountRenderer({}, true);
			reduced.renderer.render(0);
			expect(callsTo(reduced.layer(), 'createLinearGradient')).toHaveLength(0);
		});
	});

	describe('pointer', () => {
		test('moves the dissolve mask to the pointer, relative to the host', () => {
			const { host, renderer, layer } = mountRenderer();

			pointer(host, 'pointermove', 100, 50);
			renderFrames(renderer, 100, 4);

			const gradients = callsTo(layer(), 'createRadialGradient');
			expect(gradients.length).toBeGreaterThan(0);
			expect(gradients.at(-1)!.slice(0, 2)).toEqual([100, 50]);
		});

		test('clamps the pointer to the host bounds', () => {
			const { host, renderer, layer } = mountRenderer();

			pointer(host, 'pointermove', 900, -40);
			renderFrames(renderer, 100, 4);

			expect(callsTo(layer(), 'createRadialGradient').at(-1)!.slice(0, 2)).toEqual([300, 0]);
		});

		test('reports the dissolve state every fifth frame: ambient, active, recovering', () => {
			const { host, renderer } = mountRenderer();

			renderFrames(renderer, 0, 5);
			expect(host.dataset.dissolveState).toBe('ambient');

			pointer(host, 'pointerenter', 100, 50);
			renderFrames(renderer, 100, 5);
			expect(host.dataset.dissolveState).toBe('active');
			expect(Number(host.dataset.dissolveStrength)).toBeGreaterThan(0.02);

			pointer(host, 'pointerleave', 100, 50);
			renderFrames(renderer, 200, 5);
			expect(host.dataset.dissolveState).toBe('recovering');
		});

		test('does not dissolve when motion is reduced', () => {
			const { host, renderer, layer } = mountRenderer({}, true);

			pointer(host, 'pointermove', 100, 50);
			renderFrames(renderer, 100, 5);

			expect(host.dataset.dissolveState).toBe('reduced');
			expect(host.dataset.dissolveStrength).toBe('0.00');
			expect(callsTo(layer(), 'createRadialGradient')).toHaveLength(0);
		});
	});

	describe('suction', () => {
		test('starts on pointer down, draws the sink at the pointer, and ends after the duration', () => {
			const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer, main } = mountRenderer({ suctionDuration: 920 });

			pointer(host, 'pointerdown', 100, 50);
			expect(host.dataset.suctionState).toBe('active');

			renderFrames(renderer, 1500, 5);
			expect(host.dataset.dissolveState).toBe('suction');
			expect(host.dataset.suctionState).toBe('active');
			// Progress is (1500 - 1000) / 920, so the sink ring has radius 5 + progress * 22.
			const sink = callsTo(main(), 'arc').find((args) => args[0] === 100 && args[1] === 50);
			expect(sink).toBeDefined();
			expect(sink![2] as number).toBeCloseTo(5 + (500 / 920) * 22, 1);

			renderFrames(renderer, 2500, 5);
			expect(host.dataset.suctionState).toBe('idle');
			expect(host.dataset.dissolveState).not.toBe('suction');
			now.mockRestore();
		});

		test('uses the suction duration option for the end of the suction', () => {
			vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer } = mountRenderer({ suctionDuration: 300 });

			pointer(host, 'pointerdown', 100, 50);
			renderFrames(renderer, 1400, 5);

			expect(host.dataset.suctionState).toBe('idle');
		});

		test('does not draw a suction sink when motion is reduced', () => {
			vi.spyOn(performance, 'now').mockReturnValue(1000);
			const { host, renderer, main } = mountRenderer({}, true);

			pointer(host, 'pointerdown', 100, 50);
			renderFrames(renderer, 1500, 5);

			expect(host.dataset.dissolveState).toBe('reduced');
			expect(callsTo(main(), 'arc').filter((args) => args[0] === 100 && args[1] === 50)).toHaveLength(0);
		});
	});

	describe('dispose', () => {
		test('removes the pointer listeners', () => {
			const { host, renderer } = mountRenderer();

			renderer.dispose();
			pointer(host, 'pointerdown', 100, 50);

			expect(host.dataset.suctionState).toBeUndefined();
		});

		test('adds no listener to the document, and no frame or observer of its own', () => {
			const addDocument = vi.spyOn(document, 'addEventListener');
			const requestFrame = vi.fn();
			vi.stubGlobal('requestAnimationFrame', requestFrame);
			vi.stubGlobal('ResizeObserver', vi.fn());
			vi.stubGlobal('IntersectionObserver', vi.fn());

			const { renderer } = mountRenderer();
			renderer.render(0);
			renderer.dispose();

			expect(addDocument).not.toHaveBeenCalled();
			expect(requestFrame).not.toHaveBeenCalled();
			expect(ResizeObserver).not.toHaveBeenCalled();
			expect(IntersectionObserver).not.toHaveBeenCalled();
		});
	});
});
