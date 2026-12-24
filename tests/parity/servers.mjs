import { spawn } from 'node:child_process';
import { connect } from 'node:net';
import { resolve } from 'node:path';

// Another project can hold the default ports. Set PARITY_REFERENCE_PORT or PARITY_PORT to use others.
const REFERENCE_PORT = Number(process.env.PARITY_REFERENCE_PORT ?? 5174);
const SVELTE_PORT = Number(process.env.PARITY_PORT ?? 5173);
export const REFERENCE_URL = `http://localhost:${REFERENCE_PORT}`;
export const PORT_URL = `http://localhost:${SVELTE_PORT}`;
const REFERENCE_DIR =
	process.env.PARITY_REFERENCE_DIR ?? resolve(process.cwd(), '../threeui-svelte-react-reference');

async function reachable(url) {
	try {
		return (await fetch(url)).ok;
	} catch {
		return false;
	}
}

// True if anything accepts a TCP connection on the port, on IPv4 or IPv6.
function listening(port, host) {
	return new Promise((done) => {
		const socket = connect({ port, host });
		socket.once('connect', () => {
			socket.destroy();
			done(true);
		});
		socket.once('error', () => done(false));
	});
}

async function portInUse(port) {
	const results = await Promise.all([listening(port, '127.0.0.1'), listening(port, '::1')]);
	return results.some(Boolean);
}

async function start(name, url, port, cwd, children) {
	// Run Vite itself, not npx, so that kill() reaches the server and not a process in between.
	const vite = resolve(cwd, 'node_modules/vite/bin/vite.js');
	const child = spawn(process.execPath, [vite, 'preview', '--port', String(port), '--strictPort'], {
		cwd,
		stdio: 'ignore'
	});
	children.push(child);
	// A server that stops at once, for example on a config error, never answers. Do not wait for it.
	let exited = false;
	child.once('exit', () => (exited = true));
	for (let attempt = 0; attempt < 60 && !exited; attempt += 1) {
		if (await reachable(url)) return;
		await new Promise((done) => setTimeout(done, 500));
	}
	throw new Error(`The ${name} server did not start at ${url}`);
}

/**
 * Starts both preview servers and returns a function that stops them.
 * A server that already runs on a port can serve an old or a dev build,
 * so a used port is an error, not a server to reuse.
 * SIGINT, SIGTERM and every other exit of this process stop the servers too, also during their start.
 */
export async function startServers() {
	const used = [];
	for (const port of [REFERENCE_PORT, SVELTE_PORT]) {
		if (await portInUse(port)) used.push(port);
	}
	if (used.length) {
		throw new Error(
			`Port ${used.join(' and ')} is already in use. Stop the process on it ` +
				'(for example a running "npm run dev" or "vite preview") and run the parity tool again, ' +
				'or set PARITY_PORT and PARITY_REFERENCE_PORT to free ports.'
		);
	}
	const children = [];
	const stop = () => children.forEach((child) => child.kill());
	process.once('exit', stop);
	for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(1));
	try {
		await start('reference', REFERENCE_URL, REFERENCE_PORT, REFERENCE_DIR, children);
		await start('port', PORT_URL, SVELTE_PORT, process.cwd(), children);
	} catch (error) {
		stop();
		throw error;
	}
	return stop;
}
