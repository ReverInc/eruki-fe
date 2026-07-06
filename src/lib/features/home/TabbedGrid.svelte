<script lang="ts">
	import { getTrending, type TrendingParams } from '$lib/api/endpoints/anime';
	import type { TrendingAnime } from '$lib/api/schemas/anime';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';

	let { initial }: { initial: { items: TrendingAnime[]; hasMore: boolean } } = $props();

	const TABS: Array<{ key: string; label: string; params: TrendingParams }> = [
		{ key: 'newest', label: 'Newest', params: { sort: 'START_DATE_DESC', status: 'RELEASING' } },
		{ key: 'popular', label: 'Popular', params: { sort: 'POPULARITY_DESC' } },
		{ key: 'top', label: 'Top rated', params: { sort: 'SCORE_DESC' } }
	];

	let tab = $state(TABS[0].key);
	let pageNum = $state(1);
	// svelte-ignore state_referenced_locally -- initial is a one-time seed, not tracked
	let items = $state<TrendingAnime[]>(initial.items);
	// svelte-ignore state_referenced_locally -- initial is a one-time seed, not tracked
	let hasMore = $state(initial.hasMore);
	let loading = $state(false);
	let pageInput = $state('1');

	let skipNextLoad = true;

	async function load(): Promise<void> {
		loading = true;
		const def = TABS.find((t) => t.key === tab) ?? TABS[0];
		try {
			const ctx = { fetch: window.fetch };
			const res = await getTrending(ctx, { ...def.params, page: pageNum, perPage: 12 });
			items = res.items;
			hasMore = res.hasMore;
		} catch {
			addToast('Could not load titles', 'error');
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		tab;
		pageNum;
		if (skipNextLoad) {
			skipNextLoad = false;
			return;
		}
		load();
	});

	$effect(() => {
		pageInput = String(pageNum);
	});

	function selectTab(key: string): void {
		if (tab === key) return;
		tab = key;
		pageNum = 1;
	}

	function prevPage(): void {
		if (pageNum <= 1 || loading) return;
		pageNum -= 1;
	}

	function nextPage(): void {
		if (!hasMore || loading) return;
		pageNum += 1;
	}

	function commitPage(): void {
		const n = Math.max(1, Math.floor(Number(pageInput)) || 1);
		pageInput = String(n);
		if (n !== pageNum) pageNum = n;
	}

	function handlePageKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') commitPage();
	}
</script>

<div class="flex flex-col gap-3">
	<div class="flex items-center justify-between gap-3">
		<div class="flex gap-1">
			{#each TABS as def (def.key)}
				<button
					type="button"
					class="rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] font-bold uppercase transition {tab === def.key
						? 'bg-[var(--color-accent-10)] text-[var(--color-accent)]'
						: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}"
					onclick={() => selectTab(def.key)}
				>
					{def.label}
				</button>
			{/each}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
				aria-label="Previous page"
				disabled={pageNum <= 1 || loading}
				onclick={prevPage}
			>
				<CaretLeftIcon size={16} />
			</button>
			<input
				bind:value={pageInput}
				inputmode="numeric"
				class="w-10 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-1 py-1 text-center font-mono text-xs text-[var(--color-text-primary)]"
				onkeydown={handlePageKeydown}
			/>
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-40"
				aria-label="Next page"
				disabled={!hasMore || loading}
				onclick={nextPage}
			>
				<CaretRightIcon size={16} />
			</button>
		</div>
	</div>

	{#if items.length === 0 && !loading}
		<EmptyState message="Nothing here right now." />
	{:else}
		<div
			class="grid grid-cols-3 gap-3 transition-opacity duration-[var(--transition-fast)] sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 {loading
				? 'opacity-60'
				: ''}"
		>
			{#if items.length === 0}
				{#each Array(12) as _, i (i)}
					<Skeleton class="aspect-[2/3] w-full" />
				{/each}
			{:else}
				{#each items as anime (anime.id)}
					<PosterCard {anime} />
				{/each}
			{/if}
		</div>
	{/if}
</div>
