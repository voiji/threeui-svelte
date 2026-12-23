import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { READY_SHADERS } from '../catalog/publicShaders.js';
import { resolveAppRoute } from '../routes.js';
import LegacyRedirect from './LegacyRedirect.svelte';
import Seo from './Seo.svelte';
import { SITE_ROOT } from './siteUrl.js';

// The prerender writes the head with svelte/server. The browser build skips <noscript> content,
// so these checks run here.
describe('the prerendered head', () => {
	it('writes the meta refresh of a legacy page inside <noscript> only', () => {
		const { head } = render(LegacyRedirect, {
			props: { canonicalPath: '/hero/sylva' }
		});
		expect(head).toMatch(/<noscript><meta http-equiv="refresh" content="0; url=[^"]*hero\/sylva"\s*\/?><\/noscript>/);
		expect(head.replace(/<noscript>.*?<\/noscript>/gs, '')).not.toContain('http-equiv');
	});

	it('writes one JSON-LD element, with no "<" inside it', () => {
		const route = resolveAppRoute({ pathname: '/browse' }, READY_SHADERS);
		const { head } = render(Seo, { props: { route } });
		const scripts = [
			...head.matchAll(/<script type="application\/ld\+json" id="threeui-structured-data">(.*?)<\/script>/gs)
		];
		expect(scripts).toHaveLength(1);
		expect(scripts[0][1]).not.toContain('<');
		expect(JSON.parse(scripts[0][1])).toMatchObject({
			'@type': 'CollectionPage'
		});
		expect(head).toContain(`<link rel="canonical" href="${SITE_ROOT}/browse"`);
	});
});
