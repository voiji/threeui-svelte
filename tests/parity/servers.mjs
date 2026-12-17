import { spawn } from 'node:child_process';
import { connect } from 'node:net';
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

async function start(name, url, port, cwd) {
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

/**
 * Starts both preview servers and returns a function that stops them.
 * A server that already runs on a port can serve an old or a dev build,
 * so a used port is an error, not a server to reuse.
 */
export async function startServers() {
	const used = [];
	for (const port of [5174, 5173]) {
		if (await portInUse(port)) used.push(port);
	}
	if (used.length) {
		throw new Error(
			`Port ${used.join(' and ')} is already in use. Stop the process on it ` +
				'(for example a running "npm run dev" or "vite preview") and run the parity tool again.'
		);
	}
	const reference = await start('reference', REFERENCE_URL, 5174, REFERENCE_DIR);
	let port;
	try {
		port = await start('port', PORT_URL, 5173, process.cwd());
	} catch (error) {
		reference.kill();
		throw error;
	}
	return () => [reference, port].forEach((child) => child.kill());
}
