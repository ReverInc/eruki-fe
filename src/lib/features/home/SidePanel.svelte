<script lang="ts">
	import { CaretDownIcon, CaretUpIcon } from 'phosphor-svelte';
	import ListRowCard from '$lib/ui/ListRowCard.svelte';
	import type { TrendingAnime } from '$lib/api/schemas/anime';

	let {
		title,
		items,
		to = 'watch'
	}: { title: string; items: TrendingAnime[]; to?: 'watch' | 'info' } = $props();

	let expanded = $state(false);

	let visible = $derived(expanded ? items : items.slice(0, 5));
</script>

{#if items.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">{title}</h3>
		<div class="flex flex-col gap-2">
			{#each visible as anime (anime.id)}
				<ListRowCard {anime} {to} />
			{/each}
		</div>
		{#if items.length > 5}
			<button
				type="button"
				class="flex items-center justify-center rounded-[var(--radius-md)] py-1 text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)]"
				aria-label={expanded ? 'Show less' : 'Show more'}
				onclick={() => (expanded = !expanded)}
			>
				{#if expanded}
					<CaretUpIcon size={16} />
				{:else}
					<CaretDownIcon size={16} />
				{/if}
			</button>
		{/if}
	</div>
{/if}
