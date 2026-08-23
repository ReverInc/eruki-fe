<script lang="ts">
	import { ArrowSquareOutIcon, PlayIcon, XIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat, statusLabel } from '$lib/domain/status';
	import { stripHtml } from '$lib/domain/text';
	import Chip from '$lib/ui/Chip.svelte';
	import StatusDot from '$lib/ui/StatusDot.svelte';
	import FavoriteButton from '$lib/features/auth/FavoriteButton.svelte';
	import type { AnimeDetail } from '$lib/api/schemas/anime';

	let { info }: { info: AnimeDetail } = $props();

	let descExpanded = $state(false);
	let trailerOpen = $state(false);

	let description = $derived(stripHtml(info.description));
	let seasonLabel = $derived(
		[info.season ? info.season.charAt(0) + info.season.slice(1).toLowerCase() : null, info.seasonYear]
			.filter(Boolean)
			.join(' ')
	);
	let embedUrl = $derived(youtubeEmbedUrl(info.trailer));

	// The contract carries the trailer as `{ id, site }` rather than a URL.
	function youtubeEmbedUrl(trailer: { id: string; site: string } | null): string | null {
		if (!trailer || trailer.site.toLowerCase() !== 'youtube') return null;
		return `https://www.youtube.com/embed/${trailer.id}`;
	}

	function closeTrailer(): void {
		trailerOpen = false;
	}

	function handleWindowKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && trailerOpen) closeTrailer();
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div
	class="flex flex-col gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
	style="border: var(--border-hairline);"
>
	<div class="flex gap-4">
		<a href="/info/{info.id}/{slugify(info.title.romaji)}" class="shrink-0">
			<div
				class="h-[168px] w-[112px] overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
				style="border: var(--border-hairline);"
			>
				{#if info.coverImage}
					<img
						src={info.coverImage}
						alt={info.title.romaji}
						loading="lazy"
						referrerpolicy="no-referrer"
						class="h-full w-full object-cover"
					/>
				{/if}
			</div>
		</a>
		<div class="flex min-w-0 flex-1 flex-col gap-2">
			<div>
				<h2 class="text-lg font-bold text-[var(--color-text-primary)]">{info.title.romaji}</h2>
				{#if info.title.native}
					<p class="text-sm text-[var(--color-text-muted)]">{info.title.native}</p>
				{/if}
			</div>
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="inline-flex items-center gap-1.5 text-[13px] text-[var(--color-text-secondary)]">
					<StatusDot status={info.status} />
					{statusLabel(info.status)}
				</span>
				{#if humanizeFormat(info.format)}
					<Chip>{humanizeFormat(info.format)}</Chip>
				{/if}
				{#if info.episodes !== null}
					<Chip>{info.episodes} ep</Chip>
				{/if}
				{#if info.duration !== null}
					<Chip>{info.duration} min</Chip>
				{/if}
				{#if info.meanScore !== null}
					<Chip mono>★ {info.meanScore}</Chip>
				{/if}
			</div>
			{#if info.genres.length}
				<div class="flex flex-wrap gap-1.5">
					{#each info.genres as genre (genre)}
						<Chip>{genre}</Chip>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	{#if description}
		<div class="flex flex-col items-start gap-1">
			<p
				class="text-sm text-[var(--color-text-secondary)]"
				class:line-clamp-4={!descExpanded}
			>
				{description}
			</p>
			<button
				type="button"
				class="text-xs text-[var(--color-accent)] hover:underline"
				onclick={() => (descExpanded = !descExpanded)}
			>
				{descExpanded ? 'less' : 'more'}
			</button>
		</div>
	{/if}

	<div class="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
		<div class="flex flex-col gap-0.5">
			<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Format</span>
			<span class="text-[var(--color-text-primary)]">{humanizeFormat(info.format) || '-'}</span>
		</div>
		<div class="flex flex-col gap-0.5">
			<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Status</span>
			<span class="text-[var(--color-text-primary)]">{statusLabel(info.status)}</span>
		</div>
		{#if seasonLabel}
			<div class="flex flex-col gap-0.5">
				<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Season</span>
				<span class="text-[var(--color-text-primary)]">{seasonLabel}</span>
			</div>
		{/if}
		{#if info.studios.length}
			<div class="flex flex-col gap-0.5">
				<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Studios</span>
				<span class="text-[var(--color-text-primary)]">{info.studios.join(', ')}</span>
			</div>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-2 pt-1">
		{#if embedUrl}
			<button
				type="button"
				class="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
				onclick={() => (trailerOpen = true)}
			>
				<PlayIcon size={14} weight="fill" />
				Trailer
			</button>
		{/if}
		<FavoriteButton animeId={info.id} />
		<a
			href="https://anilist.co/anime/{info.id}"
			target="_blank"
			rel="noreferrer"
			class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
			style="border: var(--border-hairline);"
		>
			AniList
			<ArrowSquareOutIcon size={12} />
		</a>
		{#if info.malId}
			<a
				href="https://myanimelist.net/anime/{info.malId}"
				target="_blank"
				rel="noreferrer"
				class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
				style="border: var(--border-hairline);"
			>
				MAL
				<ArrowSquareOutIcon size={12} />
			</a>
		{/if}
	</div>
</div>

{#if trailerOpen && embedUrl}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
		onclick={closeTrailer}
		role="presentation"
	>
		<div class="relative aspect-video w-full max-w-3xl" onclick={(event) => event.stopPropagation()} role="presentation">
			<button
				type="button"
				class="absolute -top-9 right-0 text-[var(--color-text-primary)]"
				aria-label="Close trailer"
				onclick={closeTrailer}
			>
				<XIcon size={22} />
			</button>
			<iframe
				src={embedUrl}
				title="Trailer"
				class="h-full w-full rounded-[var(--radius-md)]"
				allow="autoplay; encrypted-media"
				allowfullscreen
			></iframe>
		</div>
	</div>
{/if}
