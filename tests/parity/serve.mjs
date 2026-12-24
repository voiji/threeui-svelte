import { PORT_URL, REFERENCE_URL, startServers } from './servers.mjs';

// Ctrl+C is the normal way to stop this script, so it is no error. startServers() stops the servers on exit.
process.once('SIGINT', () => process.exit(0));
await startServers();
console.log(`React reference: ${REFERENCE_URL}\nSvelte port:     ${PORT_URL}\nPress Ctrl+C to stop.`);
