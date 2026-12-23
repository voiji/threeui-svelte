import { describe, expect, it } from 'vitest';
import { jsonLdScript } from './jsonLd.js';

describe('jsonLdScript', () => {
	it('gives no element for undefined data', () => {
		expect(jsonLdScript(undefined)).toBe('');
	});

	it('escapes "<" so that a text cannot end the element', () => {
		const html = jsonLdScript({ name: 'a</script><b>' });
		expect(html).toBe(
			'<script type="application/ld+json" id="threeui-structured-data">{"name":"a\\u003c/script>\\u003cb>"}</script>'
		);
		const json = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'));
		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toEqual({ name: 'a</script><b>' });
	});
});
