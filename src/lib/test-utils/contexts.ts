import { vi } from 'vitest';

/**
 * A fake 2D or WebGL context. It records each method call in `calls` and each property
 * write in `sets`. The other fields are the values that `getContext` received.
 */
export type RecordingContext = {
	kind: string;
	attributes: unknown;
	canvas: HTMLCanvasElement;
	calls: { name: string; args: unknown[] }[];
	sets: { name: string; value: unknown }[];
};

// The context kinds that the fake supports. Both WebGL names give the same WebGL 1 context.
const KINDS: Record<string, string> = {
	'2d': '2d',
	webgl: 'webgl',
	'experimental-webgl': 'webgl'
};

// Values that a property read returns before the code writes the property.
const INITIAL_VALUES: Record<string, unknown> = {
	globalAlpha: 1,
	globalCompositeOperation: 'source-over',
	fillStyle: '#000000',
	strokeStyle: '#000000',
	lineWidth: 1,
	lineCap: 'butt',
	lineJoin: 'miter',
	miterLimit: 10,
	lineDashOffset: 0,
	font: '10px sans-serif',
	textAlign: 'start',
	textBaseline: 'alphabetic',
	direction: 'inherit',
	shadowBlur: 0,
	shadowColor: 'rgba(0, 0, 0, 0)',
	shadowOffsetX: 0,
	shadowOffsetY: 0,
	imageSmoothingEnabled: true,
	filter: 'none'
};

// Keys that a test framework or `await` reads to find out what an object is.
// The fake must not answer them with a method.
const NOT_METHODS = new Set(['then', 'toJSON', 'asymmetricMatch', '$$typeof', 'nodeType', 'constructor']);

const WEBGL_CONSTANT = /^[A-Z][A-Z0-9_]*$/;

function pixels(width: number, height: number) {
	return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

/** The value that a method of the fake returns. Each value keeps a renderer on its normal path. */
function answer(record: RecordingContext, name: string, args: unknown[]): unknown {
	switch (name) {
		case 'getShaderParameter':
		case 'getProgramParameter':
			return true;
		case 'checkFramebufferStatus':
			return 'FRAMEBUFFER_COMPLETE';
		case 'getError':
			return 'NO_ERROR';
		case 'getShaderInfoLog':
		case 'getProgramInfoLog':
			return '';
		case 'getUniformLocation':
			return { uniform: args[1] };
		case 'getAttribLocation':
			return 0;
		case 'getContextAttributes':
			return record.attributes ?? {};
		case 'isContextLost':
			return false;
		case 'getSupportedExtensions':
		case 'getLineDash':
			return [];
		case 'getExtension':
			return { extension: args[0] };
		case 'getParameter':
			return null;
		case 'measureText':
			return { width: String(args[0]).length * 8 };
		case 'getImageData':
			return pixels(Number(args[2]), Number(args[3]));
		case 'createImageData': {
			const [first, second] = args;
			if (typeof first === 'object' && first !== null) {
				const source = first as { width: number; height: number };
				return pixels(source.width, source.height);
			}
			return pixels(Number(first), Number(second));
		}
	}
	if (name.startsWith('create')) {
		// Gradients and patterns: the code calls addColorStop or setTransform on them.
		const stops: [offset: number, color: string][] = [];
		return {
			created: name,
			args,
			stops,
			addColorStop(offset: number, color: string) {
				stops.push([offset, color]);
			},
			setTransform() {}
		};
	}
	return undefined;
}

function createRecordingContext(
	canvas: HTMLCanvasElement,
	kind: string,
	attributes: unknown
): RecordingContext {
	const record: RecordingContext = { kind, attributes, canvas, calls: [], sets: [] };
	const values = new Map<string, unknown>();
	const methods = new Map<string, (...args: unknown[]) => unknown>();

	return new Proxy(record, {
		get(target, key) {
			if (typeof key === 'symbol' || NOT_METHODS.has(key)) return undefined;
			if (Object.hasOwn(target, key)) return target[key as keyof RecordingContext];
			if (values.has(key)) return values.get(key);
			if (Object.hasOwn(INITIAL_VALUES, key)) return INITIAL_VALUES[key];
			if (key === 'drawingBufferWidth') return canvas.width;
			if (key === 'drawingBufferHeight') return canvas.height;
			if (WEBGL_CONSTANT.test(key)) return key;
			let method = methods.get(key);
			if (!method) {
				method = (...args: unknown[]) => {
					target.calls.push({ name: key, args });
					return answer(target, key, args);
				};
				methods.set(key, method);
			}
			return method;
		},
		set(target, key, value) {
			if (typeof key === 'symbol') return false;
			target.sets.push({ name: key, value });
			values.set(key, value);
			return true;
		}
	});
}

/**
 * Replaces `HTMLCanvasElement.prototype.getContext` with a spy that returns recording contexts
 * for '2d', 'webgl' and 'experimental-webgl'. `kind` is the name that the code asked for.
 * As in a browser, a second call with the same kind on one canvas returns the same context,
 * and a call with another kind returns null. Other kinds, such as 'webgl2', return null.
 * Returns the array that each new context is pushed to. Undo it with `vi.restoreAllMocks()`.
 */
export function installRecordingContexts(): RecordingContext[] {
	const contexts: RecordingContext[] = [];
	const byCanvas = new WeakMap<HTMLCanvasElement, RecordingContext>();

	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
		this: HTMLCanvasElement,
		contextId: string,
		attributes?: unknown
	) {
		const kind = Object.hasOwn(KINDS, contextId) ? KINDS[contextId] : undefined;
		const existing = byCanvas.get(this);
		if (existing) return (KINDS[existing.kind] === kind ? existing : null) as unknown as RenderingContext;
		if (!kind) return null;
		const context = createRecordingContext(this, contextId, attributes);
		byCanvas.set(this, context);
		contexts.push(context);
		return context as unknown as RenderingContext;
	});

	return contexts;
}

/** The argument lists of every call to `name` on `context`, in call order. */
export function callsTo(context: RecordingContext, name: string): unknown[][] {
	return context.calls.filter((call) => call.name === name).map((call) => call.args);
}
