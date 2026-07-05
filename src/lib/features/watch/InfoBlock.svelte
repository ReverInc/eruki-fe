<script lang="ts">
	import { ArrowSquareOut, Heart, Play, X } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat, statusLabel } from '$lib/domain/status';
	import { stripHtml } from '$lib/domain/text';
	import Chip from '$lib/ui/Chip.svelte';
	import StatusDot from '$lib/ui/StatusDot.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';
	import type { AnimeInfo } from '$lib/api/schemas/anime';

	let { info }: { info: AnimeInfo } = $props();

	let descExpanded = $state(false);
	let trailerOpen = $state(false);

	let description = $derived(stripHtml(info.description));
	let seasonLabel = $derived(
		[info.season ? info.season.charAt(0) + info.season.slice(1).toLowerCase() : null, info.seasonYear]
			.filter(Boolean)
			.join(' ')
	);
	let embedUrl = $derived(youtubeEmbedUrl(info.trailerUrl));

	function youtubeEmbedUrl(url: string | null): string | null {
		if (!url) return null;
		const match = url.match(/[?&]v=([^&]+)/);
		if (!match) return null;
		return `https://www.youtube.com/embed/${match[1]}`;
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
				{#if humanizeFormat(info.type)}
					<Chip>{humanizeFormat(info.type)}</Chip>
				{/if}
				{#if info.episodesCount !== null}
					<Chip>{info.episodesCount} ep</Chip>
				{/if}
				{#if info.durationMin !== null}
					<Chip>{info.durationMin} min</Chip>
				{/if}
				{#if info.averageScore !== null}
					<Chip mono>★ {info.averageScore}</Chip>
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
			<span class="text-[var(--color-text-primary)]">{humanizeFormat(info.type) || '-'}</span>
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
		{#if info.source}
			<div class="flex flex-col gap-0.5">
				<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Source</span>
				<span class="text-[var(--color-text-primary)]">{info.source}</span>
			</div>
		{/if}
		{#if info.countryOfOrigin}
			<div class="flex flex-col gap-0.5">
				<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Country</span>
				<span class="text-[var(--color-text-primary)]">{info.countryOfOrigin}</span>
			</div>
		{/if}
		{#if info.officialSite}
			<div class="flex flex-col gap-0.5">
				<span class="text-[11px] uppercase text-[var(--color-text-muted)]">Official site</span>
				<a
					href={info.officialSite}
					target="_blank"
					rel="noreferrer"
					class="text-[var(--color-accent)] hover:underline"
				>
					Visit site
				</a>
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
				<Play size={14} weight="fill" />
				Trailer
			</button>
		{/if}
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
			href="https://anilist.co/anime/{info.id}"
			target="_blank"
			rel="noreferrer"
			class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
			style="border: var(--border-hairline);"
		>
			AniList
			<ArrowSquareOut size={12} />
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
				<ArrowSquareOut size={12} />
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
				<X size={22} />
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
