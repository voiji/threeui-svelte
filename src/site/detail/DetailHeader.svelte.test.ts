import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader } from '../catalog/publicShaders.js';
import WithShell from '../test-utils/WithShell.svelte';
import { Shell } from '../shell/shell.svelte.js';
import DetailHeader from './DetailHeader.svelte';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const shader = getReadyShader('sylva-hero');

function render(props: Record<string, unknown>) {
	const app = mount(WithShell, {
		target: document.body,
		props: { shell: new Shell(), component: DetailHeader, props: { shader, ...props } }
	});
	flushSync();
	return app;
}

const one = (selector: string) => document.querySelector(selector);

describe('DetailHeader', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the crumb, the title, the lede and the tags', () => {
		const app = render({ metrics: { views: 0, copies: 0 } });
		// Outside .doc-intro, whose grid puts an extra child into the column of the actions.
		expect(one('.crumb + .doc-intro')).not.toBeNull();
		expect(one('.crumb a')?.getAttribute('href')).toBe('/hero');
		expect(one('.crumb a')?.textContent).toBe('Hero');
		expect(one('.doc-topline h1')?.textContent).toBe(shader.label);
		expect(one('p.lede')?.textContent).toBe(`Hero • ${shader.description}`);
		expect(one('.tagrow a.tag-link')?.textContent).toBe(shader.tags[0]);
		expect(one('.doc-actions')).toBeNull();
		unmount(app);
	});

	it('shows the views and the copies, with a label for each', () => {
		const app = render({ metrics: { views: 1200, copies: 1 } });
		const tags = [...document.querySelectorAll('.tagrow .metric-tag')];
		expect(tags.map((tag) => tag.getAttribute('aria-label'))).toEqual([
			`${(1200).toLocaleString()} views`,
			'1 prompt copy'
		]);
		expect(tags.map((tag) => tag.textContent?.trim())).toEqual([(1200).toLocaleString(), '1']);
		expect(tags.every((tag) => tag.querySelector('svg'))).toBe(true);
		unmount(app);
	});

	it('renders the actions of the caller beside the title', () => {
		const actions = createRawSnippet(() => ({ render: () => '<button type="button">Copy</button>' }));
		const app = render({ metrics: { views: 0, copies: 0 }, actions });
		expect(one('.doc-topline .doc-actions button')?.textContent).toBe('Copy');
		unmount(app);
	});
});
