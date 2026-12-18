import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsTo, installRecordingContexts, type RecordingContext } from '../../test-utils/contexts.js';
import { FakeResizeObserver, installFakeObservers } from '../../test-utils/observers.js';
import { RETRO_PIXEL_DEFAULTS } from './retroPixelField.js';
import { createRetroFieldRenderer, trackFieldPointer, type FieldPointer } from './shaderField.js';

describe('createRetroFieldRenderer', () => {
	let contexts: RecordingContext[];

	beforeEach(() => {
		contexts = installRecordingContexts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('sizes the drawing buffer again before each render, so a new pixelSize applies at once', () => {
		const canvas = document.createElement('canvas');
		const options = { ...RETRO_PIXEL_DEFAULTS };
		const renderer = createRetroFieldRenderer(canvas, () => options);

		renderer.resize(1102, 619.875);
		expect([canvas.width, canvas.height]).toEqual([276, 155]);

		options.pixelSize = 2;
		renderer.render(1016);
		expect([canvas.width, canvas.height]).toEqual([551, 310]);
		expect(callsTo(contexts[0], 'viewport').at(-1)).toEqual([0, 0, 551, 310]);
		expect(callsTo(contexts[0], 'drawArrays')).toEqual([['TRIANGLES', 0, 3]]);
	});

	test('passes the frame time to the field clock, as React passed its frame timestamp', () => {
		vi.spyOn(performance, 'now').mockReturnValue(1000);
		const canvas = document.createElement('canvas');
		const renderer = createRetroFieldRenderer(canvas, () => RETRO_PIXEL_DEFAULTS);
		renderer.resize(400, 200);

		renderer.render(1000 + 1000 / 60);

		// retroPixelField.ts:159: clock += min(96, now - lastAt) * 0.001 * speed.
		const time = callsTo(contexts[0], 'uniform1f').find(([location]) => {
			return (location as { uniform: string }).uniform === 'uTime';
		});
		expect(time?.[1]).toBeCloseTo(1 / 60, 10);
	});

	test('disposes the field', () => {
		const canvas = document.createElement('canvas');
		const renderer = createRetroFieldRenderer(canvas, () => RETRO_PIXEL_DEFAULTS);
		renderer.dispose();
		expect(callsTo(contexts[0], 'deleteProgram')).toHaveLength(1);
	});
});

describe('trackFieldPointer', () => {
	beforeEach(() => {
		installFakeObservers();
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	function box(left: number, top: number, width: number, height: number) {
		return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height } as DOMRect;
	}

	test('maps the pointer to -1..1 with y up, from the box of the last resize', () => {
		const host = document.createElement('div');
		const rect = vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(box(100, 50, 400, 200));
		const pointer: FieldPointer = { x: 0, y: 0 };
		const stop = trackFieldPointer(host, pointer);

		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(pointer).toEqual({ x: 0.5, y: 0.5 });

		// A move of the box without a resize keeps the old box, as in React.
		rect.mockReturnValue(box(0, 0, 400, 200));
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 100 }));
		expect(pointer).toEqual({ x: 0.5, y: 0.5 });

		FakeResizeObserver.instances[0].emit();
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 50 }));
		expect(pointer).toEqual({ x: 1, y: 0.5 });

		stop();
		expect(FakeResizeObserver.instances[0].disconnected).toBe(true);
		host.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }));
		expect(pointer).toEqual({ x: 1, y: 0.5 });
	});
});
