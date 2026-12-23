import { readFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReadyShader, READY_SHADERS } from '../catalog/publicShaders.js';
import { STATIC_PAGES } from '../catalog/staticPages.js';
import { controlsOf, defaultSettings } from '../catalog/pageState.js';
import { usageText } from '../detail/usage.js';
import { routeKind } from '../routePage.js';
import { resolveAppRoute, shaderRoutePath } from '../routes.js';
import InstallationPage from './InstallationPage.svelte';
import { REQUIREMENTS } from './requirements.js';

// The jsdom build of $app/env/public needs the dev server. These are the default settings.
vi.mock('$app/env/public', () => ({ BASE_PATH: '', SITE_ORIGIN: 'http://localhost:4173' }));

const writeText = vi.fn((_text: string) => Promise.resolve());
const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
/** The tag links between a heading and the next one. */
const linksAfter = (id: string) => all(`#${id} + p + .tagrow a`);

describe('InstallationPage', () => {
	let app: ReturnType<typeof mount>;

	beforeEach(() => {
		writeText.mockClear();
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		app = mount(InstallationPage, { target: document.body });
		flushSync();
	});

	afterEach(() => {
		unmount(app);
		Reflect.deleteProperty(navigator, 'clipboard');
		document.body.innerHTML = '';
	});

	it('has a section for each item of the list on the right', () => {
		expect(one('main.doc#doc h1').textContent).toBe('Installation');
		const targets = all('.rail .toc a').map((link) => link.getAttribute('href'));
		expect(targets).toEqual(all('main h2').map((heading) => `#${heading.id}`));
	});

	it('shows a complete Svelte example', () => {
		const code = one('#example ~ .code-card pre.code').textContent!;
		expect(code).toContain('<script lang="ts">');
		expect(code).toContain("import { PredictiveArcCanvas } from '@voiji/threeui-svelte';");
		expect(code).toContain('<PredictiveArcCanvas');
	});

	it('says that the page of some components shows the code of a collection', () => {
		// The linked components whose page belongs to another component, from the catalog data.
		const collected = [...linksAfter('three'), ...linksAfter('static-files')].flatMap((link) => {
			const route = resolveAppRoute({ pathname: link.getAttribute('href')! }, READY_SHADERS);
			if (route.page !== 'shader' || route.shader.importName === link.textContent) return [];
			const variant = route.shader.variants?.find((item) => item.id === route.variantId);
			const code = usageText(route.shader, variant, defaultSettings(controlsOf(route.shader, variant)));
			return [{ linked: link.textContent!, page: route.shader.importName, code }];
		});
		expect(collected.length).toBeGreaterThan(0);
		for (const { linked, page, code } of collected) {
			expect(code, linked).toContain(`import { ${page} }`);
			expect(code, linked).not.toContain(linked);
		}
		expect(one('#example + p').textContent!.replace(/\s+/g, ' ')).toContain(
			'Some components appear as a variant of a collection, and the code of that page uses the collection component.'
		);
	});

	it('says how to size the parent element, as its example does', () => {
		expect(one('#example + p').textContent!.replace(/\s+/g, ' ')).toContain(
			'so give the parent a height and position: relative.'
		);
		expect(one('#example ~ .code-card pre.code').textContent).toContain(
			'<div style="position: relative; height: 480px">'
		);
	});

	it('shows the requirements', () => {
		const rows = all('tbody tr').map((row) => [...row.children].map((cell) => cell.textContent));
		expect(rows).toEqual(REQUIREMENTS.map((row) => [row.name, row.type, row.value]));
	});

	it('links to each component that needs Three.js, and to each one that loads static files', () => {
		const threeEntry = readFileSync('src/lib/three.ts', 'utf8');
		const exported = [...threeEntry.matchAll(/export \{ default as (\w+) \}/g)].map((match) => match[1]);
		expect(exported.length).toBeGreaterThan(0);
		expect(
			linksAfter('three')
				.map((link) => link.textContent)
				.sort()
		).toEqual(exported.sort());
		expect(linksAfter('static-files')).toHaveLength(Object.keys(STATIC_PAGES).length);
		// Each link goes to a page of its own route, not to an address that redirects.
		for (const link of [...linksAfter('three'), ...linksAfter('static-files')]) {
			const pathname = link.getAttribute('href')!;
			const route = resolveAppRoute({ pathname }, READY_SHADERS);
			expect(routeKind(route), pathname).toBe('detail');
			expect(route.canonicalPath).toBe(pathname);
		}
	});

	it('names no removed part', () => {
		expect(document.body.textContent).not.toMatch(/\bPro\b|OAuth|React|designcodeio|style\.css/);
	});

	it('copies the install command from the right rail and says so', async () => {
		all('.actions button')[0].click();
		await vi.waitFor(() => {
			flushSync();
			expect(one('.toast.show').textContent).toBe('Copied');
		});
		expect(writeText).toHaveBeenCalledExactlyOnceWith('npm install @voiji/threeui-svelte');
	});

	it('links to the next page and to the browse page', () => {
		expect(one('.pager a.next').textContent).toContain('Predictive Arc');
		expect(one('.pager a.next').getAttribute('href')).toBe(shaderRoutePath(getReadyShader('predictive-arc')));
		expect(one('.actions a').getAttribute('href')).toBe('/browse');
	});
});
