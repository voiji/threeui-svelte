// A small static host for build/, as GitHub Pages or Netlify serve it. It maps /a/b to build/a/b,
// build/a/b.html or build/a/b/index.html. Any other path gets build/404.html with status 404.
// vite preview does not serve 404.html, so the post-build probes use this host.
// Usage: node scripts/static-host.mjs <buildDir> <port> [basePath]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const [dir = 'build', port = '6181', base = ''] = process.argv.slice(2);
const root = resolve(dir);
const types = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.svg': 'image/svg+xml',
	'.xml': 'application/xml',
	'.txt': 'text/plain',
	'.json': 'application/json',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.webm': 'video/webm',
	'.woff2': 'font/woff2'
};

async function file(path) {
	// A path outside the build folder, such as /../package.json, is never served.
	if (path !== root && !path.startsWith(root + sep)) return null;
	try {
		return (await stat(path)).isFile() ? path : null;
	} catch {
		return null;
	}
}

createServer(async (req, res) => {
	let path = decodeURIComponent(new URL(req.url ?? '/', 'http://host').pathname);
	if (base && path !== base && !path.startsWith(`${base}/`)) path = '/__outside_base__';
	else path = path.slice(base.length) || '/';
	const local = resolve(root, `.${path}`);
	const hit =
		(await file(local)) ??
		(await file(`${local.replace(/[/\\]$/, '')}.html`)) ??
		(await file(join(local, 'index.html')));
	const target = hit ?? join(root, '404.html');
	res.writeHead(hit ? 200 : 404, {
		'content-type': types[extname(target)] ?? 'application/octet-stream'
	});
	res.end(await readFile(target));
}).listen(Number(port), () => console.log(`static host on http://localhost:${port}${base}/`));
