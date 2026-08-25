<script lang="ts">
	import { goto } from '$app/navigation';
	import { MagnifyingGlassIcon, XIcon } from 'phosphor-svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Pager from '$lib/ui/Pager.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import FilterBar from '$lib/features/browse/FilterBar.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface SearchState {
		q: string;
		sort: string;
		season?: string;
		year?: number;
		page: number;
	}

	// svelte-ignore state_referenced_locally -- data.q is a one-time seed, synced below on navigation
	let queryInput = $state(data.q);

	$effect(() => {
		queryInput = data.q;
	});

	function buildHref(overrides: Partial<SearchState>): string {
		const state: SearchState = {
			q: data.q,
			sort: data.sort,
			season: data.season,
			year: data.year,
			page: data.page,
			...overrides
		};
		const params = new URLSearchParams();
		if (state.q) params.set('q', state.q);
		if (state.sort) params.set('sort', state.sort);
		if (state.season) params.set('season', state.season);
		if (state.year !== undefined) params.set('year', String(state.year));
		params.set('page', String(state.page));
		return `/search?${params.toString()}`;
	}

	function submitQuery(): void {
		goto(buildHref({ q: queryInput.trim(), page: 1 }));
	}

	function clearQuery(): void {
		queryInput = '';
		goto(buildHref({ q: '', page: 1 }));
	}

	function handleInputKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') submitQuery();
	}

	function handleFilterChange(partial: {
		sort?: string;
		season?: string;
		year?: number;
	}): void {
		goto(buildHref({ ...partial, page: 1 }));
	}

	function goToPage(page: number): void {
		goto(buildHref({ page }));
	}

	/**
	 * Tracks are sized rather than counted so three results do not stretch into
	 * six columns' worth of card, and the container is capped to the number of
	 * results there actually are.
	 */
	const TRACK = 150;
	const GAP = 12;
	const gridStyle = $derived(
		`grid-template-columns: repeat(auto-fill, minmax(${TRACK}px, 1fr));` +
			(data.items.length > 0 && data.items.length < 8
				? ` max-width: ${data.items.length * (TRACK + GAP)}px;`
				: '')
	);
</script>

<Seo
	title={data.mode === 'search' ? `${data.q}` : 'Search'}
	description={data.mode === 'search'
		? `TV anime matching “${data.q}” on Eruki.`
		: 'Search the TV anime catalogue by title, or browse a season.'}
/>

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:px-8">
	<div class="flex flex-col gap-4">
		<div
			class="flex h-11 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-4 transition-colors duration-[var(--transition-fast)] focus-within:bg-[var(--color-bg-highest)] focus-within:ring-1 focus-within:ring-[rgba(245,247,250,0.45)] md:hidden"
		>
			<MagnifyingGlassIcon size={18} class="shrink-0 text-[var(--color-text-muted)]" />
			<input
				bind:value={queryInput}
				type="text"
				placeholder="Search anime"
				class="min-w-0 flex-1 bg-transparent text-base text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
				onkeydown={handleInputKeydown}
			/>
			{#if queryInput}
				<button
					type="button"
					aria-label="Clear search"
					class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-highest)]"
					onclick={clearQuery}
				>
					<XIcon size={14} />
				</button>
			{/if}
		</div>

		<FilterBar
			sort={data.sort}
			season={data.season}
			year={data.year}
			mode={data.mode}
			onchange={handleFilterChange}
		/>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="min-w-0 truncate text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">
			{data.mode === 'search' ? `Results for "${data.q}"` : 'Browse'}
		</h1>
		<Pager page={data.page} hasNext={data.hasNextPage} onchange={goToPage} />
	</div>

	{#if data.items.length === 0}
		<EmptyState message="No results. Try adjusting your filters." />
	{:else}
		<div class="grid gap-3" style={gridStyle}>
			{#each data.items as anime (anime.id)}
				<PosterCard {anime} />
			{/each}
		</div>
		{#if data.items.length >= 12}
			<div class="flex justify-center pt-2">
				<Pager page={data.page} hasNext={data.hasNextPage} onchange={goToPage} />
			</div>
		{/if}
	{/if}
</div>
