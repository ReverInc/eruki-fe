<script lang="ts">
	import type { Snippet } from 'svelte';
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import { createRailScroll } from './rail-scroll.svelte.ts';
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

	const rail = createRailScroll();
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
				aria-disabled={rail.atStart}
				onclick={() => rail.page(-1)}><CaretLeftIcon aria-hidden="true" /></button
			>
			<button
				type="button"
				class="icon-btn hidden md:inline-grid"
				aria-label="Scroll {title} forward"
				aria-controls="{id}-list"
				aria-disabled={rail.atEnd}
				onclick={() => rail.page(1)}><CaretRightIcon aria-hidden="true" /></button
			>
		{/snippet}
	</SectionHead>
	<ul
		id="{id}-list"
		class={['rail', kind === 'posters' ? 'rail-posters' : 'rail-episodes', !rail.atEnd && 'has-more']}
		{@attach rail.track}
	>
		{@render children()}
	</ul>
</section>
