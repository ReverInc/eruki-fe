<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { ArrowSquareOutIcon, PlayIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { isVideoFormat, statusLabel } from '$lib/domain/status';
	import { metaDescription } from '$lib/domain/text';
	import Chip from '$lib/ui/Chip.svelte';
	import StatusDot from '$lib/ui/StatusDot.svelte';
	import FavoriteButton from '$lib/features/auth/FavoriteButton.svelte';
	import NextEpCountdown from '$lib/features/watch/NextEpCountdown.svelte';
	import EpisodesNotice from '$lib/features/watch/EpisodesNotice.svelte';
	import EpisodeList from '$lib/features/info/EpisodeList.svelte';
	import CharacterGrid from '$lib/features/info/CharacterGrid.svelte';
	import FactsCard from '$lib/features/info/FactsCard.svelte';
	import TitleGrid, { type GridItem } from '$lib/features/info/TitleGrid.svelte';
	import TrailerEmbed from '$lib/features/info/TrailerEmbed.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import { readLocalHistory } from '$lib/features/history/local-history';
	import { trackEpisodes } from '$lib/features/watch/episodes-state.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const anime = $derived(data.detail);
	const slug = $derived(slugify(anime.title.romaji));

	/**
	 * The contract already delivers plain text with `<br>` collapsed to `\n`
	 * (api.md line 113), so this must NOT be run through `stripHtml` - its
	 * whitespace collapse is what flattened every synopsis into one block.
	 * The newlines are preserved with `white-space: pre-line` instead.
	 */
	const description = $derived(anime.description?.trim() ?? '');

	const heading = $derived(anime.title.english ?? anime.title.romaji);
	// Only the titles that actually differ from the heading; AniList frequently
	// repeats one string across all three fields.
	const altTitles = $derived(
		[anime.title.romaji, anime.title.native]
			.filter((t): t is string => !!t && t !== heading)
			.filter((t, i, all) => all.indexOf(t) === i)
	);

	const seasonLabel = $derived(
		anime.season ? anime.season.charAt(0) + anime.season.slice(1).toLowerCase() : null
	);
	const seasonChip = $derived([seasonLabel, anime.seasonYear].filter(Boolean).join(' '));

	// A relation can be a manga, whose id belongs to a different id space.
	const relations = $derived(anime.relations.filter((r) => isVideoFormat(r.format)));
	const relatedItems = $derived<GridItem[]>(
		relations.map((r) => ({ id: r.id, title: r.title, coverImage: r.coverImage, tag: r.relationType }))
	);
	const recItems = $derived<GridItem[]>(
		anime.recommendations
			.filter((r) => r.id !== anime.id)
			.map((r) => ({ id: r.id, title: r.title, coverImage: r.coverImage, score: r.meanScore }))
	);

	const episodesState = trackEpisodes(() => data.episodes);
	const episodes = $derived(episodesState.current.items);
	const episodesBroken = $derived(episodesState.current.failed || episodesState.current.provisional);
	const airedCount = $derived(episodes.length > 0 ? episodes.length : null);

	// The contract carries the trailer as `{ id, site }`, and only YouTube is
	// ever embeddable here.
	const trailerId = $derived(
		anime.trailer && anime.trailer.site.toLowerCase() === 'youtube' ? anime.trailer.id : null
	);

	type Tab = 'overview' | 'episodes' | 'characters';
	let tab = $state<Tab>('overview');
	const tabs = $derived(
		[
			{ id: 'overview' as const, label: 'Overview' },
			{ id: 'episodes' as const, label: 'Episodes' },
			...(anime.characters.length > 0 ? [{ id: 'characters' as const, label: 'Characters' }] : [])
		]
	);

	let descriptionExpanded = $state(false);

	let retrying = $state(false);
	async function retryEpisodes(): Promise<void> {
		retrying = true;
		try {
			await invalidateAll();
		} finally {
			retrying = false;
		}
	}

	/**
	 * Resume state is read from this browser only. The server's history has no
	 * title and is not needed here - the episode number is all the CTA wants.
	 */
	let watchedUpTo = $state<number | null>(null);
	let resumeEpisode = $state<number | null>(null);
	onMount(() => {
		const entry = readLocalHistory().find((e) => e.animeId === anime.id);
		if (!entry) return;
		watchedUpTo = entry.completed ? entry.episodeNumber : entry.episodeNumber - 1;
		resumeEpisode = entry.completed ? entry.episodeNumber + 1 : entry.episodeNumber;
	});

	const lastEpisode = $derived(episodes.length > 0 ? episodes[episodes.length - 1].number : null);
	const ctaEpisode = $derived.by(() => {
		if (resumeEpisode === null) return 1;
		if (lastEpisode !== null && resumeEpisode > lastEpisode) return lastEpisode;
		return resumeEpisode;
	});
	const ctaLabel = $derived.by(() => {
		if (resumeEpisode === null) return 'Watch E1';
		if (lastEpisode !== null && resumeEpisode > lastEpisode) return 'Rewatch';
		return `Continue E${ctaEpisode}`;
	});

	const outLink =
		'flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] px-2.5 text-xs text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]';
	const sectionLabel =
		'text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]';
</script>

<Seo
	title={heading}
	description={metaDescription(description) ||
		`${heading}, a TV anime on Eruki.`}
	image={anime.bannerImage ?? anime.coverImage}
	type="video.tv_show"
/>

<div class="flex w-full flex-col pb-10">
	<!-- Banner: full-bleed. Clipping it to the content width left a visible
	     edge above 1400px that read as a rendering bug. -->
	<div class="relative h-[140px] w-full overflow-hidden md:h-[220px]">
		{#if anime.bannerImage}
			<img
				src={anime.bannerImage}
				alt=""
				aria-hidden="true"
				loading="eager"
				referrerpolicy="no-referrer"
				class="absolute inset-0 h-full w-full object-cover"
				style="object-position: center 25%;"
			/>
			<div class="absolute inset-0" style="background: rgba(10,13,17,0.45);"></div>
		{:else}
			<!-- A 2:3 cover stretched into a 6:1 band is a smear of one character's
			     midsection, so the fallback is a flat tint from the cover's own
			     accent instead of the cover itself. -->
			<div
				class="absolute inset-0 bg-[var(--color-bg-surface)]"
				style={anime.coverColor ? `background-color: ${anime.coverColor}1F;` : ''}
			></div>
		{/if}
		<div
			class="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[var(--color-bg-base)] to-transparent"
		></div>
	</div>

	<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-8 px-4 lg:px-8">
		<!-- Identity -->
		<!-- The poster stays beside the title at every width. Stacking it on mobile
		     spent the whole first screen on artwork and pushed the one thing this
		     page exists to offer - the watch button - below the fold. -->
		<section class="-mt-[64px] flex items-end gap-3 sm:-mt-[72px] sm:gap-4">
			<div
				class="h-[148px] w-[104px] shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] shadow-[var(--shadow-card)] sm:h-[220px] sm:w-[156px] md:h-[256px] md:w-[180px]"
				style="border: var(--border-hairline);"
			>
				{#if anime.coverImage}
					<img
						src={anime.coverImage}
						alt=""
						aria-hidden="true"
						loading="eager"
						referrerpolicy="no-referrer"
						class="h-full w-full object-cover"
					/>
				{/if}
			</div>

			<div class="flex min-w-0 flex-1 flex-col gap-3">
				<div class="flex flex-col gap-1">
					<h1
						class="line-clamp-3 text-xl font-extrabold leading-tight text-[var(--color-text-primary)] sm:text-2xl md:text-[28px]"
					>
						{heading}
					</h1>
					{#if altTitles.length > 0}
						<p
							class="flex min-w-0 flex-wrap items-baseline gap-x-3 text-[13px] text-[var(--color-text-muted)]"
							title={altTitles.join(' / ')}
						>
							{#each altTitles as alt, i (alt)}
								<span class="line-clamp-1 {i > 0 ? 'opacity-70' : ''}">{alt}</span>
							{/each}
						</p>
					{/if}
				</div>

				<div class="flex flex-wrap items-center gap-1.5">
					<span class="inline-flex items-center gap-1.5 text-[13px] text-[var(--color-text-secondary)]">
						<StatusDot status={anime.status} />
						{statusLabel(anime.status)}
					</span>
					{#if anime.episodes !== null}
						<Chip>{anime.episodes} ep</Chip>
					{/if}
					{#if seasonChip}
						<Chip>{seasonChip}</Chip>
					{/if}
				</div>

				<div class="flex flex-wrap items-center gap-2">
					<a
						href="/watch/{anime.id}/{slug}?ep={ctaEpisode}"
						class="flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-on-accent)] transition-opacity duration-[var(--transition-fast)] hover:opacity-90"
					>
						<PlayIcon size={16} weight="fill" />
						{ctaLabel}
					</a>
					<FavoriteButton animeId={anime.id} />
					<span class="flex items-center gap-1">
						<a href="https://anilist.co/anime/{anime.id}" target="_blank" rel="noopener" class={outLink}>
							AniList
							<ArrowSquareOutIcon size={12} />
						</a>
						{#if anime.malId}
							<a
								href="https://myanimelist.net/anime/{anime.malId}"
								target="_blank"
								rel="noopener"
								class={outLink}
							>
								MAL
								<ArrowSquareOutIcon size={12} />
							</a>
						{/if}
					</span>
				</div>
			</div>
		</section>

		<div class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
			<div class="flex min-w-0 flex-col gap-4">
				<div class="flex gap-1 overflow-x-auto" role="tablist" aria-label="Title sections">
					{#each tabs as item (item.id)}
						<button
							type="button"
							role="tab"
							id="tab-{item.id}"
							aria-selected={tab === item.id}
							aria-controls="panel-{item.id}"
							class="shrink-0 rounded-[var(--radius-md)] px-3 py-2 text-[13px] font-bold uppercase tracking-[0.04em] transition-colors duration-[var(--transition-fast)] {tab ===
							item.id
								? 'bg-[var(--color-accent-10)] text-[var(--color-accent)]'
								: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]'}"
							onclick={() => (tab = item.id)}
						>
							{item.label}
						</button>
					{/each}
				</div>

				{#if tab === 'overview'}
					<div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" class="flex flex-col gap-5">
						{#if description}
							<div class="flex flex-col items-start gap-1.5">
								<p
									class="max-w-[68ch] whitespace-pre-line text-[15px] leading-relaxed text-[var(--color-text-secondary)] {descriptionExpanded
										? ''
										: 'line-clamp-4'}"
								>
									{description}
								</p>
								<button
									type="button"
									class="text-[13px] text-[var(--color-accent)] hover:underline"
									aria-expanded={descriptionExpanded}
									onclick={() => (descriptionExpanded = !descriptionExpanded)}
								>
									{descriptionExpanded ? 'Read less' : 'Read more'}
								</button>
							</div>
						{:else}
							<p class="text-sm text-[var(--color-text-muted)]">No synopsis available.</p>
						{/if}

						{#if trailerId}
							<div class="flex flex-col gap-2">
								<h2 class={sectionLabel}>Trailer</h2>
								<TrailerEmbed
									videoId={trailerId}
									poster={anime.bannerImage ?? anime.coverImage}
									title={heading}
								/>
							</div>
						{/if}
					</div>
				{:else if tab === 'episodes'}
					<div id="panel-episodes" role="tabpanel" aria-labelledby="tab-episodes">
						{#if episodesState.pending}
							<div class="flex flex-col gap-2" aria-busy="true" aria-label="Loading episodes">
								{#each Array.from({ length: 6 }) as _, i (i)}
									<Skeleton class="h-14 w-full" />
								{/each}
							</div>
						{:else if episodesBroken}
							<EpisodesNotice
								reason={episodesState.current.failed ? 'failed' : 'provisional'}
								{retrying}
								onRetry={retryEpisodes}
							/>
						{:else if episodes.length === 0}
							<div class="flex flex-col gap-2 py-4">
								<p class="text-sm text-[var(--color-text-muted)]">No episodes have aired yet.</p>
								<NextEpCountdown next={anime.nextAiringEpisode ?? null} />
							</div>
						{:else}
							<EpisodeList
								{episodes}
								animeId={anime.id}
								title={anime.title.romaji}
								{watchedUpTo}
							/>
						{/if}
					</div>
				{:else}
					<div id="panel-characters" role="tabpanel" aria-labelledby="tab-characters">
						<CharacterGrid characters={anime.characters} />
					</div>
				{/if}
			</div>

			<aside class="flex flex-col gap-3 lg:sticky lg:top-[72px]">
				{#if anime.nextAiringEpisode}
					<NextEpCountdown next={anime.nextAiringEpisode} />
				{/if}
				<FactsCard {anime} {airedCount} />
			</aside>
		</div>

		{#if relatedItems.length > 0}
			<section class="flex flex-col gap-3">
				<h2 class={sectionLabel}>Related</h2>
				<TitleGrid items={relatedItems} />
			</section>
		{/if}

		{#if recItems.length > 0}
			<section class="flex flex-col gap-3">
				<h2 class={sectionLabel}>You might also like</h2>
				<TitleGrid items={recItems} />
			</section>
		{/if}
	</div>
</div>
