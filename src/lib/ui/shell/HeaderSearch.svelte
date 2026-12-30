<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { MagnifyingGlassIcon, StarIcon, ClockCounterClockwiseIcon } from 'phosphor-svelte';
	import type { Anime } from '#lib/api/schemas/anime.ts';
	import Art from '#lib/ui/Art.svelte';
	import { episodeCount } from '#lib/domain/episodes.ts';
	import { humanizeFormat } from '#lib/domain/status.ts';
	import { altTitle, infoHref, mainTitle } from '#lib/domain/title.ts';
	import {
		clearRecent,
		loadRecent,
		MIN_QUERY,
		queryChanged,
		rememberQuery,
		search,
		syncQuery,
		trimmedQuery
	} from '#lib/features/search/search.svelte.ts';

	// Inline search for tablet and up (DESIGN.md: "Search"). Phones use the /search page from the tab bar.
	type Option = { kind: 'title'; anime: Anime } | { kind: 'recent'; term: string };

	let input: HTMLInputElement | undefined = $state();
	let box: HTMLElement | undefined = $state();
	let open = $state(false);
	let active = $state(-1);
	let restoringFocus = false;

	const term = $derived(trimmedQuery());
	const options: Option[] = $derived(
		term.length >= MIN_QUERY
			? search.results.slice(0, 5).map((anime) => ({ kind: 'title', anime }))
			: search.recent.map((t) => ({ kind: 'recent', term: t }))
	);
	const showPanel = $derived(
		open && (term.length >= MIN_QUERY || search.recent.length > 0)
	);

	function cap(s: string): string {
		return s.charAt(0) + s.slice(1).toLowerCase();
	}

	function onfocus(): void {
		if (restoringFocus) return;
		loadRecent();
		open = true;
		if (trimmedQuery().length >= MIN_QUERY && search.results.length === 0 && !search.loading) {
			queryChanged();
		}
	}

	$effect(() => {
		if (page.route.id !== '/search') return;
		const q = page.url.searchParams.get('q') ?? '';
		untrack(() => syncQuery(q));
	});

	function oninput(): void {
		active = -1;
		open = true;
		queryChanged();
	}

	function close(): void {
		open = false;
		active = -1;
	}

	function choose(option: Option): void {
		if (option.kind === 'recent') {
			search.query = option.term;
			queryChanged();
			input?.focus();
			return;
		}
		rememberQuery(term);
		close();
		input?.blur();
		void goto(infoHref(option.anime));
	}

	function seeAll(): void {
		if (term.length < MIN_QUERY) return;
		rememberQuery(term);
		close();
		input?.blur();
		void goto(`/search?q=${encodeURIComponent(term)}`);
	}

	function onkeydown(event: KeyboardEvent): void {
		// Enter or Escape while an IME composes confirms or cancels the composition.
		if (event.isComposing || event.keyCode === 229) return;
		const n = options.length;
		if (event.key === 'ArrowDown' && n) {
			active = (active + 1) % n;
			open = true;
			event.preventDefault();
		} else if (event.key === 'ArrowUp' && n) {
			active = (active - 1 + n) % n;
			event.preventDefault();
		} else if (event.key === 'Enter') {
			event.preventDefault();
			if (active >= 0 && options[active]) choose(options[active]);
			else seeAll();
		}
	}

	function onfocusout(event: FocusEvent): void {
		const to = event.relatedTarget;
		if (to instanceof Node && box?.contains(to)) return;
		close();
	}

	function onWindowKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && !event.isComposing && event.keyCode !== 229) {
			if (box?.contains(event.target as Node)) {
				// The first Escape closes the panel and keeps focus on the input (and its
				// text, which a search field clears on Escape); a second one leaves it.
				if (showPanel) {
					event.preventDefault();
					const fromPanel = document.activeElement !== input;
					close();
					if (fromPanel) {
						restoringFocus = true;
						input?.focus();
						restoringFocus = false;
					}
				} else {
					input?.blur();
					close();
				}
			}
			return;
		}
		if (event.key !== '/' || event.defaultPrevented) return;
		const el = document.activeElement;
		if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
		// Below lg the field is hidden; let the key through rather than focus nothing.
		if (!input || input.offsetParent === null) return;
		event.preventDefault();
		input?.focus();
	}

	function onWindowPointerdown(event: PointerEvent): void {
		if (open && box && !box.contains(event.target as Node)) close();
	}

	// Highlights the typed text inside a title without trusting it as HTML.
	function parts(text: string, q: string): [string, string, string] {
		const i = text.toLowerCase().indexOf(q.toLowerCase());
		if (!q || i < 0) return [text, '', ''];
		return [text.slice(0, i), text.slice(i, i + q.length), text.slice(i + q.length)];
	}
</script>

<svelte:window onkeydown={onWindowKeydown} onpointerdown={onWindowPointerdown} />

