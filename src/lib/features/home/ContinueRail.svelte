<script lang="ts">
	import { onMount } from 'svelte';
	import { readLocalHistory, removeLocalHistory } from '#lib/features/history/local-history.ts';
	import ContinueCard from '#lib/ui/cards/ContinueCard.svelte';
	import SectionHead from '#lib/ui/SectionHead.svelte';
	import type { HistoryEntry } from '#lib/domain/progress.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	// History lives only in this browser, so it is read after mount and the
	// section stays hidden on a first visit. Storage keeps it newest first.
	/** Titles the page already loaded, to colour cards whose history has no tint. */
	let { known = [] }: { known?: Anime[] } = $props();
	const tints = $derived(new Map(known.map((a) => [a.id, a.coverColor])));

	const MAX = 8;
	let entries = $state<HistoryEntry[]>([]);

	onMount(() => {
		entries = readLocalHistory().filter((e) => !e.completed);
	});

	function remove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}
</script>

{#if entries.length > 0}
	<section aria-labelledby="continue">
		<SectionHead id="continue" title="Continue watching">
			{#snippet aside()}<a class="see-all" href="/history">History</a>{/snippet}
		</SectionHead>
		<ul class="cw-grid">
			{#each entries.slice(0, MAX) as entry (entry.animeId)}
				<li><ContinueCard {entry} tint={tints.get(entry.animeId)} onremove={remove} /></li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	/* A swipe rail on phones, a grid from tablet up. */
	.cw-grid {
		display: grid;
		gap: 20px;
	}
	@media (max-width: 767.98px) {
		.cw-grid {
			grid-auto-flow: column;
			grid-auto-columns: 82%;
			margin-inline: -16px;
			padding: 4px 16px 8px;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: 16px;
			scrollbar-width: none;
		}
		.cw-grid > li {
			scroll-snap-align: start;
		}
	}
	@media (min-width: 768px) {
		.cw-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1280px) {
		.cw-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
