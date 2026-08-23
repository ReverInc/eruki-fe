<script lang="ts">
	import { goto } from '$app/navigation';
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import SeasonCard from '$lib/features/browse/SeasonCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import { SEASONS, type Season } from '$lib/domain/season';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const SEASON_LABELS: Record<Season, string> = {
		WINTER: 'Winter',
		SPRING: 'Spring',
		SUMMER: 'Summer',
		FALL: 'Fall'
	};

	const currentYear = new Date().getFullYear();
	const years = Array.from({ length: currentYear + 1 - 1980 + 1 }, (_, i) => currentYear + 1 - i);

	function seasonHref(season: Season): string {
		return `/trending?season=${season}&year=${data.year}`;
	}

	function handleYearChange(event: Event): void {
		const year = (event.currentTarget as HTMLSelectElement).value;
		goto(`/trending?season=${data.season}&year=${year}`);
	}

	function gotoPage(delta: number): void {
		goto(`/trending?season=${data.season}&year=${data.year}&page=${data.page + delta}`);
	}
</script>

<svelte:head>
	<title>Trending · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6">
	<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
		<div class="flex flex-nowrap items-baseline gap-2 overflow-x-auto">
			{#each SEASONS as season, i (season)}
				{#if i > 0}
					<span class="text-[24px] font-bold text-[var(--color-text-muted)]">/</span>
				{/if}
				<a
					href={seasonHref(season)}
					class="transition {season === data.season
						? 'text-[32px] font-extrabold text-[var(--color-text-primary)]'
						: 'text-[24px] font-bold text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}"
				>
					{SEASON_LABELS[season]}
				</a>
			{/each}
		</div>
		<div class="flex flex-wrap items-center gap-4">
			<select
				value={data.year}
				onchange={handleYearChange}
				class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1 text-xs text-[var(--color-text-primary)]"
				style="border: var(--border-hairline);"
			>
				{#each years as year (year)}
					<option value={year}>{year}</option>
				{/each}
			</select>
			<div class="flex items-center gap-1.5">
				<button
					type="button"
					class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
					aria-label="Previous page"
					disabled={data.page <= 1}
					onclick={() => gotoPage(-1)}
				>
					<CaretLeftIcon size={16} />
				</button>
				<span class="font-mono text-xs text-[var(--color-text-secondary)]">Page {data.page}</span>
				<button
					type="button"
					class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
					aria-label="Next page"
					disabled={!data.hasNextPage}
					onclick={() => gotoPage(1)}
				>
					<CaretRightIcon size={16} />
				</button>
			</div>
		</div>
	</div>

	{#if data.items.length === 0}
		<EmptyState message="Nothing found for {SEASON_LABELS[data.season]} {data.year}." />
	{:else}
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			{#each data.items as anime (anime.id)}
				<SeasonCard {anime} />
			{/each}
		</div>
	{/if}
</div>