{#snippet marked(text: string)}
	{@const [a, b, c] = parts(text, term)}{a}{#if b}<mark class="bg-transparent text-accent">{b}</mark>{/if}{c}
{/snippet}

<div class="relative w-[min(420px,34vw)]" role="search" bind:this={box} {onfocusout}>
	<MagnifyingGlassIcon
		class="pointer-events-none absolute top-1/2 left-[15px] size-[18px] -translate-y-1/2 text-ink-3"
		aria-hidden="true"
	/>
	<input
		bind:this={input}
		bind:value={search.query}
		type="search"
		placeholder="Search titles, romaji or 日本語"
		autocomplete="off"
		spellcheck="false"
		role="combobox"
		aria-label="Search anime"
		aria-autocomplete="list"
		aria-controls="header-search-list"
		aria-expanded={showPanel}
		aria-activedescendant={showPanel && active >= 0 ? `hs-opt-${active}` : undefined}
		class="h-[42px] w-full rounded-md bg-surface-3/60 pr-11 pl-11 text-body text-ink inset-ring inset-ring-line transition-[background-color,box-shadow] duration-(--duration-fast) placeholder:text-ink-3 focus:bg-surface-2 focus:ring-2 focus:ring-accent focus:ring-inset focus:outline-none [&::-webkit-search-cancel-button]:hidden"
		{onfocus}
		{oninput}
		{onkeydown}
	/>
	<kbd class="absolute top-1/2 right-[11px] -translate-y-1/2" aria-hidden="true">/</kbd>

	<!-- Keep focus on the input while anything here is clicked, or focusout closes the panel before the
	     click lands. Safari never focuses a clicked link or button, so the footer needs this too. -->
	<div
		class="panel absolute top-[calc(100%+10px)] right-0 w-[max(100%,460px)] rounded-lg bg-surface-2 p-2 shadow-float"
		class:is-open={showPanel}
		aria-hidden={!showPanel}
		role="presentation"
		onmousedown={(e) => e.preventDefault()}
	>
		{#if term.length < MIN_QUERY}
			<div class="flex items-center justify-between px-3 pt-1 pb-2 text-label text-ink-3">
				<span>Recent searches</span>
				<button
					type="button"
					class="rounded-full px-2 py-1 hover:text-ink"
					onclick={() => {
						clearRecent();
						input?.focus();
					}}>Clear</button
				>
			</div>
		{/if}
		<ul id="header-search-list" role="listbox" aria-label="Suggestions">
			{#each options as option, i (option.kind === 'title' ? option.anime.id : option.term)}
				<!-- Options are picked with the arrow keys and Enter from the input, which keeps focus. -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<li
					id="hs-opt-{i}"
					role="option"
					aria-selected={i === active}
					class={[
						'grid cursor-pointer items-center gap-inset rounded-md px-3 py-2 hover:bg-surface-3 aria-selected:bg-surface-3',
						option.kind === 'title' ? 'grid-cols-[44px_1fr_auto]' : 'grid-cols-[20px_1fr]'
					]}
					onpointerenter={() => (active = i)}
					onclick={() => choose(option)}
				>
					{#if option.kind === 'title'}
						{@const a = option.anime}
						{@const alt = altTitle(a.title)}
						<Art src={a.coverImage} title={mainTitle(a.title)} tint={a.coverColor} quiet class="aspect-poster w-11 rounded-sm" />
						<span class="min-w-0">
							<span class="clamp-1 text-card">{@render marked(mainTitle(a.title))}</span>
							{#if alt}<span class="clamp-1 text-small text-ink-2">{@render marked(alt)}</span>{/if}
							<span class="dot-sep num mt-1 block text-label text-ink-3">
								{#if a.season && a.seasonYear}<span>{cap(a.season)} {a.seasonYear}</span>{/if}
								{#if humanizeFormat(a.format)}<span>{humanizeFormat(a.format)}</span>{/if}
								{#if a.episodes}<span>{episodeCount(a.episodes)}</span>{/if}
							</span>
						</span>
						{#if a.meanScore != null}
							<span class="num flex items-center gap-1 text-small font-semibold text-ink-2">
								<StarIcon weight="fill" class="text-ink" aria-hidden="true" />{a.meanScore}
							</span>
						{:else}
							<span></span>
						{/if}
					{:else}
						<ClockCounterClockwiseIcon class="size-4 text-ink-3" aria-hidden="true" />
						<span class="clamp-1 text-small text-ink-2">{option.term}</span>
					{/if}
				</li>
			{/each}
		</ul>

		{#if term.length >= MIN_QUERY}
			{#if options.length === 0}
				<p class="px-4 py-6 text-small text-ink-2" role="status">
					{search.loading
						? 'Searching…'
						: search.failed
							? 'Search isn’t responding right now. Press Enter to try the full results page.'
							: `No titles match “${term}”. Try the English, romaji or Japanese title.`}
				</p>
			{/if}
			<div class="mt-1 flex items-center justify-between gap-4 border-t border-line px-3 pt-3 pb-2 text-label text-ink-3">
				<a
					href="/search?q={encodeURIComponent(term)}"
					class="font-semibold text-ink-2 hover:text-ink"
					onclick={() => {
						rememberQuery(term);
						close();
					}}
				>
					All results for “{term}”
				</a>
				<span class="flex items-center gap-item" aria-hidden="true">
					<kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close
				</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.panel {
		/* Ranks inside the header's stacking context, which already sits over the page. */
		z-index: var(--z-index-raised);
		opacity: 0;
		transform: translateY(-6px) scale(0.985);
		transform-origin: top right;
		pointer-events: none;
		visibility: hidden;
		transition:
			opacity var(--duration-fast) var(--ease-out),
			transform var(--duration-base) var(--ease-out),
			visibility 0s linear var(--duration-base);
	}
	.panel.is-open {
		opacity: 1;
		transform: none;
		pointer-events: auto;
		visibility: visible;
		transition-delay: 0s;
	}
</style>
