import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

export const REFERENCE_URL = 'http://localhost:5174';
export const PORT_URL = 'http://localhost:5173';
const REFERENCE_DIR =
	process.env.PARITY_REFERENCE_DIR ?? resolve(process.cwd(), '../threeui-svelte-react-reference');

async function reachable(url) {
	try {
		return (await fetch(url)).ok;
	} catch {
		return false;
	}
}

async function start(name, url, port, cwd) {
	if (await reachable(url)) return null;
	const child = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], {
		cwd,
		stdio: 'ignore'
	});
	for (let attempt = 0; attempt < 60; attempt += 1) {
		if (await reachable(url)) return child;
		await new Promise((done) => setTimeout(done, 500));
	}
	child.kill();
	throw new Error(`The ${name} server did not start at ${url}`);
}

/** Starts both preview servers, unless they already run. Returns a function that stops them. */
export async function startServers() {
	const reference = await start('reference', REFERENCE_URL, 5174, REFERENCE_DIR);
	const port = await start('port', PORT_URL, 5173, process.cwd());
	return () => [reference, port].forEach((child) => child?.kill());
}
