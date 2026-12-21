<script lang="ts">
	import type { Snippet } from 'svelte';
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import SectionHead from './SectionHead.svelte';

	/**
	 * A titled row that scrolls sideways: snap on touch, arrow buttons from
	 * tablet up. The list is a plain <ul>, so it reads as one list to screen
	 * readers and every card stays in the tab order.
	 */
	let {
		id,
		title,
		eyebrow,
		kind,
		link,
		note,
		children
	}: {
		id: string;
		title: string;
		eyebrow?: string;
		kind: 'posters' | 'episodes';
		link?: { href: string; label: string };
		note?: Snippet;
		children: Snippet;
	} = $props();

	let list: HTMLUListElement | undefined = $state();
	let atStart = $state(true);
	let atEnd = $state(false);

	function update(): void {
		if (!list) return;
		atStart = list.scrollLeft <= 4;
		atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
	}

	function page(dir: 1 | -1): void {
		if (!list || (dir === 1 ? atEnd : atStart)) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		list.scrollBy({ left: dir * list.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
	}

	$effect(() => {
		update();
		const ro = new ResizeObserver(update);
		if (list) ro.observe(list);
		return () => ro.disconnect();
	});
</script>

<section aria-labelledby={id}>
	<SectionHead {id} {title} {eyebrow} {note}>
		{#snippet aside()}
			{#if link}<a class="see-all" href={link.href}>{link.label}</a>{/if}
			<button
				type="button"
				class="icon-btn hidden md:inline-grid"
				aria-label="Scroll {title} back"
				aria-controls="{id}-list"
				aria-disabled={atStart}
				onclick={() => page(-1)}><CaretLeftIcon aria-hidden="true" /></button
			>
			<button
				type="button"
				class="icon-btn hidden md:inline-grid"
				aria-label="Scroll {title} forward"
				aria-controls="{id}-list"
				aria-disabled={atEnd}
				onclick={() => page(1)}><CaretRightIcon aria-hidden="true" /></button
			>
		{/snippet}
	</SectionHead>
	<ul
		id="{id}-list"
		class={['rail', kind === 'posters' ? 'rail-posters' : 'rail-episodes', !atEnd && 'has-more']}
		bind:this={list}
		onscroll={update}
	>
		{@render children()}
	</ul>
</section>
