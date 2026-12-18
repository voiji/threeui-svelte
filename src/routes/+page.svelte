<script lang="ts">
	import { NEUFORM_DEV_EFFECTS } from './dev/neuform/effects.js';
	import { IFRAME_DEV_EFFECTS } from './dev/iframe/effects.js';
	import { CANVAS_DEV_EFFECTS } from './dev/canvas/effects.js';
	import { DOM_DEV_EFFECTS } from './dev/dom/effects.js';
	import { THREE_DEV_EFFECTS } from './dev/three/effects.js';
</script>

<h1>threeui-svelte test pages</h1>
<p>Each page shows one ported component. The site shell replaces this page in stage 4.</p>
<ul>
	<li><a href="/dev/condensation">Condensation (canvas 2D)</a></li>
	<li><a href="/dev/spark-badge">Spark badge (iframe)</a></li>
	<li>
		Neuform effects (iframe)
		<ul>
			{#each Object.keys(NEUFORM_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/neuform/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Other iframe components
		<ul>
			{#each Object.keys(IFRAME_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/iframe/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Canvas and WebGL components
		<ul>
			{#each Object.keys(CANVAS_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/canvas/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		DOM and CSS components
		<ul>
			{#each Object.keys(DOM_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/dom/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
	<li>
		Three.js components (Threlte)
		<ul>
			{#each Object.keys(THREE_DEV_EFFECTS) as name (name)}
				<li><a href="/dev/three/{name}">{name}</a></li>
			{/each}
		</ul>
	</li>
</ul>
