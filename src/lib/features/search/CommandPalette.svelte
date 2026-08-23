<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { searchAnime } from '$lib/api/endpoints/anime';
	import type { Anime } from '$lib/api/schemas/anime';
	import { humanizeFormat } from '$lib/domain/status';
	import { slugify } from '$lib/domain/slug';
	import { MagnifyingGlassIcon } from 'phosphor-svelte';
	import Chip from '$lib/ui/Chip.svelte';

	let query = $state('');
	let open = $state(false);
	let results: Anime[] = $state([]);
	let activeIndex = $state(-1);

	let rootEl: HTMLDivElement | undefined = $state();
	let inputEl: HTMLInputElement | undefined = $state();

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	let searchToken = 0;

	function isTypingTarget(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
	}

	function handleWindowKeydown(event: KeyboardEvent): void {
		if (isTypingTarget(event.target)) return;
		const isSlash = event.key === '/';
		const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
		if (isSlash || isCmdK) {
			event.preventDefault();
			inputEl?.focus();
		}
	}

	function handleWindowClick(event: MouseEvent): void {
		if (!rootEl) return;
		if (!rootEl.contains(event.target as Node)) {
			open = false;
		}
	}

	async function runSearch(trimmed: string): Promise<void> {
		const token = ++searchToken;
		try {
			const ctx = { fetch: window.fetch };
			const res = await searchAnime(ctx, { q: trimmed, page: 1 });
			if (token !== searchToken) return;
			results = res.items.slice(0, 6);
			open = true;
		} catch {
			if (token !== searchToken) return;
			results = [];
			open = true;
		}
	}

	function handleInput(): void {
		activeIndex = -1;
		if (debounceTimer) clearTimeout(debounceTimer);
		const trimmed = query.trim();
		if (trimmed.length < 2) {
			searchToken++;
			results = [];
			open = false;
			return;
		}
		debounceTimer = setTimeout(() => runSearch(trimmed), 250);
	}

	function selectResult(anime: Anime): void {
		open = false;
		goto(`/watch/${anime.id}/${slugify(anime.title.romaji)}`);
	}

	function commit(): void {
		const active = activeIndex >= 0 ? results[activeIndex] : undefined;
		open = false;
		if (active) {
			goto(`/watch/${active.id}/${slugify(active.title.romaji)}`);
		} else {
			goto('/search?q=' + encodeURIComponent(query));
		}
	}

	function handleInputKeydown(event: KeyboardEvent): void {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (results.length === 0) return;
			activeIndex = (activeIndex + 1) % results.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (results.length === 0) return;
			activeIndex = (activeIndex - 1 + results.length) % results.length;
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

<div class="relative w-full" bind:this={rootEl}>
	<div class="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-2">
		<MagnifyingGlassIcon size={16} class="shrink-0 text-[var(--color-text-muted)]" />
		<input
			bind:this={inputEl}
			bind:value={query}
			type="text"
			role="combobox"
			aria-expanded={open}
			aria-controls="palette-listbox"
			aria-activedescendant={activeIndex >= 0 ? `palette-opt-${activeIndex}` : undefined}
			placeholder="Search anime"
			class="min-w-0 flex-1 bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
			oninput={handleInput}
			onkeydown={handleInputKeydown}
		/>
		<kbd class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-highest)] px-1.5 py-0.5 text-xs text-[var(--color-text-muted)]">
			⌘K
		</kbd>
	</div>

	{#if open}
		<div
			class="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-surface)]"
			style="border: var(--border-hairline); box-shadow: var(--shadow-card);"
		>
			{#if results.length > 0}
				<ul id="palette-listbox" role="listbox" class="max-h-96 overflow-y-auto">
					{#each results as anime, i (anime.id)}
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<li
							id={`palette-opt-${i}`}
							role="option"
							aria-selected={i === activeIndex}
							class="flex cursor-pointer items-center gap-3 px-3 py-2 {i === activeIndex
								? 'bg-[var(--color-accent-10)]'
								: ''}"
							onmouseenter={() => (activeIndex = i)}
							onclick={() => selectResult(anime)}
						>
							<img
								src={anime.coverImage ?? ''}
								alt={anime.title.romaji}
								loading="lazy"
								referrerpolicy="no-referrer"
								class="h-11 w-8 shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] object-cover"
							/>
							<span class="min-w-0 flex-1 truncate text-sm text-[var(--color-text-primary)]">{anime.title.romaji}</span>
							<span class="flex shrink-0 items-center gap-1">
								{#if humanizeFormat(anime.format)}
									<Chip>{humanizeFormat(anime.format)}</Chip>
								{/if}
								{#if anime.episodes != null}
									<Chip mono>{anime.episodes} ep</Chip>
								{/if}
								{#if anime.meanScore != null}
									<Chip mono>★ {anime.meanScore}</Chip>
								{/if}
							</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="px-3 py-4 text-sm text-[var(--color-text-muted)]">No results</p>
			{/if}
			<div
				class="flex items-center justify-between px-3 py-2 text-xs text-[var(--color-text-muted)]"
				style="border-top: var(--border-hairline);"
			>
				<span>↑↓ navigate · ⏎ select · Esc close</span>
				<a href={`/search?q=${encodeURIComponent(query)}`} class="text-[var(--color-accent)] hover:underline">
					View all
				</a>
			</div>
		</div>
	{/if}
</div>
