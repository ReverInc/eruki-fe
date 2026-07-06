<script lang="ts">
	import { goto } from '$app/navigation';
	import { CaretLeftIcon, CaretRightIcon, MagnifyingGlassIcon, XIcon } from 'phosphor-svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import FilterBar from '$lib/features/browse/FilterBar.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface SearchState {
		q: string;
		sort: string;
		format?: string;
		status?: string;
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
			format: data.format,
			status: data.status,
			season: data.season,
			year: data.year,
			page: data.page,
			...overrides
		};
		const params = new URLSearchParams();
		if (state.q) params.set('q', state.q);
		if (state.sort) params.set('sort', state.sort);
		if (state.format) params.set('format', state.format);
		if (state.status) params.set('status', state.status);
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
		format?: string;
		status?: string;
		season?: string;
		year?: number;
	}): void {
		goto(buildHref({ ...partial, page: 1 }));
	}

	function goToPage(page: number): void {
		goto(buildHref({ page }));
	}
</script>

<svelte:head>
	<title>Search · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6">
	<div class="flex flex-col gap-4">
		<div class="flex h-11 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-4">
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
			format={data.format}
			status={data.status}
			season={data.season}
			year={data.year}
			disabled={data.mode === 'search'}
			onchange={handleFilterChange}
		/>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="min-w-0 truncate text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">
			{data.mode === 'search' ? `Results for "${data.q}"` : 'Browse'}
		</h1>
		<div class="flex shrink-0 items-center gap-1.5">
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
				aria-label="Previous page"
				disabled={data.page <= 1}
				onclick={() => goToPage(data.page - 1)}
			>
				<CaretLeftIcon size={16} />
			</button>
			<span class="font-mono text-xs text-[var(--color-text-muted)]">Page {data.page}</span>
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
				aria-label="Next page"
				disabled={!data.hasMore}
				onclick={() => goToPage(data.page + 1)}
			>
				<CaretRightIcon size={16} />
			</button>
		</div>
	</div>

	{#if data.items.length === 0}
		<EmptyState message="No results. Try adjusting your filters." />
	{:else}
		<div class="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
			{#each data.items as anime (anime.id)}
				<PosterCard {anime} />
			{/each}
		</div>
	{/if}
</div>
