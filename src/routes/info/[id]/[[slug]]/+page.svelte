<script lang="ts">
	import { ArrowSquareOut, Heart, Play } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat, statusLabel } from '$lib/domain/status';
	import { stripHtml } from '$lib/domain/text';
	import Chip from '$lib/ui/Chip.svelte';
	import StatusDot from '$lib/ui/StatusDot.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';
	import NextEpCountdown from '$lib/features/watch/NextEpCountdown.svelte';
	import RelatedRail from '$lib/features/watch/RelatedRail.svelte';
	import RecsRail from '$lib/features/watch/RecsRail.svelte';
	import EpisodePreview from '$lib/features/info/EpisodePreview.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const anime = $derived(data.info.anime);
	const description = $derived(stripHtml(anime.description));
	const seasonLabel = $derived(
		anime.season ? anime.season.charAt(0) + anime.season.slice(1).toLowerCase() : null
	);
	const seasonChip = $derived([seasonLabel, anime.seasonYear].filter(Boolean).join(' '));
	const embedUrl = $derived(youtubeEmbedUrl(anime.trailerUrl));

	function youtubeEmbedUrl(url: string | null): string | null {
		if (!url) return null;
		const match = url.match(/[?&]v=([^&]+)/);
		if (!match) return null;
		return `https://www.youtube.com/embed/${match[1]}`;
	}
</script>

<svelte:head>
	<title>{anime.title.romaji} · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-6 pb-6">
	<div class="relative h-[260px] w-full overflow-hidden">
		{#if anime.bannerImage || anime.coverImage}
			<img
				src={anime.bannerImage || anime.coverImage}
				alt=""
				aria-hidden="true"
				loading="eager"
				referrerpolicy="no-referrer"
				class="absolute inset-0 h-full w-full object-cover brightness-50"
			/>
		{:else}
			<div class="absolute inset-0 bg-[var(--color-bg-elevated)]"></div>
		{/if}
		<div class="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-base)] to-transparent"></div>
	</div>

	<div class="-mt-16 flex flex-col gap-4 px-4 sm:flex-row sm:items-end">
		<div
			class="h-[200px] w-[140px] shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] shadow-[var(--shadow-card)]"
			style="border: var(--border-hairline);"
		>
			{#if anime.coverImage}
				<img
					src={anime.coverImage}
					alt={anime.title.romaji}
					loading="eager"
					referrerpolicy="no-referrer"
					class="h-full w-full object-cover"
				/>
			{/if}
		</div>

		<div class="flex min-w-0 flex-1 flex-col gap-3">
			<div>
				<h1 class="text-2xl font-extrabold text-[var(--color-text-primary)]">
					{anime.title.romaji}
				</h1>
				{#if anime.title.native}
					<p class="text-sm text-[var(--color-text-muted)]">{anime.title.native}</p>
				{/if}
			</div>

			<div class="flex flex-wrap items-center gap-1.5">
				<span class="inline-flex items-center gap-1.5 text-[13px] text-[var(--color-text-secondary)]">
					<StatusDot status={anime.status} />
					{statusLabel(anime.status)}
				</span>
				{#if humanizeFormat(anime.type)}
					<Chip>{humanizeFormat(anime.type)}</Chip>
				{/if}
				{#if seasonChip}
					<Chip>{seasonChip}</Chip>
				{/if}
				{#if anime.episodesCount !== null}
					<Chip>{anime.episodesCount} ep</Chip>
				{/if}
				{#if anime.averageScore !== null}
					<Chip mono>★ {anime.averageScore}</Chip>
				{/if}
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<a
					href="/watch/{anime.id}/{slugify(anime.title.romaji)}"
					class="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
				>
					<Play size={14} weight="fill" />
					Watch now
				</a>
				<button
					type="button"
					class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)]"
					style="border: var(--border-hairline);"
					onclick={() => addToast('Sign in arrives in a later checkpoint')}
				>
					<Heart size={14} />
					Favorite
				</button>
				<a
					href="https://anilist.co/anime/{anime.id}"
					target="_blank"
					rel="noopener"
					class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
					style="border: var(--border-hairline);"
				>
					AniList
					<ArrowSquareOut size={12} />
				</a>
				{#if anime.malId}
					<a
						href="https://myanimelist.net/anime/{anime.malId}"
						target="_blank"
						rel="noopener"
						class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
						style="border: var(--border-hairline);"
					>
						MAL
						<ArrowSquareOut size={12} />
					</a>
				{/if}
			</div>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-4 px-4 lg:grid-cols-[340px_1fr]">
		<div class="flex flex-col gap-4">
			<div
				class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
				style="border: var(--border-hairline);"
			>
				{#if humanizeFormat(anime.type)}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Format</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{humanizeFormat(anime.type)}</span>
					</div>
				{/if}
				<div class="flex flex-col gap-0.5">
					<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Status</span>
					<span class="text-[13px] text-[var(--color-text-primary)]">{statusLabel(anime.status)}</span>
				</div>
				{#if seasonChip}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Season</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{seasonChip}</span>
					</div>
				{/if}
				{#if anime.episodesCount !== null}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Episodes</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{anime.episodesCount}</span>
					</div>
				{/if}
				{#if anime.durationMin !== null}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Duration</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{anime.durationMin} min</span>
					</div>
				{/if}
				{#if anime.countryOfOrigin}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Country</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{anime.countryOfOrigin}</span>
					</div>
				{/if}
				{#if anime.studios.length}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Studios</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{anime.studios.join(', ')}</span>
					</div>
				{/if}
				{#if anime.source}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Source</span>
						<span class="text-[13px] text-[var(--color-text-primary)]">{anime.source}</span>
					</div>
				{/if}
				{#if anime.officialSite}
					<div class="flex flex-col gap-0.5">
						<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Official site</span>
						<a
							href={anime.officialSite}
							target="_blank"
							rel="noreferrer"
							class="text-[13px] text-[var(--color-accent)] hover:underline"
						>
							Visit site
						</a>
					</div>
				{/if}
			</div>

			{#if embedUrl}
				<div class="aspect-video w-full overflow-hidden rounded-[var(--radius-md)]">
					<iframe
						src={embedUrl}
						title="Trailer"
						loading="lazy"
						class="h-full w-full"
						allow="autoplay; encrypted-media"
					></iframe>
				</div>
			{/if}

			<NextEpCountdown next={anime.nextAiringEpisode ?? null} />
		</div>

		<div class="flex flex-col gap-4">
			{#if description}
				<p class="max-w-[65ch] text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
					{description}
				</p>
			{/if}

			{#if anime.genres.length}
				<div class="flex flex-wrap gap-1.5">
					{#each anime.genres as genre (genre)}
						<Chip>{genre}</Chip>
					{/each}
				</div>
			{/if}

			<EpisodePreview episodes={data.info.episodes} animeId={anime.id} title={anime.title.romaji} />

			<RelatedRail seasons={data.info.seasons} currentId={anime.id} />

			<RecsRail excludeId={anime.id} />
		</div>
	</div>
</div>
