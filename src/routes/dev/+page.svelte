<script lang="ts">
	import { resolve } from '$app/paths';
	import { NEUFORM_DEV_EFFECTS } from './neuform/effects.js';
	import { IFRAME_DEV_EFFECTS } from './iframe/effects.js';
	import { CANVAS_DEV_EFFECTS } from './canvas/effects.js';
	import { DOM_DEV_EFFECTS } from './dom/effects.js';
	import { THREE_DEV_EFFECTS } from './three/effects.js';
</script>

<h1>threeui-svelte test pages</h1>
<p>Each page shows one ported component. Stage 5 moves the parity pairs to site routes and deletes these pages.</p>
<ul>
	<li><a href={resolve('/dev/condensation')}>Condensation (canvas 2D)</a></li>
	<li><a href={resolve('/dev/spark-badge')}>Spark badge (iframe)</a></li>
	<li>
		Neuform effects (iframe)
		<ul>
			{#each Object.keys(NEUFORM_DEV_EFFECTS) as name (name)}
				<li><a href={resolve('/dev/neuform/[name]', { name })}>{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Other iframe components
		<ul>
			{#each Object.keys(IFRAME_DEV_EFFECTS) as name (name)}
				<li><a href={resolve('/dev/iframe/[name]', { name })}>{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Canvas and WebGL components
		<ul>
			{#each Object.keys(CANVAS_DEV_EFFECTS) as name (name)}
				<li><a href={resolve('/dev/canvas/[name]', { name })}>{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		DOM and CSS components
		<ul>
			{#each Object.keys(DOM_DEV_EFFECTS) as name (name)}
				<li><a href={resolve('/dev/dom/[name]', { name })}>{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Three.js components (Threlte)
		<ul>
			{#each Object.keys(THREE_DEV_EFFECTS) as name (name)}
				<li><a href={resolve('/dev/three/[name]', { name })}>{name}</a></li>
			{/each}
		</ul>
	</li>
</ul>
