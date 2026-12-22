<script lang="ts">
	import { StarIcon } from 'phosphor-svelte';
	import Poster from './Poster.svelte';
	import { episodeCount } from '#lib/domain/episodes.ts';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	/** A title's poster; it opens the title page (DESIGN.md rule 4). */
	let { anime, eager = false, showYear = false }: { anime: Anime; eager?: boolean; showYear?: boolean } = $props();

	const length = $derived(
		anime.status === 'NOT_YET_RELEASED' ? 'Upcoming' : anime.episodes ? episodeCount(anime.episodes) : anime.status === 'RELEASING' ? 'Ongoing' : null
	);
</script>

<Poster
	href={infoHref(anime)}
	title={mainTitle(anime.title)}
	src={anime.coverImage}
	tint={anime.coverColor}
	{eager}
>
	{#snippet meta()}
		{#if anime.meanScore}<span
				><StarIcon weight="fill" class="inline align-[-2px] text-ink" aria-label="Score" />
				{anime.meanScore}</span
			>{/if}
		{#if length}<span>{length}</span>{/if}
		{#if showYear}
			{#if anime.seasonYear}<span>{anime.seasonYear}</span>{/if}
		{:else if anime.genres[0]}
			<span class="hidden sm:inline">{anime.genres[0]}</span>
		{/if}
	{/snippet}
</Poster>
