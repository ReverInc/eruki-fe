<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { MagnifyingGlassIcon, XIcon } from 'phosphor-svelte';
	import { slugify } from '#lib/domain/slug.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';
	import SearchResults from './SearchResults.svelte';
	import {
		closeSearchSheet,
		loadRecent,
		moveActive,
		openSearchSheet,
		queryChanged,
		rememberQuery,
		resetQuery,
		search,
		searchSheet,
		trimmedQuery
	} from './search.svelte';

	/**
	 * The inline field, `md` and up. Below that the bar shows `SearchTrigger`
	 * instead, and the sheet itself is mounted by the layout - a `position:
	 * fixed` overlay rendered inside the top bar is clipped to it, because
	 * `backdrop-filter` makes the header a containing block for fixed
	 * descendants.
	 *
	 * This stays mounted (hidden) below `md` so the `/` and Cmd-K shortcuts keep
	 * working on a tablet with a keyboard attached.
	 */
	let open = $state(false);
	let rootEl: HTMLDivElement | undefined = $state();
	let inputEl: HTMLInputElement | undefined = $state();

	function isTypingTarget(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
	}

	function handleWindowKeydown(event: KeyboardEvent): void {
		if (isTypingTarget(event.target)) return;
		const isSlash = event.key === '/';
		const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
		if (!isSlash && !isCmdK) return;
		event.preventDefault();
		if (window.matchMedia('(min-width: 768px)').matches) {
			loadRecent();
			open = true;
			inputEl?.focus();
		} else {
			openSearchSheet();
		}
	}

	function handleWindowClick(event: MouseEvent): void {
		if (!rootEl || searchSheet.open) return;
		if (!rootEl.contains(event.target as Node)) open = false;
	}

	function handleInput(): void {
		open = true;
		queryChanged();
	}

	function selectResult(anime: Anime): void {
		rememberQuery(trimmedQuery());
		open = false;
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
		open = false;
		goto('/search?q=' + encodeURIComponent(term));
	}

	function handleInputKeydown(event: KeyboardEvent): void {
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
			open = false;
			inputEl?.blur();
		}
	}

	afterNavigate(() => {
		open = false;
	});
</script>

<svelte:window onkeydown={handleWindowKeydown} onclick={handleWindowClick} />

<div class="relative w-full max-w-xl" bind:this={rootEl}>
	<div
		class="hidden h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 transition-colors duration-[var(--transition-fast)] focus-within:bg-[var(--color-bg-highest)] focus-within:ring-1 focus-within:ring-[rgba(245,247,250,0.45)] md:flex"
	>
		<MagnifyingGlassIcon size={16} class="shrink-0 text-[var(--color-text-muted)]" />
		<input
			bind:this={inputEl}
			bind:value={search.query}
			type="text"
			role="combobox"
			aria-expanded={open}
			aria-controls="palette-listbox"
			aria-activedescendant={search.activeIndex >= 0
				? `palette-opt-${search.activeIndex}`
				: undefined}
			placeholder="Search anime"
			class="min-w-0 flex-1 bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
			oninput={handleInput}
			onfocus={() => {
				loadRecent();
				open = true;
			}}
			onkeydown={handleInputKeydown}
		/>
		{#if search.query}
			<button
				type="button"
				class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
				aria-label="Clear search"
				onclick={resetQuery}
			>
				<XIcon size={12} />
			</button>
		{:else}
			<kbd
				class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-highest)] px-1.5 py-0.5 font-mono text-xs leading-none text-[var(--color-text-muted)]"
			>
				⌘K
			</kbd>
		{/if}
	</div>

	{#if open && !searchSheet.open}
		<div
			class="absolute left-0 top-full z-50 mt-2 hidden w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] md:block"
			style="border: var(--border-hairline); box-shadow: var(--shadow-card);"
		>
			<SearchResults onselect={selectResult} onrecent={useRecent} />
		</div>
	{/if}
</div>
