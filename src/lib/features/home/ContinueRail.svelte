<script lang="ts">
	import { onMount } from 'svelte';
	import { readLocalHistory, removeLocalHistory } from '#lib/features/history/local-history.ts';
	import ContinueCard from '#lib/ui/ContinueCard.svelte';
	import type { HistoryEntry } from '#lib/domain/progress.ts';

	// History lives only in this browser, so it is read after mount. Storage
	// keeps it newest first.
	let entries = $state<HistoryEntry[]>([]);

	onMount(() => {
		entries = readLocalHistory().filter((e) => !e.completed);
	});

	function handleRemove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}
</script>

{#if entries.length > 0}
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between">
			<h2
				class="text-sm font-semibold text-[var(--color-text-secondary)]"
			>
				Continue watching
			</h2>
			<a href="/history" class="text-sm text-[var(--color-accent)] hover:underline">View all</a>
		</div>
		<div class="flex snap-x gap-3 overflow-x-auto pb-1">
			{#each entries as entry (entry.animeId)}
				<div class="w-[248px] shrink-0 snap-start">
					<ContinueCard {entry} onremove={handleRemove} />
				</div>
			{/each}
		</div>
	</section>
{/if}
