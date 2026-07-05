<script lang="ts">
	import { onMount } from 'svelte';
	import { getTrending } from '$lib/api/endpoints/anime';
	import ListRowCard from '$lib/ui/ListRowCard.svelte';
	import type { TrendingAnime } from '$lib/api/schemas/anime';

	let { excludeId }: { excludeId: number } = $props();

	let items = $state<TrendingAnime[]>([]);
	let failed = $state(false);
	let visible = $state(6);

	onMount(async () => {
		try {
			const res = await getTrending(
				{ fetch: window.fetch },
				{ sort: 'POPULARITY_DESC', perPage: 13 }
			);
			items = res.items.filter((item) => item.id !== excludeId);
		} catch {
			failed = true;
		}
	});
</script>

{#if !failed && items.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">
			You might also like
		</h3>
		<div class="flex flex-col gap-2">
			{#each items.slice(0, visible) as anime (anime.id)}
				<ListRowCard {anime} to="watch" />
			{/each}
		</div>
		{#if visible < items.length}
			<button
				type="button"
				class="rounded-[var(--radius-md)] py-1.5 text-[11px] uppercase tracking-wide text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)]"
				style="border: 1px dashed rgba(245, 247, 250, 0.14);"
				onclick={() => (visible = items.length)}
			>
				Load more
			</button>
		{/if}
	</div>
{/if}
