<script lang="ts">
	import { goto } from '$app/navigation';
	import SeasonCard from '$lib/features/browse/SeasonCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Pager from '$lib/ui/Pager.svelte';
	import Seo from '$lib/ui/Seo.svelte';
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
		return `/seasonal?season=${season}&year=${data.year}`;
	}

	function handleYearChange(event: Event): void {
		const year = (event.currentTarget as HTMLSelectElement).value;
		goto(`/seasonal?season=${data.season}&year=${year}`);
	}

	function gotoPage(page: number): void {
		goto(`/seasonal?season=${data.season}&year=${data.year}&page=${page}`);
	}
</script>

<Seo
	title="{SEASON_LABELS[data.season]} {data.year} anime"
	description="Every TV anime airing in {SEASON_LABELS[data.season]} {data.year}, with scores, episode counts and synopses."
/>

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:px-8">
	<h1 class="sr-only">{SEASON_LABELS[data.season]} {data.year} anime</h1>

	<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
		<div class="flex flex-nowrap items-baseline gap-2 overflow-x-auto pb-1">
			{#each SEASONS as season, i (season)}
				{#if i > 0}
					<span aria-hidden="true" class="shrink-0 text-[24px] font-light text-[var(--color-text-muted)]">
						/
					</span>
				{/if}
				<a
					href={seasonHref(season)}
					aria-current={season === data.season ? 'page' : undefined}
					class="shrink-0 transition-colors duration-[var(--transition-fast)] {season === data.season
						? 'text-[32px] font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)]'
						: 'text-[24px] font-bold text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}"
				>
					{SEASON_LABELS[season]}
				</a>
			{/each}
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<label class="flex items-center gap-2 text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
				Year
				<select
					value={data.year}
					onchange={handleYearChange}
					class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1.5 text-[13px] text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)] focus:ring-1 focus:ring-[rgba(245,247,250,0.45)]"
				>
					{#each years as year (year)}
						<option value={year}>{year}</option>
					{/each}
				</select>
			</label>
			<Pager page={data.page} hasNext={data.hasNextPage} onchange={gotoPage} />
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
		{#if data.items.length >= 12}
			<div class="flex justify-center pt-2">
				<Pager page={data.page} hasNext={data.hasNextPage} onchange={gotoPage} />
			</div>
		{/if}
	{/if}
</div>
