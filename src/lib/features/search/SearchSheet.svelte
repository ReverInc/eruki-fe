<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { MagnifyingGlassIcon } from 'phosphor-svelte';
	import { slugify } from '#lib/domain/slug.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';
	import SearchResults from './SearchResults.svelte';
	import {
		closeSearchSheet,
		moveActive,
		queryChanged,
		rememberQuery,
		search,
		searchSheet,
		trimmedQuery
	} from './search.svelte';

	/**
	 * Mounted by the layout, not by the top bar. The header sets
	 * `backdrop-filter`, which makes it a containing block for `position: fixed`
	 * descendants - a sheet rendered inside it was clipped to the bar's own 64px
	 * strip instead of covering the viewport.
	 */
	let inputEl: HTMLInputElement | undefined = $state();

	$effect(() => {
		if (searchSheet.open) {
			queueMicrotask(() => inputEl?.focus());
		}
	});

	function selectResult(anime: Anime): void {
		rememberQuery(trimmedQuery());
		closeSearchSheet();
		goto(`/watch/${anime.id}/${slugify(anime.title.romaji)}`);
	}

	function useRecent(term: string): void {
		search.query = term;
		queryChanged();
		inputEl?.focus();
	}

	function commit(): void {
		const active = search.activeIndex >= 0 ? search.results[search.activeIndex] : undefined;
		if (active) {
			selectResult(active);
			return;
		}
		const term = trimmedQuery();
		if (term.length === 0) return;
		rememberQuery(term);
		closeSearchSheet();
		goto('/search?q=' + encodeURIComponent(term));
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			moveActive(1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			moveActive(-1);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			commit();
		} else if (event.key === 'Escape') {
			closeSearchSheet();
		}
	}

	afterNavigate(() => closeSearchSheet());
</script>

{#if searchSheet.open}
	<div class="fixed inset-0 z-[60] flex flex-col bg-[var(--color-bg-base)] md:hidden">
		<div
			class="flex h-16 shrink-0 items-center gap-2 px-4 transition-colors duration-[var(--transition-fast)] focus-within:bg-[var(--color-bg-surface)]"
			style="border-bottom: var(--border-hairline);"
		>
			<MagnifyingGlassIcon size={18} class="shrink-0 text-[var(--color-text-muted)]" />
			<input
				bind:this={inputEl}
				bind:value={search.query}
				type="text"
				role="combobox"
				aria-expanded="true"
				aria-controls="palette-listbox"
				placeholder="Search anime"
				class="min-w-0 flex-1 bg-transparent text-base text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
				oninput={queryChanged}
				onkeydown={handleKeydown}
			/>
			<button
				type="button"
				class="shrink-0 rounded-[var(--radius-md)] px-2 py-1 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-text-primary)]"
				onclick={closeSearchSheet}
			>
				Cancel
			</button>
		</div>
		<div class="min-h-0 flex-1 overflow-y-auto">
			<SearchResults onselect={selectResult} onrecent={useRecent} />
		</div>
	</div>
{/if}
