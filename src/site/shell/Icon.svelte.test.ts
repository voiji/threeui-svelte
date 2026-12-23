import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import Icon, { type IconName } from './Icon.svelte';

const LINE_ICONS: IconName[] = [
	'search',
	'chevron',
	'maximize',
	'menu',
	'sun',
	'moon',
	'system',
	'restart',
	'copy',
	'eye',
	'toc',
	'check'
];

function render(name: IconName, rest: Record<string, string> = {}) {
	const app = mount(Icon, { target: document.body, props: { name, ...rest } });
	flushSync();
	const svg = document.body.querySelector('svg')!;
	return { app, svg };
}

describe('Icon', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	test.each(LINE_ICONS)('draws the line icon %s at 16 px with a 24 px view box', (name) => {
		const { app, svg } = render(name);
		expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
		expect(svg.getAttribute('width')).toBe('16');
		expect(svg.getAttribute('stroke')).toBe('currentColor');
		expect(svg.getAttribute('stroke-width')).toBe('1.5');
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(svg.children.length).toBeGreaterThan(0);
		unmount(app);
	});

	test('draws the filled ellipsis and GitHub icons', () => {
		const ellipsis = render('ellipsis');
		expect(ellipsis.svg.getAttribute('viewBox')).toBe('0 0 16 16');
		expect(ellipsis.svg.querySelectorAll('circle')).toHaveLength(3);
		unmount(ellipsis.app);
		const github = render('github');
		expect(github.svg.getAttribute('width')).toBe('18');
		expect(github.svg.getAttribute('fill')).toBe('currentColor');
		unmount(github.app);
	});

	test('puts the class and the style of the caller on the svg', () => {
		const { app, svg } = render('chevron', { class: 'chev', style: 'opacity: 0.7' });
		expect(svg.getAttribute('class')).toBe('chev');
		expect(svg.style.opacity).toBe('0.7');
		unmount(app);
	});
});
