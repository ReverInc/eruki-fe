<script lang="ts">
	import { onMount } from 'svelte';
	import { readLocalHistory, removeLocalHistory } from '#lib/features/history/local-history.ts';
	import ContinueCard from '#lib/ui/cards/ContinueCard.svelte';
	import SectionHead from '#lib/ui/SectionHead.svelte';
	import type { HistoryEntry } from '#lib/domain/progress.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	// History lives only in this browser, so it is read after mount and the
	// section stays hidden on a first visit. Storage keeps it newest first.
	// Until then the server's placeholder holds the section's space, shown only
	// when app.html's script found unfinished history (data-continue on <html>).
	/** Titles the page already loaded, to colour cards whose history has no tint. */
	let { known = [] }: { known?: Anime[] } = $props();
	const tints = $derived(new Map(known.map((a) => [a.id, a.coverColor])));

	const MAX = 8;
	let entries = $state<HistoryEntry[]>([]);
	let ready = $state(false);

	onMount(() => {
		entries = readLocalHistory().filter((e) => !e.completed);
		ready = true;
	});

	function remove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}
</script>

{#snippet head()}
	<SectionHead id="continue" title="Continue watching">
		{#snippet aside()}<a class="see-all" href="/library">Library</a>{/snippet}
	</SectionHead>
{/snippet}

{#if !ready}
	<!-- The Library's history skeleton in this section's grid; app.css shows as many cards as history holds. -->
	<section class="continue-pending" aria-labelledby="continue">
		{@render head()}
		<ul class="cw-grid" aria-busy="true" aria-label="Loading Continue watching">
			{#each { length: MAX } as _, i (i)}
				<li class="animate-pulse">
					<div class="aspect-video rounded-md bg-surface-1"></div>
					<p class="mt-3 text-card"><span class="inline-block w-3/4 rounded-sm bg-surface-1">&nbsp;</span></p>
					<p class="mt-1 text-label"><span class="inline-block w-1/3 rounded-sm bg-surface-1">&nbsp;</span></p>
				</li>
			{/each}
		</ul>
	</section>
{:else if entries.length > 0}
	<section aria-labelledby="continue">
		{@render head()}
		<ul class="cw-grid">
			{#each entries.slice(0, MAX) as entry (entry.animeId)}
				<li><ContinueCard {entry} tint={tints.get(entry.animeId)} onremove={remove} /></li>
			{/each}
		</ul>
	</section>
{/if}
