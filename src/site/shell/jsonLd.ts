/**
 * The JSON-LD script element as an HTML string, for {@html} in <svelte:head>. A <script> element
 * cannot sit in the markup of a .svelte file. JSON.stringify does not escape "<", so a text with
 * "</script>" would end the element early. Each "<" becomes <, which JSON reads back as "<".
 */
export function jsonLdScript(data: Record<string, unknown> | undefined): string {
	if (!data) return '';
	const json = JSON.stringify(data).replace(/</g, '\\u003c');
	return `<script type="application/ld+json" id="threeui-structured-data">${json}</script>`;
}
