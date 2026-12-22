<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { ArrowClockwiseIcon, CaretLeftIcon, CaretRightIcon, MagnifyingGlassIcon, XIcon } from 'phosphor-svelte';
	import PosterCard from '#lib/ui/cards/PosterCard.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageLinks from '#lib/ui/PageLinks.svelte';
	import Select from '#lib/ui/Select.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import {
		browseHref,
		browseLabels,
		defaultSort,
		FIRST_YEAR,
		isFiltered,
		isFirstSeasonsOnly,
		lastYear,
		stepSeason,
		type Browse,
		type Sort
	} from '#lib/domain/browse.ts';
	import { GENRES, THEMES, type Genre } from '#lib/domain/genres.ts';
	import { currentSeason, SEASONS, seasonLabel, type Season } from '#lib/domain/season.ts';
	import { clearRecent, loadRecent, rememberQuery, search } from '#lib/features/search/search.svelte.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const browse = $derived(data.browse);
	const filtered = $derived(isFiltered(browse));

	// svelte-ignore state_referenced_locally -- seeded once, then kept in step with the address below
	let query = $state(data.browse.q ?? '');
	$effect(() => {
		query = data.browse.q ?? '';
	});

	let input = $state<HTMLInputElement>();
	let mounted = $state(false);
	onMount(() => {
		loadRecent();
		mounted = true;
	});
	// rememberQuery reads and writes the recent list; untracked, or the effect would re-run on its own write.
	$effect(() => {
		const q = data.browse.q;
		if (q && data.items.length > 0) untrack(() => rememberQuery(q));
	});

	const now = new Date();
	const airing = currentSeason(now);
	const season = $derived(browse.season && browse.year ? { season: browse.season, year: browse.year } : null);
	const isAiring = $derived(season?.season === airing.season && season.year === airing.year);
	const prev = $derived(season && stepSeason(season, -1, now));
	const next = $derived(season && stepSeason(season, 1, now));

	const labels = $derived(browseLabels(browse));
	const heading = $derived(labels[0] ?? 'Browse');
	const eyebrow = $derived(
		labels.length > 1 ? labels.slice(1).join(' · ') : isAiring ? 'Airing now' : browse.q ? 'Search' : 'TV and web series'
	);

	const option = (value: string) => ({ value, label: value });
	const genres = GENRES.map(option);
	// A tag opened from a title page may not be one of the listed themes.
	const themes = $derived(
		(browse.tag && !(THEMES as readonly string[]).includes(browse.tag) ? [browse.tag, ...THEMES] : [...THEMES]).map(option)
	);
	const seasons = SEASONS.map((s) => ({ value: s, label: `${s[0]}${s.slice(1).toLowerCase()}` }));
	const years = Array.from({ length: lastYear(now) - FIRST_YEAR + 1 }, (_, i) => option(String(lastYear(now) - i)));

	const sorts = $derived<{ value: Sort; label: string }[]>([
		browse.q ? { value: 'SEARCH_MATCH', label: 'Best match' } : { value: 'TRENDING_DESC', label: 'Trending' },
		{ value: 'POPULARITY_DESC', label: 'Popular' },
		{ value: 'SCORE_DESC', label: 'Top rated' },
		{ value: 'START_DATE_DESC', label: 'Newest' }
	]);

	/** Any change starts again from page 1. */
	const href = (over: Partial<Browse>) => browseHref({ ...browse, page: undefined, ...over });
	const show = (over: Partial<Browse>) => goto(href(over), { reset: false });

	function submit(e: SubmitEvent): void {
		e.preventDefault();
		show({ q: query.trim() || undefined, sort: undefined });
	}

	function clear(): void {
		query = '';
		input?.focus();
		if (browse.q) goto(href({ q: undefined, sort: undefined }), { replaceState: true });
	}

	let retrying = $state(false);
	async function retry(): Promise<void> {
		retrying = true;
		try {
			await refreshAll();
		} finally {
			retrying = false;
		}
	}
</script>

<Seo
	title={labels.length ? `${labels.join(', ')} anime` : 'Browse'}
	description={labels.length
		? `Anime series on Eruki: ${labels.join(', ')}. With scores, episode counts and genres.`
		: 'Browse anime series by genre, theme, season and year, or search by title.'}
/>

