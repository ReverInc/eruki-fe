<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { refreshAll } from '$app/navigation';
	import { ArrowSquareOutIcon, CaretDownIcon, PlayIcon, StarIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import Art from '#lib/ui/Art.svelte';
	import Rail from '#lib/ui/Rail.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { jsonLdScript, titleJsonLd } from '#lib/domain/structured-data.ts';
	import { page } from '$app/state';
	import Poster from '#lib/ui/cards/Poster.svelte';
	import EpisodesSection from '#lib/features/info/EpisodesSection.svelte';
	import TitleList from '#lib/features/info/TitleList.svelte';
	import CastList from '#lib/features/info/CastList.svelte';
	import TrailerEmbed from '#lib/features/info/TrailerEmbed.svelte';
	import SaveButton from '#lib/features/library/SaveButton.svelte';
	import { readLocalHistory } from '#lib/features/history/local-history.ts';
	import { trackEpisodes } from '#lib/features/watch/episodes-state.svelte.ts';
	import { browseHref } from '#lib/domain/browse.ts';
	import { airedOnly } from '#lib/domain/episodes.ts';
	import { formatDayTimeZone } from '#lib/domain/airing.ts';
	import { isSeries, placeInSeries, relatedRow, seriesRows } from '#lib/domain/series.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import { parseGenre } from '#lib/domain/genres.ts';
	import { humanizeFormat, isVideoFormat, statusLabel } from '#lib/domain/status.ts';
	import { formatCount, metaDescription } from '#lib/domain/text.ts';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import { timeLeft, type HistoryEntry } from '#lib/domain/progress.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const anime = $derived(data.detail);
	const name = $derived(mainTitle(anime.title));
	const slug = $derived(slugify(anime.title.romaji));
	const other = $derived(
		[anime.title.romaji, anime.title.native].find((t) => t && t.toLowerCase() !== name.toLowerCase()) ?? null
	);
	const tint = $derived(anime.coverColor);
	const cover = $derived(anime.covers?.extraLarge ?? anime.coverImage);
	// The contract keeps the synopsis as plain text with paragraph breaks.
	const paragraphs = $derived(
		(anime.description ?? '')
			.trim()
			.split(/\n\s*\n/)
			.map((p) => p.trim())
			.filter(Boolean)
	);
	const season = $derived(
		anime.season ? `${anime.season[0]}${anime.season.slice(1).toLowerCase()} ${anime.seasonYear ?? ''}`.trim() : null
	);
	const series = $derived(isSeries(data.series) ? data.series : []);
	const place = $derived(placeInSeries(series, anime.id));
	// What the watch order already lists isn't repeated under Related.
	const relations = $derived(
		anime.relations.filter((r) => isVideoFormat(r.format) && !series.some((s) => s.id === r.id))
	);
	const recs = $derived(anime.recommendations.filter((r) => r.id !== anime.id));
	const trailerId = $derived(
		anime.trailer && anime.trailer.site.toLowerCase() === 'youtube' ? anime.trailer.id : null
	);

	const hasAside = $derived(!!trailerId || series.length > 0 || relations.length > 0);

	const eps = trackEpisodes(() => data.episodes);
	const aired = $derived(airedOnly(eps.current.items, anime.nextAiringEpisode));
	const lastAired = $derived(aired.at(-1)?.number ?? null);

	let entry = $state<HistoryEntry | null>(null);
	let finished = $state(new Set<number>());
	/** Someone part way through a series knows where to go on; the hint is for a newcomer. */
	let isNewToSeries = $state(false);
	let mounted = $state(false);
	onMount(() => {
		const history = readLocalHistory();
		entry = history.find((e) => e.animeId === anime.id) ?? null;
		const lengths = new Map(data.series.map((s) => [s.id, s.episodes]));
		finished = new Set(history.filter((e) => e.completed && e.episodeNumber === lengths.get(e.animeId)).map((e) => e.animeId));
		isNewToSeries = !history.some((e) => lengths.has(e.animeId));
		mounted = true;
	});

	const watchHref = (n: number) => `/watch/${anime.id}/${slug}?ep=${n}`;

	/** One primary action, named for what it does. None before anything airs. */
	const action = $derived.by(() => {
		const nothingYet = !eps.pending && lastAired === null && anime.status === 'NOT_YET_RELEASED';
		if (!entry) return nothingYet ? null : { label: 'Watch Ep 1', ep: 1 };
		if (!entry.completed) return { label: `Continue Ep ${entry.episodeNumber}`, ep: entry.episodeNumber };
		const resume = entry.episodeNumber + 1;
		// Caught up: nothing newer has aired, so offer the last one again.
		if (!eps.pending && lastAired !== null && resume > lastAired) {
			return anime.status === 'FINISHED'
				? { label: 'Watch again', ep: 1 }
				: { label: `Rewatch Ep ${lastAired}`, ep: lastAired };
		}
		return { label: `Watch Ep ${resume}`, ep: resume };
	});
	const resumeNote = $derived(entry && !entry.completed ? timeLeft(entry) : null);

	let synopsisOpen = $state(false);
	let synopsisCut = $state(false);
	const measure: Attachment<HTMLElement> = (el) => {
		const check = () => {
			if (!synopsisOpen) synopsisCut = el.scrollHeight > el.clientHeight + 2;
		};
		check();
		const ro = new ResizeObserver(check);
		ro.observe(el);
		return () => ro.disconnect();
	};

	let retrying = $state(false);
	async function retry(): Promise<void> {
		retrying = true;
		try {
			await refreshAll();
		} finally {
			retrying = false;
		}
	}

	const outLink = 'inline-flex items-center gap-1 font-medium text-ink-2 hover:text-ink';
</script>

<Seo
	title={name}
	description={metaDescription(anime.description) ||
		`${name}, a ${humanizeFormat(anime.format) || 'TV'} anime on Eruki.`}
	image={anime.bannerImage ?? anime.coverImage}
	type="video.tv_show"
	path="/info/{anime.id}/{slug}"
	jsonLd={jsonLdScript(titleJsonLd(anime, `${page.url.origin}/info/${anime.id}/${slug}`))}
/>

<div class="relative isolate overflow-x-clip" style:--tint-raw={tint ?? undefined}>
	<div class="ambience"></div>
	<div class="absolute inset-x-0 top-0 -z-1 h-[260px] overflow-hidden md:h-[340px] xl:h-[380px]">
		<Art src={anime.bannerImage} title={name} {tint} quiet eager class="absolute inset-0 opacity-90" />
		<div class="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/55 to-canvas/10"></div>
		<div class="absolute inset-0 bg-gradient-to-r from-canvas/70 via-transparent to-transparent"></div>
	</div>

	<header
		class="wrap grid grid-cols-[104px_minmax(0,1fr)] gap-x-5 gap-y-6 pt-33 md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-10 md:pt-38 xl:grid-cols-[264px_minmax(0,1fr)] xl:gap-x-14 xl:pt-32"
	>
		<div class="self-start md:row-span-2">
			<Art src={cover} title={name} {tint} eager class="aspect-poster w-full rounded-lg shadow-float" />
		</div>
		<div class="self-end md:self-auto md:pt-10 xl:pt-16">
			<p class="eyebrow dot-sep mb-item">
				{#if season && anime.season && anime.seasonYear}<a
						class="underline-offset-4 hover:underline"
						href="/search?season={anime.season}&year={anime.seasonYear}">{season}</a
					>{:else if season}<span>{season}</span>{/if}
				<span>{statusLabel(anime.status)}</span>
			</p>
			<h1 class="font-display text-display text-balance">{name}</h1>
			{#if other}<p
					class="mt-3 text-small text-ink-2 md:text-body"
					lang={other === anime.title.native ? 'ja' : undefined}
				>
					{other}
				</p>{/if}
		</div>

		<div class="col-span-2 grid gap-6 md:col-span-1 md:col-start-2">
			<dl class="flex flex-wrap items-center gap-x-6 gap-y-3 text-small">
				{#if anime.meanScore}
					<div>
						<dt class="sr-only">Score</dt>
						<dd class="num flex items-baseline gap-item">
							<StarIcon weight="fill" class="self-center text-ink" aria-hidden="true" />
							<span class="font-display text-figure-lg">{anime.meanScore}</span>
							<span class="text-ink-3">/100</span>
						</dd>
					</div>
				{/if}
				{#if anime.studios[0]}
					<div>
						<dt class="text-label font-medium text-ink-3">Studio</dt>
						<dd class="font-semibold">{anime.studios[0]}</dd>
					</div>
				{/if}
				<div>
					<dt class="text-label font-medium text-ink-3">Episodes</dt>
					<dd class="num font-semibold">
						{#if lastAired !== null && anime.status === 'RELEASING'}{formatCount(lastAired)}{anime.episodes ? ` of ${formatCount(anime.episodes)}` : ''} aired{:else if anime.episodes}{formatCount(anime.episodes)}{:else}Not announced{/if}{#if anime.duration}&nbsp;· {anime.duration} min{/if}
					</dd>
				</div>
			</dl>

			{#if anime.genres.length}
				<ul class="flex flex-wrap gap-2" aria-label="Genres">
					{#each anime.genres as g (g)}<li><a class="chip hover:text-ink" href={browseHref({ genre: parseGenre(g) })}>{g}</a></li>{/each}
				</ul>
			{/if}

			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				{#if action}
					<a class={buttonVariants()} href={watchHref(action.ep)}
						><PlayIcon weight="fill" aria-hidden="true" />{action.label}</a
					>
				{/if}
				<SaveButton
					title={{
						animeId: anime.id,
						romaji: anime.title.romaji,
						name,
						coverImage: anime.coverImage,
						coverColor: anime.coverColor
					}}
				/>
				{#if resumeNote && entry}
					<span class="num text-small text-ink-2">{resumeNote} in episode {entry.episodeNumber}</span>
				{:else if !action && anime.nextAiringEpisode && mounted}
					<span class="num text-small text-ink-2"
						>Episode {anime.nextAiringEpisode.episode} airs {formatDayTimeZone(anime.nextAiringEpisode.airingAt)}</span
					>
				{:else if place && isNewToSeries}
					<span class="text-small text-ink-2"
						>Part {place.part} of {place.of}. Start with
						<a class="font-semibold underline decoration-line-strong underline-offset-4 hover:text-ink" href={infoHref(place.first)}
							>{mainTitle(place.first.title)}</a
						></span
					>
				{/if}
			</div>

			{#if paragraphs.length}
				<div class="max-w-prose">
					<div
						id="synopsis"
						class={['space-y-3 text-body text-ink-2', !synopsisOpen && 'clamp-4']}
						{@attach measure}
					>
						{#each paragraphs as p, i (i)}<p>{p}</p>{/each}
					</div>
					{#if synopsisCut || synopsisOpen}
						<button
							type="button"
							class="mt-1 min-h-11 text-small font-semibold text-ink-2 hover:text-ink"
							aria-expanded={synopsisOpen}
							aria-controls="synopsis"
							onclick={() => (synopsisOpen = !synopsisOpen)}>{synopsisOpen ? 'Show less' : 'Read more'}</button
						>
					{/if}
				</div>
			{/if}

			<details class="disclosure max-w-prose">
				<summary>More details<CaretDownIcon class="caret" aria-hidden="true" /></summary>
				<dl class="mt-3 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-8 gap-y-2 text-small">
					{#if anime.title.native}<dt class="text-ink-3">Japanese</dt>
						<dd lang="ja">{anime.title.native}</dd>{/if}
					{#if anime.title.romaji !== name && anime.title.romaji !== other}<dt class="text-ink-3">Romaji</dt>
						<dd>{anime.title.romaji}</dd>{/if}
					{#if humanizeFormat(anime.format)}<dt class="text-ink-3">Format</dt>
						<dd>{humanizeFormat(anime.format)}</dd>{/if}
					{#if season}<dt class="text-ink-3">Season</dt>
						<dd>{season} · {statusLabel(anime.status)}</dd>{/if}
					{#if anime.duration}<dt class="text-ink-3">Episode length</dt>
						<dd class="num">{anime.duration} min</dd>{/if}
					{#if anime.studios.length > 1}<dt class="text-ink-3">Studios</dt>
						<dd>{anime.studios.join(', ')}</dd>{/if}
					{#if anime.tags.length}<dt class="text-ink-3">Tags</dt>
						<dd>
							{#each anime.tags.slice(0, 12) as t, i (t)}{i ? ', ' : ''}<a class="underline-offset-4 hover:underline" href={browseHref({ tag: t })}>{t}</a>{/each}
						</dd>{/if}
					<dt class="text-ink-3">Elsewhere</dt>
					<dd class="flex flex-wrap gap-x-4">
						<a class={outLink} href="https://anilist.co/anime/{anime.id}" target="_blank" rel="noopener"
							>AniList<ArrowSquareOutIcon aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span></a
						>
						{#if anime.malId}<a
								class={outLink}
								href="https://myanimelist.net/anime/{anime.malId}"
								target="_blank"
								rel="noopener"
								>MyAnimeList<ArrowSquareOutIcon aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span></a
							>{/if}
					</dd>
				</dl>
			</details>
		</div>
	</header>
</div>

<div
	class="wrap mt-section grid grid-cols-1 gap-x-14 gap-y-section pb-page xl:grid-cols-[minmax(0,1fr)_360px]"
	style:--tint-raw={tint ?? undefined}
>
	<div class={['grid min-w-0 grid-cols-1 content-start gap-section', !hasAside && 'xl:col-span-2']}>
		<EpisodesSection
			episodes={eps.current.items}
			total={anime.episodes}
			next={anime.nextAiringEpisode}
			{watchHref}
			{entry}
			pending={eps.pending}
			failed={eps.current.failed}
			provisional={eps.current.provisional}
			{retrying}
			onretry={retry}
		/>
		{#if anime.characters.length}<CastList characters={anime.characters} {tint} />{/if}
	</div>

	{#if hasAside}
		<aside class="grid content-start gap-section">
			{#if series.length}
				<TitleList id="series" heading="Watch order" rows={seriesRows(series, anime.id, finished)} {tint} ordered />
			{/if}
			{#if trailerId}
				<section aria-labelledby="trailer">
					<h2 id="trailer" class="mb-group font-display text-heading">Trailer</h2>
					<TrailerEmbed videoId={trailerId} poster={anime.bannerImage ?? anime.coverImage} title={name} />
				</section>
			{/if}
			{#if relations.length}<TitleList id="related" heading="Related" rows={relations.map(relatedRow)} {tint} />{/if}
		</aside>
	{/if}

	{#if recs.length}
		<div class="min-w-0 xl:col-span-2">
			<Rail id="recs" title="If you like this" kind="posters">
				{#each recs as r (r.id)}
					<li>
						<Poster href="/info/{r.id}/{slugify(r.title)}" title={r.title} src={r.coverImage}>
							{#snippet meta()}
								{#if r.meanScore}<span
										><StarIcon weight="fill" class="inline align-[-2px] text-ink" aria-label="Score" />
										{r.meanScore}</span
									>{/if}
							{/snippet}
						</Poster>
					</li>
				{/each}
			</Rail>
		</div>
	{/if}
</div>
