import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import WarpFieldBackground from './WarpFieldBackground.svelte';

vi.mock('../scenes/ThreeCanvas.svelte', async () => ({
	default: (await import('../test-utils/ThreeCanvasStub.svelte')).default
}));

function render(props: Record<string, unknown> = {}) {
	const component = mount(WarpFieldBackground, { target: document.body, props });
	flushSync();
	const root = document.body.querySelector(':scope > div') as HTMLDivElement;
	const canvas = root.querySelector('[data-three-canvas]') as HTMLDivElement;
	return { component, root, canvas };
}

describe('WarpFieldBackground', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test('renders the React root classes and the canvas host', () => {
		const { component, root, canvas } = render();
		expect(root.className).toBe('threeui-background warp-field');
		expect(canvas).not.toBeNull();
		unmount(component);
	});

	test('puts the React filter on the canvas host, with the default options', () => {
		const { component, canvas } = render();
		expect(canvas.getAttribute('style')).toContain('filter: hue-rotate(0deg) saturate(1) brightness(1)');
		unmount(component);
	});

	test('builds the filter from hue, saturation and brightness', () => {
		const { component, canvas } = render({ hue: -40, saturation: 1.5, brightness: 0.8 });
		expect(canvas.getAttribute('style')).toContain('filter: hue-rotate(-40deg) saturate(1.5) brightness(0.8)');
		unmount(component);
	});

	test('adds class and passes HTML attributes to the root, but no option', () => {
		const { component, root } = render({ class: 'hero', id: 'warp', 'aria-hidden': 'true', speed: 3, variant: 'letters' });
		expect(root.className).toBe('threeui-background warp-field hero');
		expect(root.id).toBe('warp');
		expect(root.getAttribute('aria-hidden')).toBe('true');
		expect(root.hasAttribute('speed')).toBe(false);
		expect(root.hasAttribute('variant')).toBe(false);
		unmount(component);
	});
});