<div class="wrap grid gap-block pt-8 pb-page md:pt-12">
	<header class="grid gap-group">
		<div class="flex items-end gap-x-6">
			<div class="min-w-0 flex-1">
				<p class="eyebrow mb-item">{eyebrow}</p>
				<h1 class="font-display text-display break-words">
					{#if browse.q}<span class="sr-only">Results for </span>{/if}{heading}
				</h1>
			</div>
			{#if season}
				<div class="flex shrink-0 items-center gap-1">
					{#if prev}
						<a class="icon-btn" href={href(prev)} aria-label="Previous season, {seasonLabel(prev)}"
							><CaretLeftIcon aria-hidden="true" /></a
						>
					{/if}
					{#if next}
						<a class="icon-btn" href={href(next)} aria-label="Next season, {seasonLabel(next)}"
							><CaretRightIcon aria-hidden="true" /></a
						>
					{/if}
				</div>
			{/if}
		</div>

		<!-- From lg up the header's field, which also suggests titles, does this job. -->
		<form role="search" class="flex max-w-form gap-2 lg:hidden" onsubmit={submit} action="/search">
			<label
				class="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-md bg-surface-2 px-5 inset-ring inset-ring-line transition-shadow focus-within:ring-2 focus-within:ring-accent focus-within:ring-inset"
			>
				<MagnifyingGlassIcon aria-hidden="true" class="size-5 shrink-0 text-ink-3" />
				<span class="sr-only">Search anime</span>
				<input
					bind:this={input}
					bind:value={query}
					name="q"
					type="search"
					autocomplete="off"
					enterkeyhint="search"
					placeholder="Search titles, romaji or 日本語"
					class="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
				/>
				{#if query}
					<button type="button" class="-mr-2 grid size-9 place-items-center pointer-coarse:size-11 rounded-full text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="Clear search" onclick={clear}
						><XIcon aria-hidden="true" /></button
					>
				{/if}
			</label>
		</form>

		<div class="flex flex-wrap items-center gap-3">
			<Select
				label="Genre"
				any="All genres"
				value={browse.genre ?? ''}
				options={genres}
				onchange={(v) => show({ genre: (v || undefined) as Genre | undefined })}
			/>
			<Select label="Theme" any="All themes" value={browse.tag ?? ''} options={themes} onchange={(v) => show({ tag: v || undefined })} />
			<Select
				label="Season"
				any="Any season"
				value={browse.season ?? ''}
				options={seasons}
				onchange={(v) => show({ season: (v || undefined) as Season | undefined })}
			/>
			<Select label="Year" any="Any year" value={String(browse.year ?? '')} options={years} onchange={(v) => show({ year: Number(v) || undefined })} />
			<Select label="Sort" value={browse.sort ?? defaultSort(browse)} options={sorts} onchange={(v) => show({ sort: v as Sort })} />
			{#if browse.q || filtered}<a class="see-all" href="/search">Clear all</a>{/if}
			{#if !isAiring}<a class="see-all" href={browseHref(airing)}>This season</a>{/if}
		</div>

		{#if isFirstSeasonsOnly(browse)}
			<p class="text-label text-ink-3">Each series is listed once, by its first season.</p>
		{/if}

		{#if !browse.q && !filtered && mounted && search.recent.length > 0}
			<div class="flex flex-wrap items-center gap-2">
				<h2 class="mr-1 text-label font-semibold text-ink-3">Recent searches</h2>
				<ul class="contents">
					{#each search.recent as term (term)}
						<li><a class="chip hover:text-ink" href={browseHref({ q: term })}>{term}</a></li>
					{/each}
				</ul>
				<button type="button" class="see-all ml-1" onclick={clearRecent}>Clear</button>
			</div>
		{/if}
	</header>

	{#if data.failed}
		<Notice title="These titles didn’t load" body="The catalogue isn’t responding. This is usually brief." alert>
			{#snippet action()}
				<button
					type="button"
					class="see-all inline-flex items-center gap-2 bg-surface-2"
					disabled={retrying}
					onclick={retry}
					><ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />{retrying
						? 'Retrying…'
						: 'Try again'}</button
				>
			{/snippet}
		</Notice>
	{:else if data.items.length === 0}
		<Notice
			title={labels.length ? `No titles match ${labels.join(', ')}` : 'Nothing to show yet'}
			body={browse.page
				? 'That was the last page.'
				: browse.q
					? 'Try the English, romaji or Japanese title, or fewer words. Only TV and web series are listed.'
					: 'Take a filter off to see more. Only TV and web series are listed.'}
		/>
	{:else}
		<ul
			aria-label="Titles"
			class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7"
		>
			{#each data.items as anime, i (anime.id)}
				<li><PosterCard {anime} eager={i < 6} showYear={!browse.year} /></li>
			{/each}
		</ul>
		<PageLinks page={browse.page ?? 1} hasNext={data.hasNextPage} href={(page) => href({ page })} />
	{/if}
</div>
