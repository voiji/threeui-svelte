// Both sides use the same renderer. The graphics chip of a Mac draws the heavy scenes in under a second.
// Software rendering needs minutes for them. On a machine without Metal, set PARITY_RENDERER=software.
export const GPU_ARGS =
	process.env.PARITY_RENDERER === 'software'
		? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
		: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
