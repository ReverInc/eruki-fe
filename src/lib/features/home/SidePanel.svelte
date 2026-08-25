<script lang="ts">
	import ListRowCard from '$lib/ui/ListRowCard.svelte';
	import type { Anime } from '$lib/api/schemas/anime';

	let {
		title,
		items,
		to = 'watch'
	}: { title: string; items: Anime[]; to?: 'watch' | 'info' } = $props();

	// No expander: the caller decides how many rows there are, and this column is
	// sized to sit alongside the grid beside it rather than to be unfolded.
</script>

{#if items.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">{title}</h3>
		<div class="flex flex-col gap-2">
			{#each items as anime (anime.id)}
				<ListRowCard {anime} {to} />
			{/each}
		</div>
	</div>
{/if}
