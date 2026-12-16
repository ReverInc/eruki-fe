<script lang="ts">
	import { StarIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	/** A 2:3 poster that opens the title page (DESIGN.md rule 4). */
	let { anime, eager = false }: { anime: Anime; eager?: boolean } = $props();

	const name = $derived(mainTitle(anime.title));
	const length = $derived(
		anime.episodes ? `${anime.episodes} eps` : anime.status === 'RELEASING' ? 'Ongoing' : null
	);
</script>

<a href={infoHref(anime)} class="card group block" style:--tint-raw={anime.coverColor ?? undefined}>
	<Art src={anime.coverImage} title={name} tint={anime.coverColor} {eager} class="art aspect-[2/3]" />
	<p class="clamp-2 mt-3 text-[15px] leading-snug font-semibold text-ink">{name}</p>
	<p class="dot-sep num clamp-1 mt-1 text-label text-ink-3">
		{#if anime.meanScore}<span
				><StarIcon weight="fill" class="inline align-[-2px] text-accent-ink" aria-label="Score" />
				{anime.meanScore}</span
			>{/if}
		{#if length}<span>{length}</span>{/if}
		{#if anime.genres[0]}<span class="hidden sm:inline">{anime.genres[0]}</span>{/if}
	</p>
</a>
