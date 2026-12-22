<script lang="ts">
	import Hero from '#lib/features/home/Hero.svelte';
	import ContinueRail from '#lib/features/home/ContinueRail.svelte';
	import ForYouRail from '#lib/features/home/ForYouRail.svelte';
	import AiringNext from '#lib/features/home/AiringNext.svelte';
	import EpisodeCard from '#lib/ui/cards/EpisodeCard.svelte';
	import PosterCard from '#lib/ui/cards/PosterCard.svelte';
	import Rail from '#lib/ui/Rail.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { browseHref } from '#lib/domain/browse.ts';
	import { seasonLabel } from '#lib/domain/season.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title="Eruki"
	description="Watch anime series with a schedule you can read, episode lists that stay honest, and progress saved in your browser."
/>

<h1 class="sr-only">Eruki home</h1>

<Hero items={data.hero} />

<div class="wrap relative z-raised -mt-2 grid grid-cols-1 gap-section pb-page">
	<ContinueRail known={[...data.hero, ...data.seasonal, ...data.latest.map((l) => l.anime)]} aired={data.latest} />

	{#if data.latest.length > 0}
		<Rail id="latest" title="Latest episodes" kind="episodes">
			{#snippet note()}
				<span class="hidden items-center gap-2 pb-2 text-label text-ink-3 sm:inline-flex"
					><span class="size-2 rounded-full bg-live" aria-hidden="true"></span>Updated as they air</span
				>
			{/snippet}
			{#each data.latest as item (`${item.anime.id}-${item.episode}`)}
				<li><EpisodeCard anime={item.anime} episode={item.episode} airingAt={item.airingAt} /></li>
			{/each}
		</Rail>
	{/if}

	<AiringNext items={data.schedule} />

	<ForYouRail />

	{#if data.seasonal.length > 0}
		<Rail
			id="popular"
			title="Popular this season"
			eyebrow={seasonLabel(data.season)}
			kind="posters"
			link={{ href: browseHref({ season: data.season.season, year: data.season.year }), label: 'See all' }}
		>
			{#each data.seasonal as anime (anime.id)}
				<li><PosterCard {anime} /></li>
			{/each}
		</Rail>
	{/if}
</div>
