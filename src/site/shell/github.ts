/** The repository of the Svelte port. The GitHub star count and the footer link point at it. */
export const GITHUB_REPOSITORY = 'voiji/threeui-svelte';
export const GITHUB_REPOSITORY_URL = `https://github.com/${GITHUB_REPOSITORY}`;
export const GITHUB_API_URL = `https://api.github.com/repos/${GITHUB_REPOSITORY}`;

/** The star count as React shows it: 950, then 1.2K. */
export function formatStars(stars: number): string {
	return new Intl.NumberFormat('en', {
		notation: stars >= 1_000 ? 'compact' : 'standard',
		maximumFractionDigits: 1
	}).format(stars);
}
