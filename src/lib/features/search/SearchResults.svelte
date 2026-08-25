<script lang="ts">
	import { ClockCounterClockwiseIcon } from 'phosphor-svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import type { Anime } from '$lib/api/schemas/anime';
	import { clearRecent, MIN_QUERY, search, trimmedQuery } from './search.svelte';

	/**
	 * The list body, shared by the inline dropdown and the mobile sheet so the
	 * two can never present the same results differently.
	 */
	let {
		onselect,
		onrecent
	}: {
		onselect: (anime: Anime) => void;
		onrecent: (term: string) => void;
	} = $props();

	const term = $derived(trimmedQuery());
	const showRecent = $derived(term.length < MIN_QUERY && search.recent.length > 0);
</script>

{#if search.loading && search.results.length === 0}
	<div class="flex flex-col gap-2 p-3">
		{#each [0, 1, 2] as i (i)}
			<div class="flex items-center gap-3">
				<Skeleton class="h-14 w-10 shrink-0" />
				<div class="flex min-w-0 flex-1 flex-col gap-1.5">
					<Skeleton class="h-3 w-2/3" />
					<Skeleton class="h-2.5 w-1/3" />
				</div>
			</div>
		{/each}
	</div>
{:else if showRecent}
	<div class="flex items-center justify-between px-3 pt-2.5">
		<span class="text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">Recent</span>
		<button
			type="button"
			class="text-[11px] text-[var(--color-text-muted)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-text-primary)]"
			onclick={clearRecent}
		>
			Clear
		</button>
	</div>
	<ul class="flex flex-col p-1.5">
		{#each search.recent as recentTerm (recentTerm)}
			<li>
				<button
					type="button"
					class="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]"
					onclick={() => onrecent(recentTerm)}
				>
					<ClockCounterClockwiseIcon size={14} class="shrink-0 text-[var(--color-text-muted)]" />
					{recentTerm}
				</button>
			</li>
		{/each}
	</ul>
{:else if search.results.length > 0}
	<ul id="palette-listbox" role="listbox" class="max-h-[70vh] overflow-y-auto p-1.5 md:max-h-96">
		{#each search.results as anime, i (anime.id)}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<li
				id={`palette-opt-${i}`}
				role="option"
				aria-selected={i === search.activeIndex}
				class="flex cursor-pointer items-center gap-3 rounded-[var(--radius-sm)] px-2 py-2 {i ===
				search.activeIndex
					? 'bg-[var(--color-accent-10)]'
					: ''}"
				onmouseenter={() => (search.activeIndex = i)}
				onclick={() => onselect(anime)}
			>
				<img
					src={anime.coverImage ?? ''}
					alt=""
					aria-hidden="true"
					loading="lazy"
					referrerpolicy="no-referrer"
					class="h-14 w-10 shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] object-cover"
				/>
				<div class="flex min-w-0 flex-1 flex-col gap-1">
					<span class="line-clamp-1 text-sm font-semibold text-[var(--color-text-primary)]">
						{anime.title.romaji}
					</span>
					<span
						class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--color-text-muted)]"
					>
						{#if anime.seasonYear}<span class="font-mono">{anime.seasonYear}</span>{/if}
						{#if anime.episodes != null}<span class="font-mono">{anime.episodes} ep</span>{/if}
						{#if anime.meanScore != null}<span class="font-mono">★ {anime.meanScore}</span>{/if}
					</span>
				</div>
			</li>
		{/each}
	</ul>
{:else if term.length >= MIN_QUERY}
	<p class="px-3 py-6 text-center text-sm text-[var(--color-text-muted)]">
		Nothing matched “{term}”.
	</p>
{:else}
	<p class="px-3 py-6 text-center text-sm text-[var(--color-text-muted)]">
		Type at least {MIN_QUERY} characters.
	</p>
{/if}

<div
	class="flex items-center justify-between px-3 py-2 text-[11px] text-[var(--color-text-muted)]"
	style="border-top: var(--border-hairline);"
>
	<span class="hidden md:inline">
		<span class="font-mono">↑↓</span> navigate
		<span class="px-1.5 opacity-40">/</span>
		<span class="font-mono">⏎</span> select
		<span class="px-1.5 opacity-40">/</span>
		<span class="font-mono">esc</span> close
	</span>
	<span class="md:hidden">Press enter to see all results</span>
	{#if term.length > 0}
		<a
			href={`/search?q=${encodeURIComponent(term)}`}
			class="shrink-0 text-[var(--color-accent)] hover:underline"
		>
			View all
		</a>
	{/if}
</div>
