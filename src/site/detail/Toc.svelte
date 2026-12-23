<!-- The "On this page" list of the right rail (React ShaderDocumentation.tsx:963-983), with its scroll spy. -->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Icon from '../shell/Icon.svelte';

	// A section is active when its heading is above this line, measured from the top of the pane.
	const ACTIVATION_OFFSET = 40;

	let { items }: { items: readonly { id: string; label: string }[] } = $props();

	let activeId = $state('');
	// The first item is active until the page scrolls.
	const activeIndex = $derived(
		Math.max(
			0,
			items.findIndex((item) => item.id === activeId)
		)
	);

	// The page scrolls inside .pane-scroll, not in the window. The spy starts again for other items.
	const scrollSpy: Attachment<HTMLElement> = (nav) => {
		const scroller = nav.closest<HTMLElement>('.pane-scroll');
		if (!scroller) return;
		const ids = items.map((item) => item.id);
		let frame = 0;

		function update() {
			frame = 0;
			if (scroller!.scrollTop <= 1) {
				activeId = ids[0] ?? '';
				return;
			}
			const line = scroller!.getBoundingClientRect().top + ACTIVATION_OFFSET;
			let index = ids.findLastIndex(
				(id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line
			);
			// At the end of the page, the last headings cannot reach the line. A linked one of them wins.
			if (scroller!.scrollTop + scroller!.clientHeight >= scroller!.scrollHeight - 1) {
				const linked = ids.indexOf(location.hash.slice(1));
				index = linked > index ? linked : ids.length - 1;
			}
			activeId = ids[index] ?? '';
		}

		function schedule() {
			frame ||= requestAnimationFrame(update);
		}

		scroller.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('hashchange', schedule);
		schedule();
		return () => {
			scroller.removeEventListener('scroll', schedule);
			window.removeEventListener('hashchange', schedule);
			cancelAnimationFrame(frame);
		};
	};
</script>

<div class="toc-head"><Icon name="toc" />On this page</div>
<nav class="toc is-animated" aria-label="On this page" style:--toc-active-index={activeIndex} {@attach scrollSpy}>
	<span class="toc-active-line" aria-hidden="true"></span>
	<span class="toc-active-dot" aria-hidden="true"></span>
	{#each items as item, index (item.id)}
		<div class={['toc-item', index === activeIndex && 'on']}>
			<span class="rl"></span><span class="dot"></span>
			<a
				href="#{item.id}"
				aria-current={index === activeIndex ? 'location' : undefined}
				onclick={() => (activeId = item.id)}>{item.label}</a
			>
		</div>
	{/each}
</nav>
