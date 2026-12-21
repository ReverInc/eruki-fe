<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { ArrowClockwiseIcon, CaretDownIcon, MagnifyingGlassIcon, XIcon } from 'phosphor-svelte';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import PosterCard from '#lib/ui/cards/PosterCard.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageLinks from '#lib/ui/PageLinks.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { GENRES, type Genre } from '#lib/domain/genres.ts';
	import { clearRecent, loadRecent, rememberQuery, search } from '#lib/features/search/search.svelte.ts';
	import { DEFAULT_SORT } from '#lib/api/endpoints/anime.ts';
	import type { SearchSort } from './+page.server.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// svelte-ignore state_referenced_locally -- seeded once, then kept in step with the address below
	let query = $state(data.q);
	$effect(() => {
		query = data.q;
	});

	let input = $state<HTMLInputElement>();
	let mounted = $state(false);
	onMount(() => {
		loadRecent();
		mounted = true;
		if (!data.q) input?.focus();
	});
	// rememberQuery reads and writes the recent list; untracked, or the effect would re-run on its own write.
	$effect(() => {
		const q = data.q;
		if (q && data.items.length > 0) untrack(() => rememberQuery(q));
	});

	const SORTS: { value: SearchSort; label: string }[] = [
		{ value: 'SEARCH_MATCH', label: 'Best match' },
		{ value: 'POPULARITY_DESC', label: 'Popular' },
		{ value: 'SCORE_DESC', label: 'Top rated' },
		{ value: 'START_DATE_DESC', label: 'Newest' }
	];

	function href(over: { q?: string; sort?: SearchSort; genre?: Genre | null; page?: number }): string {
		const q = over.q ?? data.q;
		const sort = over.sort ?? data.sort;
		const genre = over.genre === undefined ? data.genre : over.genre;
		const page = over.page ?? 1;
		const params = new URLSearchParams();
		if (q) params.set('q', q);
		if (q && sort !== DEFAULT_SORT) params.set('sort', sort);
		if (q && genre) params.set('genre', genre);
		if (!q && data.season && data.year) {
			params.set('season', data.season);
			params.set('year', String(data.year));
		}
		if (page > 1) params.set('page', String(page));
		const qs = params.toString();
		return qs ? `/search?${qs}` : '/search';
	}

	function submit(e: SubmitEvent): void {
		e.preventDefault();
		goto(href({ q: query.trim() }));
	}

	function clear(): void {
		query = '';
		input?.focus();
		if (data.q) goto(href({ q: '' }), { replaceState: true });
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
	title={data.mode === 'search' ? data.q : 'Search'}
	description={data.mode === 'search'
		? `TV anime matching “${data.q}” on Eruki.`
		: 'Search the TV anime catalogue by title.'}
/>

<div class="wrap grid gap-block pt-8 pb-page md:pt-12">
	<header class="grid gap-group">
		<div>
			<p class="eyebrow mb-item">Search</p>
			<h1 class="font-display text-display break-words">
				{#if data.mode === 'search'}<span class="sr-only">Results for </span>“{data.q}”{:else}Find a title{/if}
			</h1>
		</div>

		<form role="search" class="flex max-w-form gap-2" onsubmit={submit} action="/search">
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

		{#if data.mode === 'search'}
			<div class="flex flex-wrap items-center gap-3">
				<Segmented
					value={data.sort}
					options={SORTS}
					label="Sort results"
					class="w-fit"
					onchange={(sort) => goto(href({ sort }), { reset: false })}
				/>
				<label class="relative">
					<span class="sr-only">Genre</span>
					<select
						class="select"
						value={data.genre ?? ''}
						onchange={(e) => goto(href({ genre: (e.currentTarget.value || null) as Genre | null }), { reset: false })}
					>
						<option value="">All genres</option>
						{#each GENRES as g (g)}<option value={g}>{g}</option>{/each}
					</select>
					<CaretDownIcon class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
				</label>
			</div>
		{:else if mounted && search.recent.length > 0}
			<div class="flex flex-wrap items-center gap-2">
				<h2 class="mr-1 text-label font-semibold text-ink-3">Recent searches</h2>
				<ul class="contents">
					{#each search.recent as term (term)}
						<li><a class="chip hover:text-ink" href={href({ q: term })}>{term}</a></li>
					{/each}
				</ul>
				<button type="button" class="see-all ml-1" onclick={clearRecent}>Clear</button>
			</div>
		{/if}
	</header>

	{#if data.failed}
		<Notice title="Search isn’t responding" body="The catalogue didn’t answer. This is usually brief." alert>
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
			title={data.mode === 'search'
				? `No titles match “${data.q}”${data.genre ? ` in ${data.genre}` : ''}`
				: 'Nothing to show yet'}
			body={data.page > 1
				? 'That was the last page.'
				: 'Try the English, romaji or Japanese title, or fewer words. Only TV series are listed.'}
		/>
	{:else}
		<section aria-labelledby="results-title" class="grid gap-group">
			<div class="flex items-end gap-4">
				<h2 id="results-title" class="font-display text-heading">
					{data.mode === 'search' ? 'Results' : 'Popular right now'}
				</h2>
				{#if data.mode === 'browse'}<a class="see-all -mb-2 ml-auto" href="/seasonal">Browse by season</a>{/if}
			</div>
			<ul class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
				{#each data.items as anime, i (anime.id)}
					<li><PosterCard {anime} eager={i < 6} /></li>
				{/each}
			</ul>
		</section>
		<PageLinks page={data.page} hasNext={data.hasNextPage} href={(page) => href({ page })} />
	{/if}
</div>
