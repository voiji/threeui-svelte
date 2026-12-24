// Packs the package, installs it in a new SvelteKit app and builds that app, twice:
// first without three, then with three and @threlte/core. This proves only the components that the pages
// render. src/lib/three.test.ts covers the imports of the whole root entry. Run `npm run package` before it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { devDependencies, name } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const app = mkdtempSync(join(tmpdir(), 'threeui-smoke-'));
const run = (command, args, cwd = app) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString();
const pick = (...names) => Object.fromEntries(names.map((key) => [key, devDependencies[key]]));
const write = (path, text) => {
	mkdirSync(dirname(join(app, path)), { recursive: true });
	writeFileSync(join(app, path), text);
};

/** Builds the app with a page that renders the components, and checks that each one is in the prerendered HTML. */
function build(entry, markup) {
	const components = Object.keys(markup);
	write(
		'src/routes/+page.svelte',
		`<script lang="ts">\n\timport { ${components.join(', ')} } from '${entry}';\n</script>\n\n<h1>smoke</h1>\n` +
			components.map((item) => `<div style="position: relative; height: 400px"><${item} /></div>\n`).join('')
	);
	run('npx', ['vite', 'build']);
	const html = readFileSync(join(app, 'build/index.html'), 'utf8');
	if (!html.includes('<h1>smoke</h1>')) throw new Error(`${entry}: the page did not prerender`);
	const empty = components.filter((item) => !html.includes(markup[item]));
	if (empty.length) throw new Error(`${entry}: no markup of ${empty.join(', ')}`);
	console.log(`ok: ${entry} (${components.join(', ')})`);
}

try {
	const [{ filename }] = [JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', app], root))].flat();
	write(
		'package.json',
		JSON.stringify({
			name: 'smoke',
			private: true,
			type: 'module',
			dependencies: { [name]: `file:${filename}` },
			devDependencies: pick('svelte', 'vite', '@sveltejs/kit', '@sveltejs/adapter-static', '@sveltejs/vite-plugin-svelte', 'typescript')
		})
	);
	write('tsconfig.json', '{ "extends": "$app/tsconfig" }\n');
	write(
		'vite.config.ts',
		`import adapter from '@sveltejs/adapter-static';\nimport { sveltekit } from '@sveltejs/kit/vite';\n` +
			`export default { plugins: [sveltekit({ adapter: adapter() })] };\n`
	);
	write('src/app.html', '<!doctype html><html lang="en"><head>%sveltekit.head%</head><body>%sveltekit.body%</body></html>\n');
	write('src/routes/+layout.ts', 'export const prerender = true;\n');
	run('npm', ['install', '--no-audit', '--no-fund']);
	build(name, {
		CondensationBackground: 'threeui-background condensation',
		ParticleDrift: 'neuform-frame',
		RectangleButtons: 'section-button__title'
	});
	run('npm', ['install', '--no-audit', '--no-fund', `three@${devDependencies.three}`, `@threlte/core@${devDependencies['@threlte/core']}`]);
	build(`${name}/three`, {
		OrbitalSphereBackground: 'threeui-background orbital-sphere',
		BookshelfScene: 'bookshelf__canvas'
	});
} finally {
	rmSync(app, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
