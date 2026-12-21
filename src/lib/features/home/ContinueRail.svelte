<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { readLocalHistory, removeLocalHistory, restoreLocalHistory } from '#lib/features/history/local-history.ts';
	import ContinueCard from '#lib/ui/cards/ContinueCard.svelte';
	import SectionHead from '#lib/ui/SectionHead.svelte';
	import { focusFirst, holdsFocus, neighbourId, removeButton } from '#lib/ui/list-focus.ts';
	import { easeInOut, motionMs } from '#lib/ui/motion.ts';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import { continueEntries, displayTitle, type ContinueEntry } from '#lib/domain/progress.ts';
	import type { Anime, ScheduleItem } from '#lib/api/schemas/anime.ts';

	// History lives only in this browser, so it is read after mount and the
	// section stays hidden on a first visit. Storage keeps it newest first.
	// Until then the server's placeholder holds the section's space, shown only
	// when app.html's script found unfinished history (data-continue on <html>).
	/**
	 * `known`: titles the page already loaded, to colour cards whose history has no tint.
	 * `aired`: recent airings, so a finished show comes back when its next episode is out.
	 */
	let { known = [], aired = [] }: { known?: Anime[]; aired?: ScheduleItem[] } = $props();
	const tints = $derived(new Map(known.map((a) => [a.id, a.coverColor])));

	const MAX = 8;
	let entries = $state<ContinueEntry[]>([]);
	let ready = $state(false);

	let list = $state<HTMLElement>();
	// Removed cards fade where they stand while the rest glide into the gap.
	const glide = { duration: motionMs('slow'), easing: easeInOut };
	const leave = { duration: motionMs('fast') };

	const read = () => continueEntries(readLocalHistory(), aired, Date.now() / 1000);

	onMount(() => {
		entries = read();
		ready = true;
	});

	function remove(animeId: number): void {
		const next = neighbourId(entries, animeId);
		const focused = holdsFocus(list, animeId);
		const removed = removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
		// With the last card gone the section hides, so focus goes to the page's main landmark.
		if (focused) focusFirst(document, [...(next === undefined ? [] : [removeButton(next)]), '#main']);
		if (!removed) return;
		addToast(`${displayTitle(removed.entry)} removed from Continue watching`, 'info', {
			label: 'Undo',
			run: () => {
				restoreLocalHistory(removed.entry, removed.index);
				entries = read();
				focusFirst(document, [removeButton(animeId)]);
			}
		});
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
		<ul class="cw-grid" bind:this={list}>
			{#each entries.slice(0, MAX) as entry (entry.animeId)}
				<li data-anime-id={entry.animeId} animate:flip={glide} out:fade={leave}>
					<ContinueCard {entry} tint={tints.get(entry.animeId)} onremove={remove} />
				</li>
			{/each}
		</ul>
	</section>
{/if}
