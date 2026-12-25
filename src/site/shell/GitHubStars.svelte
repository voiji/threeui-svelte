<script lang="ts">
	import { onMount } from 'svelte';
	import { formatStars, GITHUB_API_URL, GITHUB_REPOSITORY_URL } from './github.js';
	import Icon from './Icon.svelte';

	let stars = $state(0);

	// The count loads in the browser only. The prerendered page shows 0, as React does before its fetch.
	onMount(() => {
		const controller = new AbortController();
		fetch(GITHUB_API_URL, { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal })
			.then((response) => (response.ok ? (response.json() as Promise<{ stargazers_count?: number }>) : undefined))
			.then((repository) => {
				if (typeof repository?.stargazers_count === 'number') stars = repository.stargazers_count;
			})
			.catch(() => undefined);
		return () => controller.abort();
	});
</script>

<a
	class="github-stars inset-shadow"
	href={GITHUB_REPOSITORY_URL}
	target="_blank"
	rel="noreferrer"
	aria-label="View threeui-svelte on GitHub, {stars} stars"
>
	<Icon name="github" />
	<span>{formatStars(stars)}</span>
</a>
