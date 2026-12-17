import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

const stop = await startServers();
console.log(`React reference: ${REFERENCE_URL}\nSvelte port:     ${PORT_URL}\nPress Ctrl+C to stop.`);
process.on('SIGINT', () => {
	stop();
	process.exit(0);
});
