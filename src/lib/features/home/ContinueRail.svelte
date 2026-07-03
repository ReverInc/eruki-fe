<script lang="ts">
	import { onMount } from 'svelte';
	import { readLocalHistory, removeLocalHistory } from '$lib/features/history/local-history';
	import ContinueCard from '$lib/ui/ContinueCard.svelte';
	import type { HistoryEntry } from '$lib/domain/progress';

	let entries = $state<HistoryEntry[]>([]);

	onMount(() => {
		entries = readLocalHistory();
	});

	function handleRemove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}
</script>

{#if entries.length > 0}
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between">
			<h2 class="text-[15px] font-bold text-[var(--color-text-primary)]">Continue watching</h2>
			<a href="/history" class="text-sm text-[var(--color-accent)] hover:underline">View all</a>
		</div>
		<div class="flex snap-x gap-3 overflow-x-auto pb-1">
			{#each entries as entry (entry.animeId)}
				<ContinueCard {entry} onremove={handleRemove} />
			{/each}
		</div>
	</section>
{/if}
